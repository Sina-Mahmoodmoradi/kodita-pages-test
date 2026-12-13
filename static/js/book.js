import { catalog, changeQuantity, fa, readCart, saveCart, watchCart } from "./cart.js";

const controls = document.querySelector("[data-book]");
if (controls) {
  const book = catalog.get(controls.dataset.book);
  const add = controls.querySelector('[data-op="add"]');
  const increment = controls.querySelector('[data-op="inc"]');
  const decrement = controls.querySelector('[data-op="dec"]');
  const stepper = controls.querySelector("[data-stepper]");
  const quantity = controls.querySelector("[data-quantity]");
  const limit = controls.querySelector("[data-stock-limit]");
  const goToCart = controls.querySelector("[data-go-cart]");
  const added = document.querySelector("[data-added]");
  const storageError = document.querySelector("[data-storage-error]");

  function render(cart) {
    const count = cart.get(book.slug) ?? 0;
    add.hidden = count > 0;
    add.disabled = false;
    stepper.hidden = count === 0;
    quantity.textContent = fa(count);
    decrement.setAttribute("aria-label", count === 1 ? "حذف از سبد" : "یکی کمتر");
    increment.disabled = count >= book.stock;
    limit.hidden = !increment.disabled;
    goToCart.hidden = count === 0;
    if (!count) added.hidden = true;
  }

  controls.addEventListener("click", (event) => {
    const operation = event.target.dataset.op;
    if (!operation) return;
    const cart = readCart();
    changeQuantity(cart, book.slug, operation === "dec" ? -1 : 1);
    const saved = saveCart(cart);
    storageError.hidden = saved;
    if (!saved) return;

    render(cart);
    added.hidden = operation !== "add";
    if (!cart.has(book.slug)) add.focus();
    else if (operation === "add" || event.target.disabled) decrement.focus();
  });

  render(readCart());
  watchCart(render);
}
