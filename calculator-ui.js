const display = document.getElementById("display");
const buttons = document.querySelectorAll(".btn");

let currentInput = "";

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    if (
      button.classList.contains("number") ||
      button.classList.contains("operator") ||
      button.classList.contains("sqrt")
    ) {
      currentInput += button.dataset.value;
      display.value = currentInput;
    } else if (button.classList.contains("clear")) {
      currentInput = "";
      display.value = "";
    } else if (button.classList.contains("equals")) {
      try {
        const expression = currentInput.replace(/√(\d+(\.\d+)?)/g, "Math.sqrt($1)");
        const result = eval(expression);
        display.value = result;
        currentInput = String(result);
      } catch (err) {
        display.value = "Error";
        currentInput = "";
      }
    }
  });
});