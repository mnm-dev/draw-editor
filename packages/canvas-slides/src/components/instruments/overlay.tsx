import { TempArcs } from "./temp-arcs";
import { Ruler } from "./ruler";
import { Protractor } from "./protractor";
import { SetSquare } from "./set-square";
import { Compass } from "./compass";

export function SlideInstrumentsOverlay() {
  return (
    <div
      style={{
        position: "absolute",
        zIndex: 2147483647,
        left: 0,
        top: 0,
        pointerEvents: "none",
      }}
    >
      <TempArcs />
      <Ruler />
      <Protractor />
      <SetSquare />
      <Compass />
    </div>
  );
}
