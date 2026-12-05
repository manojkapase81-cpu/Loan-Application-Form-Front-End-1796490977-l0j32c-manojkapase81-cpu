// src/components/steps/Step4Address.tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLoanStore } from '../../stores/loanStore';
import { Input } from '../common/Input';

const PIN_DATABASE: Record<string, { city: string; state: string }> = {
  '422001': { city: 'Nashik', state: 'Maharashtra' },
  '400001': { city: 'Mumbai', state: 'Maharashtra' },
  '110001': { city: 'New Delhi', state: 'Delhi' },
  '560001': { city: 'Bengaluru', state: 'Karnataka' },
};

export const step4Schema = z.object({
  addressLine1: z.string().min(5, 'Address line 1 is required'),
  addressLine2: z.string().optional(),
  pinCode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  residenceType: z.enum(['Owned', 'Rented', 'Company Provided']),
});

export type Step4FormData = z.infer<typeof step4Schema>;

export const Step4Address: React.FC<{ onValidNext: () => void }> = ({ onValidNext }) => {
  const { formData, updateFormData } = useLoanStore();
  const saved = formData.step4 || {};

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<Step4FormData>({
    resolver: zodResolver(step4Schema),
    defaultValues: {
      addressLine1: saved.addressLine1 || '',
      addressLine2: saved.addressLine2 || '',
      pinCode: saved.pinCode || '',
      city: saved.city || '',
      state: saved.state || '',
      residenceType: saved.residenceType || 'Owned',
    },
  });

  const pinCodeValue = watch('pinCode');

  React.useEffect(() => {
    if (pinCodeValue && pinCodeValue.length === 6 && PIN_DATABASE[pinCodeValue]) {
      setValue('city', PIN_DATABASE[pinCodeValue].city);
      setValue('state', PIN_DATABASE[pinCodeValue].state);
    }
  }, [pinCodeValue, setValue]);

  const onSubmit = (data: Step4FormData) => {
    updateFormData('step4', data);
    onValidNext();
  };

  return (
    <form id="step4-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input
        label="Address Line 1 *"
        placeholder="House/Flat No., Building Name, Street"
        {...register('addressLine1')}
        error={errors.addressLine1?.message}
      />

      <Input
        label="Address Line 2 (Optional)"
        placeholder="Locality / Landmark"
        {...register('addressLine2')}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input
          label="PIN Code *"
          placeholder="6-digit PIN"
          maxLength={6}
          {...register('pinCode')}
          error={errors.pinCode?.message}
        />
        <Input
          label="City *"
          placeholder="Auto-populated"
          {...register('city')}
          error={errors.city?.message}
        />
        <Input
          label="State *"
          placeholder="Auto-populated"
          {...register('state')}
          error={errors.state?.message}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Residence Type *</label>
        <select {...register('residenceType')} className="w-full fintech-input">
          <option value="Owned">Owned</option>
          <option value="Rented">Rented</option>
          <option value="Company Provided">Company Provided</option>
        </select>
      </div>

      <button type="submit" id="step4-submit-btn" className="hidden">Submit</button>
    </form>
  );
};