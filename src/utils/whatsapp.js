// whatsapp.js - Builds a wa.me click-to-chat URL with a formatted Tea World order summary

// Strips spaces, '+', dashes, and parentheses so only digits remain
export function sanitizePhoneNumber(phone) {
  return String(phone || "").replace(/[^\d]/g, "");
}

export function formatQr(amount) {
  const num = Number(amount || 0);
  if (!Number.isFinite(num)) return "0";
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

export function buildWhatsAppOrderUrl({
  ownerPhone,
  cartItems = [],
  cartTotal = 0,
  customerName = "",
  locationNote = "",
}) {
  const cleanPhone = sanitizePhoneNumber(ownerPhone);

  const itemLines = cartItems.map((item, idx) => {
    const codePart = item.code ? `[#${item.code}] ` : "";
    const variantPart = item.variant ? ` (${item.variant})` : "";
    const lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 0);

    return `${idx + 1}. ${item.quantity}x ${codePart}${item.name}${variantPart} — ${item.price > 0 ? `QR ${formatQr(lineTotal)}` : "Price on request"}`;
  });

  const messageLines = [
    "*TEA WORLD · عالم الشاي — New Order*",
    customerName.trim() ? `• *Customer:* ${customerName.trim()}` : null,
    locationNote.trim() ? `📍 *Location:* ${locationNote.trim()}` : null,
    "",
    "*Items:*",
    ...itemLines,
    "",
    `*Total: QR ${formatQr(cartTotal)}*${cartItems.some((i) => !(i.price > 0)) ? " + items priced on request" : ""}`,
  ].filter((line) => line !== null);

  const encodedText = encodeURIComponent(messageLines.join("\n"));

  // If a phone number is provided, open chat with that number; otherwise open WhatsApp share/contact picker
  return cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodedText}`
    : `https://wa.me/?text=${encodedText}`;
}

