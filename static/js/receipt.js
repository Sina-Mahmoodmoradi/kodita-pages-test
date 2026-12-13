import { validCart } from "./cart.js";

const receiptKey = "kodita-qafaseh-receipt-v1";

export function saveReceipt(cart) {
  const number = `QF-${Math.floor(Math.random() * 9000) + 1000}`;
  try {
    sessionStorage.setItem(receiptKey, JSON.stringify({ number, items: Object.fromEntries(cart) }));
    return true;
  } catch {
    return false;
  }
}

export function clearReceipt() {
  try {
    sessionStorage.removeItem(receiptKey);
  } catch {
    // Storage can be unavailable when the browser blocks site data.
  }
}

export function readReceipt() {
  try {
    const receipt = JSON.parse(sessionStorage.getItem(receiptKey));
    if (!receipt || typeof receipt.number !== "string" || !/^QF-[0-9]{4}$/.test(receipt.number)) return null;
    const cart = validCart(receipt.items);
    return cart.size ? { number: receipt.number, cart } : null;
  } catch {
    return null;
  }
}
