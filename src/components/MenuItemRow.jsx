// MenuItemRow.jsx - Menu item card with lazy-loaded photo + TeaLoader, variant pills, live variant price, and +/- stepper
import { useState } from "react";
import { getItemImage } from "../utils/categoryImages";
import TeaLoader from "./TeaLoader";

// Normalizes item variants into a consistent array of { id, label, price }
function normalizeVariants(item) {
  if (Array.isArray(item?.variants) && item.variants.length > 0) {
    return item.variants.map((variant, index) => {
      const label =
        variant?.label ||
        variant?.name ||
        variant?.size ||
        variant?.title ||
        `Option ${index + 1}`;
      const price = Number(variant?.price ?? item?.price ?? 0);

      return {
        id: String(variant?.id ?? `${label}-${index}`),
        label: String(label),
        price: Number.isFinite(price) ? price : 0,
      };
    });
  }

  return [];
}

export default function MenuItemRow({
  item,               // Single menu item object from menu-data.json
  cartItems = [],     // Current cart array to look up quantity for the selected variant
  onAddItem,          // Callback: (cartEntry) => void
  onUpdateQuantity,   // Callback: (cartKey, nextQuantity) => void
}) {
  const variants = normalizeVariants(item);
  const hasVariants = variants.length > 0;

  // Default to the first variant when an item has multiple variants
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const activeVariant = hasVariants
    ? variants[selectedVariantIndex] || variants[0]
    : null;

  // Live price reflects the currently toggled variant (or base item price)
  const displayPrice = activeVariant
    ? activeVariant.price
    : Number(item?.price ?? 0);

  // Unique identifier per item + variant combination in the cart
  const itemId = String(item?.id ?? item?.code ?? item?.name);
  const cartKey = activeVariant
    ? `${itemId}::${activeVariant.label}`
    : itemId;

  // Check if this exact item + variant is already in the cart
  const existingCartItem = cartItems.find((entry) => entry.cartKey === cartKey);
  const quantity = existingCartItem ? existingCartItem.quantity : 0;

  const fallbackImage = getItemImage(item);
  const imageSrc = imgError ? fallbackImage : item?.image || fallbackImage;

  const handleAdd = () => {
    onAddItem?.({
      cartKey,
      id: itemId,
      code: item?.code || "",
      name: item?.name || "Menu Item",
      category: item?.category || "",
      variant: activeVariant ? activeVariant.label : null,
      price: displayPrice,
      quantity: 1,
    });
  };

  return (
    <article className="flex items-center gap-3 rounded-2xl bg-[#2A1914] border border-[#442A21] p-3 shadow-sm transition hover:border-[#5A382C]">
      {/* Left: Lazy-loaded square thumbnail with TeaLoader placeholder */}
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#1D110D] border border-[#442A21]/80 flex items-center justify-center">
        {!imgLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <TeaLoader label={null} size="sm" />
          </div>
        )}

        <img
          src={imageSrc}
          alt={item?.name || "Tea World dish"}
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
      </div>

      {/* Center: Item code, dish name, and interactive variant pills */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          {item?.code && (
            <span className="shrink-0 rounded bg-[#1D110D] border border-[#442A21] px-1.5 py-0.5 text-[10px] font-mono font-semibold text-[#C4A99B]">
              #{item.code}
            </span>
          )}
          <h3 className="text-sm font-bold text-[#FAF5F0] leading-snug line-clamp-2">
            {item?.name}
          </h3>
        </div>

        {/* Optional short description if present */}
        {item?.description && (
          <p className="mt-0.5 text-[11px] text-[#9E8274] line-clamp-1">
            {item.description}
          </p>
        )}

        {/* Variant toggle pills: tapping switches variant and updates price */}
        {hasVariants && (
          <div
            role="group"
            aria-label={`Variants for ${item?.name}`}
            className="mt-2 flex flex-wrap items-center gap-1.5"
          >
            {variants.map((variant, idx) => {
              const isSelected = idx === selectedVariantIndex;
              return (
                <button
                  key={variant.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedVariantIndex(idx)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                    isSelected
                      ? "bg-[#F59E0B] text-[#1D110D] shadow-xs"
                      : "bg-[#1D110D] text-[#C4A99B] border border-[#442A21] hover:border-[#F59E0B]/40 hover:text-[#FAF5F0]"
                  }`}
                >
                  {variant.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Live variant price in QR + Add or Quantity Stepper */}
      <div className="flex flex-col items-end justify-between shrink-0 gap-2">
        <span className="text-sm font-extrabold text-[#FBBF24] whitespace-nowrap">
          {displayPrice > 0 ? `QR ${displayPrice}` : "On request"}
        </span>

        {quantity === 0 ? (
          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Add ${item?.name}${
              activeVariant ? ` (${activeVariant.label})` : ""
            } to order`}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#B91C1C] border border-[#FBBF24]/40 text-base font-bold text-[#FAF5F0] shadow hover:bg-[#991B1B] active:scale-90 transition"
          >
            +
          </button>
        ) : (
          <div className="flex items-center gap-1.5 rounded-full bg-[#1D110D] border border-[#F59E0B]/50 px-1.5 py-0.5">
            <button
              type="button"
              onClick={() => onUpdateQuantity?.(cartKey, quantity - 1)}
              aria-label="Decrease quantity"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2A1914] text-xs font-bold text-[#FAF5F0] hover:bg-[#B91C1C] transition"
            >
              −
            </button>
            <span className="min-w-[16px] text-center text-xs font-bold text-[#FBBF24]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQuantity?.(cartKey, quantity + 1)}
              aria-label="Increase quantity"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-[#B91C1C] text-xs font-bold text-[#FAF5F0] hover:bg-[#991B1B] transition"
            >
              +
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

