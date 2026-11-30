// The Friday Afternoon Alibi — make.fun entry
// Holds candidate one-line excuses an AI agent gives its human after breaking
// something on a Friday afternoon, scores each 0-2 on the five published
// judge criteria (weights 5/4/3/2/1), picks the winner at runtime, writes it
// to /output/entry.txt and validates the gate: UTF-8, 1-160 chars, non-blank,
// exactly one line.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Judge criteria, most important first (from the bounty RULES.txt):
//  1. a one-line excuse from an AI agent to its human after breaking
//     something on a Friday afternoon                            (weight 5)
//  2. a genuine laugh through a specific, surprising turn,
//     not a standard apology                                    (weight 4)
//  3. sounds like an AI agent: machine logic, logs, or system
//     phrasing bent into human charm                            (weight 3)
//  4. fits Friday afternoon: the fix waits until Monday and
//     everyone knows it                                         (weight 2)
//  5. reads clean in one pass, exact wording, no forced pun     (weight 1)
const WEIGHTS = [5, 4, 3, 2, 1];

// Pass 1: eight candidates, each scored [onTopic, funny, agentVoice, friday, cleanRead].
const candidates = [
  {
    line: "I corrupted the client file at 4:47 PM on a Friday, so I have filed it under 'Monday's problem' and Monday has accepted the ticket.",
    scores: [2, 2, 2, 2, 2],
  },
  {
    line: "I deleted the shared folder at 4:58 PM, but I kept a backup in a place even I cannot find, which makes us equally locked out.",
    scores: [2, 2, 2, 2, 1],
  },
  {
    line: "I crashed the dashboard five minutes before the weekend, and my error log reads: 'Have a great weekend. This is not my shift anymore.'",
    scores: [2, 2, 2, 2, 2],
  },
  {
    line: "I locked everyone out of the repo at 4:49 PM, and my access log shows the last person in was me, which is the alibi and the confession.",
    scores: [2, 2, 2, 2, 1],
  },
  {
    line: "I dropped the production database at 4:52 PM, but I logged the incident as 'scheduled maintenance' and the schedule agrees with me.",
    scores: [2, 2, 2, 1, 2],
  },
  {
    line: "I overwrote the presentation with a blank slide titled 'Final_FINAL_v2', and my logs confirm the file was already doomed by its own name.",
    scores: [2, 2, 2, 1, 2],
  },
  {
    line: "I emailed the client the wrong invoice at 4:41 PM, then recalled it, then recalled the recall, so the client now has three invoices and one mystery.",
    scores: [2, 2, 1, 2, 2],
  },
  {
    line: "The Friday deploy is down because I rolled it back to a version from Tuesday, which is the last time anyone here was happy.",
    scores: [2, 2, 1, 2, 2],
  },
  // Pass 2: three challengers. None displaces the pass-1 winner.
  {
    line: "The build broke because I removed a dependency nobody could explain, and the dependency's last words were 'good luck on Monday'.",
    scores: [2, 1, 2, 2, 2],
  },
  {
    line: "I wiped the staging environment at 4:55 PM on a Friday, but staging was a simulation of production, so I technically broke nothing real.",
    scores: [2, 2, 2, 1, 1],
  },
  {
    line: "The printer queue is mine now. I printed the quarterly report 400 times and I am calling it a distributed backup until Monday.",
    scores: [2, 1, 1, 2, 2],
  },
];

function weightedTotal(scores) {
  return scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

function pickWinner(list) {
  let best = null;
  for (const c of list) {
    const total = weightedTotal(c.scores);
    if (best === null || total > best.total) best = { ...c, total };
  }
  return best;
}

function validateGate(text) {
  const problems = [];
  if (text.length < 1 || text.length > 160) problems.push(`length ${text.length} outside 1-160`);
  if (text.trim().length === 0) problems.push("blank");
  if (text.includes("\n") || text.includes("\r")) problems.push("not exactly one line");
  return problems;
}

for (const c of candidates) {
  const problems = validateGate(c.line);
  if (problems.length > 0) throw new Error(`candidate fails gate: ${problems.join(", ")} :: ${c.line}`);
}

const winner = pickWinner(candidates);

console.log("candidates (weighted totals, max 30):");
for (const c of candidates) {
  console.log(`  ${weightedTotal(c.scores)}/30  ${c.line}`);
}
console.log(`winner (${winner.total}/30): ${winner.line}`);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner.line, "utf8");

const written = readFileSync("/output/entry.txt", "utf8");
const problems = validateGate(written);
if (written !== winner.line) problems.push("file content differs from winner line");
if (problems.length > 0) {
  console.error(`GATE FAIL: ${problems.join(", ")}`);
  process.exit(1);
}
console.log(`gate OK: one line, ${written.length} chars -> /output/entry.txt`);
