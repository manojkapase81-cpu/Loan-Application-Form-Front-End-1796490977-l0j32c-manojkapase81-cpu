// src/components/steps/Step5Employment.tsx
import React, { useEffect, useState } from 'react';
import { useLoanStore } from '../../stores/loanStore';

export type EmploymentType = 'Salaried' | 'Self-Employed' | 'Business Owner';

export interface Step5FormValues {
  employmentType: EmploymentType;
  monthlyIncome: number;
  existingEmi: number;

  employerName?: string;
  workExperienceYears?: number;

  profession?: string;
  annualPracticeIncome?: number;

  businessName?: string;
  gstNumber?: string;
  annualTurnover?: number;
}

type Step5ErrorMap = Partial<Record<keyof Step5FormValues, string>>;

export const Step5Employment: React.FC<{ onValidNext: () => void }> = ({ onValidNext }) => {
  const { formData, updateFormData } = useLoanStore();
  const saved = (formData.step5 || {}) as Partial<Step5FormValues>;
  const step1 = (formData.step1 || {}) as { loanAmount?: number; loanTenure?: string | number };

  const [values, setValues] = useState<Step5FormValues>({
    employmentType: saved.employmentType || 'Salaried',
    monthlyIncome: saved.monthlyIncome ?? 50000,
    existingEmi: saved.existingEmi ?? 0,
    employerName: saved.employerName || '',
    workExperienceYears: saved.workExperienceYears ?? 1,
    profession: saved.profession || '',
    annualPracticeIncome: saved.annualPracticeIncome ?? 600000,
    businessName: saved.businessName || '',
    gstNumber: saved.gstNumber || '',
    annualTurnover: saved.annualTurnover ?? 1500000,
  });

  const [errors, setErrors] = useState<Step5ErrorMap>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Step5FormValues, boolean>>>({});
  const [clearedNotice, setClearedNotice] = useState(false);

  useEffect(() => {
    document.getElementById('step5-employment-type')?.focus();
  }, []);

  const validateValues = (draft: Step5FormValues): Step5ErrorMap => {
    const nextErrors: Step5ErrorMap = {};

    if (!draft.monthlyIncome || Number.isNaN(draft.monthlyIncome) || draft.monthlyIncome < 10000) {
      nextErrors.monthlyIncome = 'Monthly income must be at least ₹10,000.';
    }

    if (Number.isNaN(draft.existingEmi) || draft.existingEmi < 0) {
      nextErrors.existingEmi = 'Existing EMI cannot be negative.';
    }

    if (draft.employmentType === 'Salaried') {
      if (!draft.employerName || draft.employerName.trim().length < 2) {
        nextErrors.employerName = 'Enter your current employer name (at least 2 characters).';
      }
      if (
        draft.workExperienceYears === undefined ||
        Number.isNaN(draft.workExperienceYears) ||
        draft.workExperienceYears < 0
      ) {
        nextErrors.workExperienceYears = 'Enter valid total work experience in years (0 or more).';
      }
    } else if (draft.employmentType === 'Self-Employed') {
      if (!draft.profession || draft.profession.trim().length < 2) {
        nextErrors.profession = 'Specify your profession or practice area.';
      }
      if (
        !draft.annualPracticeIncome ||
        Number.isNaN(draft.annualPracticeIncome) ||
        draft.annualPracticeIncome < 120000
      ) {
        nextErrors.annualPracticeIncome = 'Annual income must be at least ₹1,20,000.';
      }
    } else if (draft.employmentType === 'Business Owner') {
      if (!draft.businessName || draft.businessName.trim().length < 2) {
        nextErrors.businessName = 'Enter your registered business name.';
      }
      const gstClean = (draft.gstNumber || '').trim().toUpperCase();
      if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstClean)) {
        nextErrors.gstNumber = 'Enter a valid 15-character GSTIN (e.g., 27ABCDE1234F1Z5).';
      }
      if (
        !draft.annualTurnover ||
        Number.isNaN(draft.annualTurnover) ||
        draft.annualTurnover < 500000
      ) {
        nextErrors.annualTurnover = 'Annual business turnover must be at least ₹5,00,000.';
      }
    }

    return nextErrors;
  };

  const handleFieldChange = <K extends keyof Step5FormValues>(field: K, val: Step5FormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: val }));
  };

  const handleFieldBlur = (field: keyof Step5FormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const allErrors = validateValues(values);
    setErrors((prev) => ({ ...prev, [field]: allErrors[field] }));
  };

  const handleTypeChange = (nextType: EmploymentType) => {
    if (nextType === values.employmentType) return;

    setValues({
      employmentType: nextType,
      monthlyIncome: values.monthlyIncome,
      existingEmi: values.existingEmi,
      employerName: '',
      workExperienceYears: undefined,
      profession: '',
      annualPracticeIncome: undefined,
      businessName: '',
      gstNumber: '',
      annualTurnover: undefined,
    });
    setErrors({});
    setTouched({});
    setClearedNotice(true);
  };

  const monthlyIncome = Number(values.monthlyIncome) || 0;
  const existingEmi = Number(values.existingEmi) || 0;
  const loanAmount = Number(step1.loanAmount) || 500000;
  const tenureMonths = Math.max(1, Number(step1.loanTenure) || 36);
  const monthlyRate = 11.5 / 12 / 100;
  const projectedEmi = Math.round(
    (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
      (Math.pow(1 + monthlyRate, tenureMonths) - 1)
  );
  const totalObligation = existingEmi + projectedEmi;
  const foirRatio = monthlyIncome > 0 ? totalObligation / monthlyIncome : 0;
  const isEligible = monthlyIncome > 0 && foirRatio <= 0.6;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const allKeys: (keyof Step5FormValues)[] = [
      'employmentType',
      'monthlyIncome',
      'existingEmi',
      'employerName',
      'workExperienceYears',
      'profession',
      'annualPracticeIncome',
      'businessName',
      'gstNumber',
      'annualTurnover',
    ];
    const markedTouched: Partial<Record<keyof Step5FormValues, boolean>> = {};
    allKeys.forEach((k) => {
      markedTouched[k] = true;
    });
    setTouched(markedTouched);

    const validationErrors = validateValues(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const normalizedData: Step5FormValues = {
      employmentType: values.employmentType,
      monthlyIncome: Number(values.monthlyIncome),
      existingEmi: Number(values.existingEmi) || 0,
      ...(values.employmentType === 'Salaried'
        ? {
            employerName: values.employerName?.trim(),
            workExperienceYears: Number(values.workExperienceYears),
          }
        : values.employmentType === 'Self-Employed'
        ? {
            profession: values.profession?.trim(),
            annualPracticeIncome: Number(values.annualPracticeIncome),
          }
        : {
            businessName: values.businessName?.trim(),
            gstNumber: values.gstNumber?.trim().toUpperCase(),
            annualTurnover: Number(values.annualTurnover),
          }),
    };

    updateFormData('step5', normalizedData);
    onValidNext();
  };

  const inputClass =
    'min-h-[44px] w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-gray-100';

  return (
    <form id="step5-form" onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <label
          htmlFor="step5-employment-type"
          className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2"
        >
          Employment Category *
        </label>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Employment Category">
          {(['Salaried', 'Self-Employed', 'Business Owner'] as EmploymentType[]).map((type) => {
            const active = values.employmentType === type;
            const btnClass = active
              ? 'min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border transition-all bg-blue-600 text-white border-blue-600 shadow-sm'
              : 'min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border transition-all bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700';

            return (
              <button
                key={type}
                id={type === 'Salaried' ? 'step5-employment-type' : undefined}
                type="button"
                onClick={() => handleTypeChange(type)}
                aria-pressed={active}
                className={btnClass}
              >
                {type}
              </button>
            );
          })}
        </div>
        {clearedNotice && (
          <p role="status" aria-live="polite" className="text-[11px] text-blue-600 dark:text-blue-400 mt-1.5">
            Previous employment fields were cleared for {values.employmentType}.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="step5-monthly-income" className="block text-xs font-semibold mb-1">
            Net Monthly Income (₹) *
          </label>
          <input
            id="step5-monthly-income"
            type="number"
            min={0}
            className={inputClass}
            value={values.monthlyIncome}
            onChange={(e) => handleFieldChange('monthlyIncome', Number(e.target.value))}
            onBlur={() => handleFieldBlur('monthlyIncome')}
          />
          {touched.monthlyIncome && errors.monthlyIncome && (
            <p role="alert" className="text-xs text-red-600 mt-1">
              {errors.monthlyIncome}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="step5-existing-emi" className="block text-xs font-semibold mb-1">
            Existing Monthly EMIs (₹)
          </label>
          <input
            id="step5-existing-emi"
            type="number"
            min={0}
            className={inputClass}
            value={values.existingEmi}
            onChange={(e) => handleFieldChange('existingEmi', Number(e.target.value))}
            onBlur={() => handleFieldBlur('existingEmi')}
          />
          {touched.existingEmi && errors.existingEmi && (
            <p role="alert" className="text-xs text-red-600 mt-1">
              {errors.existingEmi}
            </p>
          )}
        </div>
      </div>

      {values.employmentType === 'Salaried' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700">
          <div>
            <label htmlFor="step5-employer-name" className="block text-xs font-semibold mb-1">
              Employer / Company Name *
            </label>
            <input
              id="step5-employer-name"
              type="text"
              placeholder="Enter company name"
              className={inputClass}
              value={values.employerName || ''}
              onChange={(e) => handleFieldChange('employerName', e.target.value)}
              onBlur={() => handleFieldBlur('employerName')}
            />
            {touched.employerName && errors.employerName && (
              <p role="alert" className="text-xs text-red-600 mt-1">
                {errors.employerName}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="step5-work-exp" className="block text-xs font-semibold mb-1">
              Total Work Experience (Years) *
            </label>
            <input
              id="step5-work-exp"
              type="number"
              min={0}
              step={0.5}
              className={inputClass}
              value={values.workExperienceYears ?? ''}
              onChange={(e) =>
                handleFieldChange(
                  'workExperienceYears',
                  e.target.value === '' ? undefined : Number(e.target.value)
                )
              }
              onBlur={() => handleFieldBlur('workExperienceYears')}
            />
            {touched.workExperienceYears && errors.workExperienceYears && (
              <p role="alert" className="text-xs text-red-600 mt-1">
                {errors.workExperienceYears}
              </p>
            )}
          </div>
        </div>
      )}

      {values.employmentType === 'Self-Employed' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700">
          <div>
            <label htmlFor="step5-profession" className="block text-xs font-semibold mb-1">
              Profession / Specialization *
            </label>
            <input
              id="step5-profession"
              type="text"
              placeholder="e.g., Consultant, Architect, Doctor"
              className={inputClass}
              value={values.profession || ''}
              onChange={(e) => handleFieldChange('profession', e.target.value)}
              onBlur={() => handleFieldBlur('profession')}
            />
            {touched.profession && errors.profession && (
              <p role="alert" className="text-xs text-red-600 mt-1">
                {errors.profession}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="step5-annual-income" className="block text-xs font-semibold mb-1">
              Annual Gross Receipts (₹) *
            </label>
            <input
              id="step5-annual-income"
              type="number"
              min={0}
              className={inputClass}
              value={values.annualPracticeIncome ?? ''}
              onChange={(e) =>
                handleFieldChange(
                  'annualPracticeIncome',
                  e.target.value === '' ? undefined : Number(e.target.value)
                )
              }
              onBlur={() => handleFieldBlur('annualPracticeIncome')}
            />
            {touched.annualPracticeIncome && errors.annualPracticeIncome && (
              <p role="alert" className="text-xs text-red-600 mt-1">
                {errors.annualPracticeIncome}
              </p>
            )}
          </div>
        </div>
      )}

      {values.employmentType === 'Business Owner' && (
        <div className="space-y-4 p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="step5-business-name" className="block text-xs font-semibold mb-1">
                Business / Enterprise Name *
              </label>
              <input
                id="step5-business-name"
                type="text"
                placeholder="Enter business name"
                className={inputClass}
                value={values.businessName || ''}
                onChange={(e) => handleFieldChange('businessName', e.target.value)}
                onBlur={() => handleFieldBlur('businessName')}
              />
              {touched.businessName && errors.businessName && (
                <p role="alert" className="text-xs text-red-600 mt-1">
                  {errors.businessName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="step5-gst-number" className="block text-xs font-semibold mb-1">
                GSTIN (15 Characters) *
              </label>
              <input
                id="step5-gst-number"
                type="text"
                placeholder="27ABCDE1234F1Z5"
                maxLength={15}
                className={inputClass}
                value={values.gstNumber || ''}
                onChange={(e) => handleFieldChange('gstNumber', e.target.value)}
                onBlur={() => handleFieldBlur('gstNumber')}
              />
              {touched.gstNumber && errors.gstNumber && (
                <p role="alert" className="text-xs text-red-600 mt-1">
                  {errors.gstNumber}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="step5-annual-turnover" className="block text-xs font-semibold mb-1">
              Annual Turnover (₹) *
            </label>
            <input
              id="step5-annual-turnover"
              type="number"
              min={0}
              className={inputClass}
              value={values.annualTurnover ?? ''}
              onChange={(e) =>
                handleFieldChange(
                  'annualTurnover',
                  e.target.value === '' ? undefined : Number(e.target.value)
                )
              }
              onBlur={() => handleFieldBlur('annualTurnover')}
            />
            {touched.annualTurnover && errors.annualTurnover && (
              <p role="alert" className="text-xs text-red-600 mt-1">
                {errors.annualTurnover}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="p-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center justify-between text-xs">
        <div>
          <p className="font-bold text-gray-800 dark:text-gray-200">EMI Eligibility Check</p>
          <p className="text-gray-500">
            Estimated EMI: ₹{projectedEmi.toLocaleString('en-IN')}/mo • Obligation Ratio:{' '}
            {Math.round(foirRatio * 100)}%
          </p>
        </div>
        <span
          className={
            isEligible
              ? 'px-3 py-1 rounded-full font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
              : 'px-3 py-1 rounded-full font-bold bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
          }
        >
          {isEligible ? 'Eligible' : 'Tight Ratio'}
        </span>
      </div>

      <button type="submit" id="step5-submit-btn" className="hidden">
        Submit
      </button>
    </form>
  );
};