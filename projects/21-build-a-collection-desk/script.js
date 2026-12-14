const quoteEl = document.getElementById("quote");
const packsEl = document.getElementById("packs");
const messageEl = document.getElementById("message");

let total;
quoteEl.addEventListener("click", () => {
  let qty = Number(packsEl.value);
  if (qty < 1) {
    messageEl.textContent = "Choose a quantity.";
  } else {
    total = qty * 25;
    messageEl.textContent = `Pay R${total}`;
  }
});
