import { calculateFees, markets } from './calculator.js';

// DOM Elements
const calculatorForm = document.getElementById('calculatorForm');
const marketSelect = document.getElementById('market');
const priceSymbol = document.getElementById('priceSymbol');
const fxRateGroup = document.querySelector('.fx-rate-group');
const resultsSection = document.getElementById('results');
const useCustomBrokerage = document.getElementById('useCustomBrokerage');
const customBrokerageFields = document.getElementById('customBrokerageFields');
const minBrokerageSymbol = document.getElementById('minBrokerageSymbol');
const minBrokerageInput = document.getElementById('minBrokerage');
const brokeragePercentageInput = document.getElementById('brokeragePercentage');

// Historical Results Management
const historicalGrid = document.querySelector('.historical-grid');
const clearHistoryBtn = document.getElementById('clearHistory');

// Profit/Loss Calculation Management
const saveAsBuyBtn = document.getElementById('saveAsBuy');
const saveAsSellBtn = document.getElementById('saveAsSell');
const clearProfitLossBtn = document.getElementById('clearProfitLoss');
const buyTransactionEl = document.getElementById('buyTransaction');
const sellTransactionEl = document.getElementById('sellTransaction');
const profitLossResultEl = document.getElementById('profitLossResult');
const buyStatusEl = document.getElementById('buyStatus');
const sellStatusEl = document.getElementById('sellStatus');
const profitValueEl = document.getElementById('profitValue');
const roiValueEl = document.getElementById('roiValue');
const totalInvestmentEl = document.getElementById('totalInvestment');
const totalReturnEl = document.getElementById('totalReturn');
const netResultEl = document.getElementById('netResult');
const progressFillEl = document.querySelector('.progress-fill');
const resultContentEl = document.querySelector('.result-content');
const resultPlaceholderEl = document.querySelector('.result-placeholder');
const toggleChart = document.getElementById('toggleChart');
const chartContainer = document.querySelector('.chart-container');

let feeChart = null;
let lastCalculationResults = null;

// Format currency helper function
function formatCurrency(amount, currency) {
    const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency === 'RM' ? 'MYR' : currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
    
    // Replace "MYR" with "RM" in the output for Malaysian Ringgit
    if (currency === 'RM') {
        return formatted.replace('MYR', 'RM');
    }
    
    return formatted;
}

// Function to clean currency input values
function cleanCurrencyInput(input) {
    // Remove any currency symbols and codes: $, USD, RM, etc.
    return input.replace(/[$£€¥₹₽₩]|\b(USD|EUR|GBP|JPY|AUD|CAD|CNY|RM|SGD|HKD)\b\s*/gi, '').trim();
}

// Add input handlers for currency fields to clean any currency symbols entered by users
function setupCurrencyFields() {
    const priceInput = document.getElementById('price');
    const fxRateInput = document.getElementById('fxRate');
    const minBrokerageInput = document.getElementById('minBrokerage');
    
    const cleanCurrencyField = (input) => {
        if (!input) return;
        
        input.addEventListener('input', (e) => {
            // Save cursor position
            const start = e.target.selectionStart;
            const end = e.target.selectionEnd;
            
            // Get input without currency symbols
            const originalValue = e.target.value;
            const cleanValue = cleanCurrencyInput(originalValue);
            
            // Only update if cleaning changed something (to avoid cursor jumping)
            if (originalValue !== cleanValue) {
                e.target.value = cleanValue;
                
                // Calculate cursor position adjustment
                const adjustment = originalValue.length - cleanValue.length;
                
                // Restore cursor position accounting for removed characters
                e.target.setSelectionRange(
                    Math.max(0, start - adjustment),
                    Math.max(0, end - adjustment)
                );
            }
        });
        
        // Also clean the field when it loses focus
        input.addEventListener('blur', (e) => {
            e.target.value = cleanCurrencyInput(e.target.value);
        });
    };
    
    // Apply cleaning to all currency fields
    [priceInput, fxRateInput, minBrokerageInput].forEach(cleanCurrencyField);
}

