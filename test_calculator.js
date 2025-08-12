
import { calculateFees } from './calculator.js';

function runTest() {
    const testCase = {
        market: 'HKEX',
        tradeType: 'online',
        orderType: 'buy',
        price: 100,
        quantity: 100,
        fxRate: 0.6, // HKD to MYR
    };

    const results = calculateFees(
        testCase.market,
        testCase.tradeType,
        testCase.orderType,
        testCase.price,
        testCase.quantity,
        testCase.fxRate
    );

    console.log('--- HKEX Calculation Simulation ---');
    console.log('Input:', testCase);
    console.log('--- Results ---');
    console.log('Foreign Amount (HKD):', results._foreignAmount);
    console.log('Amount (RM):', results._amount);
    console.log('Brokerage (HKD):', results._brokerageForeign);
    console.log('Stamp Duty (HKD):', results._stampDutyForeign);
    console.log('Levy Fee (HKD):', results._levyFeeForeign);
    console.log('Foreign Charges (HKD):', results._foreignChargesForeign);
    console.log('Bank Charges (HKD):', results._bankChargesForeign);
    console.log('---');
    console.log('Total Fees (HKD):', results._totalFeesForeign);
    console.log('Net Amount (HKD):', results._netAmountForeign);
    console.log('---------------------------------');

    // Verification
    const expectedBrokerage = 48;
    const expectedStampDuty = 10;
    const expectedLevyFee = 0.85;
    const expectedForeignCharges = 10;
    const expectedBankCharges = 20 / 0.6;
    const expectedTotalFees = expectedBrokerage + expectedStampDuty + expectedLevyFee + expectedForeignCharges + expectedBankCharges;
    const expectedNetAmount = 10000 + expectedTotalFees;

    console.log('--- Verification ---');
    console.log('Matches Expected Brokerage:', results._brokerageForeign === expectedBrokerage);
    console.log('Matches Expected Stamp Duty:', results._stampDutyForeign === expectedStampDuty);
    console.log('Matches Expected Levy Fee:', results._levyFeeForeign === expectedLevyFee);
    console.log('Matches Expected Foreign Charges:', results._foreignChargesForeign === expectedForeignCharges);
    console.log('Matches Expected Bank Charges:', results._bankChargesForeign.toFixed(2) === expectedBankCharges.toFixed(2));
    console.log('Matches Expected Total Fees:', results._totalFeesForeign.toFixed(2) === expectedTotalFees.toFixed(2));
    console.log('Matches Expected Net Amount:', results._netAmountForeign.toFixed(2) === expectedNetAmount.toFixed(2));
    console.log('--------------------');
}

runTest();
