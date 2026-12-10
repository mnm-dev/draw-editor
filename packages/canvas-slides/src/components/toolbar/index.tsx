import {
  DefaultToolbar,
  DrawToolbarItem,
  EraserToolbarItem,
  FrameToolbarItem,
  TextToolbarItem,
  ToolbarItem,
  NoteToolbarItem,
  AssetToolbarItem,
  TldrawUiMenuGroup,
  HighlightToolbarItem,
} from "@draw-editor/core";
import { CoreToolBarGroup } from "./core-group";
import { ShapesToolBarGroup } from "./shapes-group";
import { GeometryToolbarGroup } from "./geo-group";

export function Toolbar() {
  return (
    <DefaultToolbar maxItems={13}>
      <CoreToolBarGroup />
      <TldrawUiMenuGroup id="edit">
        <DrawToolbarItem />
        <TextToolbarItem />
        <HighlightToolbarItem />
        <EraserToolbarItem />
      </TldrawUiMenuGroup>
      <GeometryToolbarGroup />
      <TldrawUiMenuGroup id="element">
        <NoteToolbarItem />
        <AssetToolbarItem />
        <FrameToolbarItem />
      </TldrawUiMenuGroup>
      <ShapesToolBarGroup />
      <TldrawUiMenuGroup id="formula">
        <ToolbarItem tool="formula" />
        <ToolbarItem tool="function-plot" />
      </TldrawUiMenuGroup>
    </DefaultToolbar>
  );
}
