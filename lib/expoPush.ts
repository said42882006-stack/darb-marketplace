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
