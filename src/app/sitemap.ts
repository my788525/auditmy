import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const BASE_URL = "https://auditmy.cv";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-11");
  const routes = [
    "/",
    "/ats-formatting-scanner/",
    "/jd-keyword-matcher/",
    "/federal-resume-checker/",
    "/impact-verb-auditor/",
    "/career-gap-framer/",
    "/methodology/",
    "/about/",
    "/editorial-policy/",
    "/privacy-policy/",
    "/disclaimer/",
    "/affiliate-disclosure/",
    "/contact/",
  ];

  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1.0 : route.includes("scanner") || route.includes("matcher") || route.includes("checker") || route.includes("auditor") || route.includes("framer") ? 0.9 : 0.5,
  }));
}
