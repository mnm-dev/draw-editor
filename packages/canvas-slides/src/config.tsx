import {
  ComponentType,
  createContext,
  PropsWithChildren,
  useContext,
} from "react";

export type SlideBackgroundStyle = "plain" | "grid";

export interface ConfigContextType {
  allowGeneratePDF?: boolean;
  allowPresentSlides?: boolean;
  showInstrumentsOnReadonly?: boolean;
  topPannelComponent?: ComponentType;
  /** Background style for every slide. Defaults to "plain". */
  slideBackground?: SlideBackgroundStyle;
}

const ConfigContext = createContext<ConfigContextType | null>(null);

export function ConfigProvider({
  children,
  ...props
}: PropsWithChildren<ConfigContextType>) {
  return (
    <ConfigContext.Provider value={props}>{children}</ConfigContext.Provider>
  );
}
export function useConfig() {
  const ctx = useContext(ConfigContext);
  if (!ctx) throw new Error("useConfig must be used inside ConfigProvider");
  return ctx;
}
