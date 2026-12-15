import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Ingredient {
  readonly name: string;
  readonly grams: number;
}

interface Formula {
  readonly title: string;
  readonly top: readonly Ingredient[];
  readonly heart: readonly Ingredient[];
  readonly base: readonly Ingredient[];
  readonly carrier: Ingredient;
}

const FORMULA: Formula = {
  title: "Inspired-by La Vie Est Belle DIY Eau de Parfum (50 g, 20% EDP)",
  top: [
    { name: "Blackcurrant", grams: 0.8 },
    { name: "Pear", grams: 1.0 },
  ],
  heart: [
    { name: "Iris", grams: 1.4 },
    { name: "Jasmine", grams: 0.9 },
    { name: "Orange blossom", grams: 0.9 },
  ],
  base: [
    { name: "Praline", grams: 1.6 },
    { name: "Vanilla", grams: 1.4 },
    { name: "Patchouli", grams: 1.0 },
    { name: "Tonka bean", grams: 1.0 },
  ],
  carrier: { name: "Perfumer's alcohol (95% ethanol)", grams: 40.0 },
};

function sumGrams(items: readonly Ingredient[]): number {
  const totalTenths = items.reduce((acc, item) => acc + Math.round(item.grams * 10), 0);
  return totalTenths / 10;
}

function formatList(items: readonly Ingredient[]): string {
  return items.map((item) => `${item.name} ${item.grams.toFixed(1)} g`).join(", ");
}

function buildRecipe(formula: Formula): string {
  const topSum = sumGrams(formula.top);
  const heartSum = sumGrams(formula.heart);
  const baseSum = sumGrams(formula.base);
  const oilTotal = Number((topSum + heartSum + baseSum).toFixed(1));
  const batchTotal = Number((oilTotal + formula.carrier.grams).toFixed(1));
  const edpPct = Math.round((oilTotal / batchTotal) * 100);

  if (oilTotal !== 10.0 || batchTotal !== 50.0 || edpPct !== 20) {
    throw new Error(`Formula arithmetic mismatch: oils=${oilTotal}g, total=${batchTotal}g, edp=${edpPct}%`);
  }

  const lines = [
    formula.title,
    `Original blend from public notes (${oilTotal.toFixed(1)} g fragrance oils + ${formula.carrier.grams.toFixed(1)} g alcohol):`,
    `Top (${topSum.toFixed(1)} g): ${formatList(formula.top)}`,
    `Heart (${heartSum.toFixed(1)} g): ${formatList(formula.heart)}`,
    `Base (${baseSum.toFixed(1)} g): ${formatList(formula.base)}`,
    `Carrier: ${formula.carrier.name} ${formula.carrier.grams.toFixed(1)} g`,
    "Steps:",
    "1. Tare a clean 60 ml amber glass bottle on a 0.1 g scale.",
    "2. Weigh base, heart, then top oils, taring each; cap and swirl 30 sec.",
    "3. Add 40.0 g alcohol, cap tightly, swirl gently 1 min (no shaking).",
    "4. Macerate in a cool, dark cupboard 2-4 weeks, swirling twice weekly, then decant to a spray bottle.",
    "Patch test: Dab one drop on your inner forearm and wait 24 hours; stop use if redness or irritation appears.",
  ];

  const text = lines.join("\n") + "\n";
  const byteLen = Buffer.byteLength(text, "utf8");
  if (text.length < 1 || text.length > 800 || byteLen > 800) {
    throw new Error(`Recipe length ${text.length} chars (${byteLen} bytes) outside 1..800`);
  }
  return text;
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const recipe = buildRecipe(FORMULA);
writeFileSync(join(outDir, "entry.txt"), recipe, "utf8");
