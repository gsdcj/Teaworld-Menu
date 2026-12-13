import { useEffect, useMemo, useRef, useState } from "react";
import { getItemImage } from "../utils/categoryImages";
import TeaLoader from "./TeaLoader";

const DEFAULT_SLIDES = [
  {
    id: "karak-tea",
    category: "Hot Beverages",
    name: "Zafran Karak Tea",
    description:
      "Slow-brewed spiced tea infused with aromatic saffron and creamy milk.",
    image:
      "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "special-burger",
    category: "Special Burgers",
    name: "Tea World Crispy Burger",
    description:
      "Golden crispy fillet layered with melted cheese, crisp lettuce, and signature sauce.",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "fresh-juices",
    category: "Fresh Juices",
    name: "Royal Avocado Cocktail",
    description:
      "Chilled blended avocado layered with fresh fruit and rich creamy topping.",
    image:
      "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "biryani-plates",
    category: "Biryani & Meals",
    name: "Aromatic Spice Biryani",
    description:
      "Fragrant basmati rice steamed with traditional herbs, spices, and tender cuts.",
    image:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=80",
  },
];

function buildSlidesFromMenu(menuItems, fallbackSlides) {
  if (!Array.isArray(menuItems) || menuItems.length === 0) {
    return fallbackSlides;
  }

  const picked = [];
  const seenCategories = new Set();

  for (const item of menuItems) {
    if (!item?.name) continue;
    const cat = item.category || "Menu";
    if (!seenCategories.has(cat)) {
      seenCategories.add(cat);
      picked.push(item);
    }
    if (picked.length === 4) break;
  }

  if (picked.length < 4) {
    for (const item of menuItems) {
      if (!item?.name || picked.includes(item)) continue;
      picked.push(item);
      if (picked.length === 4) break;
    }
  }

  if (picked.length === 0) return fallbackSlides;

  return picked.map((item, idx) => {
    const category = item.category || "Signature";
    const priceLabel =
      item.price !== undefined && item.price !== null
        ? `QR ${item.price}`
        : Array.isArray(item.variants) && item.variants[0]?.price
        ? `From QR ${item.variants[0].price}`
        : "";

    const description =
      item.description ||
      (priceLabel
        ? `${category} favorite · ${priceLabel}`
        : `Freshly prepared ${category.toLowerCase()} from Tea World.`);

    return {
      id: item.id || item.code || `featured-${idx}`,
      category,
      name: item.name,
      description,
      image: item.image || item.img || "",
    };
  });
}

export default function FeaturedBanner({
  slides,
  menuItems = [],
  autoPlayMs = 4000,
  onSelectCategory,
}) {
  const safeSlides = useMemo(() => {
    if (Array.isArray(slides) && slides.length > 0) return slides;
    return buildSlidesFromMenu(menuItems, DEFAULT_SLIDES);
  }, [slides, menuItems]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [loadedIndex, setLoadedIndex] = useState(null);
  const [errorIndex, setErrorIndex] = useState(null);
  const imgLoaded = loadedIndex === activeIndex;
  const imgError = errorIndex === activeIndex;

  const touchStartXRef = useRef(null);

  useEffect(() => {
    if (activeIndex >= safeSlides.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, safeSlides.length]);

  useEffect(() => {
    if (isPaused || safeSlides.length <= 1) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % safeSlides.length);
    }, autoPlayMs);

    return () => window.clearInterval(timer);
  }, [isPaused, safeSlides.length, autoPlayMs]);

  const goToSlide = (index) => {
    const normalized =
      ((index % safeSlides.length) + safeSlides.length) % safeSlides.length;
    setActiveIndex(normalized);
  };

  const handleTouchStart = (e) => {
    setIsPaused(true);
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    const startX = touchStartXRef.current;
    const endX = e.changedTouches?.[0]?.clientX ?? null;
    touchStartXRef.current = null;

    if (startX !== null && endX !== null) {
      const deltaX = endX - startX;
      const swipeThreshold = 45;

      if (deltaX < -swipeThreshold) {
        goToSlide(activeIndex + 1);
      } else if (deltaX > swipeThreshold) {
        goToSlide(activeIndex - 1);
      }
    }

    window.setTimeout(() => setIsPaused(false), 1200);
  };

  const currentSlide = safeSlides[activeIndex] || safeSlides[0];
  const fallbackUrl = getItemImage({
    category: currentSlide.category,
    name: currentSlide.name,
  });
  const imageSrc = imgError
    ? fallbackUrl
    : currentSlide.image || fallbackUrl;

  return (
    <section
      aria-label="Featured categories and signature items"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="px-4 pt-3 pb-1 select-none"
    >
      <div className="relative overflow-hidden rounded-2xl bg-[#2A1914] border border-[#442A21] shadow-lg min-h-[156px] flex flex-col justify-between">
        {!imgLoaded && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#1D110D]/80">
            <TeaLoader label={null} size="sm" />
          </div>
        )}

        <img
          key={`${activeIndex}-${imageSrc}`}
          src={imageSrc}
          alt={currentSlide.name}
          loading="lazy"
          onLoad={() => setLoadedIndex(activeIndex)}
          onError={() => {
            setErrorIndex(activeIndex);
            setLoadedIndex(activeIndex);
          }}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ${
            imgLoaded ? "opacity-100" : "opacity-0"
          }`}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#140B08]/95 via-[#1D110D]/80 to-[#140B08]/45"
        />

        <div className="relative z-10 p-4 flex flex-col justify-between flex-1">
          <div>
            {currentSlide.category && (
              <span className="inline-block rounded-full bg-[#B91C1C]/80 border border-[#FBBF24]/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FBBF24] mb-1.5 backdrop-blur-xs">
                {currentSlide.category}
              </span>
            )}

            <h2 className="text-base font-extrabold text-[#FAF5F0] leading-snug line-clamp-1 drop-shadow">
              {currentSlide.name}
            </h2>

            <p className="mt-1 text-xs text-[#E5D3C8] leading-relaxed line-clamp-2 max-w-[82%] drop-shadow">
              {currentSlide.description}
            </p>
          </div>

          {onSelectCategory && currentSlide.category && (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => onSelectCategory(currentSlide.category)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#2A1914]/90 border border-[#FBBF24]/40 px-2.5 py-1 text-[11px] font-semibold text-[#FBBF24] hover:bg-[#3A221B] transition"
              >
                <span>Explore {currentSlide.category}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
        </div>

        {safeSlides.length > 1 && (
          <div className="relative z-10 flex items-center justify-between px-4 py-2 bg-[#140B08]/80 border-t border-[#442A21]/60 backdrop-blur-xs">
            <div
              className="flex items-center gap-1.5"
              role="tablist"
              aria-label="Featured slides"
            >
              {safeSlides.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id || idx}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Slide ${idx + 1}: ${slide.name}`}
                    onClick={() => goToSlide(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      isActive
                        ? "w-5 bg-[#FBBF24]"
                        : "w-1.5 bg-[#8E6E5E]/70 hover:bg-[#C4A99B]"
                    }`}
                  />
                );
              })}
            </div>

            <span className="text-[10px] text-[#C4A99B]">Swipe or tap</span>
          </div>
        )}
      </div>
    </section>
  );
}

