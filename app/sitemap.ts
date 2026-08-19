import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { CATEGORIES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_BASE_URL || "https://otr-oman.vercel.app";

  const listings = await prisma.listing.findMany({
    where: { AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }] },
    select: { id: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 1000,
  });

  return [
    { url: base, changeFrequency: "hourly", priority: 1 },
    ...CATEGORIES.map((c) => ({
      url: `${base}/category/${c.id}`,
      changeFrequency: "hourly" as const,
      priority: 0.8,
    })),
    ...listings.map((l) => ({
      url: `${base}/listing/${l.id}`,
      lastModified: l.createdAt,
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
  ];
}
