import {
  cpSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const internalDir = join(root, "internal");
const slidesDir = join(root, "packages", "canvas-slides");
const distDir = join(slidesDir, "dist");
const slidesTypesDir = join(slidesDir, "dist-types");

// Include 'core' alongside the other internal packages
const internalPackages = [
  "core",
  "driver",
  "editor",
  "state",
  "state-react",
  "store",
  "tlschema",
  "utils",
  "validate",
];

function copyDeclarations(from, to) {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const source = join(from, entry.name);
    const target = join(to, entry.name);
    if (entry.isDirectory()) {
      copyDeclarations(source, target);
      continue;
    }
    if (entry.isFile() && entry.name.endsWith(".d.ts")) {
      cpSync(source, target);
    }
  }
}

function rewriteSpecifiers(file) {
  const text = readFileSync(file, "utf8");
  const next = text.replace(
    /(['"])@draw-editor\/([a-z0-9-]+)\1/g,
    (match, quote, name) => {
      if (!internalPackages.includes(name)) return match;
      const target = join(distDir, "types", name, "index.d.ts");
      let specifier = relative(dirname(file), target).replaceAll("\\", "/");
      if (!specifier.startsWith(".")) specifier = `./${specifier}`;
      specifier = specifier.replace(/\.d\.ts$/, "");
      return `${quote}${specifier}${quote}`;
    },
  );
  if (next !== text) writeFileSync(file, next);
}

function walkDeclarations(dir, visit) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walkDeclarations(path, visit);
    else if (entry.isFile() && entry.name.endsWith(".d.ts")) visit(path);
  }
}

if (!statSync(slidesTypesDir, { throwIfNoEntry: false })?.isDirectory()) {
  throw new Error(
    "Missing packages/canvas-slides/dist-types. Run pnpm build:types first.",
  );
}

mkdirSync(distDir, { recursive: true });
copyDeclarations(slidesTypesDir, distDir);

const typesRoot = join(distDir, "types");
rmSync(typesRoot, { recursive: true, force: true });

for (const name of internalPackages) {
  // Check 'dist-types' for core (if unbuilt) or 'dist' for the rest
  const subFolder = name === "core" ? "dist-types" : "dist";
  const source = join(internalDir, name, subFolder);
  if (!statSync(source, { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error(`Missing ${source}. Run pnpm build:types first.`);
  }
  copyDeclarations(source, join(typesRoot, name));
}

walkDeclarations(distDir, rewriteSpecifiers);

const leftover = [];
walkDeclarations(distDir, (file) => {
  const text = readFileSync(file, "utf8");
  if (/(?:from|import)\s*\(?\s*['"]@draw-editor\//.test(text))
    leftover.push(relative(distDir, file));
});
if (leftover.length > 0) {
  throw new Error(
    `Declaration files still import @draw-editor/*:\n${leftover.join("\n")}`,
  );
}
