// Low-level HTTP client for the ArtifactsMMO API.
//
// Ported from the original single-file client (web/index.html:341-390), which was
// the one piece worth keeping. It handles the two things every caller would
// otherwise repeat: rate-limit backoff (HTTP 429) and the game's cooldown error
// (code 499), plus pagination. `api()` returns the unwrapped `data` payload.

import { devlog } from "../lib/devlog";
import { IS_SERVER } from "../lib/remote";

export const LIVE_API = "https://api.artifactsmmo.com";
/** The game's address: the live one, or S10-17's AMMO_API (main.ts setApiBase at start, before any request; a home on the sandbox). */
export let API_BASE = LIVE_API;
export const setApiBase = (url: string): void => void (API_BASE = new URL(url).origin);

/** Compact request-body rendering for the dev log (never the token). Task 016, settled point 9: cut at 600 characters
 *  (160 hid a reset's last codes, usually the potions). */
const short = (v: unknown): string => {
  if (v === undefined) return "";
  const s = JSON.stringify(v);
  return " " + (s.length > 600 ? s.slice(0, 597) + "…" : s);
};
const TOKEN_KEY = "ammo:v1:token";

// Server only (the service seeds it from .env) — the tab never holds the token.
let _token = IS_SERVER ? localStorage.getItem(TOKEN_KEY) || "" : "";

export function getToken(): string {
  return _token;
}

