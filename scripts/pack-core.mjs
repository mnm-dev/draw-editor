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
const publishDir = join(root, "out", "core");
const internalDir = join(root, "internal");
const coreDir = join(internalDir, "core");

const types = spawnSync("pnpm", ["build:types"], {
  cwd: root,
  stdio: "inherit",
});
if (types.status !== 0) process.exit(types.status ?? 1);

const build = spawnSync(
  "pnpm",
  ["--filter", "@draw-editor/core", "exec", "tsup"],
  {
    cwd: root,
    stdio: "inherit",
  },
);
if (build.status !== 0) process.exit(build.status ?? 1);

const assemble = spawnSync("node", ["scripts/assemble-types.mjs"], {
  cwd: root,
  stdio: "inherit",
});
if (assemble.status !== 0) process.exit(assemble.status ?? 1);

mkdirSync(publishDir, { recursive: true });
for (const name of readdirSync(publishDir)) {
  if (name.endsWith(".tgz")) rmSync(join(publishDir, name));
}

for (const file of readdirSync(join(coreDir, "dist"))) {
  cpSync(join(coreDir, "dist", file), join(publishDir, file), {
    recursive: true,
  });
}
cpSync(join(coreDir, "styles.css"), join(publishDir, "styles.css"));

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

const dependencies = {};
const seen = new Set();

function readPackage(dir) {
  return JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
}

function visit(name) {
  if (seen.has(name)) return;
  seen.add(name);
  const dir = readdirSync(internalDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(internalDir, entry.name))
    .find((entry) => readPackage(entry).name === name);
  if (!dir) throw new Error(`No workspace package named ${name}`);

  const pkg = readPackage(dir);
  for (const [dep, range] of Object.entries(pkg.dependencies ?? {})) {
    if (dep.startsWith("@draw-editor/")) continue;
    dependencies[dep] ??= range;
  }
  for (const dep of Object.keys(pkg.dependencies ?? {})) {
    if (dep.startsWith("@draw-editor/")) visit(dep);
  }
}

visit("@draw-editor/core");

const manifest = {
  name: "@draw-editor/core",
  version: "1.0.0",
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
  peerDependencies: {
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

const packed = spawnSync("pnpm", ["pack"], {
  cwd: publishDir,
  stdio: "inherit",
});
if (packed.status !== 0) process.exit(packed.status ?? 1);
