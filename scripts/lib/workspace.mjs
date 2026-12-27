import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const outRoot = join(root, "out");

export const SEMVER_RE =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

const CORE_ASSETS = [
  {
    from: "internal/core/src/lib/ui/assets/icon/merged.svg",
    to: "merged.svg",
  },
  {
    from: "internal/core/src/lib/utils/static-assets/fonts",
    to: "fonts",
  },
];

// Per-package publish settings. Packages without an entry get sensible defaults
// based on their directory name.
const PACKAGE_CONFIG = {
  "@mnm-dev/canvas-slides": {
    outDir: "canvas-slides",
    tagPrefix: "v",
    versionEnv: "CANVAS_SLIDES_VERSION",
    assets: CORE_ASSETS,
  },
  "@mlsmart/editor": {
    outDir: "editor",
    tagPrefix: "editor-v",
    versionEnv: "EDITOR_VERSION",
    assets: CORE_ASSETS,
  },
  "@mlsmart/whiteboard": {
    outDir: "whiteboard",
    tagPrefix: "whiteboard-v",
    versionEnv: "WHITEBOARD_VERSION",
    assets: CORE_ASSETS,
  },
};

export function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

export function getWorkspace() {
  const packages = [];
  const byName = new Map();

  for (const workspaceDir of ["packages", "internal"]) {
    const parent = join(root, workspaceDir);
    if (!existsSync(parent)) continue;

    for (const entry of readdirSync(parent, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const dir = join(parent, entry.name);
      const packageJsonPath = join(dir, "package.json");
      if (!existsSync(packageJsonPath)) continue;

      const pkg = readJson(packageJsonPath);
      const relDir = relative(root, dir).replaceAll("\\", "/");
      const info = {
        name: pkg.name,
        version: pkg.version,
        dir,
        relDir,
        pkg,
        config: PACKAGE_CONFIG[pkg.name] ?? {},
      };
      packages.push(info);
      byName.set(pkg.name, info);
    }
  }

  return { packages, byName };
}

export function resolvePackage(workspace, selector) {
  const normalized = selector.replaceAll("\\", "/").replace(/\/$/, "");
  const match = workspace.packages.find(
    (info) =>
      info.name === selector ||
      info.relDir === normalized ||
      info.relDir === `packages/${normalized}` ||
      info.relDir === `internal/${normalized}` ||
      info.name.split("/").pop() === normalized,
  );

  if (!match) {
    const available = workspace.packages.map((info) => info.name).join(", ");
    throw new Error(
      `Unknown package "${selector}". Available packages: ${available}`,
    );
  }

  return {
    ...match,
    pack: {
      outDir: match.config.outDir ?? match.name.split("/").pop(),
      tagPrefix: match.config.tagPrefix ?? `${match.name.split("/").pop()}-v`,
      assets: match.config.assets ?? [],
    },
  };
}

export function collectBundledWorkspacePackages(target, workspace) {
  const bundled = [];
  const visited = new Set([target.name]);

  function visit(info) {
    const dependencyNames = Object.keys({
      ...info.pkg.dependencies,
      ...info.pkg.devDependencies,
    });

    for (const dependencyName of dependencyNames) {
      const dependency = workspace.byName.get(dependencyName);
      if (!dependency || visited.has(dependencyName)) continue;
      visited.add(dependencyName);
      bundled.push(dependency);
      visit(dependency);
    }
  }

  visit(target);
  return bundled;
}

export function collectThirdPartyDependencies(target, bundled, workspace) {
  const dependencies = {};

  for (const info of [target, ...bundled]) {
    for (const [name, range] of Object.entries(info.pkg.dependencies ?? {})) {
      if (workspace.byName.has(name)) continue;
      dependencies[name] ??= range;
    }
  }

  return Object.fromEntries(
    Object.entries(dependencies).sort(([a], [b]) => a.localeCompare(b)),
  );
}

export function resolveVersion(pkg, config, args = [], env = process.env) {
  let version =
    env.PACKAGE_VERSION ??
    (config.versionEnv ? env[config.versionEnv] : undefined);

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--version") {
      version = args[++i];
    } else if (arg.startsWith("--version=")) {
      version = arg.slice("--version=".length);
    }
  }

  version = version ?? pkg.version;
  version = String(version).trim().replace(/^v/, "");

  if (!SEMVER_RE.test(version)) {
    throw new Error(
      `Invalid version "${version}". Expected a semver version like 1.2.3 or v1.2.3.`,
    );
  }

  return version;
}

export function nextVersion(current, input) {
  if (input === "patch" || input === "minor" || input === "major") {
    const [major, minor, patch] = current
      .split("-")[0]
      .split("+")[0]
      .split(".")
      .map(Number);
    if (input === "major") return `${major + 1}.0.0`;
    if (input === "minor") return `${major}.${minor + 1}.0`;
    return `${major}.${minor}.${patch + 1}`;
  }

  if (!SEMVER_RE.test(input)) {
    throw new Error(
      `Invalid version "${input}". Use patch, minor, major, or an explicit semver version.`,
    );
  }

  return input;
}
