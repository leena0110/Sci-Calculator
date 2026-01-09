// Calculator functionality
let currentDisplay = '0';
let expression = '';
let previousValue = null;
let operator = null;
let waitingForNewValue = false;
let lastResult = null;
let isInFunctionMode = false;
let currentFunction = '';
let functionArgument = '';

const displayElement = document.getElementById('display');
const expressionElement = document.getElementById('expression');
const stringResultElement = document.getElementById('stringResult');
const operationInfoElement = document.getElementById('operationInfo');
const calculatorSection = document.getElementById('calculatorSection');
const stringSection = document.getElementById('stringSection');
const calcModeBtn = document.getElementById('calcModeBtn');
const stringModeBtn = document.getElementById('stringModeBtn');
const stringInputsContainer = document.getElementById('stringInputsContainer');
const showResultBtn = document.getElementById('showResultBtn');
const mainTitle = document.getElementById('mainTitle');
const mainSubtitle = document.getElementById('mainSubtitle');

// Store user inputs for reuse
let stringData = {
    string1: '',
    string2: '',
    param1: '',
    param2: '',
    param3: '',
    param4: ''
};

let currentStringOperation = '';

// Update calculator display
function updateDisplay() {
    displayElement.textContent = currentDisplay;
    expressionElement.textContent = expression;
}

// Input a number
function inputNumber(num) {
    if (isInFunctionMode) {
        // We're inside a function, so add to function argument
        functionArgument = functionArgument === '' ? num : functionArgument + num;
        if (currentFunction === 'e') {
            currentDisplay = 'e'; // e is a constant, doesn't take arguments
        } else if (currentFunction === 'inverse') {
            currentDisplay = `1/(${functionArgument})`;
        } else if (currentFunction === 'factorial') {
            currentDisplay = `${functionArgument}!`;
        } else {
            currentDisplay = currentFunction + '(' + functionArgument + ')';
        }
    } else if (waitingForNewValue) {
        currentDisplay = num;
        waitingForNewValue = false;
    } else {
        currentDisplay = currentDisplay === '0' ? num : currentDisplay + num;
    }
    updateDisplay();
}

// Input a decimal point
function inputDecimal() {
    if (isInFunctionMode && currentFunction !== 'e') {
        if (!functionArgument.includes('.')) {
            functionArgument = functionArgument === '' ? '0.' : functionArgument + '.';
            if (currentFunction === 'inverse') {
                currentDisplay = `1/(${functionArgument})`;
            } else if (currentFunction === 'factorial') {
                currentDisplay = `${functionArgument}!`;
            } else {
                currentDisplay = currentFunction + '(' + functionArgument + ')';
            }
        }
    } else if (waitingForNewValue) {
        currentDisplay = '0.';
        waitingForNewValue = false;
    } else if (!currentDisplay.includes('.')) {
        currentDisplay += '.';
    }
    updateDisplay();
}

// Handle operators
function handleOperator(nextOperator) {
    const inputValue = parseFloat(currentDisplay);
    
    if (operator && waitingForNewValue) {
        operator = nextOperator;
        expression = expression.slice(0, -3) + getOperatorSymbol(nextOperator) + ' ';
        updateDisplay();
        return;
    }
    
    if (previousValue === null) {
        previousValue = inputValue;
    } else if (operator) {
        const result = calculate(previousValue, inputValue, operator);
        currentDisplay = `${parseFloat(result.toFixed(10))}`;
        previousValue = result;
        lastResult = result;
    }
    
    waitingForNewValue = true;
    operator = nextOperator;
    expression = `${currentDisplay} ${getOperatorSymbol(operator)} `;
    updateDisplay();
}

// Perform calculation
function calculate(firstValue, secondValue, operator) {
    switch(operator) {
        case 'add': return firstValue + secondValue;
        case 'subtract': return firstValue - secondValue;
        case 'multiply': return firstValue * secondValue;
        case 'divide': 
            if (secondValue === 0) {
                alert("Cannot divide by zero!");
                return firstValue;
            }
            return firstValue / secondValue;
        case 'power': return Math.pow(firstValue, secondValue);
        case 'percent': return (firstValue * secondValue) / 100;
        default: return secondValue;
    }
}

