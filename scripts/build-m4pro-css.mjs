import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";
import tailwindcss from "@tailwindcss/postcss";

const rootDir = process.cwd();
const inputPath = path.join(rootDir, "src", "styles", "m4pro.input.css");
const outputPath = path.join(rootDir, "public", "m4pro", "m4pro.css");

const css = fs.readFileSync(inputPath, "utf8");
const result = await postcss([tailwindcss({ optimize: { minify: true } })]).process(css, {
  from: inputPath,
  to: outputPath,
});

fs.writeFileSync(outputPath, result.css, "utf8");
const kb = (Buffer.byteLength(result.css, "utf8") / 1024).toFixed(1);
console.log(`Built ${path.relative(rootDir, outputPath)} (${kb} KB)`);
