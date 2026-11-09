import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "node_modules", "occt-import-js", "dist");
const target = join(root, "public", "vendor", "occt");

mkdirSync(target, { recursive: true });
for (const file of ["occt-import-js.js", "occt-import-js.wasm", "occt-import-js-worker.js"]) {
  copyFileSync(join(source, file), join(target, file));
}
