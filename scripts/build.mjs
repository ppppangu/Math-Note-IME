import { build } from "esbuild";
import { readFile } from "node:fs/promises";
const license = await readFile("node_modules/json-logic-js/LICENSE", "utf8");
const suiteLicense = await readFile("licenses/obsidian-latex-suite.txt", "utf8");
await build({
  entryPoints: ["src/main.js"],
  outfile: "main.js",
  bundle: true,
  platform: "node",
  format: "cjs",
  target: "es2020",
  external: ["obsidian", "@codemirror/*"],
  footer: {
    js:
      "/* Bundled json-logic-js\n" +
      license +
      "\nFormula templates and Tab conventions adapted from Obsidian LaTeX Suite\n" +
      suiteLicense +
      "*/",
  },
  banner: { js: "// Generated from src/ with npm run build. See LICENSE." },
});
