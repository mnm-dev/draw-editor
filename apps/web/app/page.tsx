import Editor from "@mnm-dev/canvas-slides";
import "@mnm-dev/canvas-slides/styles.css";
import { Icon, Logo, TopPanel, Watermark } from "./client";

export default function Home() {
  return (
    <main className="relative  h-screen w-full ">
      <Editor
        persistanceKey="1234567"
        brand={{
          icon: Icon,
          watermark: Watermark,
          logo: Logo,
        }}
        readOnly
        config={{
          topPannelComponent: TopPanel,
          allowGeneratePDF: false,
          allowPresentSlides: false,
          showInstrumentsOnReadonly: false,
        }}
      />
    </main>
  );
}
