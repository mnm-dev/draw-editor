import {
  Editor,
  HistoryEntry,
  TLAssetStore,
  TLComponents,
  Tldraw,
  TLEditorSnapshot,
  TLPageId,
  TLRecord,
  TLStoreSnapshot,
  TLUiOverrides,
} from "@draw-editor/core";
import { PageCameraController } from "./components/controllers/page-camera";
import { overrides, tools } from "./tools";
import { shapeUtils } from "./shapes";
import { useOnMount } from "./hooks/on-mount";
import { setupSlideConstraints } from "./utilities/slide-constraints";
import { assetsUrls } from "./assets";
import { PageMenu } from "./components/menus/page";
import { MainMenu } from "./components/menus/main";
import { Toolbar } from "./components/toolbar";
import { PresentationController } from "./components/controllers/presentation";
import { actionsOverride } from "./utilities/actions-override";
import { FocusModeMenu } from "./components/menus/focus";
import { MiniMap } from "./components/mini-map";
import { ContextMenu } from "./components/menus/context";
import { InFrontOfTheCanvas } from "./components/in-front-of-the-canvas";
import {
  InstrumentsProvider,
  InstrumentsStoreBridge,
} from "./components/instruments/provider";
import { instrumentSchemaRecords } from "./components/instruments/records";
import { OnTheCanvas } from "./components/on-the-canvas";
import { StylePanel } from "./components/style-panel";
import { TopPanel } from "./components/top-pannel";
import { MenuPanel } from "./components/menus/panel";
import { ActionMenu } from "./components/menus/actions";
import { QuickActions } from "./components/quick-actions";
import { SlideBackground } from "./components/slide/background";
import { PropsWithChildren } from "react";

const SLIDE_COMPONENTS: TLComponents = {
  OnTheCanvas: OnTheCanvas,
  InFrontOfTheCanvas: InFrontOfTheCanvas,
  PageMenu: PageMenu,
  MainMenu: MainMenu,
  Toolbar: Toolbar,
  StylePanel: StylePanel,
  TopPanel: TopPanel,
  MenuPanel: MenuPanel,
  QuickActions: QuickActions,
  ActionsMenu: ActionMenu,
  ContextMenu: ContextMenu,
  FocusModeContent: FocusModeMenu,
  Minimap: MiniMap,
  Background: SlideBackground,
};

const SLIDE_OVERRIDES: TLUiOverrides = {
  tools(editor, tools) {
    overrides.forEach((overrideFn) => {
      const override = overrideFn(editor);
      tools[override.id] = override;
    });
    return tools;
  },
  actions: actionsOverride,
};

export interface CanvasSildesProps {
  readOnly?: boolean;
  persistanceKey?: string;
  className?: string;
  /** Optional initial snapshot (from store / saved drawing). */
  snapshot?: TLEditorSnapshot | TLStoreSnapshot | null;
  onMount?: (editor: Editor) => void;
  onChange?: (entry: HistoryEntry<TLRecord>) => void;
  onPageChange?: (page: TLPageId) => void;
  assetStore?: TLAssetStore;
  maxImageDimension?: number;
  maxAssetSize?: number;
  acceptedImageMimeTypes?: string[];
  acceptedVideoMimeTypes?: string[];
  maxPages?: number;
}

function CanvasSildes({
  children,
  ...props
}: PropsWithChildren<CanvasSildesProps>) {
  const onMount = useOnMount(props);

  return (
    <InstrumentsProvider>
      <Tldraw
        className={props.className}
        persistenceKey={props.persistanceKey}
        tools={tools}
        shapeUtils={shapeUtils}
        //@ts-expect-error not sure about this
        records={instrumentSchemaRecords}
        assetUrls={assetsUrls}
        assets={props.assetStore}
        components={SLIDE_COMPONENTS}
        overrides={SLIDE_OVERRIDES}
        maxImageDimension={props.maxImageDimension}
        maxAssetSize={props.maxAssetSize}
        acceptedImageMimeTypes={props.acceptedImageMimeTypes}
        acceptedVideoMimeTypes={props.acceptedVideoMimeTypes}
        onMount={(editor) => {
          setupSlideConstraints(editor);
          onMount(editor);
        }}
        options={{
          actionShortcutsLocation: "toolbar",
          maxPages: props.maxPages,
        }}
      >
        {children}
        <PresentationController />
        <PageCameraController />
        <InstrumentsStoreBridge />
      </Tldraw>
    </InstrumentsProvider>
  );
}
export default CanvasSildes;
