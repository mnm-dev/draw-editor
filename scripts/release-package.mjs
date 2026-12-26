import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { basename, join, relative } from "node:path";
import {
  getWorkspace,
  nextVersion,
  resolvePackage,
  root,
  SEMVER_RE,
} from "./lib/workspace.mjs";

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: "inherit",
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

const args = process.argv.slice(2);
if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
  console.log(
    "Usage: pnpm release:pkg <package-name-or-path> <patch|minor|major|version>",
  );
  process.exit(args.length === 0 ? 1 : 0);
}

if (args.length !== 2) {
  console.error(
    "Usage: pnpm release:pkg <package-name-or-path> <patch|minor|major|version>",
  );
  process.exit(1);
}

const [selector, bump] = args;
const workspace = getWorkspace();
const target = resolvePackage(workspace, selector);

const status = spawnSync("git", ["status", "--porcelain"], {
  cwd: root,
  encoding: "utf8",
});
if (status.status !== 0) process.exit(status.status ?? 1);
if (status.stdout.trim()) {
  console.error("Working tree is not clean. Commit or stash changes first.");
  process.exit(1);
}

const packagePath = join(target.dir, "package.json");
const pkg = JSON.parse(readFileSync(packagePath, "utf8"));
if (!SEMVER_RE.test(pkg.version)) {
  console.error(`Invalid current version in ${target.relDir}/package.json: ${pkg.version}`);
  process.exit(1);
}

const version = nextVersion(pkg.version, bump);
const tag = `${target.pack.tagPrefix}${version}`;

const existingTag = spawnSync("git", ["tag", "--list", tag], {
  cwd: root,
  encoding: "utf8",
});
if (existingTag.stdout.trim()) {
  console.error(`Tag ${tag} already exists.`);
  process.exit(1);
}

pkg.version = version;
writeFileSync(packagePath, `${JSON.stringify(pkg, null, 2)}\n`);

const shortName = target.config.shortName ?? basename(target.dir);
run("git", ["add", relative(root, packagePath)]);
run("git", ["commit", "-m", `chore(${shortName}): release ${tag}`]);
run("git", ["tag", tag]);
run("git", ["push"]);
run("git", ["push", "origin", tag]);

console.log(`Released ${target.name}@${version} (${tag})`);
