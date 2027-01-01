# S10-23 — one cut shown whole: 11-29 → 40

Proof 4 of `tasks/S10-23-the-applier.md`: the 11-29 00:00 UTC snapshot (First 37, Fifth 36), the file its own stages in the second reading (C), the book cut at `2026-11-29/0000Z`; scratch `D:\Temp\s10-23\c\2026-11-29`. The print (the heavy lock's waiting lines left out; the verdict is the gate's last line, then the apply's):

```
npm run plan -- apply --file c/2026-11-29/stage.json --stage c/2026-11-29/book/next-stage.json --world logs/world/2026-11-29.json --out c/2026-11-29/out --log c/applied.jsonl
apply: D:\Temp\s10-23\c\2026-11-29\stage.json · the book 2026-11-29/0000Z, milestone 40 · G:\alex\projects\artifactsmmo\logs\world\2026-11-29.json
taken out: 1: fighters to 35 (every fighter at 35: First 37, Fifth 36)
replaced: 2: fighters to 40
D:\Temp\s10-23\c\2026-11-29\out\stage.json: 1539.645 s, sha256 0a86ab0c
D:\Temp\s10-23\c\2026-11-29\stage.json: 1560.401 s, sha256 1d9aeed9
the gate: old D:\Temp\s10-23\c\2026-11-29\stage.json · new D:\Temp\s10-23\c\2026-11-29\out\stage.json · the snapshot G:\alex\projects\artifactsmmo\logs\world\2026-11-29.json · 7 days from 2026-11-29T00:00Z (day 1 is the play's first)
First, fighter: 40 1.7·1.6 · 45 5.1·5.1 · level 46·45 ✗
Second, worker: 35 2.6·3.7 ✗ · level 38·37
Third, worker: 30 5.9·3.9 · 35 —·7.8 · level 33·35
Fourth, worker: 30 3.2·4.3 ✗ · level 33·33
Fifth, fighter: 40 2.3·2.4 · 45 5.8·5.9 · level 46·47
points 59·59
refused: First's level 45 for 46
refused: First's level 45 for 46
```

The candidate against the file (`git diff --no-index`; the file was written by `JSON.stringify(…, null, 2)`, the new stage a field a line):

```diff
--- stage.json
+++ out/stage.json
@@ -3,98 +3,14 @@
   "about": "S10-23's rehearsal: the 2026-11-29 snapshot's own stages in the second reading",
   "stages": [
     {
-      "name": "1: fighters to 35",
-      "from": "chat: the snapshot's own",
-      "until": {
-        "level": 35
-      },
-      "crafts": {
-        "weaponcrafting": 30,
-        "gearcrafting": 30,
-        "jewelrycrafting": 30
-      },
-      "gathering": {
-        "fishing": 30,
-        "mining": 38,
-        "woodcutting": 37,
-        "alchemy": 40
-      },
-      "pieces": [
-        "slime_shield",
-        "greater_dreadful_staff",
-        "conjurer_cloak",
-        "flying_boots",
-        "emerald_ring",
-        "obsidian_helmet",
-        "conjurer_skirt",
-        "gold_shield",
-        "gold_helm",
-        "greater_dreadful_amulet"
-      ],
-      "achievements": [
-        "ecologist",
-        "the_reaper",
-        "expert_lumberjack",
-        "cabinet_maker",
-        "expert_fisherman",
-        "professional_fisherman",
-        "professional_lumberjack",
-        "professional_miner",
-        "master_fisherman",
-        "master_lumberjack",
-        "master_miner",
-        "grand_master"
-      ]
-    },
-    {
-      "name": "2: fighters to 40",
-      "from": "book 2026-11-28/0000Z",
-      "until": {
-        "level": 40
-      },
-      "crafts": {
-        "weaponcrafting": 31,
-        "gearcrafting": 31,
-        "jewelrycrafting": 30
-      },
-      "gathering": {
-        "fishing": 40,
-        "mining": 40,
-        "woodcutting": 40,
-        "alchemy": 40
-      },
-      "pieces": [
-        "slime_shield",
-        "death_knight_sword",
-        "royal_skeleton_pants",
-        "gold_platelegs",
-        "royal_skeleton_armor",
-        "gold_helm",
-        "gold_shield",
-        "conjurer_skirt",
-        "greater_dreadful_amulet",
-        "greater_dreadful_staff",
-        "conjurer_cloak",
-        "flying_boots",
-        "emerald_ring",
-        "obsidian_helmet"
-      ],
-      "achievements": [
-        "ecologist",
-        "the_reaper",
-        "expert_lumberjack",
-        "cabinet_maker",
-        "expert_fisherman",
-        "cultist_purifier",
-        "diamond_in_the_sky",
-        "professional_fisherman",
-        "professional_lumberjack",
-        "professional_miner",
-        "master_fisherman",
-        "master_lumberjack",
-        "master_miner",
-        "grand_master"
-      ]
+      "name": "to 40",
+      "from": "book 2026-11-29/0000Z",
+      "until": { "level": 40 },
+      "crafts": { "weaponcrafting": 31, "gearcrafting": 33, "jewelrycrafting": 31 },
+      "gathering": { "mining": 38, "woodcutting": 37, "fishing": 35, "alchemy": 41 },
+      "pieces": ["bandit_armor", "gold_boots", "gold_helm", "jester_hat", "obsidian_battleaxe", "royal_skeleton_pants", "royal_skeleton_ring", "slime_shield", "steel_boots"],
+      "achievements": ["intermediate_fisherman", "arachnophobia_conquered", "alchemist", "worker", "cabinet_maker", "expert_miner", "lich_please"],
+      "train": {}
     },
     {
       "name": "3: fighters to 45",
```

The log's line:

```json
{"t":"2027-01-01T22:13:14.966Z","file":"D:\\Temp\\s10-23\\c\\2026-11-29\\stage.json","snapshot":"G:\\alex\\projects\\artifactsmmo\\logs\\world\\2026-11-29.json","built":"2026-11-29/0000Z","milestone":"40","taken":["1: fighters to 35 (every fighter at 35: First 37, Fifth 36)"],"replaced":"2: fighters to 40","verdict":"refused: First's level 45 for 46","written":false,"sha256":["0d77ccb13a54fd08b8619598941516526770dfa0df20dcbfb39ce5ec2c49d219","0d77ccb13a54fd08b8619598941516526770dfa0df20dcbfb39ce5ec2c49d219"]}
```
