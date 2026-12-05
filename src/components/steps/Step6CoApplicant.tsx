// src/components/steps/Step6CoApplicant.tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLoanStore } from '../../stores/loanStore';
import { Input } from '../common/Input';

export const step6Schema = z.object({
  // Co-Applicant fields
  requiresCoApplicant: z.boolean(),
  coApplicantName: z.string().optional(),
  relationship: z.string().optional(),
  coApplicantPan: z.string().optional(),
  coApplicantIncome: z.number().optional(),
  
  // Bank Details fields
  accountHolderName: z.string().min(3, 'Account holder name is required'),
  accountNumber: z.string().min(9, 'Enter a valid account number').max(18, 'Account number is too long'),
  confirmAccountNumber: z.string(),
  ifscCode: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Enter a valid 11-character IFSC code (e.g. SBIN0001234)'),
  accountType: z.enum(['Savings Account', 'Current Account']),
}).refine((data) => data.accountNumber === data.confirmAccountNumber, {
  message: 'Account numbers do not match',
  path: ['confirmAccountNumber'],
});

export const Step6CoApplicant: React.FC<{ onValidNext: () => void }> = ({ onValidNext }) => {
  const { formData, updateFormData } = useLoanStore();
  const step1 = formData.step1 || {};
  const saved = formData.step6 || {};

  const loanType = step1.loanType || 'Personal Loan';
  const loanAmount = step1.loanAmount || 0;

  const isMandatoryCoApp =
    loanType === 'Home Loan' ||
    (loanType === 'Personal Loan' && loanAmount > 500000) ||
    (loanType === 'Business Loan' && loanAmount > 2000000);

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(step6Schema),
    defaultValues: {
      requiresCoApplicant: isMandatoryCoApp || saved.requiresCoApplicant || false,
      coApplicantName: saved.coApplicantName || '',
      relationship: saved.relationship || 'Spouse',
      coApplicantPan: saved.coApplicantPan || '',
      coApplicantIncome: saved.coApplicantIncome || 30000,
      accountHolderName: saved.accountHolderName || '',
      accountNumber: saved.accountNumber || '',
      confirmAccountNumber: saved.confirmAccountNumber || '',
      ifscCode: saved.ifscCode || '',
      accountType: saved.accountType || 'Savings Account',
    },
  });

  const hasCoApp = watch('requiresCoApplicant');

  const onSubmit = (data: any) => {
    updateFormData('step6', data);
    onValidNext();
  };

  return (
    <form id="step6-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {/* Section 1: Co-Applicant */}
      <div className="space-y-4 pb-4 border-b border-gray-200 dark:border-gray-800">
        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">Co-Applicant & Financial Guarantor</h3>
        <div className="p-3 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-xl space-y-1">
          <p className="text-xs text-gray-600 dark:text-gray-400">
            {isMandatoryCoApp
              ? `Mandatory requirement triggered: ${loanType} over specified threshold requires a co-applicant.`
              : 'Co-applicant is optional for this loan tier.'}
          </p>
        </div>

        <div className="space-y-3">
          <Input
            label="Co-Applicant Full Name"
            placeholder="Enter co-applicant name"
            {...register('coApplicantName')}
            error={errors.coApplicantName?.message as string}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Relationship</label>
              <select {...register('relationship')} className="w-full fintech-input">
                <option value="Spouse">Spouse</option>
                <option value="Parent">Parent</option>
                <option value="Sibling">Sibling</option>
                <option value="Business Partner">Business Partner</option>
              </select>
            </div>
            <Input
              label="Co-Applicant PAN"
              placeholder="ABCDE1234F"
              {...register('coApplicantPan')}
              error={errors.coApplicantPan?.message as string}
            />
          </div>
        </div>
      </div>

      {/* Section 2: Bank Account Details */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">Disbursement Bank Account Details</h3>
        
        <Input
          label="Account Holder Name (as per Bank Records) *"
          placeholder="Enter account holder name"
          {...register('accountHolderName')}
          error={errors.accountHolderName?.message as string}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Account Number *"
            type="password"
            placeholder="Enter bank account number"
            {...register('accountNumber')}
            error={errors.accountNumber?.message as string}
          />
          <Input
            label="Confirm Account Number *"
            placeholder="Re-enter account number"
            {...register('confirmAccountNumber')}
            error={errors.confirmAccountNumber?.message as string}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="IFSC Code *"
            placeholder="e.g. SBIN0001234"
            {...register('ifscCode')}
            error={errors.ifscCode?.message as string}
          />
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Account Type *</label>
            <select {...register('accountType')} className="w-full fintech-input">
              <option value="Savings Account">Savings Account</option>
              <option value="Current Account">Current Account</option>
            </select>
          </div>
        </div>
      </div>

      <button type="submit" id="step6-submit-btn" className="hidden">Submit</button>
    </form>
  );
};