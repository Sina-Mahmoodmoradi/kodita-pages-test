import { books } from "./books.js";

export const catalog = new Map(books.map((book) => [book.slug, book]));

const cartKey = "kodita-qafaseh-cart-v1";
const number = new Intl.NumberFormat("fa-IR");

export const fa = (value) => number.format(value);
export const toman = (value) => `${fa(value)} تومان`;

export function asciiDigits(value) {
  return value
    .replace(/[۰-۹]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
    .replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit));
}

export function validCart(value) {
  const cart = new Map();
  if (!value || typeof value !== "object" || Array.isArray(value)) return cart;

  for (const [slug, quantity] of Object.entries(value)) {
    const book = catalog.get(slug);
    if (book?.stock > 0 && Number.isSafeInteger(quantity) && quantity > 0) {
      cart.set(slug, Math.min(quantity, book.stock));
    }
  }
  return cart;
}

export function readCart() {
  try {
    return validCart(JSON.parse(localStorage.getItem(cartKey)));
  } catch {
    return new Map();
  }
}

export function saveCart(cart) {
  try {
    if (cart.size) {
      localStorage.setItem(cartKey, JSON.stringify(Object.fromEntries(cart)));
    } else {
      localStorage.removeItem(cartKey);
    }
  } catch {
    return false;
  }

  updateBadge(cart);
  return true;
}

export function changeQuantity(cart, slug, delta) {
  const book = catalog.get(slug);
  const quantity = Math.min((cart.get(slug) ?? 0) + delta, book?.stock ?? 0);
  if (quantity > 0) cart.set(slug, quantity);
  else cart.delete(slug);
}

export function total(cart) {
  let sum = 0;
  for (const [slug, quantity] of cart) sum += catalog.get(slug).price * quantity;
  return sum;
}

export function watchCart(render) {
  window.addEventListener("pageshow", () => render(readCart()));
  window.addEventListener("storage", (event) => {
    if (event.key === cartKey || event.key === null) render(readCart());
  });
}

function updateBadge(cart) {
  const count = [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
  for(const badge of document.querySelectorAll("[data-cart-count]")){
    if(badge.textContent!==fa(count)&&count&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      badge.animate([{transform:'scale(.7)'},{transform:'scale(1.4)'},{transform:'scale(1)'}],{duration:320});
    badge.textContent=fa(count);
    badge.hidden=count===0;
    badge.closest("a").setAttribute("aria-label",count ? `سبد خرید، ${fa(count)} کتاب` : "سبد خرید");
  }
}

updateBadge(readCart());
watchCart(updateBadge);
