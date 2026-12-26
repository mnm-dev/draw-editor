# @mlsmart/editor

Generic infinite-canvas editor for **mlsmart.academy**.

This package exports `@draw-editor/core` as-is: the complete editor, default
shapes and tools, actions, and UI components. The private workspace engine
packages are bundled into the published package.

## Installation

```bash
pnpm add @mlsmart/editor react react-dom
```

Peer dependencies: `react` and `react-dom` (`^18.2.0` or `^19.2.1`).

## Usage

```tsx
"use client";

import { Tldraw } from "@mlsmart/editor";
import "@mlsmart/editor/styles.css";

export default function Page() {
  return (
    <main style={{ position: "fixed", inset: 0 }}>
      <Tldraw />
    </main>
  );
}
```

Everything exported by `@draw-editor/core` is also exported here, including
low-level primitives such as `TldrawEditor`, `DefaultCanvas`, hooks, shape
utils, and tools for building custom editor surfaces.

## Local builds

```bash
pnpm --filter @mlsmart/editor typecheck
pnpm pack:editor
```

`pnpm pack:editor` builds the package into `out/editor/` and creates a tarball
in `out/`.

## Releasing

```bash
pnpm release:editor patch
```

The release script bumps the version, commits, tags it as `editor-vX.Y.Z`, and
pushes the commit and tag. The tag triggers the publish workflow.
