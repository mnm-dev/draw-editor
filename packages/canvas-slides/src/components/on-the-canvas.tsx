import { SlideInstrumentsOverlay } from "./instruments/overlay";
import { SlideSurface } from "./slide/surface";

export function OnTheCanvas() {
  return (
    <>
      <SlideSurface />
      <SlideInstrumentsOverlay />
    </>
  );
}
