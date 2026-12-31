import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@mlsmart/editor",
    "@draw-editor/core",
    "@draw-editor/driver",
    "@draw-editor/editor",
    "@draw-editor/state",
    "@draw-editor/state-react",
    "@draw-editor/store",
    "@draw-editor/tlschema",
    "@draw-editor/utils",
    "@draw-editor/validate",
  ],
};

export default nextConfig;
