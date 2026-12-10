import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  target: "es2022",
  platform: "browser",
  sourcemap: true,
  clean: true,
  splitting: false,
  banner: { js: '"use client";' },
  noExternal: [/^@draw-editor\//],
  dts: false,
  esbuildOptions: (options) => {
    options.packages = "external";
  },
  loader: {
    ".png": "dataurl",
    ".woff2": "file",
    ".svg": "file",
  },
  minify: true,
  minifyIdentifiers: true,
  minifySyntax: true,
  minifyWhitespace: true,
});
