import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveUserId } from "@/lib/mobileAuth";

// Same web-session-or-mobile-token resolution as resolveUserId, plus the
// isAdmin check — every admin API route calls this independently rather
// than trusting the /admin page's own gate, since API routes are reachable
// directly regardless of what any page renders.
export async function resolveAdminUserId(req: NextRequest): Promise<string | null> {
  const userId = await resolveUserId(req);
  if (!userId) return null;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { isAdmin: true } });
  return user?.isAdmin ? userId : null;
}
