import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const llmsTxt = fs.readFileSync(path.join(root, "public/llms.txt"), "utf8");
const outPath = path.join(root, "public/llms-full.txt");

const header = `# AuditMyCV Full Context (Generated ${new Date().toISOString().slice(0, 10)})\n\n`;
fs.writeFileSync(outPath, header + llmsTxt, "utf8");
console.log("Generated public/llms-full.txt");