// Add smooth scroll function with improved mobile support
function scrollToElement(element) {
    // Get viewport height to adjust scroll position better on mobile
    const viewportHeight = window.innerHeight;
    const elementHeight = element.offsetHeight;
    const elementTop = element.getBoundingClientRect().top + window.pageYOffset;
    
    // If element is too tall for viewport, scroll to its top with small margin
    // Otherwise center it in the viewport for better visibility
    const scrollPosition = elementHeight > viewportHeight * 0.7 ? 
        elementTop - 20 : 
        elementTop - (viewportHeight - elementHeight) / 2;
    
    window.scrollTo({
        top: scrollPosition,
        behavior: 'smooth'
    });
}

// Check if the device is mobile
function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;
}

// Enhanced theme toggle with animation
function toggleTheme() {
    const currentTheme = document.body.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    updateThemeToggleButton(newTheme);

    if (feeChart && lastCalculationResults) {
        renderFeeChart(lastCalculationResults);
    }
}

function updateThemeToggleButton(theme) {
    const themeButton = document.getElementById('themeToggle');
    if (themeButton) {
        themeButton.innerHTML = theme === 'dark' ? 
            '<i class="fas fa-sun" aria-hidden="true"></i>' : 
            '<i class="fas fa-moon" aria-hidden="true"></i>';
    }
}

// Apply dark theme if preferred by system or previously set
function applyTheme() {
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
    const currentTheme = localStorage.getItem('theme');
    
    if (currentTheme === 'dark' || (!currentTheme && prefersDarkScheme.matches)) {
        document.body.setAttribute('data-theme', 'dark');
        updateThemeToggleButton('dark');
    } else {
        document.body.setAttribute('data-theme', 'light');
        updateThemeToggleButton('light');
    }
}

// Add theme toggle to the page
function addThemeToggle() {
    // Create theme toggle container
    const themeToggleContainer = document.createElement('div');
    themeToggleContainer.className = 'theme-toggle';
    
    const themeButton = document.createElement('button');
    themeButton.id = 'themeToggle';
    themeButton.setAttribute('aria-label', 'Toggle dark/light mode');
    
    themeButton.addEventListener('click', toggleTheme);
    
    themeToggleContainer.appendChild(themeButton);
    document.body.appendChild(themeToggleContainer);
}


// Custom brokerage toggle handler
useCustomBrokerage.addEventListener('change', (e) => {
    if (e.target.checked) {
        customBrokerageFields.style.display = 'block';
        setTimeout(() => {
            customBrokerageFields.classList.add('visible');
        }, 10);
    } else {
        customBrokerageFields.classList.remove('visible');
        setTimeout(() => {
            customBrokerageFields.style.display = 'none';
        }, 400);
    }
    
    minBrokerageInput.required = e.target.checked;
    brokeragePercentageInput.required = e.target.checked;
    
    if (!e.target.checked) {
        minBrokerageInput.value = '';
        brokeragePercentageInput.value = '';
    }
});

// Function to update currency symbol
function updateCurrencySymbol() {
    const selectedMarket = marketSelect.value;
    const marketInfo = markets[selectedMarket];
    const currency = marketInfo.currency;
    
    priceSymbol.textContent = currency;
    minBrokerageSymbol.textContent = currency;
    
    const fxRateInput = document.getElementById('fxRate');
    
    if (selectedMarket === 'BURSA') {
        fxRateGroup.classList.add('hidden');
        fxRateInput.required = false;
        fxRateInput.value = '';
    } else {
        fxRateGroup.classList.remove('hidden');
        fxRateInput.required = true;
        fxRateInput.setAttribute('step', selectedMarket === 'IDX' ? '0.00000001' : '0.0001');
    }
}

// Market change event
marketSelect.addEventListener('change', updateCurrencySymbol);

// Initial currency symbol update
updateCurrencySymbol();

