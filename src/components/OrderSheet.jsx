// OrderSheet.jsx - Slide-up order summary with manual location input and WhatsApp handoff
import { useEffect, useState } from "react";

// Formats the order and typed location into a clean WhatsApp message URL
function buildWhatsAppUrl({
  ownerPhone,
  cartItems,
  cartTotal,
  customerName,
  locationNote,
}) {
  const cleanPhone = String(ownerPhone || "").replace(/[^\d]/g, "");
  const formattedTotal = Number.isInteger(cartTotal)
    ? cartTotal
    : Number(cartTotal || 0).toFixed(2);

  const itemLines = cartItems.map((item, idx) => {
    const codePart = item.code ? `[#${item.code}] ` : "";
    const variantPart = item.variant ? ` (${item.variant})` : "";
    const lineTotal = item.price * item.quantity;
    const formattedLineTotal = Number.isInteger(lineTotal)
      ? lineTotal
      : lineTotal.toFixed(2);

    return `${idx + 1}. ${item.quantity}x ${codePart}${item.name}${variantPart} — QR ${formattedLineTotal}`;
  });

  const lines = [
    "*TEA WORLD · عالم الشاي — New Order*",
    customerName.trim() ? `• *Customer:* ${customerName.trim()}` : null,
    locationNote.trim() ? `• *Location:* ${locationNote.trim()}` : null,
    "",
    "*Items:*",
    ...itemLines,
    "",
    `*Total: QR ${formattedTotal}*`,
  ].filter((line) => line !== null);

  const encodedMessage = encodeURIComponent(lines.join("\n"));
  return cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodedMessage}`
    : `https://wa.me/?text=${encodedMessage}`;
}

