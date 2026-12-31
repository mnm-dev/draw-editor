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
import { dirname, join, relative } from "node:path";
import { collectBundledWorkspacePackages } from "./workspace.mjs";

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

function walkDeclarations(dir, visit) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walkDeclarations(path, visit);
    else if (entry.isFile() && entry.name.endsWith(".d.ts")) visit(path);
  }
}

function rewriteSpecifiers(file, distDir, packageNames) {
  const text = readFileSync(file, "utf8");
  const next = text.replace(
    /((?:from|import|require|declare\s+module)\s*\(?\s*)(['"])([^'"]+)\2/g,
    (match, prefix, quote, specifier) => {
      const workspaceName = [...packageNames].find(
        (name) => specifier === name || specifier.startsWith(`${name}/`),
      );
      if (!workspaceName) return match;

      const subpath = specifier.slice(workspaceName.length).replace(/^\//, "");
      const packageTypesDir = join(
        distDir,
        "types",
        ...workspaceName.split("/"),
      );
      const base = subpath ? join(packageTypesDir, subpath) : packageTypesDir;
      let targetFile = subpath
        ? `${base}.d.ts`
        : join(packageTypesDir, "index.d.ts");

      if (subpath && !existsSync(targetFile) && existsSync(join(base, "index.d.ts"))) {
        targetFile = join(base, "index.d.ts");
      }

      let rewritten = relative(dirname(file), targetFile).replaceAll("\\", "/");
      if (!rewritten.startsWith(".")) rewritten = `./${rewritten}`;
      rewritten = rewritten.replace(/\.d\.ts$/, "");
      return `${prefix}${quote}${rewritten}${quote}`;
    },
  );

  if (next !== text) writeFileSync(file, next);
}

export function assembleTypes(target, workspace) {
  const distDir = join(target.dir, "dist");
  const targetTypesDir = join(target.dir, "dist-types");

  if (!statSync(targetTypesDir, { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error(
      `Missing ${target.relDir}/dist-types. Run the root build:types script first.`,
    );
  }

  mkdirSync(distDir, { recursive: true });
  copyDeclarations(targetTypesDir, distDir);

  const typesRoot = join(distDir, "types");
  rmSync(typesRoot, { recursive: true, force: true });

  const bundled = collectBundledWorkspacePackages(target, workspace);
  const bundledNames = new Set(bundled.map((info) => info.name));

  for (const info of bundled) {
    const generatedTypesDir = join(info.dir, "dist-types");
    const builtTypesDir = join(info.dir, "dist");
    const source = existsSync(generatedTypesDir)
      ? generatedTypesDir
      : builtTypesDir;

    if (!statSync(source, { throwIfNoEntry: false })?.isDirectory()) {
      throw new Error(
        `Missing type declarations for ${info.name} (looked in ${info.relDir}/dist-types and ${info.relDir}/dist). Run the root build:types script first.`,
      );
    }

    copyDeclarations(source, join(typesRoot, ...info.name.split("/")));
  }

  walkDeclarations(distDir, (file) => {
    rewriteSpecifiers(file, distDir, bundledNames);
  });

  const leftovers = [];
  walkDeclarations(distDir, (file) => {
    const text = readFileSync(file, "utf8");
    for (const name of bundledNames) {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = new RegExp(
        `(?:from|import|require)\\s*\\(?\\s*['"]${escaped}(?:['"/])`,
      );
      if (pattern.test(text)) leftovers.push(relative(distDir, file));
    }
  });

  if (leftovers.length > 0) {
    throw new Error(
      `Declaration files still import private workspace packages:\n${[
        ...new Set(leftovers),
      ].join("\n")}`,
    );
  }
}
