import { createContext, useContext, useEffect, useState } from "react";

export type RulerState = {
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
};
export type ProtractorState = {
  cx: number;
  cy: number;
  r: number;
  rotation: number;
  armAngle: number;
};
export type SetSquareState = {
  x: number;
  y: number;
  w: number;
  rotation: number;
  variant: "45-45-90" | "30-60-90";
};
export type CompassState = {
  cx: number;
  cy: number;
  radius: number;
  armAngle: number;
};
export type TempArc = {
  id: string;
  cx: number;
  cy: number;
  r: number;
  startAngle: number;
  sweepAngle: number;
  releasedAt?: number; // Times
};

type InstrumentsContextValue = {
  ruler: RulerState | null;
  setRuler: React.Dispatch<React.SetStateAction<RulerState | null>>;
  protractor: ProtractorState | null;
  setProtractor: React.Dispatch<React.SetStateAction<ProtractorState | null>>;
  setSquare: SetSquareState | null;
  setSetSquare: React.Dispatch<React.SetStateAction<SetSquareState | null>>;
  compass: CompassState | null;
  setCompass: React.Dispatch<React.SetStateAction<CompassState | null>>;
  tempArcs: TempArc[];
  setTempArcs: React.Dispatch<React.SetStateAction<TempArc[]>>;
  toggleInstrument: (
    type: "ruler" | "protractor" | "set-square" | "compass",
  ) => void;
};

export type InstrumentType = "ruler" | "protractor" | "set-square" | "compass";

export function triggerToggleInstrument(type: InstrumentType) {
  window.dispatchEvent(new CustomEvent("toggle-instrument", { detail: type }));
}

const InstrumentsContext = createContext<InstrumentsContextValue | null>(null);

export function InstrumentsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [ruler, setRuler] = useState<RulerState | null>(null);
  const [protractor, setProtractor] = useState<ProtractorState | null>(null);
  const [setSquare, setSetSquare] = useState<SetSquareState | null>(null);
  const [compass, setCompass] = useState<CompassState | null>(null);
  const [tempArcs, setTempArcs] = useState<TempArc[]>([]);

  const toggleInstrument = (
    type: "ruler" | "protractor" | "set-square" | "compass",
  ) => {
    if (type === "ruler") {
      setRuler((prev) =>
        prev ? null : { x: 660, y: 498, w: 600, h: 84, rotation: 0 },
      );
    } else if (type === "protractor") {
      setProtractor((prev) =>
        prev ? null : { cx: 960, cy: 650, r: 220, rotation: 0, armAngle: 45 },
      );
    } else if (type === "set-square") {
      setSetSquare((prev) =>
        prev
          ? null
          : { x: 760, y: 340, w: 400, rotation: 0, variant: "45-45-90" },
      );
    } else if (type === "compass") {
      setCompass((prev) => {
        if (prev) {
          setTempArcs([]);
          return null;
        }
        return { cx: 960, cy: 540, radius: 160, armAngle: -35 };
      });
    }
  };

  useEffect(() => {
    const handler = (e: Event) => {
      const type = (e as CustomEvent<InstrumentType>).detail;
      toggleInstrument(type);
    };
    window.addEventListener("toggle-instrument", handler);
    return () => window.removeEventListener("toggle-instrument", handler);
  }, []);

  return (
    <InstrumentsContext.Provider
      value={{
        ruler,
        setRuler,
        protractor,
        setProtractor,
        setSquare,
        setSetSquare,
        compass,
        setCompass,
        tempArcs,
        setTempArcs,
        toggleInstrument,
      }}
    >
      {children}
    </InstrumentsContext.Provider>
  );
}

export function useInstruments() {
  const ctx = useContext(InstrumentsContext);
  if (!ctx)
    throw new Error("useInstruments must be used inside InstrumentsProvider");
  return ctx;
}
