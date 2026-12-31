import { assembleTypes } from "./lib/types.mjs";
import { getWorkspace, resolvePackage } from "./lib/workspace.mjs";

const selector = process.argv[2] ?? "@mlsmart/editor";
const workspace = getWorkspace();
const target = resolvePackage(workspace, selector);

assembleTypes(target, workspace);
console.log(`Assembled declarations for ${target.name}`);