// Form submission handler
calculatorForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const calculateBtn = document.querySelector('.calculate-btn');
    calculateBtn.disabled = true;
    calculateBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Calculating...';
    
    const market = marketSelect.value;
    const tradeType = document.getElementById('tradeType').value;
    const orderType = document.getElementById('orderType').value;
    const price = parseFloat(document.getElementById('price').value);
    const quantity = parseInt(document.getElementById('quantity').value);
    let fxRate = document.getElementById('fxRate').value ? parseFloat(document.getElementById('fxRate').value) : null;
    
    let customBrokerage = null;
    if (useCustomBrokerage.checked) {
        customBrokerage = {
            minBrokerage: parseFloat(minBrokerageInput.value),
            percentage: parseFloat(brokeragePercentageInput.value) / 100
        };
    }
    
    setTimeout(() => {
        try {
            const results = calculateFees(market, tradeType, orderType, price, quantity, fxRate, customBrokerage);
            lastCalculationResults = results; // Store the latest results
            populateResults(results);
            renderFeeChart(results);
            resultsSection.classList.add('visible');
            
            if (window.innerWidth <= 768) {
                scrollToElement(resultsSection);
            }
            
            calculateBtn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i> Calculated!';
            
            setTimeout(() => {
                calculateBtn.disabled = false;
                calculateBtn.innerHTML = 'Calculate <i class="fas fa-calculator" aria-hidden="true"></i>';
            }, 1500);
        } catch (error) {
            console.error('Calculation error:', error);
            calculateBtn.innerHTML = '<i class="fas fa-exclamation-triangle" aria-hidden="true"></i> Error';
            
            setTimeout(() => {
                calculateBtn.disabled = false;
                calculateBtn.innerHTML = 'Calculate <i class="fas fa-calculator" aria-hidden="true"></i>';
            }, 1500);
        }
    }, 500);
});

// Function to populate results
function populateResults(results) {
    const resultsGrid = document.querySelector('.results-grid');
    resultsGrid.innerHTML = '';
    
    if (results.fxRate) {
        const fxRateItem = document.createElement('div');
        fxRateItem.className = 'result-item fx-rate';
        fxRateItem.innerHTML = `
            <div class="result-label">${'FX Rate'}</div>
            <div class="result-value">${results.fxRate === 1 ? '-' : results.currency === 'IDR' ? results.fxRate.toFixed(8) : results.fxRate.toFixed(4)}</div>
            <div class="result-value">${'-'}</div>
        `;
        resultsGrid.appendChild(fxRateItem);
    }
    
    const items = [
        { label: 'Amount', value: results._foreignAmount, valueRM: results._foreignAmount * results.currentFxRate },
        { label: 'Brokerage Fee', value: results._brokerageForeign, valueRM: results._brokerageForeign * results.currentFxRate },
        ...(results.currentFxRate === 1 ? [{ label: 'Clearing Fee', value: results._clearingFeeForeign || 0, valueRM: (results._clearingFeeForeign || 0) * results.currentFxRate }] : []),
        { label: 'Stamp Duty', value: results._stampDutyForeign || 0, valueRM: (results._stampDutyForeign || 0) * results.currentFxRate }
    ];
    
    if (results._settlementFeeForeign) {
        items.push({ label: 'Settlement Fee', value: results._settlementFeeForeign || 0, valueRM: (results._settlementFeeForeign || 0) * results.currentFxRate });
    }
    
    if (results._bankChargesForeign) {
        items.push({ label: 'Bank Charges', value: results._bankChargesForeign || 0, valueRM: (results._bankChargesForeign || 0) * results.currentFxRate });
    }

    if (results._foreignChargesForeign) {
        items.push({ label: 'Foreign Charges', value: results._foreignChargesForeign || 0, valueRM: (results._foreignChargesForeign || 0) * results.currentFxRate });
    }
    
    if (results._levyFeeForeign > 0) {
        items.push({ label: 'Levy Fee', value: results._levyFeeForeign, valueRM: results._levyFee });
    }

    if (results._vatForeign) {
        items.push({ label: 'VAT', value: results._vatForeign || 0, valueRM: (results._vatForeign || 0) * results.currentFxRate });
    }

    if (results._withholdingTaxForeign) {
        items.push({ label: 'Withholding Tax', value: results._withholdingTaxForeign || 0, valueRM: (results._withholdingTaxForeign || 0) * results.currentFxRate });
    }
    
    items.push({ label: 'Total Fees', value: results._totalFeesForeign, valueRM: results._totalFeesForeign * results.currentFxRate, isTotal: true });
    
    const isBuyOrder = results.orderType === 'buy';
    const netLabel = isBuyOrder ? 'Total Due' : 'Net Proceed';
    items.push({ 
        label: netLabel, 
        value: results._netAmountForeign, 
        valueRM: results._netAmount, 
        isTotal: true,
        isNetAmount: true
    });
    
    items.forEach((item, index) => {
        const resultItem = document.createElement('div');
        
        if (item.label === 'Total Due') {
            resultItem.className = `result-item total buy-total`;
        } else if (item.label === 'Net Proceed') {
            resultItem.className = `result-item total sell-total`;
        } else {
            resultItem.className = `result-item ${item.isTotal ? 'total' : ''}`;
        }
        
        resultItem.innerHTML = `
            <div class="result-label">${item.label}</div>
            <div class="result-value base-value">${formatCurrency(item.value, results.currency)}</div>
            <div class="result-value rm-value">${formatCurrency(item.valueRM, 'RM')}</div>
        `;
        
        resultsGrid.appendChild(resultItem);
    });
    
    const calculation = {
        market: marketSelect.value,
        tradeType: document.getElementById('tradeType').value,
        orderType: document.getElementById('orderType').value,
        quantity: document.getElementById('quantity').value,
        price: parseFloat(document.getElementById('price').value),
        currency: (() => {
            switch(marketSelect.value) {
                case 'BURSA': return 'RM';
                case 'US': return 'USD';
                case 'HKEX': return 'HKD';
                case 'SGX': return 'SGD';
                case 'IDX': return 'IDR';
                default: return 'RM';
            }
        })(),
        total: results._netAmountForeign * results.currentFxRate,
        fxRate: results.currentFxRate || 1
    };
    
    // Enable save buttons based on order type
    if (results.orderType === 'buy') {
        saveAsBuyBtn.disabled = false;
        saveAsBuyBtn.onclick = () => saveBuyTransaction(calculation, results);
    } else {
        saveAsSellBtn.disabled = false;
        saveAsSellBtn.onclick = () => saveSellTransaction(calculation, results);
    }
    
    // Update save buttons in transaction placeholders if they exist
    const newSaveAsBuyBtn = document.getElementById('saveAsBuy');
    if (newSaveAsBuyBtn) {
        if (results.orderType === 'buy') {
            newSaveAsBuyBtn.disabled = false;
            newSaveAsBuyBtn.onclick = () => saveBuyTransaction(calculation, results);
        } else {
            newSaveAsBuyBtn.disabled = true;
        }
    }
    
    const newSaveAsSellBtn = document.getElementById('saveAsSell');
    if (newSaveAsSellBtn) {
        if (results.orderType === 'sell') {
            newSaveAsSellBtn.disabled = false;
            newSaveAsSellBtn.onclick = () => saveSellTransaction(calculation, results);
        } else {
            newSaveAsSellBtn.disabled = true;
        }
    }
    
    saveToHistory(calculation);
}

