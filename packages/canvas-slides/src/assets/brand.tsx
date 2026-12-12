import {
  ComponentType,
  createContext,
  PropsWithChildren,
  useContext,
} from "react";

export interface BrandContextType {
  icon?: ComponentType | null;
  logo?: ComponentType | null;
  watermark?: ComponentType | null;
}

const BranContext = createContext<BrandContextType | null>(null);

export function BrandProvider({
  children,
  ...props
}: PropsWithChildren<BrandContextType>) {
  return <BranContext.Provider value={props}>{children}</BranContext.Provider>;
}
export function useBrand() {
  const ctx = useContext(BranContext);
  if (!ctx) throw new Error("useBrand must be used inside BrandProvider");
  return ctx;
}
