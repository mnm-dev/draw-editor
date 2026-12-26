import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { bundleCss } from "./lib/css.mjs";
import { assembleTypes } from "./lib/types.mjs";
import {
  collectBundledWorkspacePackages,
  collectThirdPartyDependencies,
  getWorkspace,
  outRoot,
  resolvePackage,
  resolveVersion,
  root,
} from "./lib/workspace.mjs";

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: "inherit",
    ...options,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function parseArgs(argv) {
  const args = [...argv];
  let selector;
  const versionArgs = [];
  let skipBuild = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === "--help" || arg === "-h") {
      console.log(
        "Usage: pnpm pack:pkg <package-name-or-path> [--version X.Y.Z] [--skip-build]",
      );
      process.exit(0);
    }
    if (arg === "--skip-build") {
      skipBuild = true;
      continue;
    }
    if (arg === "--version") {
      if (i + 1 >= args.length) {
        throw new Error("--version requires a value.");
      }
      versionArgs.push(arg, args[++i]);
      continue;
    }
    if (arg.startsWith("--version=")) {
      versionArgs.push(arg);
      continue;
    }
    if (!selector && !arg.startsWith("-")) {
      selector = arg;
      continue;
    }

    console.error(`Unknown argument: ${arg}`);
    process.exit(1);
  }

  if (!selector) {
    console.error(
      "Usage: pnpm pack:pkg <package-name-or-path> [--version X.Y.Z] [--skip-build]",
    );
    process.exit(1);
  }

  return { selector, versionArgs, skipBuild };
}

