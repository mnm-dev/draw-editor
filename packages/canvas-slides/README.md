# @mnm-dev/canvas-slides

A slide-based whiteboard editor built on a customized tldraw workspace, with geometry instruments (ruler, protractor, set square, compass), math shapes, presentation mode, and PDF export.

## Installation

```bash
pnpm add @mnm-dev/canvas-slides react react-dom
```

Peer dependencies: `react` and `react-dom` (`^18.2.0` or `^19.2.1`).

## Usage

```tsx
"use client";

import Editor from "@mnm-dev/canvas-slides";
import "@mnm-dev/canvas-slides/styles.css";

export default function Page() {
  return (
    <main className="h-screen w-full">
      <Editor />
    </main>
  );
}
```

### Persistence and realtime sync

Pass a saved document snapshot and listen for document changes:

```tsx
"use client";

import { useState } from "react";
import Editor, {
  type TLEditorSnapshot,
  type TLStoreSnapshot,
} from "@mnm-dev/canvas-slides";
import "@mnm-dev/canvas-slides/styles.css";

export function Board({
  initialDocument,
  onDocumentChange,
}: {
  initialDocument: TLStoreSnapshot | null;
  onDocumentChange: (snapshot: TLEditorSnapshot["document"]) => void;
}) {
  return (
    <Editor
      snapshot={initialDocument}
      onMount={(editor) => {
        // Save the document, including synced geometry instrument state.
        const save = () => onDocumentChange(editor.getSnapshot().document);
        // call save() on a flush/debounce
        void save;
      }}
      onChange={(entry) => {
        // entry.changes contains document-scoped store changes,
        // including geometry instrument records.
        console.log(entry.changes);
      }}
    />
  );
}
```

### Kahoot challenges

Kahoot join links and self-paced challenge links are supported out of the box. Paste a link such as `https://kahoot.it/?pin=544589&refer_method=link` directly onto a slide, use the Kahoot button next to the slide background button, or choose **Insert embed…** from the menu and pick **Kahoot!**. In the Kahoot popover you can also enter just the numeric game PIN.

- **Moderators** see the in-slide Kahoot iframe with **Change PIN** / **Edit link**, **Host ↗** (opens `create.kahoot.it` in a new tab), and **Open in Kahoot ↗** actions. Updating a PIN or link updates the existing embed in place and broadcasts as a normal document change.
- **Read-only participants** see a Kahoot join card with the game PIN (or challenge info) and an **Open in Kahoot ↗** button; the iframe is not rendered for them.
- Live game PINs change every session, so use a self-paced `/challenge/...` or `/solo/...` link for slides you reuse across meetings, or update the PIN in place before class.
- Kahoot embeds are shown as a branded placeholder card in PDF exports.

For realtime collaboration, relay document-scoped `onChange` diffs (or persist `editor.getSnapshot().document` and load it through `snapshot`). Geometry instrument state is stored in document-scoped custom records, so it is included in snapshots and document changes automatically.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `snapshot` | `TLEditorSnapshot \| TLStoreSnapshot \| null` | Initial document snapshot. |
| `onMount` | `(editor: Editor) => void` | Called after mount and after the initial snapshot is loaded. |
| `onChange` | `(entry: HistoryEntry<TLRecord>) => void` | Called for user document changes. |
| `onPageChange` | `(pageId: TLPageId) => void` | Called when the current page changes. |
| `readOnly` | `boolean` | Disables editing; geometry instruments remain visible and are not interactive. |
| `persistanceKey` | `string` | Optional local persistence key. |
| `className` | `string` | Class name for the editor container. |
| `assetStore` | `TLAssetStore` | Custom asset upload/resolve store. |
| `maxPages` | `number` | Maximum number of slides/pages. |
| `fallback` | `ReactNode` | Suspense fallback while the editor loads. |
| `brand` | `{ icon?, logo?, watermark? }` | Custom brand components. |
| `config` | `{ allowGeneratePDF?, allowPresentSlides?, showInstrumentsOnReadonly?, topPannelComponent?, slideBackground? }` | Optional editor UI configuration. `slideBackground` sets the default slide background (`"plain"`, `"ruled"`, `"grid"`, `"columns"`, `"dots"`). Users can also change the background per slide from the slide background menu next to the add-slide button. |

## Exports

```ts
import Editor, {
  type EditorProps,
  type CanvasSildesProps,
  type Editor as EditorInstance,
  type TLEditorSnapshot,
  type TLStoreSnapshot,
  type TLAsset,
  type HistoryEntry,
  type TLPageId,
  type TLRecord,
} from "@mnm-dev/canvas-slides";
```
