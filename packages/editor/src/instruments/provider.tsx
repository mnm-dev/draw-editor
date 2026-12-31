import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useEditor, type Editor } from "@draw-editor/core";
import {
  createInstrumentRecord,
  instrumentRecordIds,
  isInstrumentRecord,
  type CompassState,
  type InstrumentState,
  type InstrumentType,
  type ProtractorState,
  type RulerState,
  type SetSquareState,
  type TLInstrumentRecord,
} from "./records";

export type {
  CompassState,
  InstrumentType,
  ProtractorState,
  RulerState,
  SetSquareState,
} from "./records";

export type TempArc = {
  id: string;
  cx: number;
  cy: number;
  r: number;
  startAngle: number;
  sweepAngle: number;
  releasedAt?: number; // Times
};

type InstrumentStates = {
  ruler: RulerState | null;
  protractor: ProtractorState | null;
  setSquare: SetSquareState | null;
  compass: CompassState | null;
};

type InstrumentsContextValue = InstrumentStates & {
  setRuler: Dispatch<SetStateAction<RulerState | null>>;
  setProtractor: Dispatch<SetStateAction<ProtractorState | null>>;
  setSetSquare: Dispatch<SetStateAction<SetSquareState | null>>;
  setCompass: Dispatch<SetStateAction<CompassState | null>>;
  tempArcs: TempArc[];
  setTempArcs: Dispatch<SetStateAction<TempArc[]>>;
  toggleInstrument: (type: InstrumentType) => void;
  attachEditor: (editor: Editor) => () => void;
  showInstrumentsOnReadonly: boolean;
};

const EMPTY_STATES: InstrumentStates = {
  ruler: null,
  protractor: null,
  setSquare: null,
  compass: null,
};

const STATE_KEY_BY_TYPE = {
  ruler: "ruler",
  protractor: "protractor",
  "set-square": "setSquare",
  compass: "compass",
} as const;

function getDefaultInstrumentState(
  type: InstrumentType,
  editor: Editor | null,
): InstrumentState {
  const center = editor?.getViewportPageBounds().center ?? { x: 960, y: 540 };

  switch (type) {
    case "ruler":
      return {
        x: center.x - 300,
        y: center.y - 42,
        w: 600,
        h: 84,
        rotation: 0,
      };
    case "protractor":
      return {
        cx: center.x,
        cy: center.y + 110,
        r: 220,
        rotation: 0,
        armAngle: 45,
      };
    case "set-square":
      return {
        x: center.x - 200,
        y: center.y - 200,
        w: 400,
        rotation: 0,
        variant: "45-45-90",
      };
    case "compass":
      return {
        cx: center.x,
        cy: center.y,
        radius: 160,
        armAngle: -35,
      };
  }
}

export function triggerToggleInstrument(type: InstrumentType) {
  window.dispatchEvent(new CustomEvent("toggle-instrument", { detail: type }));
}

const InstrumentsContext = createContext<InstrumentsContextValue | null>(null);

function persistInstrument(
  editor: Editor,
  type: InstrumentType,
  props: InstrumentState | null,
) {
  if (editor.getIsReadonly()) return;
  const id = instrumentRecordIds[type];

  editor.run(
    () => {
      if (!props) {
        if (editor.store.get(id as never)) {
          editor.store.remove([id as never]);
        }
        return;
      }

      editor.store.put([
        createInstrumentRecord(type, props) as never,
      ]);
    },
    { history: "ignore" },
  );
}

export interface InstrumentsProviderProps {
  children: React.ReactNode;
  showInstrumentsOnReadonly?: boolean;
}

