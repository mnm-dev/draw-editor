import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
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
const outDir = join(root, "out");
const slidesDir = join(root, "packages", "canvas-slides");
const coreDir = join(root, "internal", "core");

const SEMVER_RE =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

function resolveVersion() {
  let version = process.env.CANVAS_SLIDES_VERSION;
  const args = process.argv.slice(2);

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--version") {
      version = args[++i];
    } else if (arg.startsWith("--version=")) {
      version = arg.slice("--version=".length);
    }
  }

  if (version !== undefined) {
    version = version.trim().replace(/^v/, "");
    if (!SEMVER_RE.test(version)) {
      throw new Error(
        `Invalid version "${version}". Expected a semver version like 1.2.3 or v1.2.3.`,
      );
    }
  }

  return version;
}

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

if (existsSync(outDir)) {
  for (const name of readdirSync(outDir)) {
    if (name.startsWith("mnm-dev-canvas-slides-") && name.endsWith(".tgz")) {
      rmSync(join(outDir, name), { force: true });
    }
  }
}

cpSync(join(slidesDir, "dist"), publishDir, { recursive: true });
cpSync(join(slidesDir, "README.md"), join(publishDir, "README.md"));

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
  // Internal packages declare their @draw-editor/* siblings in devDependencies
  // because those are bundled into the published artifact; follow both maps so
  // third-party packages imported by the bundled code are declared as dependencies.
  for (const dep of Object.keys({
    ...pkg.devDependencies,
    ...pkg.dependencies,
  })) {
    if (dep.startsWith("@draw-editor/")) visit(dep);
  }
  for (const [dep, range] of Object.entries(pkg.dependencies ?? {})) {
    if (!dep.startsWith("@draw-editor/")) dependencies[dep] ??= range;
  }
}

const slidesPkg = readPackage(slidesDir);
visit(slidesPkg.name);

// 4. Write clean manifest & pack
const versionOverride = resolveVersion();
const version = versionOverride ?? slidesPkg.version;

const manifest = {
  name: slidesPkg.name,
  version,
  type: "module",
  repository: {
    type: "git",
    url: "git+https://github.com/mnm-dev/draw-editor.git",
    directory: "packages/canvas-slides",
  },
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

const bundledJs = readFileSync(join(publishDir, "index.js"), "utf8");
const leaked = bundledJs.match(
  /(?:import|export)\s*(?:[^;'"]*from\s*)?\(?\s*['"]@draw-editor\/[^'"]+['"]/g,
);
if (leaked) {
  throw new Error(
    `dist/index.js still contains external @draw-editor imports:\n${[...new Set(leaked)].join("\n")}`,
  );
}

const packed = spawnSync("pnpm", ["pack", "--pack-destination", ".."], {
  cwd: publishDir,
  stdio: "inherit",
});
if (packed.status !== 0) process.exit(packed.status ?? 1);

const tarballName = `${slidesPkg.name.replace(/^@/, "").replace("/", "-")}-${version}.tgz`;
console.log(`Packed ${join(outDir, tarballName)}`);
