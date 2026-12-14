const checkEl = document.getElementById("check");
const qtyEl = document.getElementById("qty");
const resultEl = document.getElementById("result");

checkEl.addEventListener("click", () => {
  let total = Number(qtyEl.value) * 12;
  resultEl.textContent = `Price: R${total}`;
});
