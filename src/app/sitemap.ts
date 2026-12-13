import type { MetadataRoute } from "next";
import { SITE } from "@/lib/constants/site";
import { getAllPosts } from "@/lib/cms";

// Rendered on request (CMS responses are cached), so an image built without
// access to the CMS does not ship a sitemap with no news in it.
export const dynamic = "force-dynamic";

const staticPages: string[] = [
  "who-we-are",
  "facilities",
  "partners-and-clients",
  "faculty",
  "undergraduate-program",
  "graduate-program",
  "research",
  "software-engineering",
  "undergrad-admission",
  "graduate-admission",
  "tuition",
  "student-support",
  "short-trainings",
  "short-term-trainings",
  "library",
  "college-news",
  "inauguration",
  "student-appreciation-night",
  "workshop",
  "college-day",
  "bootcamp",
  "scholarship-recipients",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = SITE.url.replace(/\/$/, "");
  // A CMS outage must not take the rest of the sitemap down with it.
  const posts = await getAllPosts().catch(() => []);

  const staticEntries: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    ...staticPages.map((slug) => ({
      url: `${siteUrl}/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];

  const newsEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${siteUrl}/college-news/${post.slug}`,
    lastModified: post.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.65,
  }));

  return [...staticEntries, ...newsEntries];
}
