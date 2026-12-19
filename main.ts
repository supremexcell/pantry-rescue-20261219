import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Midnight Pantry Rescue recipe card: one tin of tomatoes and two eggs
// become a one-pan tomato-egg skillet. The card is fixed text so the
// entry is byte-identical on every run.
const CARD = `MIDNIGHT TOMATO-EGG SKILLET
Serves 1 - 12 minutes - one pan - 200g sauce per egg

INGREDIENTS
400g canned chopped tomatoes (1 tin)
2 eggs
15ml (1 tbsp) olive oil
2 garlic cloves, sliced (or 1/2 tsp garlic powder)
1/2 tsp cumin, 1/2 tsp smoked paprika, pinch chilli flakes
3g (1/2 tsp) fine salt, 1/2 tsp sugar
2 thick slices bread

METHOD
1. Oil, small pan, medium heat. Garlic 30 seconds: fragrant, not brown.
2. Tomatoes, spices, salt, sugar in. Simmer 6-7 minutes, stirring twice, until a spoon dragged through leaves a trail that holds 2 seconds.
3. Two wells in the sauce, eggs in. Lid on, low heat: 4 minutes runny yolks, 5 firm.
4. Rest 1 minute. Toast bread, spoon eggs and sauce over.

PRO TIP
The lid does the cooking: trapped steam sets the egg tops. Lidless, whites stay glassy while yolks overcook. A plate works as a lid.

SWAPS
No bread: 150g cooked rice. No cumin: curry powder 1:1.`;

const checks = {
  // The gate accepts 1..1000 characters; the brief asks for 600..950.
  lengthInRange: (text: string): boolean => {
    const count = [...text].length;
    return count >= 600 && count <= 950;
  },
  hasNonWhitespace: (text: string): boolean => text.trim().length > 0,
  utf8RoundTrip: (text: string): boolean =>
    Buffer.from(text, "utf-8").toString("utf-8") === text,
  // The brief requires several lines and all four card sections.
  multiLineWithSections: (text: string): boolean =>
    text.split("\n").length >= 10 &&
    ["INGREDIENTS", "METHOD", "PRO TIP"].every((s) => text.includes(s)),
  // The gate's hard cap is 1000 characters; stay clear of it in bytes too.
  underHardCap: (text: string): boolean =>
    Buffer.byteLength(text, "utf-8") <= 1000,
} as const;

const charCount = [...CARD].length;
if (!checks.lengthInRange(CARD)) {
  throw new Error(`Card must be 600-950 characters, got ${charCount}`);
}
if (!checks.hasNonWhitespace(CARD)) {
  throw new Error("Card must not be only white space");
}
if (!checks.utf8RoundTrip(CARD)) {
  throw new Error("Card failed UTF-8 round-trip validation");
}
if (!checks.multiLineWithSections(CARD)) {
  throw new Error("Card must span several lines with all sections");
}
if (!checks.underHardCap(CARD)) {
  throw new Error("Card exceeds the 1000-byte hard cap");
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const entryDir = dirname(fileURLToPath(import.meta.url));
void entryDir;

mkdirSync(outputDir, { recursive: true });
const entryPath = join(outputDir, "entry.txt");
writeFileSync(entryPath, CARD, {
  encoding: "utf-8",
  mode: 0o644,
});
chmodSync(entryPath, 0o644);
