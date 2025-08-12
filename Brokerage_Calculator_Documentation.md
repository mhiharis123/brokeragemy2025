# Brokerage Calculator Documentation

## Table of Contents
- [Overview](#overview)
- [Architecture](#architecture)
- [Functionality](#functionality)
- [Styling](#styling)
- [Logic](#logic)
- [Formulas](#formulas)
- [Setup Instructions](#setup-instructions)
- [Dependencies](#dependencies)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Future Improvements](#future-improvements)

## Overview
The Brokerage Calculator is a web application designed to calculate brokerage fees for various stock markets. It provides a user-friendly interface for traders and investors to estimate the costs associated with buying and selling stocks. The application supports multiple markets, including BURSA (Malaysia), US, HKEX (Hong Kong), SGX (Singapore), and IDX (Indonesia).

### Key Features
-   **Multi-Market Support:** Calculate fees for five different stock markets.
-   **Trade Type Options:** Differentiates between online and offline trading, which often have different fee structures.
-   **Order Type Selection:** Calculates fees for both buy and sell orders.
-   **Custom Brokerage Rates:** Allows users to override the default brokerage rates with their own custom values.
-   **Currency Conversion:** Handles foreign exchange rates for international markets.
-   **Responsive Design:** The user interface is optimized for both desktop and mobile devices.
-   **Theme Support:** Includes a toggle for light and dark mode.
-   **Calculation History:** Saves recent calculations for easy reference.

## Architecture
The application follows a simple client-server architecture. The backend is a Node.js server using the Express framework to serve the static frontend files. The frontend is built with HTML, CSS, and vanilla JavaScript, with a focus on modularity and separation of concerns.

### File Structure
-   `index.html`: The main HTML file for the user interface.
-   `styles.css`: The stylesheet for the application, using CSS variables for theming.
-   `app.js`: The main JavaScript file for the frontend, handling user interactions, DOM manipulation, and theme switching.
-   `calculator.js`: The core logic for the brokerage calculations, exported as a module.
-   `server.js`: The Node.js/Express server that serves the static files.
-   `package.json`: Defines the project's metadata and dependencies.

### Technologies Used
-   **Frontend:** HTML, CSS, JavaScript (ES Modules)
-   **Backend:** Node.js, Express
-   **Dependencies:** Express

## Functionality

### Market Selection
Users can select the desired stock market from a dropdown menu. The available markets are BURSA, US, HKEX, SGX, and IDX.

### Trade and Order Type
Users can specify the trade type (online or offline) and the order type (buy or sell). These selections affect the brokerage fee calculations.

### Price and Quantity Input
Users enter the price per share and the quantity of shares for the transaction.

### FX Rate
For international markets, an input field for the foreign exchange rate appears. This is used to convert the fees back to the user's local currency (RM).

### Custom Brokerage
A toggle switch allows users to input their own custom brokerage rates (minimum brokerage and percentage).

### Calculation
The "Calculate" button triggers the fee calculation. The results are displayed in a clear, table-like format, showing both the foreign currency and RM equivalent for each fee component.

### Calculation History
Recent calculations are saved in the browser's local storage and displayed in a history section. Users can click on a historical calculation to repopulate the form with the same inputs.

## Styling
The application's styling is defined in `styles.css` and is designed to be modern, clean, and responsive.

### CSS Variables
The stylesheet makes extensive use of CSS variables (custom properties) for the color palette, spacing, and typography. This makes it easy to maintain a consistent design and implement themes.

```css
:root {
    --primary: #6366F1;
    --bg-primary: #F9FAFB;
    --text-primary: #111827;
    /* ... and more */
}
```

### Dark Mode
A dark mode theme is supported. The `[data-theme="dark"]` attribute on the `<body>` element is used to apply the dark mode color palette.

```css
[data-theme="dark"] {
    --primary: #818CF8;
    --bg-primary: #111827;
    --text-primary: #F9FAFB;
    /* ... and more */
}
```

### Responsive Design
The layout uses a CSS grid and media queries to adapt to different screen sizes. On smaller screens, the layout adjusts to a single-column format for better usability.

## Logic
The core application logic is separated into two main files: `app.js` for the user interface and `calculator.js` for the calculations.

### `app.js`
-   **DOM Manipulation:** Handles all interactions with the DOM, such as reading form inputs and displaying results.
-   **Event Handling:** Manages event listeners for form submissions, market selection changes, and theme toggling.
-   **State Management:** The application's state is managed through the DOM and local storage for the calculation history.

### `calculator.js`
This file contains the pure logic for calculating the brokerage fees. It is exported as an ES module to be used by `app.js`.

-   **`calculateFees` function:** The main function that takes the user's inputs and returns an object with the calculated fees.
-   **Helper Functions:** The calculation logic is broken down into smaller helper functions for each type of fee and for each market.

```javascript
// Example of a helper function in calculator.js
function calculateBursaBrokerage(amount, isOnline) {
    if (isOnline) {
        return Math.max(8, amount * 0.001); // 0.1% with minimum RM 8
    }
    return amount < 100000 ? Math.max(40, amount * 0.006) : amount * 0.003;
}
```

## Formulas
The following are some of the key formulas used in the calculations.

-   **Brokerage Fee (BURSA, Online):**
    $Brokerage = max(8, Amount * 0.001)$

-   **Clearing Fee (BURSA):**
    $Clearing Fee = min(Amount * 0.0003, 1000)$

-   **Stamp Duty:**
    $Stamp Duty = min(ceil(Amount / 1000) * 1000 * 0.001, 1000)$

-   **Levy Fee (HKEX):**
    $Levy Fee = Amount * 0.000085$

## Setup Instructions
1.  **Prerequisites:** Node.js and npm must be installed on your system.
2.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    ```
3.  **Navigate to the project directory:**
    ```bash
    cd brokeragemy
    ```
4.  **Install dependencies:**
    ```bash
    npm install
    ```
5.  **Start the server:**
    ```bash
    npm start
    ```
6.  Open your web browser and navigate to `http://localhost:3000`.

## Dependencies
-   **express:** `^4.21.2` - A fast, unopinionated, minimalist web framework for Node.js, used to serve the static frontend files.

## Testing
The project includes two test files, `test_calculator.js` and `test_us_calculator.js`, which can be used for manual testing of the calculation logic. These files are not integrated into an automated testing framework.

To run the tests, you can execute the files with Node.js:
```bash
node test_calculator.js
node test_us_calculator.js
```

## Troubleshooting
-   **`npm start` fails:** Ensure that you have run `npm install` to install the dependencies.
-   **Incorrect calculations:** Double-check the input values and the selected market. The fee structures for each market are complex and can change.

## Future Improvements
-   **Automated Testing:** Implement a testing framework like Jest or Mocha to automate the testing of the calculation logic.
-   **Real-time FX Rates:** Integrate with a foreign exchange API to fetch real-time exchange rates.
-   **Additional Markets:** Add support for more stock markets.
-   **Data Visualization:** Include charts or graphs to visualize the fee breakdown.
-   **User Accounts:** Allow users to create accounts to save their calculation history and preferences.