// Function to render the fee chart
function renderFeeChart(results) {
    const ctx = document.getElementById('feeChart').getContext('2d');
    const chartContainer = document.querySelector('.chart-container');

    if (!results || !results._totalFees) {
        chartContainer.style.display = 'none';
        return;
    }
    chartContainer.style.display = 'block';

    const fees = [
        { label: 'Brokerage', value: results._brokerage },
        { label: 'Stamp Duty', value: results._stampDuty },
        { label: 'Clearing Fee', value: results._clearingFee },
        { label: 'Levy Fee', value: results._levyFee },
        { label: 'Foreign Charges', value: results._foreignCharges },
        { label: 'Settlement Fee', value: results._settlementFee },
        { label: 'Bank Charges', value: results._bankCharges },
        { label: 'VAT', value: results._vat },
        { label: 'Withholding Tax', value: results._withholdingTax }
    ].filter(fee => fee.value > 0);

    const labels = fees.map(fee => fee.label);
    const data = fees.map(fee => fee.value.toFixed(2));

    if (feeChart) {
        feeChart.destroy();
    }

    const isDarkMode = document.body.getAttribute('data-theme') === 'dark';
    const textColor = isDarkMode ? '#f9fafb' : '#1f2937';

    feeChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                label: 'Fee Breakdown (RM)',
                data: data,
                backgroundColor: [
                    '#6366F1', '#818CF8', '#A5B4FC', '#C7D2FE',
                    '#F472B6', '#F9A8D4', '#FECDD3',
                    '#34D399', '#6EE7B7'
                ],
                borderColor: isDarkMode ? '#1f2937' : '#ffffff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: textColor,
                        font: {
                            family: "'Poppins', sans-serif"
                        }
                    }
                },
                title: {
                    display: true,
                    text: 'Fee Breakdown (RM)',
                    color: textColor,
                    font: {
                        size: 16,
                        family: "'Poppins', sans-serif",
                        weight: '600'
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.label || '';
                            if (label) {
                                label += ': ';
                            }
                            if (context.parsed !== null) {
                                label += new Intl.NumberFormat('en-US', { style: 'currency', currency: 'MYR' }).format(context.parsed).replace('MYR', 'RM');
                            }
                            return label;
                        }
                    }
                }
            }
        }
    });
}

