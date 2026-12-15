import "./common.js";
import { readReceipt, clearReceipt } from "./receipt.js";
import { renderSummary } from "./summary.js";

const receipt = readReceipt();
document.querySelector("[data-filled]").hidden = !receipt;
document.querySelector("[data-empty]").hidden = Boolean(receipt);

if (receipt) {
  document.querySelector("[data-reference]").textContent = receipt.number;
  renderSummary(receipt.cart);
}

document.querySelector("[data-restart]").addEventListener("click", clearReceipt);
