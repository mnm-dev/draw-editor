import EditorHost from "@/components/editor-host";

export default function ReadOnlyPage() {
  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <EditorHost readOnly />
    </main>
  );
}
