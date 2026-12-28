"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  DefaultColorStyle,
  DefaultDashStyle,
  DefaultFillStyle,
  DefaultLineStyle,
  getColorValue,
  STYLES,
  TLDefaultColorStyle,
  TldrawUiButtonIcon,
  TLThemeColors,
  useEditor,
  useValue,
  type Editor,
  type StyleProp,
} from "@draw-editor/core";
import { cn } from "cn";
import { useDrawPalette } from "../palette";
import { Button } from "../../ui/button";

export const ToolbarButtonClassName = cn(
  "hover:bg-primary/30 rounded-lg! hover:text-secondary",
  "data-[active=true]:bg-primary data-[active=true]:text-secondary",
);
export const ColorButtonClassName = cn(
  "rounded-full border transition-transform hover:scale-110",
  "data-[selected=true]:border-foreground/50 data-[selected=true]:ring-2",
  "data-[selected=true]:ring-foreground/25 data-[selected=true]:ring-offset-1",
  "data-[selected=true]:ring-offset-background",
);

export function applyStyle<T>(editor: Editor, style: StyleProp<T>, value: T) {
  editor.run(() => {
    if (editor.isIn("select")) {
      editor.setStyleForSelectedShapes(style, value);
    }
    editor.setStyleForNextShapes(style, value);
  });
}

