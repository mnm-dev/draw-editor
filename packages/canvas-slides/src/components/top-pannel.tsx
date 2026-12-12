import { DefaultNavigationPanel } from "@draw-editor/core";
import { useConfig } from "../config";

export function TopPanel() {
  const { topPannelComponent: Pannel } = useConfig();
  if (Pannel) return <Pannel />;
  return null;
}
