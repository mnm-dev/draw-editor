# @mlsmart/whiteboard

Host-facing whiteboard package for **mlsmart.academy**.

> Status: scaffold only. The package exports a placeholder until the custom
> whiteboard experience is implemented.

## Installation

```bash
pnpm add @mlsmart/whiteboard react react-dom
```

Peer dependencies: `react` and `react-dom` (`^18.2.0` or `^19.2.1`).

## Usage

```tsx
import {
  WHITEBOARD_PACKAGE_NAME,
  WHITEBOARD_PLACEHOLDER,
} from "@mlsmart/whiteboard";

console.log(WHITEBOARD_PACKAGE_NAME, WHITEBOARD_PLACEHOLDER);
```

## Local builds

```bash
pnpm --filter @mlsmart/whiteboard typecheck
pnpm pack:whiteboard
```

`pnpm pack:whiteboard` builds the package into `out/whiteboard/` and creates a
tarball in `out/`.

## Releasing

```bash
pnpm release:whiteboard patch
```

The release script bumps the version, commits, tags it as
`whiteboard-vX.Y.Z`, and pushes the commit and tag. The tag triggers the
publish workflow.
