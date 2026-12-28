"use client";

import { useEditor, useValue } from "@draw-editor/core";
import { Redo2, Undo2 } from "lucide-react";
import { Button } from "../ui/button";
import { ButtonGroup, ButtonGroupSeparator } from "../ui/button-group";

export function DefaultUndoRedo() {
  const editor = useEditor();
  const canUndo = useValue("undo-redo-can-undo", () => editor.getCanUndo(), [
    editor,
  ]);
  const canRedo = useValue("undo-redo-can-redo", () => editor.getCanRedo(), [
    editor,
  ]);

  return (
    <ButtonGroup className="bg-foreground/10 rounded-lg">
      <Button
        type="button"
        title="Undo"
        aria-label="Undo"
        variant="ghost"
        disabled={!canUndo}
        onClick={() => editor.undo()}
      >
        <Undo2 />
      </Button>
      <ButtonGroupSeparator className="bg-foreground my-auto! h-4!" />
      <Button
        type="button"
        title="Redo"
        aria-label="Redo"
        disabled={!canRedo}
        variant="ghost"
        onClick={() => editor.redo()}
      >
        <Redo2 />
      </Button>
    </ButtonGroup>
  );
}
