// src/utils/emiCalculator.ts

export interface EMICalculationResult {
  emi: number;
  totalPayment: number;
  totalInterest: number;
  processingFee: number;
  interestRate: number;
}

export function calculateEMI(
  principal: number,
  tenureMonths: number,
  loanType: 'Personal' | 'Home' | 'Business'
): EMICalculationResult {
  const rates = {
    Personal: 10.5,
    Home: 8.5,
    Business: 14.0,
  };

  const annualRate = rates[loanType] || 10.5;
  const monthlyRate = annualRate / 12 / 100;

  const x = Math.pow(1 + monthlyRate, tenureMonths);
  const emi = (principal * monthlyRate * x) / (x - 1);
  const totalPayment = emi * tenureMonths;
  const totalInterest = totalPayment - principal;

  let processingFee = principal * 0.01;
  if (processingFee < 2000) processingFee = 2000;
  if (processingFee > 25000) processingFee = 25000;

  return {
    emi: Math.round(emi),
    totalPayment: Math.round(totalPayment),
    totalInterest: Math.round(totalInterest),
    processingFee: Math.round(processingFee),
    interestRate: annualRate,
  };
}