// Get operator symbol for display
function getOperatorSymbol(op) {
    switch(op) {
        case 'add': return '+';
        case 'subtract': return '−';
        case 'multiply': return '×';
        case 'divide': return '÷';
        case 'power': return '^';
        case 'percent': return '%';
        default: return op;
    }
}

// Start a function (sin, cos, tan, log, ln, sqrt, 1/x, x!, e)
function startFunction(func) {
    isInFunctionMode = true;
    currentFunction = func;
    
    if (func === 'e') {
        // e is a constant, doesn't take arguments
        functionArgument = '';
        currentDisplay = 'e';
    } else {
        // For other functions, use current display as starting argument
        functionArgument = currentDisplay === '0' ? '' : currentDisplay;
        if (func === 'inverse') {
            currentDisplay = functionArgument === '' ? '1/()' : `1/(${functionArgument})`;
        } else if (func === 'factorial') {
            currentDisplay = functionArgument === '' ? '()!' : `${functionArgument}!`;
        } else {
            currentDisplay = functionArgument === '' ? func + '()' : func + '(' + functionArgument + ')';
        }
    }
    
    expression = '';
    updateDisplay();
}

// Perform immediate functions (π, sqrt)
function performImmediateFunction(func) {
    const value = parseFloat(currentDisplay);
    let result;
    
    switch(func) {
        case 'pi':
            result = Math.PI;
            expression = 'π';
            break;
        case 'sqrt':
            if (value < 0) {
                alert("Cannot calculate square root of negative number!");
                return;
            }
            result = Math.sqrt(value);
            expression = `√(${value})`;
            break;
        default:
            return;
    }
    
    currentDisplay = `${parseFloat(result.toFixed(10))}`;
    previousValue = result;
    waitingForNewValue = true;
    updateDisplay();
}