// Chart toggle functionality
function handleChartToggle() {
    const isChartVisible = toggleChart.checked;
    if (isChartVisible) {
        chartContainer.classList.remove('hidden');
        if (lastCalculationResults) {
            renderFeeChart(lastCalculationResults);
        }
    } else {
        chartContainer.classList.add('hidden');
        if (feeChart) {
            feeChart.destroy();
            feeChart = null;
        }
    }
    localStorage.setItem('isChartVisible', isChartVisible);
}

toggleChart.addEventListener('change', handleChartToggle);

// Load historical results from localStorage
function loadHistoricalResults() {
    const history = JSON.parse(localStorage.getItem('calculationHistory') || '[]');
    displayHistoricalResults(history);
}

// Save calculation to history
function saveToHistory(calculation) {
    const history = JSON.parse(localStorage.getItem('calculationHistory') || '[]');
    history.unshift(calculation);
    
    if (history.length > 50) {
        history.pop();
    }
    
    localStorage.setItem('calculationHistory', JSON.stringify(history));
    displayHistoricalResults(history);
}

// Profit/Loss Calculation Functions
let savedBuyTransaction = null;
let savedSellTransaction = null;

function saveBuyTransaction(calculation, results) {
    savedBuyTransaction = {
        ...calculation,
        netAmount: results._netAmount,
        netAmountForeign: results._netAmountForeign,
        currency: results.currency,
        currentFxRate: results.currentFxRate
    };
    updateProfitLossDisplay();
    saveAsBuyBtn.disabled = true;
}

function saveSellTransaction(calculation, results) {
    savedSellTransaction = {
        ...calculation,
        netAmount: results._netAmount,
        netAmountForeign: results._netAmountForeign,
        currency: results.currency,
        currentFxRate: results.currentFxRate
    };
    updateProfitLossDisplay();
    saveAsSellBtn.disabled = true;
}

function clearProfitLoss() {
    savedBuyTransaction = null;
    savedSellTransaction = null;
    updateProfitLossDisplay();
    saveAsBuyBtn.disabled = true;
    saveAsSellBtn.disabled = true;
}