export function StyleOptionButton({
  active,
  onClick,
  title,
  className,
  children,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex size-8 cursor-pointer items-center justify-center rounded-md border outline-none transition-colors focus-visible:ring-2 focus-visible:ring-foreground/30",
        active
          ? "border-foreground/30 bg-foreground/15 text-foreground"
          : "border-transparent text-muted-foreground hover:bg-foreground/10 hover:text-foreground",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function DashOptions() {
  const editor = useEditor();
  const dashStyle = useValue(
    "dash-style",
    () => editor.getStyleForNextShape(DefaultDashStyle),
    [editor],
  );
  return STYLES.dash.map(({ icon, value }) => (
    <StyleOptionButton
      key={value}
      title={`Dash: ${value}`}
      active={dashStyle === value}
      onClick={() => applyStyle(editor, DefaultDashStyle, value)}
    >
      <TldrawUiButtonIcon icon={icon} />
    </StyleOptionButton>
  ));
}

export function FillOptions() {
  const editor = useEditor();
  const fillStyle = useValue(
    "fill-style",
    () => editor.getStyleForNextShape(DefaultFillStyle),
    [editor],
  );
  return STYLES.fill.map(({ icon, value }) => (
    <StyleOptionButton
      key={value}
      title={`Fill: ${value}`}
      active={fillStyle === value}
      onClick={() => applyStyle(editor, DefaultFillStyle, value)}
    >
      <TldrawUiButtonIcon icon={icon} />
    </StyleOptionButton>
  ));
}

export function ArrowKindOptions() {
  const editor = useEditor();
  const fillStyle = useValue(
    "line-style",
    () => editor.getStyleForNextShape(DefaultLineStyle),
    [editor],
  );
  return STYLES.arrowKind.map(({ icon, value }) => (
    <StyleOptionButton
      key={value}
      title={`Fill: ${value}`}
      active={fillStyle === value}
      onClick={() => applyStyle(editor, DefaultLineStyle, value)}
    >
      <TldrawUiButtonIcon icon={icon} />
    </StyleOptionButton>
  ));
}

export function DrawColorOptions({
  onColorChange,
}: {
  onColorChange?: (color: TLDefaultColorStyle) => void;
}) {
  const editor = useEditor();
  const initialColor =
    editor.getStyleForNextShape(DefaultColorStyle) ?? "black";
  const [drawColor, setDrawColor] = useState<TLDefaultColorStyle>(
    initialColor as TLDefaultColorStyle,
  );
  const { draw: paletteColors } = useDrawPalette();
  const themeColors = useValue(
    "theme-colors",
    () => editor.getCurrentTheme().colors[editor.getColorMode()],
    [editor],
  ) as TLThemeColors;

  const selectToolColor = (color: TLDefaultColorStyle) => {
    editor.setStyleForNextShapes(DefaultColorStyle, color);
    setDrawColor(color);
  };

  useEffect(() => {
    onColorChange?.(drawColor);
    editor.setStyleForNextShapes(DefaultColorStyle, drawColor);
  }, [drawColor]);

  return paletteColors.map((color) => {
    const hex = getColorValue(themeColors, color, "solid");
    const isSelected = color === drawColor;
    return (
      <Button
        key={color}
        type="button"
        variant="ghost"
        size="icon-sm"
        title={color}
        aria-label={`${color} color`}
        aria-pressed={isSelected}
        onClick={() => selectToolColor(color)}
        data-selected={isSelected}
        className={ColorButtonClassName}
        style={{ backgroundColor: hex }}
      />
    );
  });
}
export function HighlightColorOptions({
  onColorChange,
}: {
  onColorChange?: (color: TLDefaultColorStyle) => void;
}) {
  const editor = useEditor();
  const { highlight: paletteColors } = useDrawPalette();
  const initialColor =
    editor.getStyleForNextShape(DefaultColorStyle) ?? "black";
  const themeColors = useValue(
    "hilight-color-options-theme-colors",
    () => editor.getCurrentTheme().colors[editor.getColorMode()],
    [editor],
  ) as TLThemeColors;
  const [highlightColor, setHighlightColor] = useState<TLDefaultColorStyle>(
    initialColor as TLDefaultColorStyle,
  );
  const selectToolColor = (color: TLDefaultColorStyle) => {
    editor.setStyleForNextShapes(DefaultColorStyle, color);

    setHighlightColor(color);
  };
  useEffect(() => {
    onColorChange?.(highlightColor);
    editor.setStyleForNextShapes(DefaultColorStyle, highlightColor);
  }, [highlightColor]);
  return paletteColors.map((color) => {
    const hex = getColorValue(themeColors, color, "highlightSrgb");
    const isSelected = color === highlightColor;
    return (
      <Button
        key={color}
        type="button"
        variant="ghost"
        size="icon-sm"
        title={color}
        aria-label={`${color} color`}
        aria-pressed={isSelected}
        onClick={() => selectToolColor(color)}
        data-selected={isSelected}
        className={ColorButtonClassName}
        style={{ backgroundColor: hex }}
      />
    );
  });
}
export function NoteColorOptions({
  onColorChange,
}: {
  onColorChange?: (color: TLDefaultColorStyle) => void;
}) {
  const editor = useEditor();
  const { note: paletteColors } = useDrawPalette();
  const initialColor =
    editor.getStyleForNextShape(DefaultColorStyle) ?? "black";
  const themeColors = useValue(
    "theme-colors",
    () => editor.getCurrentTheme().colors[editor.getColorMode()],
    [editor],
  ) as TLThemeColors;
  const [noteColor, setNoteColor] = useState<TLDefaultColorStyle>(
    initialColor as TLDefaultColorStyle,
  );
  const selectToolColor = (color: TLDefaultColorStyle) => {
    editor.setStyleForNextShapes(DefaultColorStyle, color);

    setNoteColor(color);
  };
  useEffect(() => {
    onColorChange?.(noteColor);
    editor.setStyleForNextShapes(DefaultColorStyle, noteColor);
  }, [noteColor]);
  return paletteColors.map((color) => {
    const hex = getColorValue(themeColors, color, "noteFill");
    const isSelected = color === noteColor;
    return (
      <Button
        key={color}
        type="button"
        variant="ghost"
        size="icon-sm"
        title={color}
        aria-label={`${color} color`}
        aria-pressed={isSelected}
        onClick={() => selectToolColor(color)}
        data-selected={isSelected}
        className={ColorButtonClassName}
        style={{ backgroundColor: hex }}
      />
    );
  });
}
