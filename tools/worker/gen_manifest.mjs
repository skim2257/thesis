// Generates build/worker/manifest.js: every file in docs/ imported as a Worker module,
// mapped to its URL path and content type. Run before `wrangler deploy`.
import { readdirSync, statSync, mkdirSync, writeFileSync } from "node:fs";
import { join, relative, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const docs = join(repo, "docs");
const outDir = join(repo, "build", "worker");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const files = walk(docs).filter((p) => TYPES[extname(p).toLowerCase()]).sort();
mkdirSync(outDir, { recursive: true });
const lines = files.map((p, i) => `import f${i} from ${JSON.stringify(relative(outDir, p))};`);
const entries = files.map(
  (p, i) => `  ${JSON.stringify("/" + relative(docs, p).split("\\").join("/"))}: [f${i}, ${JSON.stringify(TYPES[extname(p).toLowerCase()])}],`
);
writeFileSync(join(outDir, "manifest.js"), `${lines.join("\n")}\n\nexport default {\n${entries.join("\n")}\n};\n`);
console.log(`manifest: ${files.length} files`);
