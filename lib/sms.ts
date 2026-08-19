import { toE164Oman } from "./phone";

// Uses the same Twilio account as before, but plain SMS instead of WhatsApp —
// no message-template approval is required for SMS, so this works immediately
// once a Twilio SMS-capable phone number is configured.
function hasLiveTwilio() {
  return !!process.env.TWILIO_ACCOUNT_SID && !!process.env.TWILIO_AUTH_TOKEN && !!process.env.TWILIO_SMS_FROM;
}

export async function sendSmsOtp(phone: string, code: string): Promise<{ sent: boolean; mode: "live" | "mock" }> {
  const to = toE164Oman(phone);
  const body = `شامل: كود التحقق الخاص بك هو ${code}. صالح لمدة 10 دقائق.`;

  if (!hasLiveTwilio()) {
    console.log(`[sms] Twilio not configured — would send OTP "${code}" to ${to}`);
    return { sent: false, mode: "mock" };
  }

  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const auth = Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString("base64");

  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      From: process.env.TWILIO_SMS_FROM!, // e.g. "+15017122661" — a Twilio SMS-capable number, NOT the "whatsapp:" prefixed one
      To: to,
      Body: body,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("[sms] Twilio send failed:", err);
    return { sent: false, mode: "live" };
  }

  return { sent: true, mode: "live" };
}
