import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildWhatsAppOrderUrl } from "../src/utils/whatsapp.js";
import { loadCart, saveCart, clearSavedCart } from "../src/utils/storage.js";

const menu = JSON.parse(readFileSync(new URL("../public/menu-data.json", import.meta.url)));
const item = (code) => menu.items.find((i) => i.code === code);
const names = (code) => item(code).variants.map((v) => v.name);
const message = (url) => decodeURIComponent(url.split("?text=")[1]);

test("menu has 522 unique items in known categories", () => {
  assert.equal(menu.items.length, 522);
  assert.equal(new Set(menu.items.map((i) => i.code)).size, 522);
  const categories = new Set(menu.categories.map((c) => c.name));
  for (const i of menu.items) assert.ok(categories.has(i.category), i.code);
});

test("only the two on-request items cost 0", () => {
  const free = menu.items.filter((i) => i.variants.some((v) => !(v.price > 0)));
  assert.deepEqual(free.map((i) => i.code), ["188", "202"]);
});

test("item options match the printed menu", () => {
  assert.deepEqual(names("15"), ["Chicken", "Beef"]);
  assert.deepEqual(names("185"), ["Regular", "Large"]);
  assert.equal(item("16").variants.length, 4);
});

test("WhatsApp message has the total and flags on-request items", () => {
  const url = buildWhatsAppOrderUrl({
    ownerPhone: "+974 0000-0000",
    locationNote: "Room 5",
    cartTotal: 28,
    cartItems: [
      { code: "15", name: "Double Burger", variant: "Beef", price: 14, quantity: 2 },
      { code: "202", name: "Fish Barbeque", variant: "As Per Size", price: 0, quantity: 1 },
    ],
  });
  assert.ok(url.startsWith("https://wa.me/97400000000?"));
  const text = message(url);
  assert.match(text, /2x \[#15\] Double Burger \(Beef\) — QR 28/);
  assert.match(text, /Price on request/);
  assert.match(text, /Total: QR 28\* \+ items priced on request/);
});

test("cart survives a reload and can be cleared", () => {
  const store = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, v),
      removeItem: (k) => store.delete(k),
    },
  };
  saveCart([{ cartKey: "a", name: "Tea", price: 2, quantity: 1 }, { cartKey: "b", quantity: 0 }]);
  assert.deepEqual(loadCart().map((i) => i.cartKey), ["a"]);
  clearSavedCart();
  assert.deepEqual(loadCart(), []);
});
