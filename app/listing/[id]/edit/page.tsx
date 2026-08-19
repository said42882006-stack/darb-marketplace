import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import EditAdForm from "@/components/EditAdForm";

export const dynamic = "force-dynamic";

function parseImages(images: string): string[] {
  try {
    const arr = JSON.parse(images);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export default async function EditListingPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect(`/login?next=/listing/${params.id}/edit`);
  }

  const listing = await prisma.listing.findUnique({ where: { id: params.id } });
  if (!listing) notFound();

  const userId = (session!.user as any).id as string;
  if (listing.userId !== userId) {
    redirect("/account");
  }

  return (
    <EditAdForm
      listingId={listing.id}
      category={listing.category}
      initialTitle={listing.title}
      initialDescription={listing.description}
      initialPrice={listing.price}
      initialImages={parseImages(listing.images)}
      initialOwnerPhone={listing.ownerPhone ?? ""}
      initialLocation={listing.location ?? ""}
      initialFromPlace={listing.fromPlace ?? ""}
      initialToPlace={listing.toPlace ?? ""}
    />
  );
}
