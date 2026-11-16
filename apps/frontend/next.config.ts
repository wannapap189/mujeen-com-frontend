import type { NextConfig } from "next";
const backend = (process.env.BACKEND_URL || "http://127.0.0.1:3101").replace(/\/$/, "");
const config: NextConfig = {
  poweredByHeader: false,
  transpilePackages: ["@mujeen/content"],
  async rewrites() { return [{ source: "/api/:path*", destination: backend + "/api/:path*" }]; },
  async headers() { return [{ source: "/:path*", headers: [{key:"X-Content-Type-Options",value:"nosniff"},{key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},{key:"X-Frame-Options",value:"SAMEORIGIN"}] }]; }
};
export default config;
