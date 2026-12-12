// CategoryBar.jsx - Horizontal category strip with a quick-jump trigger for all 41 categories
import { useState } from "react";
import CategoryModal from "./CategoryModal";

// Helper to normalize category entries whether they are strings or objects like { id, name }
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

export default function CategoryBar({
  categories = [],       // List of 41 categories from menu-data.json
  selectedCategory,      // Currently active category name or "all"
  onSelectCategory,      // Callback when a category pill is tapped
  totalItemsCount = 0,   // Total items count displayed on the "All" button
}) {
  // Controls whether the full 41-category picker modal is open
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      {/* Sticky sub-bar right below Header (top offset adjusts cleanly on mobile) */}
      <nav
        aria-label="Menu categories"
        className="sticky top-[116px] z-20 flex items-center gap-2 overflow-x-auto bg-[#1D110D]/95 backdrop-blur-md border-b border-[#442A21] px-4 py-2.5 [&::-webkit-scrollbar]:hidden"
      >
        {/* Button to open the full 41-category grid modal */}
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          aria-label="Browse all categories"
          className="shrink-0 flex items-center gap-1.5 rounded-full bg-[#2A1914] border border-[#F59E0B]/40 px-3 py-1.5 text-xs font-semibold text-[#FBBF24] hover:bg-[#362019] active:scale-95 transition"
        >
          {/* 2x2 grid icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
          >
            <rect width="7" height="7" x="3" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="14" rx="1" />
            <rect width="7" height="7" x="3" y="14" rx="1" />
          </svg>
          <span>Categories ({categories.length})</span>
        </button>

        {/* "All" category filter pill */}
        <button
          type="button"
          onClick={() => onSelectCategory("all")}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            selectedCategory === "all"
              ? "bg-[#B91C1C] text-[#FAF5F0] border border-[#FBBF24]/50 shadow-sm"
              : "bg-[#2A1914] text-[#C4A99B] border border-[#442A21] hover:text-[#FAF5F0]"
          }`}
        >
          All ({totalItemsCount})
        </button>

        {/* Horizontal list of individual menu categories */}
        {categories.map((category, index) => {
          const name = getCategoryName(category);
          const isSelected = selectedCategory === name;

          return (
            <button
              key={getCategoryKey(category, index)}
              type="button"
              onClick={() => onSelectCategory(name)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                isSelected
                  ? "bg-[#B91C1C] text-[#FAF5F0] border border-[#FBBF24]/50 shadow-sm"
                  : "bg-[#2A1914] text-[#C4A99B] border border-[#442A21] hover:text-[#FAF5F0]"
              }`}
            >
              {name}
            </button>
          );
        })}
      </nav>

      {/* Modal for jumping directly to any of the 41 categories */}
      <CategoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={(name) => {
          onSelectCategory(name);
          setIsModalOpen(false);
        }}
        totalItemsCount={totalItemsCount}
      />
    </>
  );
}

