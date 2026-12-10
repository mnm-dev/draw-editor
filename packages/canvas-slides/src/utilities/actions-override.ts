import { TLUiOverrides } from "@draw-editor/core";

const REMOVED_ACTION = [];

export const actionsOverride: NonNullable<TLUiOverrides["actions"]> = (
  editor,
  actions,
  helpers,
) => {
  return actions;
};
