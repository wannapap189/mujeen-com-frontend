import type {MetadataRoute} from "next";
import pages from "@mujeen/content/pages";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  if (process.env.SITE_INDEXABLE !== "true") return [];
  const base = (process.env.SITE_URL || "https://www.mujeen.com").replace(/\/$/, "");
  return Object.keys(pages).filter(key => {
    const route = key.replace(/^(en|zh)\//, "");
    return !/^(saved|my-mujeen|compare|passport|lottery)(\/|$)/.test(route);
  }).map(key => {
    const route = key.replace(/^(en|zh)\//, "");
    return {
      url: base + "/" + key,
      lastModified: "2026-11-17",
      alternates: {languages: {
        th: base + "/" + route,
        en: base + "/en/" + route,
        "zh-Hant": base + "/zh/" + route,
        "x-default": base + "/" + route,
      }},
    };
  });
}
