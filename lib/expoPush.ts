// Expo's push service — free, no account/API key needed beyond the recipient's
// Expo push token. Docs: https://docs.expo.dev/push-notifications/sending-notifications/
export async function sendExpoPush(to: string, title: string, body: string, data?: Record<string, unknown>) {
  if (!to?.startsWith("ExponentPushToken")) return; // ignore malformed/missing tokens
  try {
    await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ to, title, body, data, sound: "default" }),
    });
  } catch (err) {
    console.error("[push] send failed:", err);
  }
}

// Sends one push in a batch request per up-to-100 recipients (Expo's limit
// per call). Used for the "الاحترافية" plan's perk: every app user gets
// notified when a subscriber on that plan publishes a listing.
async function sendExpoPushBatch(tokens: string[], title: string, body: string, data?: Record<string, unknown>) {
  const valid = tokens.filter((t) => t?.startsWith("ExponentPushToken"));
  const CHUNK = 100;
  for (let i = 0; i < valid.length; i += CHUNK) {
    const chunk = valid.slice(i, i + CHUNK);
    try {
      await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(chunk.map((to) => ({ to, title, body, data, sound: "default" }))),
      });
    } catch (err) {
      console.error("[push] batch send failed:", err);
    }
  }
}

export async function notifyAllUsersOfNewListing(
  listing: { id: string; title: string; category: string; userId: string | null },
  publisherName: string
) {
  const { prisma } = await import("./prisma");
  const { CATEGORY_MAP } = await import("./constants");

  const recipients = await prisma.user.findMany({
    where: { pushToken: { not: null }, ...(listing.userId ? { id: { not: listing.userId } } : {}) },
    select: { pushToken: true },
  });
  const tokens = recipients.map((r: { pushToken: string | null }) => r.pushToken).filter((t: string | null): t is string => !!t);
  if (tokens.length === 0) return;

  const categoryLabel = CATEGORY_MAP[listing.category]?.label ?? listing.category;
  await sendExpoPushBatch(
    tokens,
    "إعلان جديد على شامل 🎉",
    `${publisherName} نشر إعلانًا جديدًا: ${listing.title} (${categoryLabel})`,
    { listingId: listing.id }
  );
}
