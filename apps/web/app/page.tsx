import Editor from "@mnm-dev/canvas-slides";
import "@mnm-dev/canvas-slides/styles.css";
import { Icon, Logo, TopPanel, Watermark } from "./client";

export default function Home() {
  return (
    <main className="relative  h-screen w-full ">
      <Editor
        brand={{
          icon: Icon,
          watermark: Watermark,
          logo: Logo,
        }}
        config={{
          topPannelComponent: TopPanel,
        }}
      />
    </main>
  );
}
