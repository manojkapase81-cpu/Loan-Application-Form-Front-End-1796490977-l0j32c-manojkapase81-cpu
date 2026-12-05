// src/components/steps/Step3KYC.tsx
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLoanStore } from '../../stores/loanStore';
import { Input } from '../common/Input';

export const step3Schema = z.object({
  panNumber: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format (e.g., ABCDE1234F)'),
  aadhaarNumber: z.string().regex(/^\d{12}$/, 'Aadhaar must be exactly 12 digits'),
});

export type Step3FormData = z.infer<typeof step3Schema>;

export const Step3KYC: React.FC<{ onValidNext: () => void }> = ({ onValidNext }) => {
  const { formData, updateFormData } = useLoanStore();
  const saved = formData.step3 || {};
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(saved.isVerified || false);

  const { register, handleSubmit, formState: { errors } } = useForm<Step3FormData>({
    resolver: zodResolver(step3Schema),
    defaultValues: {
      panNumber: saved.panNumber || '',
      aadhaarNumber: saved.aadhaarNumber || '',
    },
  });

  const handleSimulateKyc = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setIsVerified(true);
    }, 1000);
  };

  const onSubmit = (data: Step3FormData) => {
    updateFormData('step3', { ...data, isVerified });
    onValidNext();
  };

  return (
    <form id="step3-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
          PAN & Aadhaar Database Verification
        </h3>

        <Input
          label="PAN Number *"
          placeholder="ABCDE1234F"
          {...register('panNumber')}
          error={errors.panNumber?.message}
        />

        <Input
          label="Aadhaar Number *"
          placeholder="12-digit Aadhaar number"
          maxLength={12}
          {...register('aadhaarNumber')}
          error={errors.aadhaarNumber?.message}
        />

        <div className="pt-2">
          {isVerified ? (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400 rounded-lg text-xs font-semibold flex items-center justify-between">
              <span>✓ NSDL & UIDAI Database Match Verified</span>
              <span className="font-mono text-[10px]">KYC-REF-9942</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleSimulateKyc}
              disabled={isVerifying}
              className="px-4 py-2.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition-colors"
            >
              {isVerifying ? 'Verifying with Bureau...' : 'Simulate Instant NSDL/UIDAI KYC Check'}
            </button>
          )}
        </div>
      </div>

      <button type="submit" id="step3-submit-btn" className="hidden">Submit</button>
    </form>
  );
};