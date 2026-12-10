import { useTranslation } from "../hooks/useTranslation/useTranslation";
import { useActions } from "../context/actions";
import { TldrawUiButton } from "./primitives/Button/TldrawUiButton";
import { TldrawUiButtonIcon } from "./primitives/Button/TldrawUiButtonIcon";
export function DefaultFocusModeContent() {
  const { "toggle-focus-mode": toggleFocus } = useActions();
  const msg = useTranslation();
  return (
    <div className="tlui-layout__top">
      <TldrawUiButton
        type="icon"
        className="tlui-focus-button"
        title={msg("focus-mode.toggle-focus-mode")}
        onClick={() => toggleFocus.onSelect("menu")}
      >
        <TldrawUiButtonIcon icon="dot" />
      </TldrawUiButton>
    </div>
  );
}
