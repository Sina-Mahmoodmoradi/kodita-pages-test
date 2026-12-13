import { asciiDigits, fa } from "./cart.js";

const form = document.querySelector(".search");
const input = form.elements.q;
const grid = document.querySelector(".grid");
const cards = grid.querySelectorAll(".card");
const empty = document.querySelector(".empty");
const searchStatus = document.querySelector(".search-status");
const categories = [...document.querySelectorAll(".chips a")];
const categoryIDs = categories.map((link) => link.dataset.category);

const persianLetters = {
  "ي": "ی", "ى": "ی", "ك": "ک", "ة": "ه", "أ": "ا", "إ": "ا",
  "آ": "ا", "ؤ": "و", "ۀ": "ه",
};

function normalizeQuery(query) {
  return asciiDigits(query)
    .replace(/[يىكةأإآؤۀ]/g, (letter) => persianLetters[letter])
    .replace(/\u200c/g, " ")
    .replace(/[\u200e\u200f\u0640\u064b-\u065f\u0670]/g, "")
    .replace(/\p{White_Space}+/gu, " ")
    .trim()
    .toLowerCase();
}

function updateResults() {
  const url = new URL(window.location.href);
  const requestedCategory = url.searchParams.get("cat");
  const category = categoryIDs.includes(requestedCategory) ? requestedCategory : "";
  const query = Array.from(input.value.trim()).slice(0, 60).join("");
  const normalized = normalizeQuery(query);
  let count = 0;

  for (const card of cards) {
    const matches = (!category || card.dataset.category === category)
      && card.dataset.searchText.includes(normalized);
    card.hidden = !matches;
    count += Number(matches);
  }

  grid.hidden = count === 0;
  empty.hidden = count > 0;
  const emptyMessage = query ? `کتابی برای «${query}» پیدا نشد.` : "کتابی پیدا نشد.";
  empty.querySelector("p").textContent = emptyMessage;
  searchStatus.textContent = count ? `${fa(count)} کتاب پیدا شد.` : emptyMessage;

  for (const link of categories) {
    const active = link.dataset.category === category;
    link.classList.toggle("on", active);
    if (active) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");

    const linkURL = new URL(link.href);
    if (query) linkURL.searchParams.set("q", query);
    else linkURL.searchParams.delete("q");
    link.href = linkURL;
  }

  if (query) url.searchParams.set("q", query);
  else url.searchParams.delete("q");
  if (url.href !== window.location.href) history.replaceState(history.state, "", url);
}

function restoreSearch() {
  input.value = new URLSearchParams(window.location.search).get("q") ?? "";
  updateResults();
}

input.addEventListener("input", updateResults);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  updateResults();
});
window.addEventListener("popstate", restoreSearch);
restoreSearch();