// Calculate factorial
function factorial(n) {
    if (n < 0) return NaN;
    if (n === 0 || n === 1) return 1;
    
    let result = 1;
    for (let i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
}

// Evaluate function when equals is pressed
function evaluateFunction() {
    if (isInFunctionMode) {
        let result;
        let argValue;
        
        if (currentFunction === 'e') {
            // e is a constant
            result = Math.E;
            argValue = '';
        } else {
            // For other functions, need the argument
            if (functionArgument === '') {
                // If no argument provided, use current display
                argValue = parseFloat(currentDisplay);
                functionArgument = currentDisplay;
            } else {
                argValue = parseFloat(functionArgument);
            }
            
            switch(currentFunction) {
                case 'sin':
                    result = Math.sin(argValue * Math.PI / 180);
                    break;
                case 'cos':
                    result = Math.cos(argValue * Math.PI / 180);
                    break;
                case 'tan':
                    if (Math.abs(Math.cos(argValue * Math.PI / 180)) < 0.0000001) {
                        alert("Tangent is undefined for this angle!");
                        return;
                    }
                    result = Math.tan(argValue * Math.PI / 180);
                    break;
                case 'log':
                    if (argValue <= 0) {
                        alert("Logarithm is undefined for non-positive numbers!");
                        return;
                    }
                    result = Math.log10(argValue);
                    break;
                case 'ln':
                    if (argValue <= 0) {
                        alert("Natural log is undefined for non-positive numbers!");
                        return;
                    }
                    result = Math.log(argValue);
                    break;
                case 'inverse':
                    if (argValue === 0) {
                        alert("Cannot calculate reciprocal of zero!");
                        return;
                    }
                    result = 1 / argValue;
                    break;
                case 'factorial':
                    if (argValue < 0 || !Number.isInteger(argValue)) {
                        alert("Factorial is only defined for non-negative integers!");
                        return;
                    }
                    if (argValue > 170) {
                        alert("Number too large for factorial calculation!");
                        return;
                    }
                    result = factorial(argValue);
                    break;
                default:
                    return;
            }
        }
        
        // Format the display based on function type
        if (currentFunction === 'e') {
            currentDisplay = `${parseFloat(result.toFixed(10))}`;
            expression = 'e =';
        } else if (currentFunction === 'inverse') {
            currentDisplay = `${parseFloat(result.toFixed(10))}`;
            expression = `1/(${functionArgument}) =`;
        } else if (currentFunction === 'factorial') {
            currentDisplay = `${parseFloat(result.toFixed(10))}`;
            expression = `${functionArgument}! =`;
        } else {
            currentDisplay = `${parseFloat(result.toFixed(10))}`;
            expression = `${currentFunction}(${functionArgument}) =`;
        }
        
        isInFunctionMode = false;
        currentFunction = '';
        functionArgument = '';
        waitingForNewValue = true;
        updateDisplay();
    }
}

// Reset calculator
function resetCalculator() {
    currentDisplay = '0';
    expression = '';
    previousValue = null;
    operator = null;
    waitingForNewValue = false;
    lastResult = null;
    isInFunctionMode = false;
    currentFunction = '';
    functionArgument = '';
    updateDisplay();
}

// Handle equals
function handleEquals() {
    if (isInFunctionMode) {
        evaluateFunction();
    } else {
        const inputValue = parseFloat(currentDisplay);
        
        if (operator && previousValue !== null) {
            const result = calculate(previousValue, inputValue, operator);
            currentDisplay = `${parseFloat(result.toFixed(10))}`;
            expression = `${expression} ${inputValue} =`;
            previousValue = null;
            operator = null;
            waitingForNewValue = true;
            lastResult = result;
            updateDisplay();
        } else if (lastResult !== null) {
            currentDisplay = `${lastResult}`;
            expression = `${lastResult} =`;
            waitingForNewValue = true;
            updateDisplay();
        }
    }
}

// Handle backspace
function handleBackspace() {
    if (isInFunctionMode && currentFunction !== 'e') {
        if (functionArgument.length > 0) {
            functionArgument = functionArgument.slice(0, -1);
            if (currentFunction === 'inverse') {
                currentDisplay = functionArgument === '' ? '1/()' : `1/(${functionArgument})`;
            } else if (currentFunction === 'factorial') {
                currentDisplay = functionArgument === '' ? '()!' : `${functionArgument}!`;
            } else {
                currentDisplay = functionArgument === '' ? currentFunction + '()' : currentFunction + '(' + functionArgument + ')';
            }
        } else {
            // If function argument is empty, cancel function mode
            isInFunctionMode = false;
            currentFunction = '';
            currentDisplay = '0';
        }
    } else if (currentDisplay.length > 1) {
        currentDisplay = currentDisplay.slice(0, -1);
    } else {
        currentDisplay = '0';
    }
    updateDisplay();
}

// Handle power operation
function handlePower() {
    handleOperator('power');
}

// Handle percentage
function handlePercent() {
    if (previousValue !== null && operator) {
        const inputValue = parseFloat(currentDisplay);
        const percentValue = (previousValue * inputValue) / 100;
        const result = calculate(previousValue, percentValue, operator);
        currentDisplay = `${parseFloat(result.toFixed(10))}`;
        expression = `${previousValue} ${getOperatorSymbol(operator)} ${inputValue}% =`;
        previousValue = null;
        operator = null;
        waitingForNewValue = true;
        updateDisplay();
    } else {
        const value = parseFloat(currentDisplay);
        currentDisplay = `${value / 100}`;
        expression = `${value}%`;
        waitingForNewValue = true;
        updateDisplay();
    }
}

// Create input fields based on operation type
function createInputFields(operation) {
    stringInputsContainer.innerHTML = '';
    currentStringOperation = operation;
    
    switch(operation) {
        case 'concat':
            stringInputsContainer.innerHTML = `
                <div class="input-group">
                    <label for="string1"><i class="fas fa-text-height"></i> String 1</label>
                    <input type="text" id="string1" placeholder="Enter first string" value="${stringData.string1}">
                </div>
                <div class="input-group">
                    <label for="string2"><i class="fas fa-text-width"></i> String 2</label>
                    <input type="text" id="string2" placeholder="Enter second string" value="${stringData.string2}">
                </div>
            `;
            break;
            
        case 'slice':
            stringInputsContainer.innerHTML = `
                <div class="input-group">
                    <label for="string1"><i class="fas fa-text-height"></i> String</label>
                    <input type="text" id="string1" placeholder="Enter string" value="${stringData.string1}">
                </div>
                <div class="input-group">
                    <label for="param1"><i class="fas fa-hashtag"></i> Start Index</label>
                    <input type="number" id="param1" placeholder="Start index (e.g., 1)" value="${stringData.param1}">
                </div>
                <div class="input-group">
                    <label for="param2"><i class="fas fa-hashtag"></i> End Index (optional)</label>
                    <input type="number" id="param2" placeholder="End index (optional)" value="${stringData.param2}">
                </div>
            `;
            break;
            
        case 'substring':
            stringInputsContainer.innerHTML = `
                <div class="input-group">
                    <label for="string1"><i class="fas fa-text-height"></i> String</label>
                    <input type="text" id="string1" placeholder="Enter string" value="${stringData.string1}">
                </div>
                <div class="input-group">
                    <label for="param1"><i class="fas fa-hashtag"></i> Start Index</label>
                    <input type="number" id="param1" placeholder="Start index" value="${stringData.param1}">
                </div>
                <div class="input-group">
                    <label for="param2"><i class="fas fa-hashtag"></i> End Index</label>
                    <input type="number" id="param2" placeholder="End index" value="${stringData.param2}">
                </div>
            `;
            break;
            
        case 'replace':
            stringInputsContainer.innerHTML = `
                <div class="input-group">
                    <label for="string1"><i class="fas fa-text-height"></i> String</label>
                    <input type="text" id="string1" placeholder="Enter string" value="${stringData.string1}">
                </div>
                <div class="input-group">
                    <label for="param1"><i class="fas fa-search"></i> Text to Replace</label>
                    <input type="text" id="param1" placeholder="Text to find and replace" value="${stringData.param1}">
                </div>
                <div class="input-group">
                    <label for="param2"><i class="fas fa-exchange-alt"></i> Replacement Text</label>
                    <input type="text" id="param2" placeholder="Text to replace with" value="${stringData.param2}">
                </div>
            `;
            break;
            
        case 'repeat':
            stringInputsContainer.innerHTML = `
                <div class="input-group">
                    <label for="string1"><i class="fas fa-text-height"></i> String</label>
                    <input type="text" id="string1" placeholder="Enter string" value="${stringData.string1}">
                </div>
                <div class="input-group">
                    <label for="param1"><i class="fas fa-redo"></i> Repeat Count</label>
                    <input type="number" id="param1" placeholder="How many times to repeat" value="${stringData.param1}">
                </div>
            `;
            break;
            
        case 'search':
            stringInputsContainer.innerHTML = `
                <div class="input-group">
                    <label for="string1"><i class="fas fa-text-height"></i> String</label>
                    <input type="text" id="string1" placeholder="Enter string" value="${stringData.string1}">
                </div>
                <div class="input-group">
                    <label for="param1"><i class="fas fa-search"></i> Search Text</label>
                    <input type="text" id="param1" placeholder="Text to search for" value="${stringData.param1}">
                </div>
            `;
            break;
            
        case 'startsWith':
        case 'endsWith':
            stringInputsContainer.innerHTML = `
                <div class="input-group">
                    <label for="string1"><i class="fas fa-text-height"></i> String</label>
                    <input type="text" id="string1" placeholder="Enter string" value="${stringData.string1}">
                </div>
                <div class="input-group">
                    <label for="param1"><i class="fas fa-search"></i> Check Text</label>
                    <input type="text" id="param1" placeholder="Text to check" value="${stringData.param1}">
                </div>
            `;
            break;
            
        case 'charAt':
        case 'charCode':
            stringInputsContainer.innerHTML = `
                <div class="input-group">
                    <label for="string1"><i class="fas fa-text-height"></i> String</label>
                    <input type="text" id="string1" placeholder="Enter string" value="${stringData.string1}">
                </div>
                <div class="input-group">
                    <label for="param1"><i class="fas fa-hashtag"></i> Character Index</label>
                    <input type="number" id="param1" placeholder="Index position (0-based)" value="${stringData.param1}">
                </div>
            `;
            break;
            
        case 'includes':
            stringInputsContainer.innerHTML = `
                <div class="input-group">
                    <label for="string1"><i class="fas fa-text-height"></i> String</label>
                    <input type="text" id="string1" placeholder="Enter string" value="${stringData.string1}">
                </div>
                <div class="input-group">
                    <label for="param1"><i class="fas fa-search"></i> Search Text</label>
                    <input type="text" id="param1" placeholder="Text to search for" value="${stringData.param1}">
                </div>
            `;
            break;
            
        default:
            // Single string operations
            stringInputsContainer.innerHTML = `
                <div class="input-group">
                    <label for="string1"><i class="fas fa-text-height"></i> String</label>
                    <input type="text" id="string1" placeholder="Enter string" value="${stringData.string1}">
                </div>
            `;
    }
    
    // Add event listeners to save input values
    addInputListeners();
}

// Add event listeners to input fields
function addInputListeners() {
    const string1Input = document.getElementById('string1');
    const string2Input = document.getElementById('string2');
    const param1Input = document.getElementById('param1');
    const param2Input = document.getElementById('param2');
    const param3Input = document.getElementById('param3');
    const param4Input = document.getElementById('param4');
    
    if (string1Input) {
        string1Input.addEventListener('input', (e) => {
            stringData.string1 = e.target.value;
        });
    }
    
    if (string2Input) {
        string2Input.addEventListener('input', (e) => {
            stringData.string2 = e.target.value;
        });
    }
    
    if (param1Input) {
        param1Input.addEventListener('input', (e) => {
            stringData.param1 = e.target.value;
        });
    }
    
    if (param2Input) {
        param2Input.addEventListener('input', (e) => {
            stringData.param2 = e.target.value;
        });
    }
    
    if (param3Input) {
        param3Input.addEventListener('input', (e) => {
            stringData.param3 = e.target.value;
        });
    }
    
    if (param4Input) {
        param4Input.addEventListener('input', (e) => {
            stringData.param4 = e.target.value;
        });
    }
}

// String Operations Functions
function performStringOperation() {
    if (!currentStringOperation) {
        stringResultElement.textContent = 'Please select an operation first';
        operationInfoElement.textContent = 'No operation selected';
        return;
    }
    
    let result = '';
    let info = '';
    
    try {
        switch(currentStringOperation) {
            case 'concat':
                if (!stringData.string1 || !stringData.string2) {
                    result = 'Please enter both strings';
                    info = 'Both String 1 and String 2 are required';
                } else {
                    result = `"${stringData.string1}" + "${stringData.string2}" = "${stringData.string1.concat(stringData.string2)}"`;
                    info = `Concatenated the two strings`;
                }
                break;
                
            case 'slice':
                if (!stringData.string1 || stringData.param1 === '') {
                    result = 'Please enter string and start index';
                    info = 'String and start index are required';
                } else {
                    const start = parseInt(stringData.param1);
                    if (stringData.param2 !== '') {
                        const end = parseInt(stringData.param2);
                        result = `slice(${start}, ${end}): "${stringData.string1.slice(start, end)}"`;
                        info = `Sliced string from index ${start} to ${end}`;
                    } else {
                        result = `slice(${start}): "${stringData.string1.slice(start)}"`;
                        info = `Sliced string from index ${start} to end`;
                    }
                }
                break;
                
            case 'substring':
                if (!stringData.string1 || stringData.param1 === '' || stringData.param2 === '') {
                    result = 'Please enter string, start and end indices';
                    info = 'All three inputs are required';
                } else {
                    const start = parseInt(stringData.param1);
                    const end = parseInt(stringData.param2);
                    result = `substring(${start}, ${end}): "${stringData.string1.substring(start, end)}"`;
                    info = `Extracted substring from index ${start} to ${end}`;
                }
                break;
                
            case 'charAt':
                if (!stringData.string1 || stringData.param1 === '') {
                    result = 'Please enter string and index';
                    info = 'Both inputs are required';
                } else {
                    const index = parseInt(stringData.param1);
                    const char = stringData.string1.charAt(index);
                    result = `charAt(${index}): "${char}"`;
                    info = `Character at position ${index}`;
                }
                break;
                
            case 'charCode':
                if (!stringData.string1 || stringData.param1 === '') {
                    result = 'Please enter string and index';
                    info = 'Both inputs are required';
                } else {
                    const index = parseInt(stringData.param1);
                    const charCode = stringData.string1.charCodeAt(index);
                    result = `charCodeAt(${index}): ${charCode}`;
                    info = `Unicode character code at position ${index}`;
                }
                break;
                
            case 'toUpper':
                if (!stringData.string1) {
                    result = 'Please enter a string';
                    info = 'String input is required';
                } else {
                    result = `"${stringData.string1}" → "${stringData.string1.toUpperCase()}"`;
                    info = 'Converted to uppercase';
                }
                break;
                
            case 'toLower':
                if (!stringData.string1) {
                    result = 'Please enter a string';
                    info = 'String input is required';
                } else {
                    result = `"${stringData.string1}" → "${stringData.string1.toLowerCase()}"`;
                    info = 'Converted to lowercase';
                }
                break;
                
            case 'replace':
                if (!stringData.string1 || !stringData.param1 || !stringData.param2) {
                    result = 'Please enter string, text to replace, and replacement text';
                    info = 'All three inputs are required';
                } else {
                    const replaced = stringData.string1.replace(new RegExp(stringData.param1, 'g'), stringData.param2);
                    result = `"${stringData.string1}" → "${replaced}"`;
                    info = `Replaced "${stringData.param1}" with "${stringData.param2}"`;
                }
                break;
                
            case 'includes':
                if (!stringData.string1 || !stringData.param1) {
                    result = 'Please enter string and search text';
                    info = 'Both inputs are required';
                } else {
                    const includes = stringData.string1.includes(stringData.param1);
                    result = `"${stringData.string1}" includes "${stringData.param1}": ${includes}`;
                    info = `Checked if string contains search text`;
                }
                break;
                
            case 'repeat':
                if (!stringData.string1 || stringData.param1 === '') {
                    result = 'Please enter string and repeat count';
                    info = 'Both inputs are required';
                } else {
                    const count = parseInt(stringData.param1);
                    if (count < 0) {
                        result = 'Repeat count must be non-negative';
                        info = 'Invalid repeat count';
                    } else {
                        result = `"${stringData.string1}" repeated ${count} times: "${stringData.string1.repeat(count)}"`;
                        info = `Repeated string ${count} times`;
                    }
                }
                break;
                
            case 'search':
                if (!stringData.string1 || !stringData.param1) {
                    result = 'Please enter string and search text';
                    info = 'Both inputs are required';
                } else {
                    const position = stringData.string1.search(stringData.param1);
                    result = `search("${stringData.param1}"): ${position !== -1 ? `Found at index ${position}` : 'Not found'}`;
                    info = `Searched for text in string`;
                }
                break;
                
            case 'startsWith':
                if (!stringData.string1 || !stringData.param1) {
                    result = 'Please enter string and check text';
                    info = 'Both inputs are required';
                } else {
                    const startsWith = stringData.string1.startsWith(stringData.param1);
                    result = `"${stringData.string1}" starts with "${stringData.param1}": ${startsWith}`;
                    info = `Checked if string starts with text`;
                }
                break;
                
            case 'endsWith':
                if (!stringData.string1 || !stringData.param1) {
                    result = 'Please enter string and check text';
                    info = 'Both inputs are required';
                } else {
                    const endsWith = stringData.string1.endsWith(stringData.param1);
                    result = `"${stringData.string1}" ends with "${stringData.param1}": ${endsWith}`;
                    info = `Checked if string ends with text`;
                }
                break;
                
            case 'reverse':
                if (!stringData.string1) {
                    result = 'Please enter a string';
                    info = 'String input is required';
                } else {
                    const reversed = stringData.string1.split('').reverse().join('');
                    result = `"${stringData.string1}" → "${reversed}"`;
                    info = 'Reversed the string';
                }
                break;
                
            case 'length':
                if (!stringData.string1) {
                    result = 'Please enter a string';
                    info = 'String input is required';
                } else {
                    result = `Length of "${stringData.string1}": ${stringData.string1.length}`;
                    info = 'Calculated string length';
                }
                break;
                
            default:
                result = 'Unknown operation';
                info = 'Please select a valid string operation';
        }
    } catch (error) {
        result = `Error: ${error.message}`;
        info = 'An error occurred while performing the operation';
    }
    
    stringResultElement.textContent = result;
    operationInfoElement.textContent = info;
}

// Mode switching
function switchToCalculatorMode() {
    calculatorSection.style.display = 'block';
    stringSection.style.display = 'none';
    calcModeBtn.classList.add('active');
    stringModeBtn.classList.remove('active');
    mainTitle.innerHTML = '<i class="fas fa-calculator"></i> Sci-Calculator';
    mainSubtitle.textContent = 'Scientific Calculator with Advanced Operations';
}

function switchToStringMode() {
    calculatorSection.style.display = 'none';
    stringSection.style.display = 'block';
    stringModeBtn.classList.add('active');
    calcModeBtn.classList.remove('active');
    mainTitle.innerHTML = '<i class="fas fa-font"></i> String Operations';
    mainSubtitle.textContent = 'Advanced String Manipulation Tools';
    
    // Create default input field
    createInputFields('toUpper');
}

// Initialize with calculator mode
switchToCalculatorMode();

// Mode switching event listeners
calcModeBtn.addEventListener('click', switchToCalculatorMode);
stringModeBtn.addEventListener('click', switchToStringMode);

// Calculator button event listeners
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', () => {
        const value = button.getAttribute('data-value');
        const action = button.getAttribute('data-action');
        
        if (value) {
            if (value === '.') {
                inputDecimal();
            } else {
                inputNumber(value);
            }
        } else if (action) {
            switch(action) {
                case 'clear':
                    resetCalculator();
                    break;
                case 'backspace':
                    handleBackspace();
                    break;
                case 'equals':
                    handleEquals();
                    break;
                case 'add':
                case 'subtract':
                case 'multiply':
                case 'divide':
                    if (isInFunctionMode) {
                        evaluateFunction();
                    } else {
                        handleOperator(action);
                    }
                    break;
                case 'power':
                    handlePower();
                    break;
                case 'percent':
                    handlePercent();
                    break;
                case 'sin':
                case 'cos':
                case 'tan':
                case 'log':
                case 'ln':
                case 'inverse':
                case 'factorial':
                case 'e':
                    startFunction(action);
                    break;
                case 'sqrt':
                case 'pi':
                    performImmediateFunction(action);
                    break;
            }
        }
    });
});

