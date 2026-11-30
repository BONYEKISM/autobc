import type { MetadataRoute } from "next";
import { getPublicVehicles } from "@/lib/vehicles/public-vehicles";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/contact`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${baseUrl}/inventory`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/mentions-legales`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${baseUrl}/politique-de-confidentialite`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${baseUrl}/cgv`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${baseUrl}/gestion-des-cookies`, changeFrequency: "yearly", priority: 0.2 },
  ];

  try {
    const { vehicles } = await getPublicVehicles({ limit: 1000 });
    return [
      ...staticRoutes,
      ...vehicles.map((vehicle) => ({
        url: `${baseUrl}/inventory/${vehicle.slug}`,
        lastModified: undefined,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
