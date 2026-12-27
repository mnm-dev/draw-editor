import WhiteboardEditor from "@/components/whiteboard/whiteboard-editor";

export default function Home() {
  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <WhiteboardEditor readOnly />
    </main>
  );
}
