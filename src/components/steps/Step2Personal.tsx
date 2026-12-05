// src/components/steps/Step2Personal.tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLoanStore } from '../../stores/loanStore';
import { Input } from '../common/Input';

export const step2Schema = z.object({
  fullName: z.string().min(3, 'Full name as per PAN/Aadhaar is required'),
  dateOfBirth: z.string().refine((val) => {
    const age = new Date().getFullYear() - new Date(val).getFullYear();
    return age >= 21 && age <= 65;
  }, 'Applicant must be between 21 and 65 years of age'),
  gender: z.enum(['Male', 'Female', 'Other']),
  maritalStatus: z.enum(['Single', 'Married', 'Divorced', 'Widowed']),
  fathersFullName: z.string().min(3, "Father's full name is required"),
  mothersFullName: z.string().min(3, "Mother's full name is required"),
  email: z.string().email('Invalid email address'),
  mobileNumber: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
});

export type Step2FormData = z.infer<typeof step2Schema>;

export const Step2Personal: React.FC<{ onValidNext: () => void }> = ({ onValidNext }) => {
  const { formData, updateFormData } = useLoanStore();
  const saved = formData.step2 || {};

  const { register, handleSubmit, formState: { errors } } = useForm<Step2FormData>({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      fullName: saved.fullName || '',
      dateOfBirth: saved.dateOfBirth || '',
      gender: saved.gender || 'Male',
      maritalStatus: saved.maritalStatus || 'Single',
      fathersFullName: saved.fathersFullName || '',
      mothersFullName: saved.mothersFullName || '',
      email: saved.email || '',
      mobileNumber: saved.mobileNumber || '',
    },
  });

  const onSubmit = (data: Step2FormData) => {
    updateFormData('step2', data);
    onValidNext();
  };

  return (
    <form id="step2-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input
        label="Full Name (as per PAN/Aadhaar) *"
        placeholder="e.g. John Doe"
        {...register('fullName')}
        error={errors.fullName?.message}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Date of Birth *"
          type="date"
          {...register('dateOfBirth')}
          error={errors.dateOfBirth?.message}
        />
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Gender *</label>
          <select {...register('gender')} className="w-full fintech-input">
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Marital Status *</label>
          <select {...register('maritalStatus')} className="w-full fintech-input">
            <option value="Single">Single</option>
            <option value="Married">Married</option>
            <option value="Divorced">Divorced</option>
            <option value="Widowed">Widowed</option>
          </select>
        </div>
        <Input
          label="Father's Full Name *"
          placeholder="Father's name"
          {...register('fathersFullName')}
          error={errors.fathersFullName?.message}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Mother's Full Name *"
          placeholder="Mother's name"
          {...register('mothersFullName')}
          error={errors.mothersFullName?.message}
        />
        <Input
          label="Email Address *"
          type="email"
          placeholder="e.g. john@example.com"
          {...register('email')}
          error={errors.email?.message}
        />
      </div>

      <Input
        label="Mobile Number (Aadhaar Linked) *"
        placeholder="10-digit mobile number"
        {...register('mobileNumber')}
        error={errors.mobileNumber?.message}
      />

      <button type="submit" id="step2-submit-btn" className="hidden">Submit</button>
    </form>
  );
};