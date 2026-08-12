// Normalizes a phone number to E.164 format. If the input already carries an
// explicit country code (starts with "+"), that's respected as-is — this lets
// the mobile app's country picker (Oman, Saudi, UAE, etc.) work correctly.
// Bare local numbers (no "+") are still assumed to be Omani for backward
// compatibility with existing accounts and any legacy plain-8-digit input.
export function toE164Oman(phone: string): string {
  const trimmed = phone.trim();
  if (trimmed.startsWith("+")) {
    return `+${trimmed.replace(/\D/g, "")}`;
  }
  let digits = trimmed.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = digits.slice(1);
  if (digits.length === 8) digits = `968${digits}`;
  return `+${digits}`;
}

// Same normalization but without the leading "+", for wa.me links.
export function toWhatsAppDigits(phone: string): string {
  return toE164Oman(phone).replace("+", "");
}

export function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
