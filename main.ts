import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const line: string =
  "Spread mayonnaise thin on sourdough outsides, layer sharp cheddar and Gruyere, start in a cold pan on low 4 minutes per side, rest 1 minute so the cheese pull sets clean.";

const MAX_LENGTH = 200;
// Recipe beats that must appear, in order: the crust fat, the bread,
// the cheese blend, the cold-pan trick, the low heat, the timing,
// and the rest that sets the pull.
const beats: string[] = [
  "mayonnaise",
  "sourdough",
  "sharp cheddar",
  "Gruyere",
  "cold pan",
  "on low",
  "4 minutes per side",
  "rest 1 minute",
  "cheese pull",
];

function validate(text: string): void {
  if (text.length < 1 || text.length > MAX_LENGTH) {
    throw new Error(`line must be 1-${MAX_LENGTH} chars, got ${text.length}`);
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("line must be a single line");
  }
  if (!/^[\x20-\x7e]+$/.test(text)) {
    throw new Error("line must be printable ASCII only");
  }
  if (text.includes("  ") || text.includes("\t")) {
    throw new Error("line must not contain double spaces or tabs");
  }
  if (text !== text.trim()) {
    throw new Error("line must not have leading or trailing space");
  }
  if (!/[.!?]$/.test(text)) {
    throw new Error("line must end with punctuation");
  }
  let cursor = -1;
  for (const beat of beats) {
    const at = text.indexOf(beat, cursor + 1);
    if (at === -1) {
      throw new Error(`missing or out-of-order recipe beat: ${beat}`);
    }
    cursor = at;
  }
  if (Buffer.byteLength(text, "utf8") !== text.length) {
    throw new Error("line byte length must equal char length (pure ASCII)");
  }
  // Exactly one sentence, and the timing must be concrete numbers,
  // not vague words: a per-side cook time plus a rest time.
  const sentenceEnds = text.split(/[.!?]/).length - 1;
  if (sentenceEnds !== 1) {
    throw new Error(`line must be one sentence, got ${sentenceEnds} endings`);
  }
  if (!/\d+ minutes per side/.test(text) || !/rest \d+ minute/.test(text)) {
    throw new Error("line must give numeric per-side and rest times");
  }
  // One line, but it still has to read as a complete cookable recipe:
  // fat, bread, two cheeses, heat, timing and trick need real words.
  const words = text.split(" ").length;
  if (words < 25 || words > 40) {
    throw new Error(`line must be 25-40 words, got ${words}`);
  }
}

validate(line);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "./out";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
const payload = Buffer.from(line + "\n", "utf8");
writeFileSync(outPath, payload);

const readBack = readFileSync(outPath);
if (!readBack.equals(payload)) {
  throw new Error("entry.txt read-back does not match written bytes");
}

console.log(line);