function updateProfitLossDisplay() {
    // Update buy transaction display
    if (savedBuyTransaction) {
        buyTransactionEl.innerHTML = `
            <div class="transaction-info">
                <div>${savedBuyTransaction.market} - ${savedBuyTransaction.tradeType} ${savedBuyTransaction.orderType}</div>
                <div>${new Intl.NumberFormat('en-US').format(savedBuyTransaction.quantity)} shares @ ${formatCurrency(savedBuyTransaction.price, savedBuyTransaction.currency)}</div>
                <div class="transaction-amount">${formatCurrency(savedBuyTransaction.netAmount, 'RM')} (${formatCurrency(savedBuyTransaction.netAmountForeign, savedBuyTransaction.currency)})</div>
            </div>
        `;
        buyStatusEl.textContent = 'Saved';
        buyStatusEl.style.backgroundColor = 'var(--success-color)';
        buyStatusEl.style.color = 'white';
    } else {
        buyTransactionEl.innerHTML = `
            <div class="transaction-placeholder">
                <i class="fas fa-shopping-cart placeholder-icon"></i>
                <p>No buy transaction saved</p>
                <button id="saveAsBuy" class="save-transaction-btn" disabled>
                    Save Current Calculation
                </button>
            </div>
        `;
        buyStatusEl.textContent = 'Not Saved';
        buyStatusEl.style.backgroundColor = 'var(--border-color)';
        buyStatusEl.style.color = 'var(--text-secondary)';
    }

    // Update sell transaction display
    if (savedSellTransaction) {
        sellTransactionEl.innerHTML = `
            <div class="transaction-info">
                <div>${savedSellTransaction.market} - ${savedSellTransaction.tradeType} ${savedSellTransaction.orderType}</div>
                <div>${new Intl.NumberFormat('en-US').format(savedSellTransaction.quantity)} shares @ ${formatCurrency(savedSellTransaction.price, savedSellTransaction.currency)}</div>
                <div class="transaction-amount">${formatCurrency(savedSellTransaction.netAmount, 'RM')} (${formatCurrency(savedSellTransaction.netAmountForeign, savedSellTransaction.currency)})</div>
            </div>
        `;
        sellStatusEl.textContent = 'Saved';
        sellStatusEl.style.backgroundColor = 'var(--error-color)';
        sellStatusEl.style.color = 'white';
    } else {
        sellTransactionEl.innerHTML = `
            <div class="transaction-placeholder">
                <i class="fas fa-money-bill-wave placeholder-icon"></i>
                <p>No sell transaction saved</p>
                <button id="saveAsSell" class="save-transaction-btn" disabled>
                    Save Current Calculation
                </button>
            </div>
        `;
        sellStatusEl.textContent = 'Not Saved';
        sellStatusEl.style.backgroundColor = 'var(--border-color)';
        sellStatusEl.style.color = 'var(--text-secondary)';
    }

    // Calculate and display profit/loss
    if (savedBuyTransaction && savedSellTransaction) {
        // Profit/Loss = Sell Net Proceed - Buy Total Due
        const profitLoss = savedSellTransaction.netAmount - savedBuyTransaction.netAmount;
        const profitLossForeign = savedSellTransaction.netAmountForeign - savedBuyTransaction.netAmountForeign;
        
        const isProfit = profitLoss > 0;
        const profitLossClass = isProfit ? 'profit-value' : 'loss-value';
        const profitLossText = isProfit ? 'Profit' : 'Loss';
        
        // Calculate ROI
        const totalInvestment = Math.abs(savedBuyTransaction.netAmount);
        const roi = (Math.abs(profitLoss) / totalInvestment) * 100;
        
        // For losses, make ROI negative
        const displayRoi = isProfit ? roi : -roi;
        
        // Update indicators
        const profitIndicatorEl = document.getElementById('profitIndicator');
        profitIndicatorEl.textContent = profitLossText + ': ';
        profitIndicatorEl.appendChild(profitValueEl);
        profitValueEl.textContent = formatCurrency(profitLoss, 'RM');
        profitValueEl.className = profitLossClass;
        roiValueEl.textContent = displayRoi.toFixed(2) + '%';
        
        // Update breakdown values
        totalInvestmentEl.textContent = formatCurrency(totalInvestment, 'RM');
        totalReturnEl.textContent = formatCurrency(Math.abs(savedSellTransaction.netAmount), 'RM');
        netResultEl.textContent = formatCurrency(profitLoss, 'RM');
        netResultEl.style.color = isProfit ? 'var(--success-color)' : 'var(--error-color)';
        
        // Update progress bar
        const maxAmount = Math.max(totalInvestment, Math.abs(savedSellTransaction.netAmount));
        const progressPercentage = (Math.abs(profitLoss) / maxAmount) * 100;
        progressFillEl.style.width = Math.min(progressPercentage, 100) + '%';
        progressFillEl.style.backgroundColor = isProfit ? 'var(--success-color)' : 'var(--error-color)';
        
        // Show result content and hide placeholder
        resultContentEl.classList.remove('hidden');
        resultPlaceholderEl.classList.add('hidden');
    } else {
        // Show placeholder and hide result content
        resultContentEl.classList.add('hidden');
        resultPlaceholderEl.classList.remove('hidden');
        
        // Reset indicators
        const profitIndicatorEl = document.getElementById('profitIndicator');
        profitIndicatorEl.textContent = 'Profit: ';
        profitIndicatorEl.appendChild(profitValueEl);
        profitValueEl.textContent = '-';
        profitValueEl.className = '';
        roiValueEl.textContent = '-';
        totalInvestmentEl.textContent = '-';
        totalReturnEl.textContent = '-';
        netResultEl.textContent = '-';
        netResultEl.style.color = 'inherit';
        progressFillEl.style.width = '0%';
    }
    
    // Re-attach event listeners for dynamically created buttons
    if (!savedBuyTransaction) {
        const newSaveAsBuyBtn = document.getElementById('saveAsBuy');
        if (newSaveAsBuyBtn) {
            newSaveAsBuyBtn.disabled = true;
        }
    }
    
    if (!savedSellTransaction) {
        const newSaveAsSellBtn = document.getElementById('saveAsSell');
        if (newSaveAsSellBtn) {
            newSaveAsSellBtn.disabled = true;
        }
    }
}

