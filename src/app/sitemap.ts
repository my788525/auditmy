import type { MetadataRoute } from "next";
import { GUIDES } from "@/data/guides";

export const dynamic = "force-static";

const BASE_URL = "https://auditmy.cv";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-11");
  const staticRoutes = [
    "/",
    "/ats-formatting-scanner/",
    "/jd-keyword-matcher/",
    "/federal-resume-checker/",
    "/impact-verb-auditor/",
    "/career-gap-framer/",
    "/ats-parser-compatibility-matrix/",
    "/federal-vs-private-resume-rules/",
    "/resources/",
    "/methodology/",
    "/about/",
    "/editorial-policy/",
    "/privacy-policy/",
    "/disclaimer/",
    "/affiliate-disclosure/",
    "/contact/",
  ];
  const guideRoutes = GUIDES.map((g) => `/guides/${g.slug}/`);

  return [...staticRoutes, ...guideRoutes].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority:
      route === "/"
        ? 1.0
        : route.includes("scanner") ||
            route.includes("matcher") ||
            route.includes("checker") ||
            route.includes("auditor") ||
            route.includes("framer")
          ? 0.9
          : route.includes("matrix") || route.includes("federal-vs-private") || route.startsWith("/guides/")
            ? 0.8
            : 0.5,
  }));
}
