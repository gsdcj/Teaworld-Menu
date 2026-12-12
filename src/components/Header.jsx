// Header.jsx - Sticky top header styled to match Tea World's actual brand palette
export default function Header({
  searchQuery,     // Current text inside the search input
  onSearchChange,  // Function to update searchQuery when typing or clearing
  cartCount,       // Total number of items currently in the order
  onOpenCart,      // Callback triggered when tapping the top-right cart icon
}) {
  return (
    // Sticky deep roasted-tea brown header with warm bronze bottom border
    <header className="sticky top-0 z-30 bg-[#1D110D]/95 backdrop-blur-md border-b border-[#442A21] px-4 pt-3.5 pb-3">
      {/* Top row: Bilingual Tea World branding on the left, Cart button on the right */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          {/* Crimson & Golden Tea emblem inspired by the Tea World cup logo */}
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B91C1C] border border-[#F59E0B]/40 text-[#FBBF24] shadow-sm">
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
              <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
              <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
              <line x1="6" x2="6" y1="2" y2="4" />
              <line x1="10" x2="10" y1="2" y2="4" />
              <line x1="14" x2="14" y1="2" y2="4" />
            </svg>
          </div>

          {/* Shop Name (English + Arabic) & Branches Subtitle */}
          <div>
            <div className="flex items-baseline gap-2">
              <h1 className="text-base font-extrabold tracking-wide text-[#FAF5F0] leading-tight">
                TEA WORLD
              </h1>
              <span className="text-sm font-semibold text-[#FBBF24]">
                عالم الشاي
              </span>
            </div>
            <p className="text-[11px] text-[#C4A99B] truncate max-w-[235px]">
              Al Hilal · Al Rawda · Al Sadd · Ain Khalid
            </p>
          </div>
        </div>

        {/* Cart Button with Crimson Live Item Count Badge */}
        <button
          type="button"
          onClick={onOpenCart}
          aria-label="Open order summary"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#2A1914] border border-[#442A21] text-[#FAF5F0] hover:border-[#F59E0B]/50 active:scale-95 transition"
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
            <circle cx="8" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
          </svg>

          {/* Show badge only when at least 1 item is in the cart */}
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#B91C1C] border border-[#FBBF24]/50 px-1 text-[11px] font-bold text-white shadow">
              {cartCount}
            </span>
          )}
        </button>
      </div>

      {/* Bottom row: Full-width search input in warm mahogany surface */}
      <div className="relative">
        {/* Magnifying glass icon inside left side of input */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9E8274]"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search karak, burgers, juices, or item code..."
          className="w-full rounded-xl bg-[#2A1914] border border-[#442A21] py-2.5 pl-9 pr-9 text-sm text-[#FAF5F0] placeholder-[#9E8274] focus:border-[#F59E0B] focus:outline-none transition"
        />

        {/* Clear ("×") button shown only when user has typed something */}
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full bg-[#442A21] text-xs text-[#FAF5F0] hover:bg-[#5A382C]"
          >
            ✕
          </button>
        )}
      </div>
    </header>
  );
}

