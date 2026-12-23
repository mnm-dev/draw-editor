import Editor from "@mnm-dev/canvas-slides";
import "@mnm-dev/canvas-slides/styles.css";

export default function Home() {
  return (
    <main className="relative flex h-screen w-full flex-col bg-zinc-950 text-white overflow-hidden">
      <Editor persistanceKey="1234567" readOnly />
    </main>
  );
}
