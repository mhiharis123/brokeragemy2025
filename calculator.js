// Market data definitions
export const markets = {
    BURSA: { name: 'BURSA', currency: 'RM', fxRate: 1 },
    US: { name: 'US', currency: 'USD' },
    HKEX: { name: 'HKEX', currency: 'HKD' },
    SGX: { name: 'SGX', currency: 'SGD' },
    IDX: { name: 'IDX', currency: 'IDR' }
};

// Helper function to calculate BURSA brokerage
function calculateBursaBrokerage(amount, isOnline) {
    if (isOnline) {
        return Math.max(8, amount * 0.001); // 0.1% with minimum RM 8
    }
    return amount < 100000 ? Math.max(40, amount * 0.006) : amount * 0.003;
}

// Helper function to calculate US brokerage
function calculateUSBrokerage(amount, isOnline) {
    if (isOnline) {
        return Math.max(16, amount * 0.0018); // 0.18% with minimum USD 16
    }
    return Math.max(25, amount * 0.006); // 0.6% with minimum USD 25
}

// Helper function to calculate HKEX brokerage
function calculateHKEXBrokerage(amountHKD, amountRM, isOnline) {
    if (isOnline) {
        return Math.max(48, amountHKD * 0.0018); // 0.18% with minimum HKD 48
    } else {
        const minFeeHKD = 150;
        if (amountRM < 100000) {
            return Math.max(minFeeHKD, amountHKD * 0.006); // 0.6% with minimum HKD 150
        }
        return Math.max(minFeeHKD, amountHKD * 0.003); // 0.3% with minimum HKD 150
    }
}

// Helper function to calculate SGX brokerage
function calculateSGXBrokerage(amount, isOnline) {
    if (isOnline) {
        return amount < 100000 ? Math.max(20, amount * 0.002) : amount * 0.0018; // 0.2% or 0.18% with minimum SGD 20
    }
    return amount < 100000 ? Math.max(40, amount * 0.006) : amount * 0.003; // 0.6% or 0.3% with minimum SGD 40
}

// Helper function to calculate IDX brokerage
function calculateIDXBrokerage(amount, isOnline) {
    return isOnline ? Math.max(185000, amount * 0.006) : Math.max(200000, amount * 0.007); // 0.6% or 0.7% with minimum IDR
}

// Helper function to calculate brokerage with custom rates if provided
function calculateBrokerageWithCustomRates(amount, isOnline, market, amountRM, customBrokerage) {
    if (customBrokerage) {
        return Math.max(customBrokerage.minBrokerage, amount * customBrokerage.percentage);
    }
    
    switch (market) {
        case 'BURSA':
            return calculateBursaBrokerage(amount, isOnline);
        case 'US':
            return calculateUSBrokerage(amount, isOnline);
        case 'HKEX':
            return calculateHKEXBrokerage(amount, amountRM, isOnline);
        case 'SGX':
            return calculateSGXBrokerage(amount, isOnline);
        case 'IDX':
            return calculateIDXBrokerage(amount, isOnline);
        default:
            return 0;
    }
}

// Helper function to calculate clearing fee (BURSA only)
function calculateClearingFee(foreignAmount, market) {
    return market === 'BURSA' ? Math.min(foreignAmount * 0.0003, 1000) : 0; // 0.03% capped at RM 1000
}

// Helper function to calculate stamp duty
function calculateStampDuty(amount, market, currentFxRate) {
    // Calculate stamp duty (0.1% of rounded amount in RM)
    const roundedAmount = Math.ceil(amount / 1000) * 1000;
    // Cap the stamp duty at RM 1,000
    const stampDuty = Math.min(roundedAmount * 0.001, 1000);
    // Convert to foreign currency if needed
    const stampDutyForeign = market !== 'BURSA' ? stampDuty / currentFxRate : stampDuty;
    return { stampDuty, stampDutyForeign };
}

// Helper function to calculate foreign charges
function calculateForeignCharges(foreignAmount, market, orderType) {
    if (market === 'HKEX') {
        return Math.ceil(foreignAmount / 1000) * 1000 * 0.001; // 0.1% rounded per HKD 1000
    }
    if (market === 'SGX') {
        return foreignAmount * 0.0004; // 0.04% SGX foreign charges
    }
    return 0;
}

// Helper function to calculate levy fee (HKEX only)
function calculateLevyFee(foreignAmount, market) {
    return market === 'HKEX' ? foreignAmount * 0.000085 : 0; // 0.0085%
}

