import { ComponentType, createContext, PropsWithChildren, useContext } from "react";

export interface BrandContextType {
  icon?: ComponentType | null;
  logo?: ComponentType | null;
  watermark?: ComponentType | null;
}

const BrandContext = createContext<BrandContextType>({
  icon: null,
  logo: null,
  watermark: null,
});

export function BrandProvider({
  children,
  ...props
}: PropsWithChildren<BrandContextType>) {
  return <BrandContext.Provider value={props}>{children}</BrandContext.Provider>;
}

export function useBrand() {
  return useContext(BrandContext);
}
