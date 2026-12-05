import fs from "node:fs";
import path from "node:path";
import { getDSASearchItems } from "../src/data/dsa";

const outPath = path.join(process.cwd(), "public", "dsa-search.json");
const items = getDSASearchItems();
fs.writeFileSync(outPath, JSON.stringify(items), "utf8");
console.log(`Generated ${items.length} DSA search entries -> ${outPath}`);
