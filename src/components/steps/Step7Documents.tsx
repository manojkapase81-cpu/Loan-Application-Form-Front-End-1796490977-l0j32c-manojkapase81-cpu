// src/components/steps/Step7Documents.tsx
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLoanStore } from '../../stores/loanStore';

export const step7Schema = z.object({
  panCard: z.any().refine((f) => f && f.length > 0, 'PAN Card is mandatory'),
  aadhaarCard: z.any().refine((f) => f && f.length > 0, 'Aadhaar Card is mandatory'),
  bankStatements: z.any().refine((f) => f && f.length > 0, 'Bank Statements are mandatory'),
  incomeProof: z.any().optional(),
  propertyDocument: z.any().optional(),
  businessProof: z.any().optional(),
});

export const Step7Documents: React.FC<{ onValidNext: () => void }> = ({ onValidNext }) => {
  const { formData, updateFormData } = useLoanStore();
  const s1 = formData.step1 || {};
  const s5 = formData.step5 || {};
  const saved = formData.step7 || {};

  const loanType = s1.loanType || 'Personal Loan';
  const employmentType = s5.employmentType || 'Salaried';

  const [uploadedFiles, setUploadedFiles] = useState<Record<string, string>>(saved.uploadedFiles || {});

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(step7Schema),
    defaultValues: saved,
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setUploadedFiles((prev) => ({ ...prev, [fieldName]: file.name }));
    }
  };

  const onSubmit = (data: any) => {
    updateFormData('step7', { ...data, uploadedFiles, isComplete: true });
    onValidNext();
  };

  return (
    <form id="step7-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div className="space-y-1">
        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">Document Upload Center</h3>
        <p className="text-xs text-gray-500">
          Required documents dynamically configured for your <span className="font-semibold text-blue-600">{loanType}</span> ({employmentType}) profile.
        </p>
      </div>

      <div className="space-y-4">
        {/* Universal Mandatory Uploads */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">PAN Card (PDF/JPG) *</label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              {...register('panCard')}
              onChange={(e) => handleFileChange(e, 'panCard')}
              className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 dark:file:bg-gray-800 dark:file:text-blue-300 border border-gray-300 dark:border-gray-700 rounded-lg p-2 bg-white dark:bg-gray-900 cursor-pointer"
            />
            {uploadedFiles['panCard'] && <span className="text-[10px] text-emerald-600 font-medium">✓ Uploaded: {uploadedFiles['panCard']}</span>}
            {errors.panCard && <p className="text-xs text-red-500 mt-1">{String(errors.panCard.message)}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Aadhaar Card (PDF/JPG) *</label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              {...register('aadhaarCard')}
              onChange={(e) => handleFileChange(e, 'aadhaarCard')}
              className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 dark:file:bg-gray-800 dark:file:text-blue-300 border border-gray-300 dark:border-gray-700 rounded-lg p-2 bg-white dark:bg-gray-900 cursor-pointer"
            />
            {uploadedFiles['aadhaarCard'] && <span className="text-[10px] text-emerald-600 font-medium">✓ Uploaded: {uploadedFiles['aadhaarCard']}</span>}
            {errors.aadhaarCard && <p className="text-xs text-red-500 mt-1">{String(errors.aadhaarCard.message)}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Bank Statements - Last 6 Months (PDF) *</label>
          <input
            type="file"
            accept=".pdf"
            {...register('bankStatements')}
            onChange={(e) => handleFileChange(e, 'bankStatements')}
            className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 dark:file:bg-gray-800 dark:file:text-blue-300 border border-gray-300 dark:border-gray-700 rounded-lg p-2 bg-white dark:bg-gray-900 cursor-pointer"
          />
          {uploadedFiles['bankStatements'] && <span className="text-[10px] text-emerald-600 font-medium">✓ Uploaded: {uploadedFiles['bankStatements']}</span>}
          {errors.bankStatements && <p className="text-xs text-red-500 mt-1">{String(errors.bankStatements.message)}</p>}
        </div>

        {/* Conditional Property Document for Home Loans */}
        {loanType === 'Home Loan' && (
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Property Title Deed / Valuation Certificate (PDF) *</label>
            <input
              type="file"
              accept=".pdf"
              {...register('propertyDocument')}
              onChange={(e) => handleFileChange(e, 'propertyDocument')}
              className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 dark:file:bg-gray-800 dark:file:text-blue-300 border border-gray-300 dark:border-gray-700 rounded-lg p-2 bg-white dark:bg-gray-900 cursor-pointer"
            />
            {uploadedFiles['propertyDocument'] && <span className="text-[10px] text-emerald-600 font-medium">✓ Uploaded: {uploadedFiles['propertyDocument']}</span>}
          </div>
        )}

        {/* Conditional Business Proof for Business Loans */}
        {loanType === 'Business Loan' && (
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">GST Registration / Business Proof (PDF) *</label>
            <input
              type="file"
              accept=".pdf"
              {...register('businessProof')}
              onChange={(e) => handleFileChange(e, 'businessProof')}
              className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 dark:file:bg-gray-800 dark:file:text-blue-300 border border-gray-300 dark:border-gray-700 rounded-lg p-2 bg-white dark:bg-gray-900 cursor-pointer"
            />
            {uploadedFiles['businessProof'] && <span className="text-[10px] text-emerald-600 font-medium">✓ Uploaded: {uploadedFiles['businessProof']}</span>}
          </div>
        )}
      </div>

      <button type="submit" id="step7-submit-btn" className="hidden">Submit</button>
    </form>
  );
};