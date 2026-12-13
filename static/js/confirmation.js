import { readReceipt } from "./receipt.js";
import { renderSummary } from "./summary.js";

const receipt = readReceipt();
document.querySelector("[data-filled]").hidden = !receipt;
document.querySelector("[data-empty]").hidden = Boolean(receipt);

if (receipt) {
  document.querySelector("[data-reference]").textContent = receipt.number;
  renderSummary(receipt.cart);
}
