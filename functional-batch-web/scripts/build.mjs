import { build } from "esbuild";
import { mkdir, cp, copyFile } from "node:fs/promises";
await mkdir("dist", { recursive: true });
await build({
  entryPoints: ["app.js"],
  bundle: true,
  minify: true,
  sourcemap: false,
  outfile: "dist/app.js",
  format: "esm",
  target: ["es2022"],
});
for (const file of ["index.html", "style.css", "seed-batches.json"])
  await copyFile(file, `dist/${file}`);
await cp("assets", "dist/assets", { recursive: true });
console.log("Production build ready in dist/");