// Display historical results
function displayHistoricalResults(history) {
    historicalGrid.innerHTML = '';
    
    if (history.length === 0) {
        historicalGrid.innerHTML = '<div class="no-history">No calculation history available</div>';
        return;
    }
    
    history.forEach(calc => {
        const item = document.createElement('div');
        item.className = 'historical-item';
        item.style.cursor = 'pointer';
        
        item.addEventListener('click', () => {
            marketSelect.value = calc.market;
            document.getElementById('tradeType').value = calc.tradeType;
            document.getElementById('orderType').value = calc.orderType;
            document.getElementById('price').value = calc.price;
            document.getElementById('quantity').value = calc.quantity;
            
            const fxRateInput = document.getElementById('fxRate');
            if (calc.market !== 'BURSA') {
                fxRateGroup.classList.remove('hidden');
                fxRateInput.required = true;
                fxRateInput.value = calc.fxRate;
            } else {
                fxRateGroup.classList.add('hidden');
                fxRateInput.required = false;
                fxRateInput.value = '';
            }
            
            updateCurrencySymbol();
            calculatorForm.dispatchEvent(new Event('submit'));
            resultsSection.classList.add('visible');
            scrollToElement(resultsSection);
        });
        
        const market = document.createElement('div');
        market.className = 'market';
        market.textContent = `${calc.market} - ${calc.tradeType} ${calc.orderType}`;
        
        const details = document.createElement('div');
        details.className = 'details';
        const formattedQuantity = new Intl.NumberFormat('en-US').format(calc.quantity);
        details.textContent = `${formattedQuantity} shares @ ${formatCurrency(calc.price, calc.currency)}`;
        details.style.color = calc.orderType === 'buy' ? 'var(--success-color)' : 'var(--error-color)';
        
        const amounts = document.createElement('div');
        amounts.className = 'amounts';
        
        const baseCurrency = document.createElement('div');
        baseCurrency.className = 'base-currency';
        baseCurrency.textContent = `${formatCurrency(calc.total / calc.fxRate, calc.currency)}`;
        
        const rmEquivalent = document.createElement('div');
        rmEquivalent.className = 'rm-equivalent';
        rmEquivalent.textContent = `${formatCurrency(calc.total, 'RM')}`;
        
        amounts.appendChild(baseCurrency);
        amounts.appendChild(rmEquivalent);
        
        item.appendChild(market);
        item.appendChild(details);
        item.appendChild(amounts);
        
        historicalGrid.appendChild(item);
    });
}

// Clear history
function clearHistory() {
    localStorage.removeItem('calculationHistory');
    displayHistoricalResults([]);
}

// Add event listener for clear history button
clearHistoryBtn.addEventListener('click', clearHistory);

// Add event listener for clear profit/loss button
clearProfitLossBtn.addEventListener('click', clearProfitLoss);

// Initialize all app functions
document.addEventListener('DOMContentLoaded', () => {
    addThemeToggle();
    applyTheme();
    setupCurrencyFields();
    
    const fxRateInput = document.getElementById('fxRate');
    const fxRateGroup = document.querySelector('.fx-rate-group');
    if (marketSelect.value === 'BURSA') {
        fxRateGroup.classList.add('hidden');
        fxRateInput.required = false;
        fxRateInput.value = '';
    }
    
    loadHistoricalResults();

    const savedChartPreference = localStorage.getItem('isChartVisible');
    if (savedChartPreference !== null) {
        toggleChart.checked = savedChartPreference === 'true';
    }
    handleChartToggle();
});