export function InstrumentsProvider({
  children,
  showInstrumentsOnReadonly = false,
}: InstrumentsProviderProps) {
  const [states, setStates] = useState<InstrumentStates>(EMPTY_STATES);
  const statesRef = useRef(states);
  const editorRef = useRef<Editor | null>(null);
  const [tempArcs, setTempArcs] = useState<TempArc[]>([]);

  const applyState = useCallback(
    (type: InstrumentType, props: InstrumentState | null) => {
      const key = STATE_KEY_BY_TYPE[type];
      const previous = statesRef.current[key];
      if (
        previous &&
        props &&
        JSON.stringify(previous) === JSON.stringify(props)
      ) {
        return;
      }
      if (!previous && !props) return;

      const next = { ...statesRef.current, [key]: props };
      statesRef.current = next;
      setStates(next);
    },
    [],
  );

  const applyRecord = useCallback(
    (record: TLInstrumentRecord | null | undefined, type?: InstrumentType) => {
      if (!record) {
        if (type) applyState(type, null);
        return;
      }
      applyState(record.kind, record.props);
    },
    [applyState],
  );

  const setInstrument = useCallback(
    (
      type: InstrumentType,
      action: SetStateAction<InstrumentState | null>,
    ) => {
      const editor = editorRef.current;
      if (editor?.getIsReadonly()) return;

      const key = STATE_KEY_BY_TYPE[type];
      const previous = statesRef.current[key];
      const next =
        typeof action === "function"
          ? (action as (prev: InstrumentState | null) => InstrumentState | null)(
              previous,
            )
          : action;

      if (next === previous) return;

      const nextStates = { ...statesRef.current, [key]: next };
      statesRef.current = nextStates;
      setStates(nextStates);

      if (type === "compass" && next === null) {
        setTempArcs([]);
      }

      if (editor) {
        persistInstrument(editor, type, next);
      }
    },
    [],
  );

  const setRuler = useCallback<Dispatch<SetStateAction<RulerState | null>>>(
    (action) =>
      setInstrument(
        "ruler",
        action as unknown as SetStateAction<InstrumentState | null>,
      ),
    [setInstrument],
  );
  const setProtractor = useCallback<
    Dispatch<SetStateAction<ProtractorState | null>>
  >(
    (action) =>
      setInstrument(
        "protractor",
        action as unknown as SetStateAction<InstrumentState | null>,
      ),
    [setInstrument],
  );
  const setSetSquare = useCallback<
    Dispatch<SetStateAction<SetSquareState | null>>
  >(
    (action) =>
      setInstrument(
        "set-square",
        action as unknown as SetStateAction<InstrumentState | null>,
      ),
    [setInstrument],
  );
  const setCompass = useCallback<Dispatch<SetStateAction<CompassState | null>>>(
    (action) =>
      setInstrument(
        "compass",
        action as unknown as SetStateAction<InstrumentState | null>,
      ),
    [setInstrument],
  );

  const toggleInstrument = useCallback((type: InstrumentType) => {
    const editor = editorRef.current;
    if (editor?.getIsReadonly()) return;

    const key = STATE_KEY_BY_TYPE[type];
    const isActive = statesRef.current[key] !== null;
    setInstrument(
      type,
      isActive ? null : getDefaultInstrumentState(type, editor),
    );
  }, [setInstrument]);

  const attachEditor = useCallback(
    (editor: Editor) => {
      editorRef.current = editor;

      const syncAll = () => {
        const next: InstrumentStates = { ...EMPTY_STATES };
        for (const record of editor.store.allRecords()) {
          const raw: unknown = record;
          if (!isInstrumentRecord(raw)) continue;
          const key = STATE_KEY_BY_TYPE[raw.kind];
          next[key] = raw.props as never;
        }
        statesRef.current = next;
        setStates(next);
      };

      const unsubscribe = editor.store.listen(
        ({ changes }) => {
          const handleRecord = (record: unknown) => {
            if (isInstrumentRecord(record)) applyRecord(record);
          };
          const handleRemoved = (record: unknown) => {
            if (isInstrumentRecord(record)) applyState(record.kind, null);
          };

          for (const record of Object.values(changes.added)) {
            handleRecord(record);
          }
          for (const [, record] of Object.values(changes.updated)) {
            handleRecord(record);
          }
          for (const record of Object.values(changes.removed)) {
            handleRemoved(record);
          }
        },
        { scope: "document", source: "all" },
      );

      syncAll();

      return () => {
        unsubscribe();
        if (editorRef.current === editor) {
          editorRef.current = null;
        }
      };
    },
    [applyRecord, applyState],
  );

  useEffect(() => {
    const handler = (e: Event) => {
      const type = (e as CustomEvent<InstrumentType>).detail;
      toggleInstrument(type);
    };
    window.addEventListener("toggle-instrument", handler);
    return () => window.removeEventListener("toggle-instrument", handler);
  }, [toggleInstrument]);

  return (
    <InstrumentsContext.Provider
      value={{
        ...states,
        setRuler,
        setProtractor,
        setSetSquare,
        setCompass,
        tempArcs,
        setTempArcs,
        toggleInstrument,
        attachEditor,
        showInstrumentsOnReadonly,
      }}
    >
      {children}
    </InstrumentsContext.Provider>
  );
}

/**
 * Connects the React instrument state to the tldraw store so instrument state is
 * included in document snapshots and synced through document-scoped store changes.
 * Must be rendered inside the Tldraw editor context.
 */
export function InstrumentsStoreBridge() {
  const editor = useEditor();
  const { attachEditor } = useInstruments();

  useEffect(() => attachEditor(editor), [attachEditor, editor]);

  return null;
}

export function useInstruments() {
  const ctx = useContext(InstrumentsContext);
  if (!ctx)
    throw new Error("useInstruments must be used inside InstrumentsProvider");
  return ctx;
}
