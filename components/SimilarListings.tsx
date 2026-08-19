import { prisma } from "@/lib/prisma";
import ListingCard from "./ListingCard";

export default async function SimilarListings({ category, excludeId }: { category: string; excludeId: string }) {
  const listings = await prisma.listing.findMany({
    where: {
      category,
      id: { not: excludeId },
      AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }],
    },
    orderBy: { createdAt: "desc" },
    take: 6,
  });

  if (listings.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-lg font-bold text-navy">إعلانات مشابهة</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {listings.map((l) => (
          <ListingCard key={l.id} listing={l} />
        ))}
      </div>
    </div>
  );
}
