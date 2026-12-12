// App.jsx - Main Tea World PWA container connecting menu data, filters, persistent cart, and WhatsApp checkout
import { useEffect, useMemo, useState } from "react";
import Header from "./components/Header";
import CategoryBar from "./components/CategoryBar";
import FeaturedBanner from "./components/FeaturedBanner";
import MenuItemRow from "./components/MenuItemRow";
import TeaLoader from "./components/TeaLoader";
import OrderBar from "./components/OrderBar";
import OrderSheet from "./components/OrderSheet";
import { loadCart, saveCart, clearSavedCart } from "./utils/storage";

const TEST_WHATSAPP_NUMBER = "97477124882";

// Normalizes raw JSON into { categories: string[], items: object[] }
function normalizeMenuData(rawData) {
  const rawCategories = Array.isArray(rawData?.categories)
    ? rawData.categories
    : [];
  const rawItems = Array.isArray(rawData?.items)
    ? rawData.items
    : Array.isArray(rawData)
    ? rawData
    : [];

  // Map category IDs to display names in case items reference categoryId
  const categoryIdToName = new Map();
  const categoryNames = [];

  rawCategories.forEach((cat) => {
    if (typeof cat === "string") {
      categoryNames.push(cat);
      categoryIdToName.set(cat, cat);
    } else if (cat && typeof cat === "object") {
      const name = cat.name || cat.title || String(cat.id ?? "Menu");
      categoryNames.push(name);
      if (cat.id !== undefined) categoryIdToName.set(String(cat.id), name);
      if (cat.slug !== undefined) categoryIdToName.set(String(cat.slug), name);
      categoryIdToName.set(name, name);
    }
  });

  const normalizedItems = rawItems.map((item, idx) => {
    const rawCatRef =
      item?.category ?? item?.categoryName ?? item?.categoryId ?? item?.cat_id;
    const resolvedCategory =
      (rawCatRef !== undefined && categoryIdToName.get(String(rawCatRef))) ||
      (typeof rawCatRef === "string" ? rawCatRef : "") ||
      "Other";

    return {
      ...item,
      id: item?.id ?? item?.code ?? `item-${idx}`,
      category: resolvedCategory,
    };
  });

  // If JSON didn't provide a separate categories array, derive unique categories from items
  const finalCategories =
    categoryNames.length > 0
      ? categoryNames
      : Array.from(new Set(normalizedItems.map((i) => i.category)));

  return {
    categories: finalCategories,
    items: normalizedItems,
  };
}

