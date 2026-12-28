import {
  ComponentType,
  createContext,
  ReactNode,
  useContext,
  useMemo,
} from "react";
import { DefaultMenuGroups } from "./default-menu-groups";
import { DefaultUndoRedo } from "./default-undo-redo";
import { DefaultToolbar } from "./default-tool-bar";

/**
 * Props shared by the top-right user-menu slot. `portalContainer` is the
 * chrome overlay element dropdowns should portal into, so they escape any
 * overflow/transform clipping from the slide stage.
 */
export interface UserMenuProps {
  portalContainer?: HTMLElement | null;
}

/** Props for the main-menu button groups (e.g. export). */

/**
 * Structural chrome slots the host may override. Mirrors `TLUiComponents` from
 * `@draw-editor/core`: every slot is a component reference, `null` hides the
 * slot, and the provider merges host values over the package defaults.
 */
export interface WhiteboardComponents {
  /**
   * Rendered in the top-right corner. Replaces the package's previous
   * hardcoded account menu (avatar + name + save status). Defaults to `null`,
   * so nothing renders until the host supplies its own account menu.
   */
  UserMenu?: ComponentType<UserMenuProps> | null;
  /** Main-menu button groups (export, edit, view, …). */
  MenuGroups?: ComponentType | null;
  /** Undo/redo buttons. */
  UndoRedo?: ComponentType | null;

  ToolBar?: ComponentType | null;
}

const WhiteboardComponentsContext = createContext<WhiteboardComponents | null>(
  null,
);

const DEFAULT_COMPONENTS: WhiteboardComponents = {
  UserMenu: null,
  MenuGroups: DefaultMenuGroups,
  UndoRedo: DefaultUndoRedo,
  ToolBar: DefaultToolbar,
};

export interface WhiteboardComponentsProviderProps {
  components?: WhiteboardComponents;
  children: ReactNode;
}

export function WhiteboardComponentsProvider({
  components = {},
  children,
}: WhiteboardComponentsProviderProps) {
  const value = useMemo(
    () => ({ ...DEFAULT_COMPONENTS, ...components }),
    [components],
  );
  return (
    <WhiteboardComponentsContext.Provider value={value}>
      {children}
    </WhiteboardComponentsContext.Provider>
  );
}

export function useWhiteboardComponents() {
  const components = useContext(WhiteboardComponentsContext);
  if (!components) {
    throw new Error(
      "useWhiteboardComponents must be used within a WhiteboardComponentsProvider",
    );
  }
  return components;
}