function importSpecifiers(code) {
  const specifiers = new Set();
  const patterns = [
    // import ... from "..."
    /(?:^|[;}\n])\s*import\b[^;]*?\bfrom\s*(["'])([^"']+)\1/g,
    // import "..." (side effects)
    /(?:^|[;}\n])\s*import\s*(["'])([^"']+)\1/g,
    // export ... from "..."
    /(?:^|[;}\n])\s*export\b[^;]*?\bfrom\s*(["'])([^"']+)\1/g,
  ];

  for (const pattern of patterns) {
    for (const match of code.matchAll(pattern)) {
      specifiers.add(match[2]);
    }
  }

  return specifiers;
}

function packageBaseName(specifier) {
  if (specifier.startsWith("@")) {
    return specifier.split("/").slice(0, 2).join("/");
  }
  return specifier.split("/")[0];
}

function writeManifest(target, version, dependencies, hasCss) {
  const manifest = {
    name: target.name,
    version,
    ...(target.pkg.description ? { description: target.pkg.description } : {}),
    type: target.pkg.type ?? "module",
    repository: {
      type: "git",
      url: "git+https://github.com/mnm-dev/draw-editor.git",
      directory: target.relDir,
    },
    ...(target.pkg.license ? { license: target.pkg.license } : {}),
    exports: target.config.exports ?? {
      ".": {
        types: "./index.d.ts",
        import: "./index.js",
      },
      ...(hasCss ? { "./styles.css": "./styles.css" } : {}),
    },
    sideEffects: ["*.css"],
    peerDependencies: target.pkg.peerDependencies ?? {
      react: "^18.18.0 || ^19.0.0",
      "react-dom": "^18.18.0 || ^19.0.0",
    },
    dependencies,
  };

  writeFileSync(
    join(outRoot, target.pack.outDir, "package.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );

  return manifest;
}

function copyAssets(target, publishDir) {
  for (const asset of target.pack.assets) {
    const source = resolve(root, asset.from);
    const destination = resolve(publishDir, asset.to);

    if (!existsSync(source)) {
      throw new Error(`Missing asset ${asset.from} for ${target.name}`);
    }

    mkdirSync(dirname(destination), { recursive: true });
    if (statSync(source).isDirectory()) {
      mkdirSync(destination, { recursive: true });
      cpSync(source, destination, { recursive: true });
    } else {
      cpSync(source, destination);
    }
  }
}

function validateBundle(target, publishDir, manifest, dependencies, workspace) {
  const jsPath = join(publishDir, "index.js");
  const js = readFileSync(jsPath, "utf8");
  const specifiers = importSpecifiers(js);

  const leakedWorkspaceImports = [...specifiers].filter((specifier) =>
    [...workspace.byName.keys()].some(
      (name) => specifier === name || specifier.startsWith(`${name}/`),
    ),
  );

  if (leakedWorkspaceImports.length > 0) {
    throw new Error(
      `Bundled JS still imports workspace packages:\n${leakedWorkspaceImports.join("\n")}`,
    );
  }

  const declared = new Set([
    ...Object.keys(dependencies),
    ...Object.keys(manifest.peerDependencies ?? {}),
  ]);
  const missingDependencies = new Set();

  for (const specifier of specifiers) {
    if (
      specifier.startsWith(".") ||
      specifier.startsWith("/") ||
      specifier.startsWith("node:")
    ) {
      continue;
    }
    const base = packageBaseName(specifier);
    if (!declared.has(base)) missingDependencies.add(base);
  }

  if (missingDependencies.size > 0) {
    throw new Error(
      `Bundled JS imports undeclared dependencies:\n${[...missingDependencies]
        .sort()
        .join("\n")}`,
    );
  }
}

function removeOldTarballs(target) {
  if (!existsSync(outRoot)) return;
  const prefix = `${target.name.replace(/^@/, "").replaceAll("/", "-")}-`;
  for (const name of readdirSync(outRoot)) {
    if (name.startsWith(prefix) && name.endsWith(".tgz")) {
      rmSync(join(outRoot, name), { force: true });
    }
  }
}

const { selector, versionArgs, skipBuild } = parseArgs(process.argv.slice(2));
const workspace = getWorkspace();
const target = resolvePackage(workspace, selector);
const bundled = collectBundledWorkspacePackages(target, workspace);
const version = resolveVersion(target.pkg, target.config, versionArgs);

// 1. Build declarations for the target and its private workspace dependencies,
// bundle the package, then gather their declarations.
if (!skipBuild) {
  const filters = [target, ...bundled].flatMap((info) => [
    "--filter",
    info.name,
  ]);
  run("pnpm", ["-r", ...filters, "build:types"]);
  run("pnpm", ["--filter", target.name, "exec", "tsup"]);
}
assembleTypes(target, workspace);

// 2. Prepare clean publish directory.
const publishDir = join(outRoot, target.pack.outDir);
rmSync(publishDir, { recursive: true, force: true });
mkdirSync(publishDir, { recursive: true });
removeOldTarballs(target);

cpSync(join(target.dir, "dist"), publishDir, { recursive: true });

const readmePath = join(target.dir, "README.md");
if (existsSync(readmePath)) {
  cpSync(readmePath, join(publishDir, "README.md"));
}

// 3. Bundle CSS (inlining workspace @imports) and copy static assets.
const cssEntry = join(target.dir, "styles.css");
const hasCss = existsSync(cssEntry);
if (hasCss) {
  writeFileSync(join(publishDir, "styles.css"), bundleCss(cssEntry, workspace));
  writeFileSync(join(publishDir, "styles.css.d.ts"), "export {};\n");
}
copyAssets(target, publishDir);

// 4. Build clean publish manifest.
const dependencies = collectThirdPartyDependencies(
  target,
  bundled,
  workspace,
);
const manifest = writeManifest(target, version, dependencies, hasCss);

// 5. Validate the bundle and pack.
validateBundle(target, publishDir, manifest, dependencies, workspace);

run("pnpm", ["pack", "--pack-destination", ".."], { cwd: publishDir });

const tarballName = `${target.name
  .replace(/^@/, "")
  .replaceAll("/", "-")}-${version}.tgz`;
const tarballPath = join(outRoot, tarballName);
if (!existsSync(tarballPath)) {
  throw new Error(`Expected tarball ${tarballPath} was not created.`);
}

console.log(
  `Packed ${target.name}@${version} -> ${relative(root, tarballPath)}`,
);