export default function OrderSheet({
  isOpen,                    // Whether the slide-up order sheet is visible
  onClose,                   // Callback to close the sheet
  cartItems = [],            // Array of items currently in the cart
  cartTotal = 0,             // Total cost in QR
  onUpdateQuantity,          // Callback: (cartKey, nextQuantity) => void
  onClearCart,               // Callback: () => void
  ownerPhone = "97450000000", // Default demo WhatsApp number (Qatar 974 + 8 digits)
}) {
  const [customerName, setCustomerName] = useState("");
  const [locationNote, setLocationNote] = useState("");

  // Allow closing with Escape key
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") onClose?.();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const formattedTotal = Number.isInteger(cartTotal)
    ? cartTotal
    : Number(cartTotal || 0).toFixed(2);

  const handleSendWhatsApp = (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    const url = buildWhatsAppUrl({
      ownerPhone,
      cartItems,
      cartTotal,
      customerName,
      locationNote,
    });

    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    // Dimmed overlay backdrop
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-xs"
      onClick={onClose}
    >
      {/* Slide-up bottom drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Your Tea World order"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#2A1914] border border-[#442A21] shadow-2xl overflow-hidden"
      >
        {/* Top drag handle indicator for mobile */}
        <div className="flex justify-center pt-2.5 pb-1 bg-[#1D110D] sm:hidden">
          <span className="h-1 w-10 rounded-full bg-[#442A21]" />
        </div>

        {/* Sheet Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#1D110D] border-b border-[#442A21]">
          <div>
            <h2 className="text-base font-extrabold text-[#FAF5F0]">
              Your Order
            </h2>
            <p className="text-xs text-[#C4A99B]">
              Review items, add location & send via WhatsApp
            </p>
          </div>

          <div className="flex items-center gap-2">
            {cartItems.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="rounded-lg bg-[#2A1914] border border-[#442A21] px-2.5 py-1.5 text-[11px] font-semibold text-[#C4A99B] hover:text-red-300 hover:border-red-500/40 transition"
              >
                Clear
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close order sheet"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2A1914] border border-[#442A21] text-sm text-[#FAF5F0] hover:border-[#F59E0B]/50"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Scrollable Content: Cart items + Customer/Location inputs */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cartItems.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-semibold text-[#FAF5F0]">
                Your order is empty
              </p>
              <p className="mt-1 text-xs text-[#9E8274]">
                Tap + on any karak, burger, or juice to start building your order.
              </p>
            </div>
          ) : (
            <>
              {/* Itemized Cart List */}
              <div className="space-y-2.5">
                {cartItems.map((item) => {
                  const lineTotal = item.price * item.quantity;
                  const formattedLineTotal = Number.isInteger(lineTotal)
                    ? lineTotal
                    : lineTotal.toFixed(2);

                  return (
                    <div
                      key={item.cartKey}
                      className="flex items-center justify-between gap-3 rounded-xl bg-[#1D110D] border border-[#442A21] p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {item.code && (
                            <span className="rounded bg-[#2A1914] px-1.5 py-0.5 text-[10px] font-mono text-[#C4A99B]">
                              #{item.code}
                            </span>
                          )}
                          <p className="text-sm font-bold text-[#FAF5F0] truncate">
                            {item.name}
                          </p>
                        </div>

                        <div className="mt-0.5 flex items-center gap-2 text-xs">
                          {item.variant && (
                            <span className="font-semibold text-[#FBBF24]">
                              {item.variant}
                            </span>
                          )}
                          <span className="text-[#9E8274]">
                            QR {item.price} each
                          </span>
                        </div>
                      </div>

                      {/* Quantity Stepper + Line Subtotal */}
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="flex items-center gap-1.5 rounded-full bg-[#2A1914] border border-[#442A21] px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity?.(item.cartKey, item.quantity - 1)
                            }
                            aria-label={`Decrease ${item.name} quantity`}
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1D110D] text-xs font-bold text-[#FAF5F0] hover:bg-[#B91C1C] transition"
                          >
                            −
                          </button>
                          <span className="min-w-[18px] text-center text-xs font-bold text-[#FBBF24]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity?.(item.cartKey, item.quantity + 1)
                            }
                            aria-label={`Increase ${item.name} quantity`}
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-[#B91C1C] text-xs font-bold text-[#FAF5F0] hover:bg-[#991B1B] transition"
                          >
                            +
                          </button>
                        </div>

                        <span className="w-14 text-right text-xs font-extrabold text-[#FAF5F0]">
                          QR {formattedLineTotal}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Manual Name & Location Input Form */}
              <form
                id="whatsapp-order-form"
                onSubmit={handleSendWhatsApp}
                className="space-y-3 rounded-2xl bg-[#1D110D] border border-[#442A21] p-3.5"
              >
                <div>
                  <label
                    htmlFor="tw-customer-name"
                    className="block text-[11px] font-semibold text-[#C4A99B] mb-1"
                  >
                    Name (optional)
                  </label>
                  <input
                    id="tw-customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Hassan"
                    className="w-full rounded-xl bg-[#2A1914] border border-[#442A21] px-3 py-2 text-xs text-[#FAF5F0] placeholder-[#9E8274] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="tw-location-input"
                    className="block text-[11px] font-semibold text-[#C4A99B] mb-1"
                  >
                    Location / Address / Notes
                  </label>
                  <textarea
                    id="tw-location-input"
                    rows={2}
                    value={locationNote}
                    onChange={(e) => setLocationNote(e.target.value)}
                    placeholder="Type your area, street, building, table, or note..."
                    className="w-full rounded-xl bg-[#2A1914] border border-[#442A21] px-3 py-2 text-xs text-[#FAF5F0] placeholder-[#9E8274] focus:border-[#F59E0B] focus:outline-none resize-none"
                  />
                </div>
              </form>
            </>
          )}
        </div>

        {/* Sticky Footer: Total + WhatsApp Action Button */}
        {cartItems.length > 0 && (
          <div className="border-t border-[#442A21] bg-[#1D110D] px-5 py-3.5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#C4A99B]">
                Total Payable
              </span>
              <span className="text-lg font-extrabold text-[#FBBF24]">
                QR {formattedTotal}
              </span>
            </div>

            <button
              type="submit"
              form="whatsapp-order-form"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] py-3.5 text-sm font-extrabold text-white shadow-lg active:scale-[0.99] transition"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <span>Send Order via WhatsApp</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

