
// "say" writes a new line in the output box
function show(...values) {
  const line = document.createElement("p");
  line.textContent = values.join(" ");
  document.getElementById("output").append(line);
}

let price = 12;
let count = 4;
show(price * count);
