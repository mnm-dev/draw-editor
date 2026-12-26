import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

function resolveWorkspaceCss(specifier, workspace) {
  for (const [name, info] of workspace.byName) {
    if (specifier !== name && !specifier.startsWith(`${name}/`)) continue;

    const subpath = specifier.slice(name.length);
    const exportKey = `.${subpath || "/styles.css"}`;
    const exported = info.pkg.exports?.[exportKey];
    const target =
      typeof exported === "string"
        ? exported
        : exported?.import ?? exported?.default ?? exported?.style;

    if (target) {
      const file = resolve(info.dir, target);
      if (!existsSync(file)) {
        throw new Error(
          `CSS export ${specifier} points to missing file ${file}`,
        );
      }
      return { file, info };
    }

    if (!subpath && info.pkg.style) {
      const file = resolve(info.dir, info.pkg.style);
      if (!existsSync(file)) {
        throw new Error(
          `Style file for ${name} is missing at ${file}`,
        );
      }
      return { file, info };
    }

    throw new Error(
      `Could not resolve CSS import "${specifier}" for workspace package ${name}.`,
    );
  }

  return null;
}

function inlineCss(file, workspace, stack) {
  if (stack.has(file)) {
    throw new Error(`Circular CSS import detected at ${file}`);
  }
  const nextStack = new Set(stack);
  nextStack.add(file);

  const css = readFileSync(file, "utf8");
  return css.replace(
    /@import\s+(?:url\(\s*)?(["'])([^"']+)\1\s*\)?\s*([^;]*);?/g,
    (match, quote, specifier, media) => {
      let targetFile;
      if (specifier.startsWith(".")) {
        targetFile = resolve(dirname(file), specifier);
      } else {
        targetFile = resolveWorkspaceCss(specifier, workspace)?.file;
      }

      if (!targetFile) return match;
      const inlined = inlineCss(targetFile, workspace, nextStack);
      const trimmedMedia = media.trim();
      return trimmedMedia
        ? `@media ${trimmedMedia} {\n${inlined}\n}`
        : inlined;
    },
  );
}

export function bundleCss(entryFile, workspace) {
  return inlineCss(entryFile, workspace, new Set());
}
