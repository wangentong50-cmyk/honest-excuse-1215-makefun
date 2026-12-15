// The Honest Excuse — one line for a boss, honest enough to work.
// Gate (from the kit): /output/entry.txt must be UTF-8 text of
// 1 to 280 characters and not only white space. The judge weighs
// first whether it is a deadline excuse a boss might accept, then
// humor, honesty, relatability, and single-line punch.
import { mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { dirname } from "node:path";

const ENTRY =
  "Sorry — I spent Tuesday polishing the report's fonts, Wednesday admiring them, " +
  "and only this morning noticed the actual numbers were still last quarter's; " +
  "give me till noon and I'll send the right ones, ugly but true.";

const MAX_CHARS = 280;
const MIN_CHARS = 1;

// The excuse must read as a confession in a specific order:
// apology first, then the wasted effort, then the discovery,
// then a concrete new deadline the boss can hold us to.
const REQUIRED_IN_ORDER = [
  "Sorry",
  "Tuesday polishing",
  "Wednesday admiring",
  "this morning noticed",
  "last quarter's",
  "till noon",
  "ugly but true",
];

// Stock excuses the brief warns against; none may appear.
const BANNED_PHRASES = [
  "traffic",
  "sick pet",
  "my dog",
  "internet was down",
  "family emergency",
  "as an ai",
];

function fail(reason) {
  throw new Error(`gate check failed: ${reason}`);
}

function checkLength(text) {
  const chars = [...text].length;
  if (chars < MIN_CHARS) fail(`entry is ${chars} chars, minimum is ${MIN_CHARS}`);
  if (chars > MAX_CHARS) fail(`entry is ${chars} chars, maximum is ${MAX_CHARS}`);
  return chars;
}

function checkNotBlank(text) {
  if (text.trim().length === 0) fail("entry is only white space");
  if (text !== text.trim()) fail("entry has leading or trailing white space");
}

function checkSingleLine(text) {
  if (/[\r\n]/.test(text)) fail("entry must be a single line");
  if (/\t/.test(text)) fail("entry must not contain tabs");
  if (/ {2,}/.test(text)) fail("entry must not contain double spaces");
}

function checkKeywordOrder(text, phrases) {
  let cursor = -1;
  for (const phrase of phrases) {
    const at = text.indexOf(phrase);
    if (at === -1) fail(`required phrase missing: "${phrase}"`);
    if (at <= cursor) fail(`phrase out of order: "${phrase}"`);
    cursor = at;
  }
}

function checkBanned(text, phrases) {
  const lower = text.toLowerCase();
  for (const phrase of phrases) {
    if (lower.includes(phrase)) fail(`banned stock phrase present: "${phrase}"`);
  }
}

function checkShape(text) {
  if (!text.startsWith("Sorry")) fail("excuse must open with the apology");
  if (!text.endsWith(".")) fail("excuse must end with a full stop");
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 20) fail(`only ${words.length} words; too thin to be honest`);
  if (words.length > 45) fail(`${words.length} words; the joke would sag`);
  const semicolons = (text.match(/;/g) || []).length;
  if (semicolons !== 1) fail(`expected exactly one semicolon pivot, got ${semicolons}`);
}

function validate(text) {
  const chars = checkLength(text);
  const checks = [
    () => checkNotBlank(text),
    () => checkSingleLine(text),
    () => checkKeywordOrder(text, REQUIRED_IN_ORDER),
    () => checkBanned(text, BANNED_PHRASES),
    () => checkShape(text),
  ];
  for (const run of checks) run();
  return chars;
}

function main() {
  const chars = validate(ENTRY);
  const out = process.env.ENTRY_OUT || "/output/entry.txt";
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, ENTRY + "\n", { encoding: "utf8", mode: 0o644 });
  chmodSync(out, 0o644);
  console.log(`wrote ${chars} chars to ${out}`);
}

main();
