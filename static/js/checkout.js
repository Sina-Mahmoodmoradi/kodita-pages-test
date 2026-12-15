import "./common.js";
import { asciiDigits, readCart, saveCart, watchCart } from "./cart.js";
import { clearReceipt, saveReceipt } from "./receipt.js";
import { renderSummary } from "./summary.js";

const filled = document.querySelector("[data-filled]");
const empty = document.querySelector("[data-empty]");
const form = document.querySelector(".checkout-form");
const submit = form.querySelector('button[type="submit"]');
const error = document.querySelector("[data-checkout-error]");
const required = [...form.querySelectorAll("[required]")];

function render(cart) {
  filled.hidden = cart.size === 0;
  empty.hidden = cart.size > 0;
  submit.disabled = cart.size === 0;
  renderSummary(cart);
}

function validate(field) {
  const value = field.value.trim();
  const valid = field.type === "tel"
    ? /^09[0-9]{9}$/.test(asciiDigits(value).replace(/[\s-]/g, ""))
    : value.length > 0;
  if (valid) field.removeAttribute("aria-invalid");
  else field.setAttribute("aria-invalid", "true");
  document.getElementById(field.getAttribute("aria-describedby")).hidden = valid;
  return valid;
}

form.addEventListener("input", (event) => {
  if (event.target.hasAttribute("aria-invalid")) validate(event.target);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const cart = readCart();
  if (!cart.size) {
    render(cart);
    return;
  }

  const invalid = required.filter((field) => !validate(field));
  if (invalid.length) {
    invalid[0].focus();
    return;
  }

  submit.disabled = true;
  if (saveReceipt(cart)) {
    if (saveCart(new Map())) {
      form.reset();
      window.location.assign("../done/");
      return;
    }
    clearReceipt();
  }

  error.textContent = "تکمیل سفارش آزمایشی در این مرورگر ممکن نشد. سبد شما هنوز در دسترس است.";
  error.hidden = false;
  submit.disabled = false;
});

render(readCart());
watchCart(render);

document.querySelector('[data-sample]').onclick=()=>{
  const values={'customer-name':'سارا نمونه',phone:'۰۹۰۰۰۰۰۰۰۰۰',city:'شیراز',address:'خیابان نمونه، کوچهٔ کتاب، پلاک ۱۲'};
  for(const [id,value] of Object.entries(values)){
    const field=document.getElementById(id);
    field.value=value;
    validate(field);
  }
  submit.focus();
};
