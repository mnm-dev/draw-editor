import { T } from "@draw-editor/validate";
import { StyleProp } from "./StyleProp";

export const DefaultLineStyle = StyleProp.defineEnum("tldraw:line", {
  defaultValue: "none",
  values: ["none", "arc", "elbow"],
});

export type TLDefaultLineStyle = T.TypeOf<typeof DefaultLineStyle>;
