import {
  ComponentType,
  createContext,
  PropsWithChildren,
  useContext,
} from "react";

import type { SlideBackgroundStyle } from "./utilities/slide-background";

export type { SlideBackgroundStyle };

export interface ConfigContextType {
  allowGeneratePDF?: boolean;
  allowPresentSlides?: boolean;
  showInstrumentsOnReadonly?: boolean;
  topPannelComponent?: ComponentType;
  /** Default background style for slides without an explicit selection. Defaults to "plain". */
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
