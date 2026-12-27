import Whiteboard from "@/components/whiteboard-host";

export default function Home() {
  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <Whiteboard readOnly />
    </main>
  );
}
