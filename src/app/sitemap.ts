import type { MetadataRoute } from "next";
import { EDU_CATALOG } from "@/lib/eduCatalog";
import { SYSTEMS_20_CATALOG } from "@/data/systems-20-catalog";
import { EXAM_ARENAS_CATALOG } from "@/data/examArenasCatalog";
import ebooksCatalog from "@/data/ebooks-catalog.json";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.aiaon.tech";
  const now = new Date();

  const publicRoutes: {
    path: string;
    priority: number;
    changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  }[] = [
    { path: "", priority: 1.0, changeFrequency: "daily" },
    { path: "/arenas", priority: 0.95, changeFrequency: "daily" },
    { path: "/systems", priority: 0.95, changeFrequency: "daily" },
    { path: "/ai-services", priority: 0.95, changeFrequency: "weekly" },
    { path: "/edu", priority: 0.95, changeFrequency: "daily" },
    { path: "/ebooks", priority: 0.95, changeFrequency: "weekly" },
    { path: "/mall", priority: 0.85, changeFrequency: "weekly" },
    { path: "/digital-vault", priority: 0.9, changeFrequency: "daily" },
    { path: "/playbook", priority: 0.9, changeFrequency: "weekly" },
    { path: "/freebies", priority: 0.9, changeFrequency: "daily" },
    { path: "/line-stickers", priority: 0.85, changeFrequency: "weekly" },
    { path: "/teacher-prep", priority: 0.9, changeFrequency: "weekly" },
    { path: "/music-store", priority: 0.85, changeFrequency: "weekly" },
    { path: "/bundles", priority: 0.85, changeFrequency: "weekly" },
    { path: "/student-vault", priority: 0.8, changeFrequency: "weekly" },
    { path: "/ai-caretaker", priority: 0.8, changeFrequency: "weekly" },
    { path: "/services", priority: 0.8, changeFrequency: "weekly" },
    { path: "/music-templates", priority: 0.7, changeFrequency: "weekly" },
    { path: "/band-grooving", priority: 0.7, changeFrequency: "weekly" },
    { path: "/about", priority: 0.8, changeFrequency: "weekly" },
    { path: "/transparency", priority: 0.7, changeFrequency: "monthly" },
    { path: "/saas", priority: 0.6, changeFrequency: "monthly" },
    { path: "/terms", priority: 0.4, changeFrequency: "monthly" },
    { path: "/privacy", priority: 0.4, changeFrequency: "monthly" },
    { path: "/refund", priority: 0.4, changeFrequency: "monthly" },
  ];

  // 11 Exam Arenas + 11 ShortNote Pages + TGATPro Living E-Book
  const arenaRoutes: MetadataRoute.Sitemap = EXAM_ARENAS_CATALOG.flatMap((arena) => [
    {
      url: `${baseUrl}${arena.slugPath}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/arenas/${arena.id}/shortnote`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
  ]);

  const tgatBookRoute: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/arenas/tgatpro/book`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
  ];

  // 21 Systems (/systems/[sku])
  const systemRoutes: MetadataRoute.Sitemap = SYSTEMS_20_CATALOG.map((sys) => ({
    url: `${baseUrl}/systems/${sys.sku}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: sys.sku === "SCH-EXAMLOCK-01" ? 0.95 : 0.85,
  }));

  // 31 E-Books (/ebooks/[code])
  const ebookRoutes: MetadataRoute.Sitemap = (ebooksCatalog as Array<{ code: string }>).map(
    (eb) => ({
      url: `${baseUrl}/ebooks/${eb.code}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: eb.code === "EB-VPA-31" ? 0.95 : 0.8,
    })
  );

  // Edu-Verse (/edu/[slug])
  const eduBookRoutes: MetadataRoute.Sitemap = EDU_CATALOG.map((book) => ({
    url: `${baseUrl}/edu/${book.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  return [
    ...publicRoutes.map((route) => ({
      url: `${baseUrl}${route.path}`,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...arenaRoutes,
    ...tgatBookRoute,
    ...systemRoutes,
    ...ebookRoutes,
    ...eduBookRoutes,
  ];
}
