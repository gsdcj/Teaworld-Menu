// FeaturedBanner.jsx - Auto-scrolling, swipeable category/item highlight banner with TeaLoader lazy loading
import { useEffect, useRef, useState } from "react";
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
      "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "special-burger",
    category: "Special Burgers",
    name: "Tea World Crispy Burger",
    description:
      "Golden crispy fillet layered with melted cheese, crisp lettuce, and signature sauce.",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "fresh-juices",
    category: "Fresh Juices",
    name: "Royal Avocado Cocktail",
    description:
      "Chilled blended avocado layered with fresh fruit and rich creamy topping.",
    image:
      "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "biryani-plates",
    category: "Biryani & Meals",
    name: "Aromatic Spice Biryani",
    description:
      "Fragrant basmati rice steamed with traditional herbs, spices, and tender cuts.",
    image:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80",
  },
];

export default function FeaturedBanner({
  slides = DEFAULT_SLIDES,
  autoPlayMs = 4000,
  onSelectCategory,
}) {
  const safeSlides =
    Array.isArray(slides) && slides.length > 0 ? slides : DEFAULT_SLIDES;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const touchStartXRef = useRef(null);

  useEffect(() => {
    if (activeIndex >= safeSlides.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, safeSlides.length]);

  useEffect(() => {
    setImgLoaded(false);
    setImgError(false);
  }, [activeIndex]);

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
  const fallbackUrl = getItemImage({ category: currentSlide.category });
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
      <div className="relative overflow-hidden rounded-2xl bg-[#2A1914] border border-[#442A21] shadow-lg">
        <div className="flex items-stretch min-h-[136px]">
          <div className="flex-1 p-3.5 flex flex-col justify-between min-w-0">
            <div>
              {currentSlide.category && (
                <span className="inline-block rounded-full bg-[#B91C1C]/25 border border-[#B91C1C]/50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FBBF24] mb-1.5">
                  {currentSlide.category}
                </span>
              )}

              <h2 className="text-sm font-extrabold text-[#FAF5F0] leading-snug line-clamp-1">
                {currentSlide.name}
              </h2>

              <p className="mt-1 text-xs text-[#C4A99B] leading-relaxed line-clamp-2">
                {currentSlide.description}
              </p>
            </div>

            {onSelectCategory && currentSlide.category && (
              <div className="mt-2.5">
                <button
                  type="button"
                  onClick={() => onSelectCategory(currentSlide.category)}
                  className="text-[11px] font-semibold text-[#FBBF24] hover:underline inline-flex items-center gap-1"
                >
                  <span>Explore {currentSlide.category}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            )}
          </div>

          <div className="relative w-28 sm:w-36 shrink-0 bg-[#1D110D] flex items-center justify-center overflow-hidden">
            {!imgLoaded && (
              <div className="absolute inset-0 flex items-center justify-center">
                <TeaLoader label={null} size="sm" />
              </div>
            )}

            <img
              key={imageSrc}
              src={imageSrc}
              alt={currentSlide.name}
              loading="lazy"
              onLoad={() => setImgLoaded(true)}
              onError={() => {
                setImgError(true);
                setImgLoaded(true);
              }}
              className={`h-full w-full object-cover transition-opacity duration-300 ${
                imgLoaded ? "opacity-100" : "opacity-0"
              }`}
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#2A1914] via-transparent to-transparent"
            />
          </div>
        </div>

        {safeSlides.length > 1 && (
          <div className="flex items-center justify-between px-3.5 py-2 bg-[#1D110D]/70 border-t border-[#442A21]/70">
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
                        : "w-1.5 bg-[#5A382C] hover:bg-[#7A4D3D]"
                    }`}
                  />
                );
              })}
            </div>

            <span className="text-[10px] text-[#9E8274]">Swipe or tap</span>
          </div>
        )}
      </div>
    </section>
  );
}

