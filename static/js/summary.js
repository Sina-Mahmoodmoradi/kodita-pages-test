import { catalog, fa, toman, total } from "./cart.js";

export function renderSummary(cart) {
  const list = document.querySelector("[data-summary]");
  list.replaceChildren();

  for (const [slug, quantity] of cart) {
    const book = catalog.get(slug);
    const row = document.createElement("li");
    row.className = "summary-row";
    const item = document.createElement("span");
    item.textContent = `${book.title} · ${fa(quantity)} نسخه`;
    const amount = document.createElement("strong");
    amount.textContent = toman(book.price * quantity);
    row.append(item, amount);
    list.append(row);
  }

  document.querySelector("[data-summary-total]").textContent = toman(total(cart));
}
