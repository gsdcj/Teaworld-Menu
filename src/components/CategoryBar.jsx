// CategoryBar.jsx - Horizontal category strip with auto-scroll sync and quick-jump modal
import { useEffect, useRef, useState } from "react";
import CategoryModal from "./CategoryModal";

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
  categories = [],
  selectedCategory,
  onSelectCategory,
  totalItemsCount = 0,
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const pillRefs = useRef({});

  // Scroll the active pill into view smoothly whenever selectedCategory changes
  useEffect(() => {
    const activeEl = pillRefs.current[selectedCategory];
    const bar = activeEl?.parentElement;
    if (bar) {
      // Move only the pill strip, so the page's own scroll animation isn't interrupted
      const pill = activeEl.getBoundingClientRect();
      const box = bar.getBoundingClientRect();
      bar.scrollBy({
        left: pill.left + pill.width / 2 - (box.left + box.width / 2),
        behavior: "smooth",
      });
    }
  }, [selectedCategory]);

  return (
    <>
      <nav
        aria-label="Menu categories"
        className="sticky top-[116px] z-20 flex items-center gap-2 overflow-x-auto bg-[#1D110D]/95 backdrop-blur-md border-b border-[#442A21] px-4 py-2.5 [&::-webkit-scrollbar]:hidden"
      >
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          aria-label="Browse all categories"
          className="shrink-0 flex items-center gap-1.5 rounded-full bg-[#2A1914] border border-[#F59E0B]/40 px-3 py-1.5 text-xs font-semibold text-[#FBBF24] hover:bg-[#362019] active:scale-95 transition"
        >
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

        <button
          ref={(el) => {
            pillRefs.current["all"] = el;
          }}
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

        {categories.map((category, index) => {
          const name = getCategoryName(category);
          const isSelected = selectedCategory === name;

          return (
            <button
              key={getCategoryKey(category, index)}
              ref={(el) => {
                pillRefs.current[name] = el;
              }}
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
