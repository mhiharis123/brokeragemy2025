
import { calculateFees } from './calculator.js';

function runUSTest() {
    const testCase = {
        market: 'US',
        tradeType: 'online',
        orderType: 'buy',
        price: 150,
        quantity: 50,
        fxRate: 4.7, // USD to MYR
    };

    const results = calculateFees(
        testCase.market,
        testCase.tradeType,
        testCase.orderType,
        testCase.price,
        testCase.quantity,
        testCase.fxRate
    );

    console.log('--- US Market Calculation Simulation ---');
    console.log('Input:', testCase);
    console.log('--- Results ---');
    console.log('Foreign Amount (USD):', results._foreignAmount);
    console.log('Amount (RM):', results._amount);
    console.log('Brokerage (USD):', results._brokerageForeign);
    console.log('Stamp Duty (USD):', results._stampDutyForeign);
    console.log('Foreign Charges (USD):', results._foreignChargesForeign);
    console.log('Bank Charges (USD):', results._bankChargesForeign);
    console.log('---');
    console.log('Total Fees (USD):', results._totalFeesForeign);
    console.log('Net Amount (USD):', results._netAmountForeign);
    console.log('---');
    console.log('Total Fees (RM):', results._totalFees);
    console.log('Net Amount (RM):', results._netAmount);
    console.log('------------------------------------');

    // Verification
    const expectedForeignAmount = 7500;
    const expectedAmountRM = 35250;
    const expectedBrokerage = 16;
    const expectedStampDuty = (Math.min(Math.ceil(expectedAmountRM / 1000) * 1000 * 0.001, 1000)) / testCase.fxRate;
    const expectedForeignCharges = 0;
    const expectedBankCharges = 20 / testCase.fxRate;
    const expectedTotalFees = expectedBrokerage + expectedStampDuty + expectedForeignCharges + expectedBankCharges;
    const expectedNetAmount = expectedForeignAmount + expectedTotalFees;
    const expectedTotalFeesRM = expectedTotalFees * testCase.fxRate;
    const expectedNetAmountRM = expectedNetAmount * testCase.fxRate;

    console.log('--- Verification ---');
    console.log('Matches Expected Foreign Amount:', results._foreignAmount === expectedForeignAmount);
    console.log('Matches Expected RM Amount:', results._amount === expectedAmountRM);
    console.log('Matches Expected Brokerage:', results._brokerageForeign === expectedBrokerage);
    console.log('Matches Expected Stamp Duty:', results._stampDutyForeign.toFixed(2) === expectedStampDuty.toFixed(2));
    console.log('Matches Expected Foreign Charges:', results._foreignChargesForeign === expectedForeignCharges);
    console.log('Matches Expected Bank Charges:', results._bankChargesForeign.toFixed(2) === expectedBankCharges.toFixed(2));
    console.log('Matches Expected Total Fees (USD):', results._totalFeesForeign.toFixed(2) === expectedTotalFees.toFixed(2));
    console.log('Matches Expected Net Amount (USD):', results._netAmountForeign.toFixed(2) === expectedNetAmount.toFixed(2));
    console.log('Matches Expected Total Fees (RM):', results._totalFees.toFixed(2) === expectedTotalFeesRM.toFixed(2));
    console.log('Matches Expected Net Amount (RM):', results._netAmount.toFixed(2) === expectedNetAmountRM.toFixed(2));
    console.log('--------------------');
}

runUSTest();
