import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminDashboard from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

// The only gate for /admin. Every /api/admin/* route re-checks isAdmin
// itself too (see lib/adminAuth.ts) — this page-level check just keeps a
// non-admin from ever seeing the dashboard shell.
export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login?next=/admin");
  }

  const userId = (session!.user as any).id as string;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { isAdmin: true } });
  if (!user?.isAdmin) {
    redirect("/");
  }

  return <AdminDashboard />;
}
