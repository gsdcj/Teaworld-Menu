// OrderBar.jsx - Floating bottom summary pill that opens the WhatsApp order sheet
export default function OrderBar({
  cartCount = 0, // Total quantity of items currently in the order
  cartTotal = 0, // Combined subtotal in Qatari Riyals (QR)
  onOpenCart,    // Callback triggered when tapping the order bar
}) {
  // Hide the floating bar until at least one item is added
  if (cartCount <= 0) return null;

  const formattedTotal = Number.isInteger(cartTotal)
    ? cartTotal
    : cartTotal.toFixed(2);

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 pointer-events-none px-4 pb-4 pt-2 bg-gradient-to-t from-[#1D110D] via-[#1D110D]/80 to-transparent">
      <button
        type="button"
        onClick={onOpenCart}
        aria-label={`View order with ${cartCount} ${
          cartCount === 1 ? "item" : "items"
        } totaling QR ${formattedTotal}`}
        className="pointer-events-auto mx-auto flex w-full max-w-xl items-center justify-between rounded-2xl bg-[#B91C1C] border border-[#FBBF24]/60 px-4 py-3.5 text-[#FAF5F0] shadow-2xl shadow-black/60 hover:bg-[#991B1B] active:scale-[0.99] transition"
      >
        {/* Left: Cart icon + item count */}
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1D110D]/40 border border-[#FBBF24]/30 text-[#FBBF24]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
          </span>

          <span className="text-sm font-extrabold tracking-wide">
            View Order · {cartCount} {cartCount === 1 ? "item" : "items"}
          </span>
        </div>

        {/* Right: Order total in QR + subtle chevron */}
        <div className="flex items-center gap-2">
          <span className="rounded-xl bg-[#1D110D]/60 border border-[#FBBF24]/35 px-3 py-1 text-sm font-extrabold text-[#FBBF24]">
            QR {formattedTotal}
          </span>
          <span aria-hidden="true" className="text-sm font-bold text-[#FAF5F0]">
            ↑
          </span>
        </div>
      </button>
    </div>
  );
}

