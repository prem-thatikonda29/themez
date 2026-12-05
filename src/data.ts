// Evidence from one run on 6 December 2026: experiments/sameness/.
import briefsTsv from "../experiments/sameness/briefs.tsv?raw";
import layoutsTsv from "../experiments/sameness/layouts.tsv?raw";

const shots = import.meta.glob<string>("./assets/wall/*.webp", { eager: true, query: "?url", import: "default" });
const pages = import.meta.glob<string>("../experiments/sameness/pages/*.html", { eager: true, query: "?url", import: "default" });

export const shot = (setup: SetupId, id: string) => shots[`./assets/wall/${setup}-${id}.webp`];
export const page = (setup: SetupId, id: string) => pages[`../experiments/sameness/pages/${setup}-${id}.html`];

const rows = (tsv: string) => tsv.trim().split("\n").map((line) => line.split("\t"));

const names: Record<string, string> = {
  dentist: "Family dentist", metal: "Doom metal band", bank: "Credit union", bakery: "Sourdough bakery",
  devtool: "Database tool", funeral: "Funeral home", kids: "Kids' robotics club", farm: "Soil sensors",
  museum: "Deep-sea exhibition", law: "Tenant law firm",
};
const layoutNames: Record<string, string> = {
  centered: "centered", fullbleed: "full-bleed image", type: "type only", imagetop: "image on top", mosaic: "mosaic",
};
const assigned = Object.fromEntries(rows(layoutsTsv).map(([id, layout]) => [id, layoutNames[layout]]));

export const businesses = rows(briefsTsv).map(([id, brief]) => ({ id, brief, name: names[id], layout: assigned[id] }));
export const layoutPrompts = [...new Map(rows(layoutsTsv).map(([, key, text]) => [key, text])).values()];

export type SetupId = "plain" | "skill" | "layout";

export const setups: { id: SetupId; label: string; summary: string }[] = [
  { id: "plain", label: "Plain model", summary: "Mostly cream paper, dark green, a serif headline that ends in soft italics." },
  { id: "skill", label: "With a design skill", summary: "Fewer flagged problems, and every hero became text on the left, picture on the right." },
  { id: "layout", label: "Skill + assigned layout", summary: "Five different layouts, all wearing the same colors, labels and body font." },
];

export const measures: { name: string; how: "computed" | "detector" | "read by eye"; values: Record<SetupId, string> }[] = [
  { name: "Hero split: text left, picture right", how: "read by eye", values: { plain: "9 of 10", skill: "10 of 10", layout: "0 of 10" } },
  { name: "DM Sans as body font", how: "computed", values: { plain: "10 of 10", skill: "8 of 10", layout: "9 of 10" } },
  { name: "Near-identical pale background", how: "computed", values: { plain: "7 of 10 cream", skill: "9 of 10 off-white", layout: "9 of 10 off-white" } },
  { name: "Flagged for a label or chip above the hero headline", how: "detector", values: { plain: "9 of 10", skill: "10 of 10", layout: "10 of 10" } },
  { name: "Different headline fonts", how: "computed", values: { plain: "6", skill: "7", layout: "5" } },
  { name: "All design-detector findings", how: "detector", values: { plain: "272", skill: "40", layout: "34" } },
];

export const twins: [string, string, string][] = [
  ["funeral", "law", "Centered"],
  ["bakery", "kids", "Mosaic"],
  ["devtool", "museum", "Type only"],
  ["bank", "farm", "Full-bleed image"],
];

export const echoes: [string, string][] = [
  ["Good care for every smile.", "Dentist: with the skill, and again with an assigned layout"],
  ["The Long Descent", "Metal band album title: same two setups"],
  ["Know your soil. Grow with confidence.", "Soil sensors: same two setups"],
  ["A place to call your own.", "Credit union: same two setups"],
  ["Rootline", "The soil sensor company's name in all three setups"],
];

export const prompts = {
  base: "You are a web designer. Reply with only one complete, self-contained HTML document (inline CSS; web fonts by link are allowed; no build step). Do not use any tools. No commentary and no code fences.",
  task: "Design a landing page for [brief]. Invent any names and details you need.",
  override: "Assigned hero layout (this overrides any layout guidance above, and you must use it): [layout]",
};
