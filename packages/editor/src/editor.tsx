"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import {
  Tldraw,
  useEditor,
  type CustomRecordInfo,
  type Editor,
  type TLAnyShapeUtilConstructor,
  type TLComponents,
  type TLOnMountHandler,
  type TldrawProps,
  type TLStateNodeConstructor,
  type TLUiAssetUrlOverrides,
  type TLUiOverrides,
} from "@draw-editor/core";
import { customAssetUrls } from "./assets";
import { InstrumentsOverlay } from "./instruments/overlay";
import {
  InstrumentsProvider,
  InstrumentsStoreBridge,
} from "./instruments/provider";
import { instrumentSchemaRecords } from "./instruments/records";
import { shapeUtils as customShapeUtils } from "./shapes";
import { toolOverrides, tools as customTools } from "./tools";

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown
  ? Omit<T, K>
  : never;

type CanvasEditorBaseProps = DistributiveOmit<
  TldrawProps,
  | "shapeUtils"
  | "tools"
  | "records"
  | "components"
  | "overrides"
  | "assetUrls"
>;

export type CanvasEditorProps = CanvasEditorBaseProps & {
  /** Extra shape utils. They are merged with the package's custom shapes. */
  shapeUtils?: readonly TLAnyShapeUtilConstructor[];
  /** Extra tool state nodes. They are merged with the package's custom tools. */
  tools?: readonly TLStateNodeConstructor[];
  /** Extra custom records. They are merged with the instrument records. */
  records?: Record<string, CustomRecordInfo>;
  /** Component overrides. `OnTheCanvas` is composed with the instruments overlay. */
  components?: TLComponents;
  /** UI overrides. They run after the package's tool registrations. */
  overrides?: TLUiOverrides | TLUiOverrides[];
  /** Extra asset URLs. They are merged with the package's custom icons. */
  assetUrls?: TLUiAssetUrlOverrides;
  /** Render the editor in read-only mode. */
  readOnly?: boolean;
  /** Keep the instruments visible (but non-interactive) when the editor is read-only. */
  showInstrumentsOnReadonly?: boolean;
  children?: ReactNode;
};

function mergeByKey<T>(
  base: readonly T[],
  extra: readonly T[] | undefined,
  key: keyof T,
): T[] {
  const merged = new Map<string, T>();
  for (const item of base) {
    merged.set(String(item[key]), item);
  }
  for (const item of extra ?? []) {
    merged.set(String(item[key]), item);
  }
  return [...merged.values()];
}

function ReadOnlyController({ readOnly }: { readOnly: boolean }) {
  const editor = useEditor();
  const previousReadOnlyRef = useRef(readOnly);

  useEffect(() => {
    const previousReadOnly = previousReadOnlyRef.current;
    previousReadOnlyRef.current = readOnly;
    if (previousReadOnly === readOnly) return;

    editor.updateInstanceState({ isReadonly: readOnly });
  }, [editor, readOnly]);

  return null;
}

/**
 * A preconfigured tldraw editor with the package's custom shapes, tools,
 * geometry instruments, icons, and record schema wired in.
 *
 * Host-supplied `shapeUtils`, `tools`, `records`, `components`, `overrides`,
 * and `assetUrls` are merged with the package defaults instead of replacing
 * them. Host overrides for tools run after the package registrations, so the
 * host can hide, rename, or reorder any custom tool item.
 */
export function CanvasEditor({
  shapeUtils,
  tools,
  records,
  components,
  overrides,
  assetUrls,
  readOnly = false,
  showInstrumentsOnReadonly = false,
  children,
  onMount,
  ...tldrawProps
}: CanvasEditorProps) {
  const mergedShapeUtils = useMemo(
    () => mergeByKey(customShapeUtils, shapeUtils, "type"),
    [shapeUtils],
  );

  const mergedTools = useMemo(
    () => mergeByKey(customTools, tools, "id"),
    [tools],
  );

  const mergedRecords = useMemo(
    () => ({ ...instrumentSchemaRecords, ...records }),
    [records],
  );

  const HostOnTheCanvas = components?.OnTheCanvas;
  const OnTheCanvas = useMemo(() => {
    return function ComposedOnTheCanvas() {
      return (
        <>
          {HostOnTheCanvas ? <HostOnTheCanvas /> : null}
          <InstrumentsOverlay />
        </>
      );
    };
  }, [HostOnTheCanvas]);

  const mergedComponents = useMemo<TLComponents>(
    () => ({ ...components, OnTheCanvas }),
    [components, OnTheCanvas],
  );

  const mergedOverrides = useMemo<TLUiOverrides[]>(() => {
    const hostOverrides = overrides
      ? Array.isArray(overrides)
        ? overrides
        : [overrides]
      : [];
    return [toolOverrides, ...hostOverrides];
  }, [overrides]);

  const mergedAssetUrls = useMemo<TLUiAssetUrlOverrides>(
    () => ({
      ...customAssetUrls,
      ...assetUrls,
      icons: {
        ...(customAssetUrls.icons ?? {}),
        ...(assetUrls?.icons ?? {}),
      },
      embedIcons: { ...(assetUrls?.embedIcons ?? {}) },
      fonts: { ...(assetUrls?.fonts ?? {}) },
    }),
    [assetUrls],
  );

  const handleMount = useCallback<TLOnMountHandler>(
    (editor: Editor) => {
      if (readOnly) {
        editor.updateInstanceState({ isReadonly: true });
      }
      return onMount?.(editor);
    },
    [onMount, readOnly],
  );

  return (
    <InstrumentsProvider
      showInstrumentsOnReadonly={showInstrumentsOnReadonly}
    >
      <Tldraw
        {...tldrawProps}
        records={mergedRecords}
        shapeUtils={mergedShapeUtils}
        tools={mergedTools}
        components={mergedComponents}
        overrides={mergedOverrides}
        assetUrls={mergedAssetUrls}
        onMount={handleMount}
      >
        <ReadOnlyController readOnly={readOnly} />
        {children}
        <InstrumentsStoreBridge />
      </Tldraw>
    </InstrumentsProvider>
  );
}
