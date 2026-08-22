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
// per call). Used for the "الاحترافية" plan's perk (every app user notified
// on a new listing) and for saved-search alert matches.
export async function sendExpoPushBatch(tokens: string[], title: string, body: string, data?: Record<string, unknown>) {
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

// Replays every saved search in the new listing's category against the
// listing itself (via the exact same buildListingWhere the browse/search
// endpoints use, so "matches" here means precisely what it would mean if
// the saved-search owner ran that search right now) and pushes a
// notification to each one that matches, skipping the poster's own
// searches. Called fire-and-forget right after a listing is created.
export async function notifySavedSearchMatches(listing: { id: string; title: string; category: string; userId: string | null }) {
  const { prisma } = await import("./prisma");
  const { buildListingWhere } = await import("./listingWhere");
  const { parsePhoneNumber } = await import("./countries");

  const savedSearches = await prisma.savedSearch.findMany({
    where: { category: listing.category, ...(listing.userId ? { userId: { not: listing.userId } } : {}) },
    include: { user: { select: { pushToken: true, phone: true } } },
  });
  if (savedSearches.length === 0) return;

  const matchedTokens: string[] = [];
  for (const search of savedSearches) {
    if (!search.user.pushToken) continue;
    const params = new URLSearchParams(search.params);
    // GET /api/listings always scopes browsing to the viewer's own country —
    // a saved search has to honor that too, or its owner would get notified
    // about listings they'd never actually see if they re-ran the search.
    const ownerCountry = search.user.phone ? parsePhoneNumber(search.user.phone).country.code : "OM";
    const where = { ...buildListingWhere(search.category, params), country: ownerCountry, id: listing.id };
    const found = await prisma.listing.findFirst({ where });
    if (found) matchedTokens.push(search.user.pushToken);
  }
  if (matchedTokens.length === 0) return;

  await sendExpoPushBatch(
    matchedTokens,
    "إعلان جديد يطابق بحثك المحفوظ 🔔",
    listing.title,
    { listingId: listing.id }
  );
}
