// storage.js - Safe localStorage helpers for persisting Tea World order state

const STORAGE_KEYS = {
  CART: "tea_world_cart_v1",
  CUSTOMER: "tea_world_customer_v1",
};

// Reads JSON safely from localStorage; returns fallback if unavailable or corrupted
function readJson(key, fallback) {
  if (typeof window === "undefined" || !window.localStorage) {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`[storage] Failed to read "${key}":`, err);
    return fallback;
  }
}

// Writes JSON safely to localStorage without throwing on quota/privacy errors
function writeJson(key, value) {
  if (typeof window === "undefined" || !window.localStorage) {
    return false;
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`[storage] Failed to write "${key}":`, err);
    return false;
  }
}

// Removes a key safely from localStorage
function removeKey(key) {
  if (typeof window === "undefined" || !window.localStorage) {
    return false;
  }

  try {
    window.localStorage.removeItem(key);
    return true;
  } catch (err) {
    console.warn(`[storage] Failed to remove "${key}":`, err);
    return false;
  }
}

// Loads saved cart items array; guarantees an array is always returned
export function loadCart() {
  const data = readJson(STORAGE_KEYS.CART, []);
  if (!Array.isArray(data)) return [];

  // Sanitize entries so malformed or zero/negative quantities never sneak in
  return data
    .filter((entry) => entry && typeof entry === "object" && entry.cartKey)
    .map((entry) => ({
      cartKey: String(entry.cartKey),
      id: String(entry.id ?? entry.cartKey),
      code: entry.code ? String(entry.code) : "",
      name: String(entry.name || "Menu Item"),
      category: entry.category ? String(entry.category) : "",
      variant: entry.variant ? String(entry.variant) : null,
      price: Number.isFinite(Number(entry.price)) ? Number(entry.price) : 0,
      quantity: Math.max(0, Math.floor(Number(entry.quantity) || 0)),
    }))
    .filter((entry) => entry.quantity > 0);
}

// Saves current cart items array to localStorage
export function saveCart(cartItems) {
  const safeList = Array.isArray(cartItems) ? cartItems : [];
  return writeJson(STORAGE_KEYS.CART, safeList);
}

// Clears the saved cart from localStorage
export function clearSavedCart() {
  return removeKey(STORAGE_KEYS.CART);
}

// Optional helpers to remember customer name & typed location between visits
export function loadCustomerDetails() {
  const data = readJson(STORAGE_KEYS.CUSTOMER, {
    customerName: "",
    locationNote: "",
  });

  return {
    customerName: typeof data?.customerName === "string" ? data.customerName : "",
    locationNote: typeof data?.locationNote === "string" ? data.locationNote : "",
  };
}

export function saveCustomerDetails(details) {
  return writeJson(STORAGE_KEYS.CUSTOMER, {
    customerName:
      typeof details?.customerName === "string" ? details.customerName : "",
    locationNote:
      typeof details?.locationNote === "string" ? details.locationNote : "",
  });
}