export function setToken(t: string): void {
  _token = t.trim();
  if (_token) localStorage.setItem(TOKEN_KEY, _token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function hasToken(): boolean {
  return _token.length > 0;
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export class ApiError extends Error {
  code: number;
  constructor(message: string, code: number) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}

function authHeaders(): Record<string, string> {
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(_token ? { Authorization: "Bearer " + _token } : {}),
  };
}

function retryAfterMs(resp: Response): number {
  return ((parseFloat(resp.headers.get("Retry-After") || "1") || 1) + 0.25) * 1000;
}

/** Transport-level retry budget, distinct from the API retries (429/499/461). */
const NET_RETRIES = 6;

/** The codes ≥ 500 that docs/api/openapi.json defines are the game's answers (598 "… not found on this map", 595 no path, 596
 *  blocked, 574–577 offerings, 550–573 skins/gems/events/subscriptions); any other status ≥ 500 is no answer of the game. */
export const GAME_CODES = new Set([550, 551, 552, 560, 561, 562, 563, 564, 565, 566, 567, 570, 571, 572, 573, 574, 575, 576, 577, 595, 596, 598]);

type Payload<D> = { data?: D; error?: { code?: number; message?: string }; pages?: number };

/**
 * fetch() and its body, waiting out what is no answer of the game — a transport failure (offline blip, DNS, connection
 * reset) and, task 119, a bad answer: a status ≥ 500 the game does not define whatever its body (a gateway's 502), or a
 * body that is not the game's JSON (no `data`, no `error`) — with growing backoff (2s → 30s, ~90s total) before giving up
 * with a code-0 ApiError, which the runner holds. A 429 is returned as it came (its caller waits its Retry-After).
 * Not safe twice: if a lost answer's action landed, the retry gets a 499, waits it out and sends the action again.
 */
async function fetchGame<T>(url: string, init: RequestInit, tag: string): Promise<{ resp: Response; pl: Payload<T> }> {
  for (let fails = 1; ; fails++) {
    let why: string;
    try {
      const resp = await fetch(url, init);
      if (resp.status === 429) return { resp, pl: {} };
      const text = await resp.text();
      let pl: Payload<T> | undefined;
      try { pl = JSON.parse(text); } catch { /* not JSON */ }
      if (!(resp.status >= 500 && !GAME_CODES.has(resp.status)) && pl && typeof pl === "object" && (pl.error || pl.data !== undefined)) return { resp, pl };
      why = `bad answer ${resp.status}: ${text.slice(0, 40).replace(/\s+/g, " ")}`;
    } catch (e) {
      why = `network error: ${(e as Error).message}`;
    }
    if (fails > NET_RETRIES) throw new ApiError(why, 0);
    const wait = Math.min(30, 2 ** fails);
    devlog(`api ${tag} ${why.startsWith("network") ? "network error" : why} — retry ${fails}/${NET_RETRIES} in ${wait}s`);
    await sleep(wait * 1000);
  }
}

export interface ApiOptions {
  method?: "GET" | "POST" | "DELETE";
  body?: unknown;
  retries?: number;
}

/**
 * Make one API request, retrying transient conditions.
 *  - 429 → wait `Retry-After`, retry
 *  - 499 (still on cooldown) → parse the seconds out of the message, wait, retry
 *  - 461 (another character's bank transaction in flight) → wait a beat, retry
 * Returns `payload.data` (or the whole payload if there is no `data`).
 */
export async function api<T = unknown>(path: string, opts: ApiOptions = {}): Promise<T> {
  inFlight++;
  try {
    return await apiOnce<T>(path, opts);
  } finally {
    inFlight--;
  }
}
let inFlight = 0;
/** Task 025: no account request (`api()`: every action, the account's reads) is in flight — the leaders' read
 *  (state/leaders.ts) waits for that before each of its requests, so it goes behind the characters' actions. */
export const accountIdle = (): boolean => inFlight === 0;

/** Task 025: a public GET for the leaders' read (state/leaders.ts) — no token, no Authorization header, no retry (a 429
 *  is the caller's answer); the status and the body's bytes as they came. A transport failure is status 0. */
export async function publicGet(path: string): Promise<{ status: number; body: Uint8Array }> {
  if (!IS_SERVER) throw new Error(`publicGet(${path}) called in the browser — engine calls run on the local server`);
  try {
    const r = await fetch(API_BASE + path, { headers: { Accept: "application/json" } });
    return { status: r.status, body: new Uint8Array(await r.arrayBuffer()) };
  } catch (e) {
    return { status: 0, body: new TextEncoder().encode(String(e)) };
  }
}

async function apiOnce<T>(path: string, opts: ApiOptions): Promise<T> {
  if (!IS_SERVER) throw new Error(`api(${path}) called in the browser — engine calls run on the local server`);
  const { method = "GET", body, retries = 4 } = opts;
  const url = API_BASE + path;
  for (let attempt = 0; attempt < retries; attempt++) {
    const { resp, pl: payload } = await fetchGame<T>(
      url,
      {
        method,
        headers: authHeaders(),
        body: body !== undefined ? JSON.stringify(body) : undefined,
      },
      `${method} ${path}`,
    );
    if (resp.status === 429) {
      await sleep(retryAfterMs(resp));
      continue;
    }
    if (payload.error) {
      const code = payload.error.code || resp.status;
      const msg = payload.error.message || "API error";
      devlog(`api ${method} ${path}${short(body)} -> ${code} ${msg}`);
      // 461 is momentary lock contention when several of the account's
      // characters bank at once — same wait-and-retry treatment as cooldown.
      if ((code === 499 || code === 461) && attempt < retries - 1) {
        const m = /([\d.]+)\s*second/.exec(msg);
        await sleep(((m ? parseFloat(m[1]) : 2) + 0.3) * 1000);
        continue;
      }
      throw new ApiError(msg, code);
    }
    devlog(`api ${method} ${path}${short(body)} -> ok`);
    return payload.data as T;
  }
  throw new ApiError("too many retries", 0);
}

/** Fetch and concatenate every page of a paginated collection. */
export async function getAllPages<T = unknown>(
  path: string,
  params: Record<string, string | number> = {},
): Promise<T[]> {
  if (!IS_SERVER) throw new Error(`getAllPages(${path}) called in the browser — engine calls run on the local server`);
  const all: T[] = [];
  const size = Number(params.size) || 100;
  let page = 1;
  for (;;) {
    const qs = new URLSearchParams({
      ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])),
      size: String(size),
      page: String(page),
    }).toString();
    const { resp, pl } = await fetchGame<T[]>(`${API_BASE}${path}?${qs}`, { headers: authHeaders() }, `GET ${path}`);
    if (resp.status === 429) {
      await sleep(retryAfterMs(resp));
      continue;
    }
    if (pl.error) throw new ApiError(pl.error.message || "API error", pl.error.code || resp.status);
    all.push(...(pl.data || []));
    if (page >= (pl.pages || 1)) return all;
    page++;
  }
}

