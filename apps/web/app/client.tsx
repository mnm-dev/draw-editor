"use client";
import { Button } from "@/components/ui/button";
import { useEditor } from "@mnm-dev/canvas-slides";

import Image from "next/image";
import { useState } from "react";

export function Icon() {
  return (
    <Image
      src="/brand.png"
      alt=""
      width={100}
      height={100}
      className="h-auto w-full"
    />
  );
}
export function Watermark() {
  return (
    <Image
      src="/icon-slogan.png"
      alt=""
      width={100}
      height={100}
      className="h-auto w-full"
    />
  );
}
export function Logo() {
  return (
    <Image
      src="/logo.png"
      alt=""
      width={200}
      height={100}
      className="h-auto w-full"
    />
  );
}
export function TopPanel() {
  return (
    <EditorTopBar
      user={{
        name: "Mohamed Naceur Mabrouk",
        avatarUrl: "/icon.png",
      }}
      onSave={async (document) => {
        await new Promise((r) =>
          setTimeout(() => {
            alert(document);
            r(true);
          }, 5000),
        );
      }}
    />
  );
}

interface UserInfo {
  name: string;
  avatarUrl?: string | null;
}

interface EditorTopBarProps {
  user: UserInfo;
  onSave: (serializedDocument: string) => Promise<void>;
}

export function EditorTopBar({ user, onSave }: EditorTopBarProps) {
  const editor = useEditor();
  const [isSaving, setIsSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      // Stringify on the client to avoid Next.js Server Action null-prototype serialization issues
      const { document } = editor.getSnapshot();
      await onSave(JSON.stringify(document));
      setSavedAt(new Date());
    } finally {
      setIsSaving(false);
    }
  };

  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="tlui-menu pointer-events-auto m-2 flex items-center gap-2 px-2 py-1">
      {/* Save status + button */}
      {savedAt && (
        <span className="px-1 text-xs text-(--color-text-3)">
          Saved{" "}
          {savedAt.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      )}

      <Button size="sm" disabled={isSaving} onClick={handleSave}>
        {isSaving ? "Saving…" : "Save"}
      </Button>

      {/* Divider */}
      <div className="h-4 w-px bg-(--color-divider)" />

      {/* User Avatar */}
      <div
        title={user.name}
        className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-(--color-divider) bg-(--color-muted-1) text-xs font-medium text-(--color-text-1)"
      >
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{initials}</span>
        )}
      </div>
    </div>
  );
}
