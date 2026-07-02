const readline = require("readline");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
})
function add(a, b) {
    return a + b;
}
function subtract(a, b) {
    return a - b;
}
function multiply(a, b) {
    return a * b;
}
function divide(a, b) {
    if (b === 0) {
        throw new Error("Cannot divide by zero.");
    }
    return a / b;
}
function modulus(a, b) {
    if (b ===0) {
        throw new Error("Cannot divide by zero");
    }
    return a % b;
}
function exponent(a, b) {
    return Math.pow(a, b);
}
function squareRoot(a) {
    if (a < 0) {
        throw new Error("Cannot take squareroot of a negative number");
    }
    return Math.sqrt(a);
}
function showMenu() {
  console.log("\n===== CONSOLE CALCULATOR =====");
  console.log("1. Add (+)");
  console.log("2. Subtract (-)");
  console.log("3. Multiply (*)");
  console.log("4. Divide (/)");
  console.log("5. Modulus (%)");
  console.log("6. Exponent (^)");
  console.log("7. Square Root (√)");
  console.log("8. Exit");
  console.log("=================================");
}
function askOperation() {
    showMenu();
    rl.question("Choose an option (1-8): ",(choice) => {
        if (choice === "8") {
            console.log("Goodbye!");
            rl.close();
            return;}
        
    
if (choice === "7") {
    rl.question("Enter a number: ", (numStr) => {
        try {
            const num = parseFloat(numStr);
            if (isNaN(num)) throw new Error("Invalid number entered.");
            console.log(`Result: √${num} = ${squareRoot(num)}`);
           } catch (err) {
            console.log(`Error: ${err.message}`);
           }
           askOperation();
    });
    return;
}
if (!["1", "2", "3", "4", "5", "6"].includes(choice)) {
      console.log("Invalid option. Please choose between 1 and 8.");
      askOperation();
      return;
    }
    rl.question("Enter first number: ", (num1Str) => {
      rl.question("Enter second number: ", (num2Str) => {
        try {
          const num1 = parseFloat(num1Str);
          const num2 = parseFloat(num2Str);

          if (isNaN(num1) || isNaN(num2)) {
            throw new Error("Invalid number entered.");
          }

          let result;
          switch (choice) {
            case "1":
              result = add(num1, num2);
              break;
            case "2":
              result = subtract(num1, num2);
              break;
            case "3":
              result = multiply(num1, num2);
              break;
            case "4":
              result = divide(num1, num2);
              break;
            case "5":
              result = modulus(num1, num2);
              break;
            case "6":
              result = exponent(num1, num2);
              break;
          }

          console.log(`Result: ${result}`);
        } catch (err) {
          console.log(`Error: ${err.message}`);
        }

        askOperation();
      });
    });
});
}
console.log("Welcome to the CoreInfra Console Calculator!");
askOperation();
