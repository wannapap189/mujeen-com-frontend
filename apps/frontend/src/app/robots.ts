import type {MetadataRoute} from "next";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.SITE_URL || "https://www.mujeen.com").replace(/\/$/, "");
  if (process.env.SITE_INDEXABLE !== "true") {
    return {rules: {userAgent: "*", disallow: "/"}};
  }
  return {
    rules: {userAgent: "*", allow: "/", disallow: "/api/"},
    sitemap: base + "/sitemap.xml",
  };
}
