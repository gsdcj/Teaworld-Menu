// CategoryModal.jsx - Bottom/center sheet displaying all categories for fast jumping
import { useEffect } from "react";

function getCategoryName(category) {
  if (typeof category === "string") return category;
  return category?.name || category?.title || String(category);
}

function getCategoryKey(category, index) {
  if (typeof category === "object" && category !== null) {
    return category.id ?? category.slug ?? category.name ?? index;
  }
  return `${category}-${index}`;
}

export default function CategoryModal({
  isOpen,                // Whether the modal is visible
  onClose,               // Closes the modal without changing selection
  categories = [],       // Full list of categories
  selectedCategory,      // Currently selected category name or "all"
  onSelectCategory,      // Selects a category and closes the modal
  totalItemsCount = 0,   // Count shown on the "All Items" tile
}) {
  // Close modal when pressing Escape on desktop/keyboard
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    // Dimmed backdrop over the menu screen
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      {/* Modal card; stopPropagation prevents clicks inside from closing */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="All menu categories"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[82vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#2A1914] border border-[#442A21] shadow-2xl overflow-hidden"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#442A21] bg-[#1D110D]">
          <div>
            <h2 className="text-base font-bold text-[#FAF5F0]">
              All Categories
            </h2>
            <p className="text-xs text-[#C4A99B]">
              {categories.length} sections available
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close categories modal"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2A1914] border border-[#442A21] text-sm text-[#FAF5F0] hover:border-[#F59E0B]/50"
          >
            ✕
          </button>
        </div>

        {/* Scrollable 2-column category list for easy thumb tapping */}
        <div className="overflow-y-auto p-4 grid grid-cols-2 gap-2.5">
          {/* "All Items" option at the top */}
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            className={`col-span-2 flex items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
              selectedCategory === "all"
                ? "bg-[#B91C1C] text-[#FAF5F0] border border-[#FBBF24]/50"
                : "bg-[#1D110D] text-[#FAF5F0] border border-[#442A21] hover:border-[#F59E0B]/40"
            }`}
          >
            <span>All Menu Items</span>
            <span className="rounded-full bg-black/30 px-2.5 py-0.5 text-xs text-[#FBBF24]">
              {totalItemsCount}
            </span>
          </button>

          {/* All 41 categories */}
          {categories.map((category, index) => {
            const name = getCategoryName(category);
            const isSelected = selectedCategory === name;

            return (
              <button
                key={getCategoryKey(category, index)}
                type="button"
                onClick={() => onSelectCategory(name)}
                className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-left text-xs font-semibold transition ${
                  isSelected
                    ? "bg-[#B91C1C] text-[#FAF5F0] border border-[#FBBF24]/50"
                    : "bg-[#1D110D] text-[#FAF5F0] border border-[#442A21] hover:border-[#F59E0B]/40"
                }`}
              >
                <span className="line-clamp-2 leading-snug">{name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

