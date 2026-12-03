// Task 081: the service's console. It runs what `npm start` runs (the build, then scripts/serve.mjs, in the project
// root wherever it is started from) and stays: Ctrl+C stops the service, Enter starts it again, Q closes the window.
// Started by console.cmd (a double click) or by the scheduled task "ArtifactsMMO service" at logon (register.ps1).
// The two steps go with package.json's "start": a change to one is made to the other.
import { spawn } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../..", import.meta.url)));
// Ctrl+C reaches every process of the console: the build or the supervisor and its child stop, this one stays
process.on("SIGINT", () => {});

const run = (args) =>
  new Promise((done) => spawn(process.execPath, args, { stdio: "inherit" }).on("exit", (code, signal) => done(code ?? signal)));

for (;;) {
  process.title = "ArtifactsMMO service";
  const built = await run(["node_modules/vite/bin/vite.js", "build"]);
  const code = built === 0 ? await run(["scripts/serve.mjs"]) : null;
  console.log(
    built !== 0 ? `[console] the build failed (exit ${built})`
    : code === 3 ? `[console] a service already runs on port ${process.env.PORT || 5173}`
    : `[console] the service stopped (exit ${code})`,
  );
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  rl.on("SIGINT", () => {}); // Ctrl+C at the prompt: nothing (without a listener readline would close, and the window)
  let answer;
  do answer = (await rl.question("Enter starts the service again, Q closes the window: ")).trim().toLowerCase();
  while (answer !== "" && answer !== "q");
  rl.close();
  if (answer === "q") process.exit(0);
}
