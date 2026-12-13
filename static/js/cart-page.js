import { catalog, changeQuantity, fa, readCart, saveCart, toman, total, watchCart } from "./cart.js";

const filled = document.querySelector("[data-filled]");
const empty = document.querySelector("[data-empty]");
const items = document.querySelector("[data-items]");
const template = document.querySelector("[data-cart-row]");
const amount = document.querySelector("[data-cart-total]");
const status = document.querySelector("[data-cart-status]");
const storageError = document.querySelector("[data-storage-error]");

function render(cart) {
  filled.hidden = cart.size === 0;
  empty.hidden = cart.size > 0;
  amount.textContent = toman(total(cart));
  items.replaceChildren();

  for (const [slug, quantity] of cart) {
    const book = catalog.get(slug);
    const row = template.content.firstElementChild.cloneNode(true);
    row.dataset.book = slug;
    row.querySelectorAll("[data-book-link]").forEach((link) => { link.href = `../book/${slug}/`; });
    const cover = row.querySelector("[data-cover]");
    if (book.cover) cover.src = new URL(`../covers/${book.cover}`, import.meta.url).href;
    else cover.hidden = true;
    row.querySelector("[data-title]").textContent = book.title;
    row.querySelector("[data-unit-price]").textContent = `${toman(book.price)} برای هر نسخه`;
    row.querySelector("[data-quantity]").textContent = fa(quantity);

    const increment = row.querySelector('[data-op="inc"]');
    increment.disabled = quantity >= book.stock;
    increment.setAttribute("aria-label", `یکی بیشتر از ${book.title}`);
    row.querySelector('[data-op="dec"]').setAttribute("aria-label", `یکی کمتر از ${book.title}`);
    row.querySelector('[data-op="remove"]').setAttribute("aria-label", `حذف ${book.title} از سبد`);
    items.append(row);
  }
}

items.addEventListener("click", (event) => {
  const button = event.target.closest("[data-op]");
  if (!button) return;
  const operation = button.dataset.op;
  const previousRow = button.closest("[data-book]");
  const { book: slug } = previousRow.dataset;
  const neighbor = previousRow.nextElementSibling ?? previousRow.previousElementSibling;
  const cart = readCart();

  if (operation === "remove") cart.delete(slug);
  else changeQuantity(cart, slug, operation === "inc" ? 1 : -1);

  const saved = saveCart(cart);
  storageError.hidden = saved;
  if (!saved) return;

  render(cart);
  const updatedRow = [...items.children].find((row) => row.dataset.book === slug);
  if (updatedRow) {
    const updatedButton = updatedRow.querySelector(`[data-op="${operation}"]`);
    (updatedButton.disabled ? updatedRow.querySelector('[data-op="dec"]') : updatedButton).focus();
    status.textContent = `تعداد ${catalog.get(slug).title} به ${fa(cart.get(slug))} رسید.`;
  } else {
    const neighborRow = [...items.children].find((row) => row.dataset.book === neighbor?.dataset.book);
    (neighborRow?.querySelector('[data-op="remove"]') ?? empty.querySelector("a")).focus();
    status.textContent = `${catalog.get(slug).title} از سبد حذف شد.`;
  }
});

render(readCart());
watchCart(render);
