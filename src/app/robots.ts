import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://www.aiaon.tech";

  return {
    rules: [
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "Perplexity-User",
          "ClaudeBot",
          "Claude-SearchBot",
          "Applebot",
        ],
        allow: "/",
        disallow: [
          "/login",
          "/admin/",
          "/dashboard/admin",
          "/dashboard/admin/*",
          "/api/",
          "/*?sort=*",
          "/*?filter=*",
        ],
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/login",
          "/admin/",
          "/dashboard/admin",
          "/dashboard/admin/*",
          "/api/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