// String method button event listeners
document.querySelectorAll('.method-btn').forEach(button => {
    button.addEventListener('click', () => {
        const method = button.getAttribute('data-method');
        createInputFields(method);
        // Don't perform operation automatically, just update UI
        stringResultElement.textContent = 'Enter values above and click "Show Result"';
        operationInfoElement.textContent = `Selected: ${method}`;
    });
});

// Show Result button event listener
showResultBtn.addEventListener('click', performStringOperation);

// Keyboard support for calculator - only when in calculator mode
function handleCalculatorKey(event) {
    if (calculatorSection.style.display === 'block') {
        if (['0','1','2','3','4','5','6','7','8','9','.','+','-','*','/','Enter','=','Escape','Delete','Backspace'].includes(event.key)) {
            event.preventDefault();
        }
        
        if (event.key >= '0' && event.key <= '9') {
            inputNumber(event.key);
        } else if (event.key === '.') {
            inputDecimal();
        } else if (event.key === '+') {
            handleOperator('add');
        } else if (event.key === '-') {
            handleOperator('subtract');
        } else if (event.key === '*') {
            handleOperator('multiply');
        } else if (event.key === '/') {
            event.preventDefault();
            handleOperator('divide');
        } else if (event.key === 'Enter' || event.key === '=') {
            handleEquals();
        } else if (event.key === 'Escape' || event.key === 'Delete') {
            resetCalculator();
        } else if (event.key === 'Backspace') {
            handleBackspace();
        }
    }
}

// Add event listener for keyboard
document.addEventListener('keydown', handleCalculatorKey);

// Initialize with empty string data
stringData = {
    string1: '',
    string2: '',
    param1: '',
    param2: '',
    param3: '',
    param4: ''
};