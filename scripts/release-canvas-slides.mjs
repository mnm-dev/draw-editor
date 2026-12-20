import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const packagePath = join(root, "packages", "canvas-slides", "package.json");
const SEMVER_RE =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

function run(command, args, opts = {}) {
  const res = spawnSync(command, args, {
    cwd: root,
    stdio: "inherit",
    ...opts,
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

function nextVersion(current, input) {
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

  const version = input.replace(/^v/, "");
  if (!SEMVER_RE.test(version)) {
    throw new Error(
      `Invalid version "${input}". Use patch, minor, major, or an explicit semver version.`,
    );
  }
  return version;
}

const input = process.argv[2];
if (!input || input === "--help" || input === "-h") {
  console.log("Usage: pnpm release:canvas-slides <patch|minor|major|version>");
  process.exit(input ? 0 : 1);
}

const status = spawnSync("git", ["status", "--porcelain"], {
  cwd: root,
  encoding: "utf8",
});
if (status.status !== 0) process.exit(status.status ?? 1);
if (status.stdout.trim()) {
  console.error("Working tree is not clean. Commit or stash changes first.");
  process.exit(1);
}

const pkg = JSON.parse(readFileSync(packagePath, "utf8"));
if (!SEMVER_RE.test(pkg.version)) {
  console.error(`Invalid current version in package.json: ${pkg.version}`);
  process.exit(1);
}

const version = nextVersion(pkg.version, input);
const tag = `v${version}`;

const existingTag = spawnSync("git", ["tag", "--list", tag], {
  cwd: root,
  encoding: "utf8",
});
if (existingTag.stdout.trim()) {
  console.error(`Tag ${tag} already exists.`);
  process.exit(1);
}

pkg.version = version;
writeFileSync(packagePath, JSON.stringify(pkg, null, 2) + "\n");

run("git", ["add", "packages/canvas-slides/package.json"]);
run("git", ["commit", "-m", `chore(canvas-slides): release ${tag}`]);
run("git", ["tag", tag]);
run("git", ["push"]);
run("git", ["push", "origin", tag]);

console.log(`Released ${pkg.name}@${version} (${tag})`);