export default function App() {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter & UI drawer states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isOrderSheetOpen, setIsOrderSheetOpen] = useState(false);

  // Persistent cart initialized from localStorage
  const [cartItems, setCartItems] = useState(() => loadCart());

  // Fetch /menu-data.json on mount
  useEffect(() => {
    const controller = new AbortController();

    async function fetchMenu() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch("/menu-data.json", {
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error(`Failed to load menu (${res.status})`);
        }

        const json = await res.json();
        const normalized = normalizeMenuData(json);

        setCategories(normalized.categories);
        setItems(normalized.items);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to load Tea World menu.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchMenu();
    return () => controller.abort();
  }, []);

  // Sync cart changes to localStorage
  useEffect(() => {
    saveCart(cartItems);
  }, [cartItems]);

  // Cart totals derived from cartItems
  const { cartCount, cartTotal } = useMemo(() => {
    return cartItems.reduce(
      (acc, entry) => {
        const qty = Number(entry.quantity) || 0;
        const price = Number(entry.price) || 0;
        acc.cartCount += qty;
        acc.cartTotal += qty * price;
        return acc;
      },
      { cartCount: 0, cartTotal: 0 }
    );
  }, [cartItems]);

  // Add item (or increment existing variant line item)
  const handleAddItem = (newEntry) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (entry) => entry.cartKey === newEntry.cartKey
      );

      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + 1,
        };
        return updated;
      }

      return [...prev, { ...newEntry, quantity: 1 }];
    });
  };

  // Increment, decrement, or remove item when quantity reaches 0
  const handleUpdateQuantity = (cartKey, nextQuantity) => {
    setCartItems((prev) => {
      if (nextQuantity <= 0) {
        return prev.filter((entry) => entry.cartKey !== cartKey);
      }
      return prev.map((entry) =>
        entry.cartKey === cartKey ? { ...entry, quantity: nextQuantity } : entry
      );
    });
  };

  // Clear entire cart
  const handleClearCart = () => {
    setCartItems([]);
    clearSavedCart();
  };

  // Filter items by selected category and live search query
  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" || item.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!query) return true;

      const nameMatch = String(item.name || "")
        .toLowerCase()
        .includes(query);
      const codeMatch = String(item.code || "")
        .toLowerCase()
        .includes(query);
      const categoryMatch = String(item.category || "")
        .toLowerCase()
        .includes(query);
      const variantMatch = Array.isArray(item.variants)
        ? item.variants.some((v) =>
            String(v?.label || v?.name || v?.size || "")
              .toLowerCase()
              .includes(query)
          )
        : false;

      return nameMatch || codeMatch || categoryMatch || variantMatch;
    });
  }, [items, selectedCategory, searchQuery]);

  // Group filtered items by category when viewing "all" for clean section headers
  const groupedSections = useMemo(() => {
    if (selectedCategory !== "all") {
      return [
        {
          category: selectedCategory,
          items: filteredItems,
        },
      ];
    }

    const map = new Map();
    filteredItems.forEach((item) => {
      const cat = item.category || "Other";
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push(item);
    });

    return Array.from(map.entries()).map(([category, groupItems]) => ({
      category,
      items: groupItems,
    }));
  }, [filteredItems, selectedCategory]);

  return (
    <div className="min-h-screen bg-[#1D110D] text-[#FAF5F0] pb-28">
      {/* Sticky Top Header with Branding, Search & Cart Trigger */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cartCount}
        onOpenCart={() => setIsOrderSheetOpen(true)}
      />

      {/* Sticky Horizontal Category Strip + Full Category Modal */}
      {!loading && !error && (
        <CategoryBar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          totalItemsCount={items.length}
        />
      )}

      {/* Main Content Area */}
      <main className="mx-auto max-w-2xl">
        {loading ? (
          <div className="flex min-h-[60vh] items-center justify-center px-4">
            <TeaLoader label="Brewing Tea World menu..." size="lg" />
          </div>
        ) : error ? (
          <div className="px-4 py-12 text-center">
            <div className="rounded-2xl bg-[#2A1914] border border-[#B91C1C]/60 p-6">
              <p className="text-sm font-bold text-[#FAF5F0]">
                Couldn&apos;t load the menu
              </p>
              <p className="mt-1 text-xs text-[#C4A99B]">{error}</p>
            </div>
          </div>
        ) : (
          <>
            {/* Auto-scrolling, swipeable signature banner (hidden during active search) */}
            {!searchQuery.trim() && (
              <FeaturedBanner
                onSelectCategory={(catName) => {
                  const matched = categories.find(
                    (c) => c.toLowerCase() === catName.toLowerCase()
                  );
                  if (matched) setSelectedCategory(matched);
                }}
              />
            )}

            {/* Menu Results Summary & Reset Filter Pill */}
            <div className="flex items-center justify-between px-4 pt-4 pb-2">
              <p className="text-xs font-semibold text-[#C4A99B]">
                Showing{" "}
                <span className="text-[#FBBF24] font-bold">
                  {filteredItems.length}
                </span>{" "}
                {filteredItems.length === 1 ? "item" : "items"}
                {selectedCategory !== "all" && (
                  <>
                    {" "}
                    in <span className="text-[#FAF5F0]">{selectedCategory}</span>
                  </>
                )}
              </p>

              {(selectedCategory !== "all" || searchQuery.trim()) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("all");
                    setSearchQuery("");
                  }}
                  className="text-xs font-semibold text-[#FBBF24] hover:underline"
                >
                  Reset filters
                </button>
              )}
            </div>

            {/* Menu Item Sections */}
            {filteredItems.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <div className="rounded-2xl bg-[#2A1914] border border-[#442A21] p-6">
                  <p className="text-sm font-bold text-[#FAF5F0]">
                    No matching dishes found
                  </p>
                  <p className="mt-1 text-xs text-[#9E8274]">
                    Try another dish name, item code, or switch back to All
                    categories.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6 px-4 pt-1">
                {groupedSections.map((section) => (
                  <section key={section.category} className="space-y-2.5">
                    {/* Category Section Heading */}
                    <div className="flex items-center justify-between border-b border-[#442A21] pb-1.5">
                      <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#FBBF24]">
                        {section.category}
                      </h2>
                      <span className="text-[11px] font-semibold text-[#9E8274]">
                        {section.items.length}
                      </span>
                    </div>

                    {/* Menu Items in Category */}
                    <div className="space-y-2.5">
                      {section.items.map((item) => (
                        <MenuItemRow
                          key={item.id}
                          item={item}
                          cartItems={cartItems}
                          onAddItem={handleAddItem}
                          onUpdateQuantity={handleUpdateQuantity}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Floating Bottom Order Summary Bar */}
      <OrderBar
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenCart={() => setIsOrderSheetOpen(true)}
      />

      {/* Slide-Up WhatsApp Checkout Drawer */}
      <OrderSheet
        isOpen={isOrderSheetOpen}
        onClose={() => setIsOrderSheetOpen(false)}
        cartItems={cartItems}
        cartTotal={cartTotal}
        onUpdateQuantity={handleUpdateQuantity}
        onClearCart={handleClearCart}
        ownerPhone={TEST_WHATSAPP_NUMBER}
      />
    </div>
  );
}

