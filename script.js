
const display = document.querySelector("#display");
const buttons = document.querySelector(".buttons");

// Calculator variables
let currentInput = "0";
let firstNumber = null;
let operator = null;
let waitingForSecondNumber = false;
let justCalculated = false;
let errorState = false;

// Update calculator display
function updateDisplay() {
    display.textContent = currentInput;
}

// Basic math functions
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
        return "Nice try! Cannot divide by zero.";
    }

    return a / b;
}

// Operate function
function operate(operator, a, b) {
    switch (operator) {
        case "+":
            return add(a, b);

        case "-":
            return subtract(a, b);

        case "*":
            return multiply(a, b);

        case "/":
            return divide(a, b);

        default:
            return null;
    }
}

// Round long decimal results
function roundResult(number) {
    return Math.round((number + Number.EPSILON) * 1e10) / 1e10;
}

// Enter a number
function inputNumber(number) {

    if (errorState || justCalculated) {
        currentInput = number;
        errorState = false;
        justCalculated = false;
        updateDisplay();
        return;
    }

    if (waitingForSecondNumber) {
        currentInput = number;
        waitingForSecondNumber = false;
    } else {
        if (currentInput === "0") {
            currentInput = number;
        } else {
            currentInput += number;
        }
    }

    updateDisplay();
}

// Enter a decimal point
function inputDecimal() {

    if (errorState || justCalculated) {
        currentInput = "0.";
        errorState = false;
        justCalculated = false;
        updateDisplay();
        return;
    }

    if (waitingForSecondNumber) {
        currentInput = "0.";
        waitingForSecondNumber = false;
        updateDisplay();
        return;
    }

    if (!currentInput.includes(".")) {
        currentInput += ".";
    }

    updateDisplay();
}

// Choose an operator
function chooseOperator(nextOperator) {

    if (errorState) return;

    const inputValue = Number(currentInput);

    if (operator && !waitingForSecondNumber) {

        const result = operate(operator, firstNumber, inputValue);

        if (typeof result === "string") {
            showError(result);
            return;
        }

        firstNumber = roundResult(result);
        currentInput = String(firstNumber);

    } else if (firstNumber === null || justCalculated) {
        firstNumber = inputValue;
    }

    operator = nextOperator;
    waitingForSecondNumber = true;
    justCalculated = false;

    updateDisplay();
}

// Calculate the result
function calculate() {

    if (
        operator === null ||
        firstNumber === null ||
        waitingForSecondNumber ||
        errorState
    ) {
        return;
    }

    const secondNumber = Number(currentInput);

    const result = operate(
        operator,
        firstNumber,
        secondNumber
    );

    if (typeof result === "string") {
        showError(result);
        return;
    }

    const roundedResult = roundResult(result);

    currentInput = String(roundedResult);
    firstNumber = null;
    operator = null;
    waitingForSecondNumber = false;
    justCalculated = true;

    updateDisplay();
}

// Display an error
function showError(message) {
    currentInput = message;
    firstNumber = null;
    operator = null;
    waitingForSecondNumber = false;
    justCalculated = false;
    errorState = true;

    updateDisplay();
}

// Clear calculator
function clearCalculator() {
    currentInput = "0";
    firstNumber = null;
    operator = null;
    waitingForSecondNumber = false;
    justCalculated = false;
    errorState = false;

    updateDisplay();
}

// Backspace
function backspace() {

    if (errorState || justCalculated) {
        clearCalculator();
        return;
    }

    if (waitingForSecondNumber) {
        return;
    }

    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = "0";
    }

    if (currentInput === "-") {
        currentInput = "0";
    }

    updateDisplay();
}

// Button click events
buttons.addEventListener("click", function(event) {

    const button = event.target;

    if (button.dataset.number !== undefined) {
        inputNumber(button.dataset.number);
    }

    if (button.dataset.operator) {
        chooseOperator(button.dataset.operator);
    }

    if (button.dataset.action === "decimal") {
        inputDecimal();
    }

    if (button.dataset.action === "equals") {
        calculate();
    }

    if (button.dataset.action === "clear") {
        clearCalculator();
    }

    if (button.dataset.action === "backspace") {
        backspace();
    }
});

// Keyboard support
document.addEventListener("keydown", function(event) {

    if (event.key >= "0" && event.key <= "9") {
        inputNumber(event.key);
    }

    if (event.key === ".") {
        inputDecimal();
    }

    if (["+", "-", "*", "/"].includes(event.key)) {
        chooseOperator(event.key);
    }

    if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        calculate();
    }

    if (event.key === "Backspace") {
        backspace();
    }

    if (event.key === "Escape") {
        clearCalculator();
    }
});

// Initial display
updateDisplay();
