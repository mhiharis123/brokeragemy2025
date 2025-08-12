# Brokerage Calculator

This project is a web-based brokerage calculator that allows users to calculate brokerage fees for different markets and trade types.

## Description

The Brokerage Calculator provides a user-friendly interface to calculate the fees associated with buying or selling stocks in various markets, including BURSA, US, HKEX, SGX, and IDX. The calculator takes into account the market, trade type (online/offline), order type (buy/sell), price, and quantity. It also supports custom brokerage rates and handles currency conversion for international markets.

The application is built with:

-   **Frontend:** HTML, CSS, JavaScript
-   **Backend:** Node.js with Express

## Installation

1.  Clone the repository:
    ```bash
    git clone <repository-url>
    ```
2.  Navigate to the project directory:
    ```bash
    cd brokeragemy
    ```
3.  Install the dependencies:
    ```bash
    npm install
    ```

## Usage

To start the application, run the following command:

```bash
npm start
```

This will start a local server on `http://localhost:3000`. Open this URL in your web browser to use the calculator.

## Scripts

-   `npm start`: Starts the Node.js server.
-   `npm test`: (Not yet implemented)

## Dependencies

-   `express`: A fast, unopinionated, minimalist web framework for Node.js.

## Styling

The project uses a modern and clean design, defined in the `styles.css` file. The key aspects of the styling are:

-   **Color Palette:** A modern color palette with primary, accent, and background colors defined as CSS variables.
-   **Typography:** The `Inter` font is used for a clean and readable text.
-   **Layout:** The layout is responsive and uses a grid system to organize the calculator and results sections.
-   **Theme:** A dark mode theme is available and can be toggled by the user.

## Calculation Logic

The core calculation logic is implemented in `calculator.js`. The `calculateFees` function is the main entry point for calculating the brokerage fees. The calculations are broken down by market, with helper functions for each market's specific fees.

### Markets Supported

-   BURSA (Malaysia)
-   US (United States)
-   HKEX (Hong Kong)
-   SGX (Singapore)
-   IDX (Indonesia)

### Fee Structure

The following fees are calculated, where applicable for each market:

-   **Brokerage Fee:** The fee charged by the broker, with different rates for online and offline trades.
-   **Clearing Fee:** A fee charged for clearing the trade (BURSA only).
-   **Stamp Duty:** A government tax on the transaction.
-   **Levy Fee:** A fee charged by the Hong Kong government (HKEX only).
-e   **Foreign Charges:** Additional charges for trades in foreign markets.
-   **Bank Charges:** Fees for currency conversion.
-   **Settlement Fee:** A fee for settling the trade (SGX only).
-   **VAT (Value Added Tax):** For IDX buy orders.
-   **Withholding Tax:** For IDX sell orders.

The calculator also supports custom brokerage rates, allowing users to override the default rates with their own values.