// Helper function to calculate IDX VAT (buy orders only)
function calculateIDXVAT(foreignAmount, market, orderType) {
    if (market === 'IDX' && orderType === 'buy') {
        return foreignAmount * 0.000488; // 0.0488%
    }
    return 0;
}

// Helper function to calculate IDX Withholding Tax (sell orders only)
function calculateIDXWithholdingTax(foreignAmount, market, orderType) {
    if (market === 'IDX' && orderType === 'sell') {
        return foreignAmount * 0.001; // 0.1%
    }
    return 0;
}

// Helper function to calculate settlement fee (SGX only)
function calculateSettlementFee(market) {
    return market === 'SGX' ? 0.35 : 0; // SGD 0.35 flat fee for SGX
}

// Helper function to get brokerage rate text for display
function getBrokerageRateText(market, foreignAmount, amountRM, isOnline) {
    if (market === 'BURSA') {
        if (isOnline) {
            if (foreignAmount * 0.001 > 8) return '(0.1%)';
        } else {
            if (foreignAmount < 100000) {
                if (foreignAmount * 0.006 > 40) return '(0.6%)';
            } else {
                return '(0.3%)';
            }
        }
    }
    if (market === 'US') {
        if (isOnline) {
            if (foreignAmount * 0.0018 > 16) return '(0.18%)';
        } else {
            if (foreignAmount * 0.006 > 25) return '(0.6%)';
        }
    }
    if (market === 'HKEX') {
        if (isOnline) {
            if (foreignAmount * 0.0018 > 48) return '(0.18%)';
        } else {
            if (amountRM < 100000) {
                if (foreignAmount * 0.006 > 150) return '(0.6%)';
            } else {
                if (foreignAmount * 0.003 > 150) return '(0.3%)';
            }
        }
    }
    if (market === 'SGX') {
        if (isOnline) {
            if (foreignAmount < 100000) {
                if (foreignAmount * 0.002 > 20) return '(0.2%)';
            } else {
                return '(0.18%)';
            }
        } else {
            if (foreignAmount < 100000) {
                if (foreignAmount * 0.006 > 40) return '(0.6%)';
            } else {
                return '(0.3%)';
            }
        }
    }
    if (market === 'IDX') {
        if (isOnline) {
            if (foreignAmount * 0.006 > 185000) return '(0.6%)';
        } else {
            if (foreignAmount * 0.007 > 200000) return '(0.7%)';
        }
    }
    return '';
}

