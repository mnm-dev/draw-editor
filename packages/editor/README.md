# @mlsmart/editor

Infinite-canvas editor built on `@draw-editor/core`, an internal fork of
[tldraw](https://tldraw.dev), with custom shapes, tools, and geometry
instruments included.

`@draw-editor/core` is not published to npm. It is a private fork of the
tldraw editor maintained for this project, and its API, shapes, and exports
track tldraw with project-specific modifications. Because it is an internal
fork of tldraw, its use and distribution remain subject to the upstream tldraw
license and terms.

The package bundles `@draw-editor/core` into the published output, so consumers
only need React and this package. Everything exported by `@draw-editor/core` is
also re-exported here.

Included custom features:

- **Shapes:** formula (KaTeX), function plot (Mafs + mathjs), compass arc
- **Tools:** formula, function plot, ruler, protractor, set square, compass
- **Instruments:** persisted ruler, protractor, set square, and compass overlays
  (`canvas-slides-instrument` custom records, so existing snapshots remain compatible)

## Installation

```bash
pnpm add @mlsmart/editor react react-dom
```

Peer dependencies: `react` and `react-dom` (`^18.2.0` or `^19.2.1`).

```tsx
"use client";

import { CanvasEditor } from "@mlsmart/editor";
import "@mlsmart/editor/styles.css";

export default function Page() {
  return (
    <main style={{ position: "fixed", inset: 0 }}>
      <CanvasEditor />
    </main>
  );
}
```

`@mlsmart/editor/styles.css` includes the core styles, KaTeX styles, and Mafs
styles needed by the custom shapes.

## `CanvasEditor`

`CanvasEditor` is a preconfigured `<Tldraw>` with the package's custom shape
utils, tools, instrument provider/store bridge/overlay, custom record schema,
and icons wired in. It accepts all normal tldraw props (`snapshot`, `onMount`,
`persistenceKey`, `hideUi`, etc.) plus extension props.

Host values are merged with the package defaults instead of replacing them:

- `shapeUtils`: package shape utils + host shape utils
- `tools`: package tool state nodes + host tools
- `records`: instrument record schema + host records
- `components`: host components + package `OnTheCanvas` overlay composition
- `overrides`: package tool registrations first, host overrides afterwards
- `assetUrls`: package custom icons + host asset URL overrides

```tsx
"use client";

import {
  CanvasEditor,
  type TLComponents,
  type TLUiOverrides,
} from "@mlsmart/editor";
import "@mlsmart/editor/styles.css";

const components: TLComponents = {
  // Your custom canvas content; the instruments overlay is still rendered.
  OnTheCanvas: MyCanvasContent,
};

const overrides: TLUiOverrides = {
  tools(editor, tools) {
    // Package tool items are already registered when this runs.
    // Customize/hide/reorder them here.
    delete tools["function-plot"];
    return tools;
  },
};

export function Board() {
  return (
    <CanvasEditor
      components={components}
      overrides={overrides}
      onMount={(editor) => {
        // editor is the normal tldraw Editor instance
      }}
    />
  );
}
```

Additional props:

- `readOnly?: boolean` — render the editor in read-only mode. Defaults to
  `false`.
- `showInstrumentsOnReadonly?: boolean` — keep instruments visible (but
  non-interactive) when the editor is read-only. Defaults to `false`.
- `children` — rendered inside the editor, same as `<Tldraw>`.

## Low-level composition

For full control, compose the pieces manually instead of using `CanvasEditor`:

```tsx
import {
  Tldraw,
  InstrumentsProvider,
  InstrumentsStoreBridge,
  InstrumentsOverlay,
  instrumentSchemaRecords,
  shapeUtils,
  tools,
  toolOverrides,
  customAssetUrls,
} from "@mlsmart/editor";

export function CustomEditor() {
  return (
    <InstrumentsProvider>
      <Tldraw
        shapeUtils={shapeUtils}
        tools={tools}
        records={instrumentSchemaRecords}
        assetUrls={customAssetUrls}
        overrides={[toolOverrides, myHostOverrides]}
        components={{
          OnTheCanvas: () => (
            <>
              <MyCanvasContent />
              <InstrumentsOverlay />
            </>
          ),
        }}
      >
        <InstrumentsStoreBridge />
      </Tldraw>
    </InstrumentsProvider>
  );
}
```

The raw re-export of `@draw-editor/core` is available from the package root
(`Tldraw`, `TldrawEditor`, `DefaultCanvas`, hooks, shape utils, etc.), so
consumers never need to import the private engine packages directly.

## Exports

High-level:

- `CanvasEditor`, `CanvasEditorProps`

Custom shapes:

- `shapeUtils`, `FormulaShapeUtil`, `FunctionPlotShapeUtil`, `CompassArcShapeUtil`
- `FormulaShape`, `FunctionPlotShape`, `CompassArcShape`, `PlotCurve`, `PlotPoint`

Custom tools:

- `tools`, `CUSTOM_TOOL_IDS`, `CustomToolId`
- `FormulaTool`, `FunctionPlotTool`, `RulerTool`, `ProtractorTool`, `SetSquareTool`, `CompassTool`
- `toolOverrides`, `applyCustomToolOverrides`, `toolRegistrations`

Instruments:

- `InstrumentsProvider`, `InstrumentsStoreBridge`, `InstrumentsOverlay`, `useInstruments`
- `instrumentSchemaRecords`, `instrumentRecordIds`, `INSTRUMENT_RECORD_TYPE`
- `createInstrumentRecord`, `isInstrumentRecord`
- `Ruler`, `Protractor`, `SetSquare`, `Compass`, `TempArcs`
- instrument state types (`RulerState`, `ProtractorState`, `SetSquareState`, `CompassState`, `TLInstrumentRecord`, etc.)

Assets and utilities:

- `customAssetUrls`, `icons`, `svgs`
- `PX_PER_CM`, `PX_PER_MM`, `TEMP_ARC_FADE_MS`
- `getShapeStrokeColor`, `startPageDrag`

Plus everything from `@draw-editor/core`.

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
