# @mlsmart/whiteboard

Host-facing whiteboard package for **mlsmart.academy**.

> Status: scaffold only. No editor, activities or host integrations have been
> moved here yet.

## Planned layout

```
src/
  editor/       Whiteboard + slide editor surface and primary-school UI
  classroom/    Primary-school templates, instruments and classroom tools
  activities/   Activity cards and launcher UI for the gamified experience
  index.ts      Public package entry point
```

The gamified runtime, session state and student results stay in the host app.
This package only holds the client-side whiteboard experience and the
adapters/props it needs from the host.

## Scripts

```bash
pnpm --filter @mlsmart/whiteboard typecheck
pnpm --filter @mlsmart/whiteboard build:types
```

Bundling uses `tsup.config.ts`, matching `@mnm-dev/canvas-slides`.
