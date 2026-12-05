// src/components/common/EmiCalculatorWidget.tsx
import React, { useState } from 'react';

export const EmiCalculatorWidget: React.FC = () => {
  const [amount, setAmount] = useState(500000);
  const [tenure, setTenure] = useState(36);
  const [interestRate, setInterestRate] = useState(11.5);

  const monthlyRate = interestRate / 12 / 100;
  const emi = Math.round(
    (amount * monthlyRate * Math.pow(1 + monthlyRate, tenure)) /
      (Math.pow(1 + monthlyRate, tenure) - 1)
  );

  const totalPayment = emi * tenure;
  const totalInterest = totalPayment - amount;

  return (
    <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-900 to-slate-900 text-white shadow-xl space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-bold uppercase tracking-wider text-blue-300">Live EMI & Eligibility Calculator</h3>
        <span className="text-[10px] font-mono bg-blue-500/20 text-blue-300 px-2.5 py-1 rounded-full border border-blue-400/30">
          Instant Sanction Engine
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Loan Amount Slider */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-gray-300">Loan Amount</span>
            <span className="font-mono font-bold text-blue-400">₹ {amount.toLocaleString('en-IN')}</span>
          </div>
          <input
            type="range"
            min={50000}
            max={2000000}
            step={25000}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>

        {/* Tenure Slider */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-gray-300">Tenure</span>
            <span className="font-mono font-bold text-blue-400">{tenure} Months</span>
          </div>
          <input
            type="range"
            min={12}
            max={60}
            step={6}
            value={tenure}
            onChange={(e) => setTenure(Number(e.target.value))}
            className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>

        {/* Interest Rate */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-gray-300">Interest Rate (p.a.)</span>
            <span className="font-mono font-bold text-blue-400">{interestRate}%</span>
          </div>
          <input
            type="range"
            min={9.5}
            max={20}
            step={0.5}
            value={interestRate}
            onChange={(e) => setInterestRate(Number(e.target.value))}
            className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>
      </div>

      {/* Output Summary Card */}
      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-blue-800/50 text-center">
        <div>
          <p className="text-[11px] text-blue-300">Monthly EMI</p>
          <p className="font-mono text-lg font-bold text-white">₹ {emi.toLocaleString('en-IN')}</p>
        </div>
        <div>
          <p className="text-[11px] text-blue-300">Total Interest</p>
          <p className="font-mono text-lg font-bold text-blue-200">₹ {Math.round(totalInterest).toLocaleString('en-IN')}</p>
        </div>
        <div>
          <p className="text-[11px] text-blue-300">Total Payable</p>
          <p className="font-mono text-lg font-bold text-blue-200">₹ {Math.round(totalPayment).toLocaleString('en-IN')}</p>
        </div>
      </div>
    </div>
  );
};