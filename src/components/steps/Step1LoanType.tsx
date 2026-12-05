// src/components/steps/Step1LoanType.tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLoanStore } from '../../stores/loanStore';

export const step1Schema = z.object({
  loanType: z.enum(['Personal Loan', 'Home Loan', 'Business Loan']),
  loanAmount: z.number().min(50000, 'Minimum loan amount is ₹50,000').max(5000000, 'Maximum loan amount is ₹50 Lakhs'),
  loanTenure: z.string().min(1, 'Please select a loan tenure'),
  loanPurpose: z.string().min(3, 'Loan purpose is required'),
});

export type Step1FormData = z.infer<typeof step1Schema>;

export const Step1LoanType: React.FC<{ onValidNext: () => void }> = ({ onValidNext }) => {
  const { formData, updateFormData } = useLoanStore();
  const saved = formData.step1 || {};

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<Step1FormData>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      loanType: saved.loanType || 'Personal Loan',
      loanAmount: saved.loanAmount || 200000,
      loanTenure: saved.loanTenure || '36',
      loanPurpose: saved.loanPurpose || 'Debt Consolidation',
    },
  });

  const selectedLoanType = watch('loanType');
  const currentAmount = watch('loanAmount');

  const onSubmit = (data: Step1FormData) => {
    updateFormData('step1', data);
    onValidNext();
  };

  return (
    <form id="step1-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div className="space-y-3">
        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
          Select Loan Type *
        </label>
        <div className="grid grid-cols-3 gap-3">
          {['Personal Loan', 'Home Loan', 'Business Loan'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setValue('loanType', type as any)}
              className={`p-4 rounded-xl border text-sm font-semibold transition-all ${
                selectedLoanType === type
                  ? 'border-lendswift-primary bg-blue-50/50 dark:bg-blue-950/30 text-lendswift-primary shadow-sm'
                  : 'border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-gray-300'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            Loan Amount Required (₹) *
          </label>
          <span className="font-mono text-base font-bold text-lendswift-primary">
            ₹ {Number(currentAmount || 0).toLocaleString('en-IN')}
          </span>
        </div>
        <input
          type="range"
          min={50000}
          max={2000000}
          step={10000}
          {...register('loanAmount', { valueAsNumber: true })}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-lendswift-primary"
        />
        <div className="flex justify-between text-[11px] text-gray-400">
          <span>Min ₹50,000</span>
          <span>Max ₹20 Lakhs</span>
        </div>
        {errors.loanAmount && <p className="text-xs text-lendswift-error">{errors.loanAmount.message}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Loan Tenure *
          </label>
          <select
            {...register('loanTenure')}
            className="w-full fintech-input"
          >
            <option value="12">12 Months (1 Year)</option>
            <option value="24">24 Months (2 Years)</option>
            <option value="36">36 Months (3 Years)</option>
            <option value="48">48 Months (4 Years)</option>
            <option value="60">60 Months (5 Years)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Loan Purpose *
          </label>
          <select
            {...register('loanPurpose')}
            className="w-full fintech-input"
          >
            <option value="Debt Consolidation">Debt Consolidation</option>
            <option value="Home Renovation">Home Renovation</option>
            <option value="Medical Emergency">Medical Emergency</option>
            <option value="Business Expansion">Business Expansion</option>
            <option value="Higher Education">Higher Education</option>
          </select>
        </div>
      </div>

      <button type="submit" id="step1-submit-btn" className="hidden">Submit</button>
    </form>
  );
};