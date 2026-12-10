import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const publishDir = join(root, "out", "canvas-slides");
const slidesDir = join(root, "packages", "canvas-slides");
const coreDir = join(root, "internal", "core");

// 1. Build types across workspace & bundle canvas-slides
for (const cmd of [
  ["pnpm", ["build:types"]],
  ["pnpm", ["--filter", "@mnm-dev/canvas-slides", "exec", "tsup"]], // Use your exact package name
  ["node", ["scripts/assemble-types.mjs"]],
]) {
  const res = spawnSync(cmd[0], cmd[1], { cwd: root, stdio: "inherit" });
  if (res.status !== 0) process.exit(res.status ?? 1);
}

// 2. Prepare clean publish directory
rmSync(publishDir, { recursive: true, force: true });
mkdirSync(publishDir, { recursive: true });

cpSync(join(slidesDir, "dist"), publishDir, { recursive: true });

// build css
const rawCss = readFileSync(join(slidesDir, "styles.css"), "utf8");
const coreCss = readFileSync(join(coreDir, "styles.css"), "utf8");

const bundledCss = rawCss.replace(
  /@import\s+['"]@draw-editor\/core\/styles\.css['"];?\s*/g,
  `${coreCss}\n`,
);

writeFileSync(join(publishDir, "styles.css"), bundledCss);

// Copy static assets needed by @draw-editor/core UI if not bundled
cpSync(
  join(coreDir, "src/lib/ui/assets/icon/merged.svg"),
  join(publishDir, "merged.svg"),
);
cpSync(
  join(coreDir, "src/lib/utils/static-assets/fonts"),
  join(publishDir, "fonts"),
  { recursive: true },
);
writeFileSync(join(publishDir, "styles.css.d.ts"), "export {}\n");

// 3. Crawl third-party dependencies from canvas-slides + internal/*
const dependencies = {};
const seen = new Set();
const workspaceDirs = [
  ...readdirSync(join(root, "packages"), { withFileTypes: true }).map((e) =>
    join(root, "packages", e.name),
  ),
  ...readdirSync(join(root, "internal"), { withFileTypes: true }).map((e) =>
    join(root, "internal", e.name),
  ),
];

function readPackage(dir) {
  return JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
}

function visit(name) {
  if (seen.has(name)) return;
  seen.add(name);
  const dir = workspaceDirs.find((d) => {
    try {
      return readPackage(d).name === name;
    } catch {
      return false;
    }
  });
  if (!dir) throw new Error(`No workspace package named ${name}`);

  const pkg = readPackage(dir);
  for (const [dep, range] of Object.entries(pkg.dependencies ?? {})) {
    if (dep.startsWith("@draw-editor/")) {
      visit(dep);
    } else {
      dependencies[dep] ??= range;
    }
  }
}

const slidesPkg = readPackage(slidesDir);
visit(slidesPkg.name);

// 4. Write clean manifest & pack
const manifest = {
  name: slidesPkg.name,
  version: slidesPkg.version,
  type: "module",
  files: [
    "index.js",
    "index.d.ts",
    "lib",
    "types",
    "fonts",
    "styles.css",
    "styles.css.d.ts",
    "merged.svg",
  ],
  exports: {
    ".": {
      types: "./index.d.ts",
      import: "./index.js",
    },
    "./styles.css": "./styles.css",
  },
  sideEffects: ["*.css"],
  peerDependencies: slidesPkg.peerDependencies ?? {
    react: "^18.2.0 || ^19.2.1",
    "react-dom": "^18.2.0 || ^19.2.1",
  },
  dependencies: Object.fromEntries(
    Object.entries(dependencies).sort(([a], [b]) => a.localeCompare(b)),
  ),
};

writeFileSync(
  join(publishDir, "package.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);

const packed = spawnSync("pnpm", ["pack", "--pack-destination", ".."], {
  cwd: publishDir,
  stdio: "inherit",
});
if (packed.status !== 0) process.exit(packed.status ?? 1);
