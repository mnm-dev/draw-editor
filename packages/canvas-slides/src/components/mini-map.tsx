import { useBrand } from "../assets/brand";

export function MiniMap() {
  const { logo: BrandLogo } = useBrand();
  if (BrandLogo) return <BrandLogo />;
  return null;
}