// Main calculation function
export function calculateFees(market, tradeType, orderType, price, quantity, fxRate = null, customBrokerage = null) {
    // Validate market
    const marketInfo = markets[market];
    if (!marketInfo) {
        throw new Error('Invalid market');
    }

    // Determine FX rate
    const currentFxRate = market === 'BURSA' ? 1 : fxRate;

    // Calculate base amounts
    const foreignAmount = price * quantity;
    const amount = foreignAmount * currentFxRate;
    const isOnline = tradeType === 'online';

    // Calculate brokerage fees with custom rates if provided
    const brokerageForeign = calculateBrokerageWithCustomRates(foreignAmount, isOnline, market, amount, customBrokerage);
    const brokerage = brokerageForeign * currentFxRate;

    // Calculate clearing fee
    const clearingFeeForeign = calculateClearingFee(foreignAmount, market);
    const clearingFee = clearingFeeForeign * currentFxRate;

    // Calculate levy fee
    const levyFeeForeign = calculateLevyFee(foreignAmount, market);
    const levyFee = levyFeeForeign * currentFxRate;

    // Calculate foreign charges
    const foreignChargesForeign = calculateForeignCharges(foreignAmount, market, orderType);
    const foreignCharges = foreignChargesForeign * currentFxRate;

    // Calculate settlement fee (SGX only)
    const settlementFeeForeign = calculateSettlementFee(market);
    const settlementFee = settlementFeeForeign * currentFxRate;

    // Calculate stamp duty
    const { stampDuty, stampDutyForeign } = calculateStampDuty(amount, market, currentFxRate);

    // Calculate bank charges (RM 10 for SGX, RM 20 for other foreign markets, buy orders only)
    const bankCharges = (market !== 'BURSA' && orderType === 'buy') ? (market === 'SGX' ? 10 : 20) : 0;
    const bankChargesForeign = bankCharges / currentFxRate;

    // Calculate IDX VAT
    const vatForeign = calculateIDXVAT(foreignAmount, market, orderType);
    const vat = vatForeign * currentFxRate;

    // Calculate IDX Withholding Tax
    const withholdingTaxForeign = calculateIDXWithholdingTax(foreignAmount, market, orderType);
    const withholdingTax = withholdingTaxForeign * currentFxRate;

    // Calculate total fees (including bank charges, VAT, and Withholding Tax)
    const totalFeesForeign = brokerageForeign + clearingFeeForeign + stampDutyForeign + bankChargesForeign + levyFeeForeign + foreignChargesForeign + settlementFeeForeign + vatForeign + withholdingTaxForeign;
    const totalFees = brokerage + clearingFee + stampDuty + bankCharges + levyFee + foreignCharges + settlementFee + vat + withholdingTax;

    // Calculate net amount (including bank charges)
    const netAmount = orderType === 'buy' ? amount + totalFees : amount - totalFees;
    const netAmountForeign = orderType === 'buy' ? foreignAmount + totalFeesForeign : foreignAmount - totalFeesForeign;

    // Get brokerage rate text
    const brokerageRateText = getBrokerageRateText(market, foreignAmount, amount, isOnline);

    // Format currency values
    const formatCurrency = (value, currency, isTotal = false) => {
        const formatted = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency === 'RM' ? 'MYR' : currency,
            minimumFractionDigits: isTotal ? 2 : 2,
            maximumFractionDigits: isTotal ? 2 : 4
        }).format(value);
        
        // Replace "MYR" with "RM" in the output for Malaysian Ringgit
        if (currency === 'RM') {
            return formatted.replace('MYR', 'RM');
        }
        
        return formatted;
    };

    // Return all results with formatted values and raw numeric values
    return {
        foreignAmount: formatCurrency(foreignAmount, marketInfo.currency),
        amount: formatCurrency(amount, 'RM'),
        brokerage: formatCurrency(brokerage, 'RM'),
        brokerageForeign: formatCurrency(brokerageForeign, marketInfo.currency),
        clearingFee: formatCurrency(clearingFee, 'RM'),
        clearingFeeForeign: formatCurrency(clearingFeeForeign, marketInfo.currency),
        stampDuty: formatCurrency(stampDuty, 'RM'),
        stampDutyForeign: formatCurrency(stampDutyForeign, marketInfo.currency),
        bankCharges: formatCurrency(bankCharges, 'RM'),
        bankChargesForeign: formatCurrency(bankChargesForeign, marketInfo.currency),
        levyFee: formatCurrency(levyFee, 'RM'),
        levyFeeForeign: formatCurrency(levyFeeForeign, marketInfo.currency),
        settlementFee: formatCurrency(settlementFee, 'RM'),
        settlementFeeForeign: formatCurrency(settlementFeeForeign, marketInfo.currency),
        foreignCharges: formatCurrency(foreignCharges, 'RM'),
        foreignChargesForeign: formatCurrency(foreignChargesForeign, marketInfo.currency),
        vat: formatCurrency(vat, 'RM'),
        vatForeign: formatCurrency(vatForeign, marketInfo.currency),
        withholdingTax: formatCurrency(withholdingTax, 'RM'),
        withholdingTaxForeign: formatCurrency(withholdingTaxForeign, marketInfo.currency),
        totalFees: formatCurrency(totalFees, 'RM', true),
        totalFeesForeign: formatCurrency(totalFeesForeign, marketInfo.currency, true),
        netAmount: formatCurrency(netAmount, 'RM', true),
        netAmountForeign: formatCurrency(netAmountForeign, marketInfo.currency, true),
        // Raw numeric values for calculations
        _foreignAmount: foreignAmount,
        _amount: amount,
        _brokerage: brokerage,
        _brokerageForeign: brokerageForeign,
        _clearingFee: clearingFee,
        _clearingFeeForeign: clearingFeeForeign,
        _stampDuty: stampDuty,
        _stampDutyForeign: stampDutyForeign,
        _bankCharges: bankCharges,
        _bankChargesForeign: bankChargesForeign,
        _levyFee: levyFee,
        _levyFeeForeign: levyFeeForeign,
        _foreignCharges: foreignCharges,
        _foreignChargesForeign: foreignChargesForeign,
        _settlementFee: settlementFee,
        _settlementFeeForeign: settlementFeeForeign,
        _vat: vat,
        _vatForeign: vatForeign,
        _withholdingTax: withholdingTax,
        _withholdingTaxForeign: withholdingTaxForeign,
        _totalFees: totalFees,
        _totalFeesForeign: totalFeesForeign,
        _netAmount: netAmount,
        _netAmountForeign: netAmountForeign,
        currentFxRate,
        fxRate: currentFxRate,
        orderType,
        brokerageRateText,
        currency: marketInfo.currency
    };
}