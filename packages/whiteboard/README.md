# @mlsmart/whiteboard

Padlet-style slide whiteboard for **mlsmart.academy**.

A 16:9 slide whiteboard built on `@draw-editor/core` (tldraw): the infinite
canvas engine, a slide rail, a tool rail, a top menu and a context menu. The
default tldraw UI is hidden (`hideUi`) and replaced with an in-package chrome
built with shadcn/ui and Tailwind CSS. It is a mutation of the Padlet.com
whiteboard: slides instead of posts, fixed 1920×1080 pages, a locked camera fit,
and a vertical slide-transition rail.

The private `@draw-editor/core` engine is bundled into the published output, so
you only need React and this package.

## Installation

```bash
pnpm add @mlsmart/whiteboard react react-dom
```

Peer dependencies: `react` and `react-dom` (`^18.2.0 || ^19.2.1`).

### Tailwind setup

The chrome is styled with Tailwind CSS v4 utilities and shadcn/ui components.
Like shadcn, the package ships source and lets *your* Tailwind generate the CSS.
Add the package to your Tailwind v4 sources and import the package stylesheet:

```css
/* app/globals.css */
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@source "node_modules/@mlsmart/whiteboard";
```

Your theme tokens (`--background`, `--popover`, `--muted-foreground`, …) drive
the package chrome, so it matches your app's shadcn theme automatically.

## Usage

The default export is a client component (with `"use client"`) wrapped in
`React.lazy`, so you can import it directly from a Server Component:

```tsx
// app/page.tsx (server component)
import Whiteboard from "@mlsmart/whiteboard";
import "@mlsmart/whiteboard/styles.css";

export default function Page() {
  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <Whiteboard />
    </main>
  );
}
```

Read-only mode:

```tsx
<Whiteboard readOnly />
```

## Custom components (branding)

The whiteboard keeps its own chrome internally; the host app customises it by
supplying brand components. All slots default to `null` (nothing is rendered).
Pass them from a client component, since component references cannot cross the
Server → Client boundary:

```tsx
"use client";

import Whiteboard from "@mlsmart/whiteboard";

function Logo() {
  return <img src="/logo.png" className="h-5 w-auto" />;
}

export default function Host() {
  return (
    <Whiteboard
      brand={{
        logo: Logo,
        icon: Avatar,
        watermark: Watermark,
      }}
    />
  );
}
```

| Slot        | Where it renders                          | Type                    |
| ----------- | ----------------------------------------- | ----------------------- |
| `logo`      | Top-left `BrandHeader`                    | `ComponentType \| null` |
| `icon`      | Avatar in the top-right menu header       | `ComponentType \| null` |
| `watermark` | On the slide and during slide transitions | `ComponentType \| null` |

## Chrome overrides

Structural chrome slots mirror `@draw-editor/core`'s `TLUiComponents`: each
slot is a component reference, `null` hides it, and host values are merged over
the package defaults. The slots are:

| Slot         | Where it renders          | Default                          |
| ------------ | ------------------------- | -------------------------------- |
| `UserMenu`   | Top-right corner          | `null` (nothing renders)         |
| `MenuGroups` | Top-right, before the user menu | `DefaultMenuGroups` (export) |
| `UndoRedo`   | Top-right, before the menu groups | `DefaultUndoRedo`        |

The package no longer ships a hardcoded account menu. Supply your own via the
`components` prop (again from a client component):

```tsx
"use client";

import Whiteboard from "@mlsmart/whiteboard";

function UserMenu({ readOnly }: { readOnly?: boolean }) {
  return <YourAccountDropdown readOnly={readOnly} />;
}

export default function Host() {
  return <Whiteboard components={{ UserMenu }} />;
}
```

`MenuGroups` and `UndoRedo` default to the built-in components, so they render
unless you override them with your own component or `null`. The previous
built-in account menu (avatar, name, save status) is still exported as
`DefaultUserMenu` for reference, or to opt back into:

```tsx
import Whiteboard, { DefaultUserMenu } from "@mlsmart/whiteboard";

<Whiteboard components={{ UserMenu: DefaultUserMenu }} />
```

`UserMenu` and `MenuGroups` receive `{ portalContainer, readOnly }` —
`portalContainer` is the chrome overlay element dropdowns should portal into
(to escape the slide stage's overflow/transform clipping). `UndoRedo` receives
`{ readOnly }`.

## API

```ts
interface WhiteboardProps {
  readOnly?: boolean;
  /** Persistence key passed to the underlying tldraw store. */
  persistenceKey?: string;
  /** Called once the editor is mounted and slide constraints are installed. */
  onMount?: (editor: Editor) => void;
  /** Extra UI rendered inside the whiteboard chrome. */
  children?: React.ReactNode;
  /** Structural chrome overrides (e.g. `UserMenu`). */
  components?: WhiteboardComponents;
}

interface WhiteboardComponents {
  UserMenu?: ComponentType<UserMenuProps> | null;
  MenuGroups?: ComponentType<MenuGroupsProps> | null;
  UndoRedo?: ComponentType<UndoRedoProps> | null;
}

interface UserMenuProps {
  portalContainer?: HTMLElement | null;
  readOnly?: boolean;
}

interface MenuGroupsProps {
  portalContainer?: HTMLElement | null;
  readOnly?: boolean;
}

interface UndoRedoProps {
  readOnly?: boolean;
}

interface EditorProps extends WhiteboardProps {
  /** Suspense fallback shown while the editor lazy-loads. */
  fallback?: React.ReactNode;
  brand?: {
    logo?: ComponentType | null;
    icon?: ComponentType | null;
    watermark?: ComponentType | null;
  };
}
```

Exports: `Whiteboard` (default `Editor`), `WhiteboardProps`, `EditorProps`,
`BrandProvider`, `useBrand`, `BrandContextType`, `useSlideNavigation`,
`WhiteboardComponentsProvider`, `useWhiteboardComponents`,
`WhiteboardComponents`, `WhiteboardComponentsProviderProps`, `UserMenuProps`,
`MenuGroupsProps`, `UndoRedoProps`, `DefaultUserMenu`, `DefaultMenuGroups`,
`DefaultUndoRedo`, `PAGE_BOUNDS`, `SLIDE_BACKGROUND_STYLES`,
`DEFAULT_SLIDE_BACKGROUND`, `SLIDE_BACKGROUND_UNIT`, `SlideBackgroundStyle`,
plus the minimal `@draw-editor/core` surface needed to build custom components
and hooks: `useEditor`, `useValue`, `Editor`, `TLPage`, `TLPageId`.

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

Bumps the version, commits, tags it `whiteboard-vX.Y.Z`, and pushes. The tag
triggers the publish workflow.
