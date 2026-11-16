import type { NextConfig } from "next";
const config: NextConfig = { poweredByHeader: false, transpilePackages: ["@mujeen/content"], serverExternalPackages: ["node:sqlite"] };
export default config;
