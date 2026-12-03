import { MetadataRoute } from "next";
import { fetchAllSlugs } from "@/app/actions/postActions";

const BASE_URL = "https://www.shayariprime.com";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const now = new Date();

    const staticRoutes: MetadataRoute.Sitemap = [
        { url: BASE_URL, lastModified: now, changeFrequency: "daily", priority: 1.0 },
        { url: `${BASE_URL}/kavita`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
        // Shayari category pages (path-based)
        { url: `${BASE_URL}/category/sad`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
        { url: `${BASE_URL}/category/romantic`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
        { url: `${BASE_URL}/category/motivational`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
        { url: `${BASE_URL}/category/mix`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
        // Kavita category pages (path-based)
        { url: `${BASE_URL}/kavita/category/sad`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
        { url: `${BASE_URL}/kavita/category/romantic`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
        { url: `${BASE_URL}/kavita/category/motivational`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
        { url: `${BASE_URL}/kavita/category/mix`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
        { url: `${BASE_URL}/about`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
        { url: `${BASE_URL}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
        { url: `${BASE_URL}/privacy-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
        { url: `${BASE_URL}/disclaimer`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
        { url: `${BASE_URL}/terms-and-conditions`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    ];

    // Dynamic post routes — only kavita (shayari pages redirect to / so skip them)
    let postRoutes: MetadataRoute.Sitemap = [];
    try {
        const slugs = await fetchAllSlugs();
        postRoutes = slugs
            .filter((s) => s.type === "kavita")
            .map((s) => ({
                url: `${BASE_URL}/kavita/${s.slug}`,
                lastModified: new Date(s.updatedAt),
                changeFrequency: "weekly" as const,
                priority: 0.8,
            }));
    } catch {
        // Sitemap can be generated without post routes if DB is unavailable
    }

    return [...staticRoutes, ...postRoutes];
}
