// src/components/steps/Step8Review.tsx
import React, { useEffect, useState } from 'react';
import { useLoanStore } from '../../stores/loanStore';
import { maskLastFour } from '../../utils/validators';
import { AadhaarEsignModal } from '../common/AadhaarEsignModal';

interface EsignCertificate {
  applicantName: string;
  maskedAadhaar: string;
  maskedMobile: string;
  timestamp: string;
  verificationId: string;
}

export const Step8Review: React.FC<{ onValidNext: () => void }> = () => {
  const { formData, updateFormData, setStep } = useLoanStore();

  const s1 = (formData.step1 || {}) as Record<string, any>;
  const s2 = (formData.step2 || {}) as Record<string, any>;
  const s3 = (formData.step3 || {}) as Record<string, any>;
  const s4 = (formData.step4 || {}) as Record<string, any>;
  const s5 = (formData.step5 || {}) as Record<string, any>;
  const s6 = (formData.step6 || {}) as Record<string, any>;
  const s7 = (formData.step7 || {}) as Record<string, any>;
  const s8 = (formData.step8 || {}) as Record<string, any>;

  const [showEsignModal, setShowEsignModal] = useState(false);
  const [esignCertificate, setEsignCertificate] = useState<EsignCertificate | null>(
    s8.esignCertificate || null
  );

  // Four separate, unticked consent checkboxes
  const [consentAccuracy, setConsentAccuracy] = useState<boolean>(Boolean(s8.consentAccuracy));
  const [consentCreditBureau, setConsentCreditBureau] = useState<boolean>(
    Boolean(s8.consentCreditBureau)
  );
  const [consentEsignTerms, setConsentEsignTerms] = useState<boolean>(Boolean(s8.consentEsignTerms));
  const [consentDataPolicy, setConsentDataPolicy] = useState<boolean>(Boolean(s8.consentDataPolicy));

  const [referenceUuid, setReferenceUuid] = useState<string>(s8.referenceUuid || '');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(Boolean(s8.referenceUuid));

  useEffect(() => {
    const firstBtn = document.getElementById('step8-first-edit-btn');
    firstBtn?.focus();
  }, []);

  const loanAmount = Number(s1.loanAmount) || 500000;
  const tenureMonths = Math.max(1, Number(s1.loanTenure) || 36);
  const annualRate = s1.loanType === 'Home Loan' ? 8.75 : s1.loanType === 'Business Loan' ? 13.0 : 11.5;
  const monthlyRate = annualRate / 12 / 100;

  const emi = Math.round(
    (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
      (Math.pow(1 + monthlyRate, tenureMonths) - 1)
  );
  const totalPayable = emi * tenureMonths;
  const totalInterest = Math.max(0, totalPayable - loanAmount);

  // Processing fee: 1% of loan amount, min ₹2,000, max ₹25,000
  const rawFee = Math.round(loanAmount * 0.01);
  const processingFee = Math.min(25000, Math.max(2000, rawFee));
  const totalCost = totalPayable + processingFee;

  // Advisory warning only (does NOT block submission) when EMI > 50% of monthly income
  const monthlyIncome = Number(s5.monthlyIncome) || 0;
  const isEmiAboveHalfIncome = monthlyIncome > 0 && emi > monthlyIncome * 0.5;

  // Strict submission gates
  const isPanVerified = Boolean(s3.panVerified ?? s3.isVerified);
  const isAadhaarVerified = Boolean(
    (s3.aadhaarVerified ?? (typeof s3.aadhaarNumber === 'string' && s3.aadhaarNumber.length === 12)) &&
      s3.aadhaarConsent !== false
  );
  const hasMandatoryDocs = Boolean(s7.isComplete || (s7.uploadedFiles && Object.keys(s7.uploadedFiles).length >= 2));
  const hasEsign = Boolean(esignCertificate?.verificationId);
  const allFourConsentsChecked =
    consentAccuracy && consentCreditBureau && consentEsignTerms && consentDataPolicy;

  const canSubmit =
    isPanVerified && isAadhaarVerified && hasMandatoryDocs && hasEsign && allFourConsentsChecked;

  const persistConsents = (next: {
    consentAccuracy?: boolean;
    consentCreditBureau?: boolean;
    consentEsignTerms?: boolean;
    consentDataPolicy?: boolean;
  }) => {
    const merged = {
      consentAccuracy: next.consentAccuracy ?? consentAccuracy,
      consentCreditBureau: next.consentCreditBureau ?? consentCreditBureau,
      consentEsignTerms: next.consentEsignTerms ?? consentEsignTerms,
      consentDataPolicy: next.consentDataPolicy ?? consentDataPolicy,
    };
    updateFormData('step8', { ...s8, ...merged, esignCertificate });
  };

  const handleEsignSuccess = (cert: EsignCertificate) => {
    setEsignCertificate(cert);
    setShowEsignModal(false);
    updateFormData('step8', {
      ...s8,
      esignCertificate: cert,
      consentAccuracy,
      consentCreditBureau,
      consentEsignTerms,
      consentDataPolicy,
    });
  };

  const handleFinalSubmit = () => {
    if (!canSubmit) return;
    const uuid =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `LS-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    setReferenceUuid(uuid);
    setIsSubmitted(true);
    updateFormData('step8', {
      ...s8,
      status: 'Submitted',
      referenceUuid: uuid,
      esignCertificate,
      consentAccuracy,
      consentCreditBureau,
      consentEsignTerms,
      consentDataPolicy,
      submittedAt: new Date().toISOString(),
    });
  };

  const formatInr = (val: number) => `₹${Math.round(val).toLocaleString('en-IN')}`;

  if (isSubmitted) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="success-modal-title"
        className="p-6 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 space-y-4 text-center"
      >
        <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto text-xl font-bold">
          ✓
        </div>
        <h3 id="success-modal-title" className="text-xl font-black text-gray-900 dark:text-gray-100">
          Application Submitted
        </h3>
        <p className="text-xs text-gray-600 dark:text-gray-300">
          Reference UUID:{' '}
          <span className="font-mono font-bold text-blue-700 dark:text-blue-300 select-all">
            {referenceUuid}
          </span>
        </p>
        <div className="p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-left text-xs space-y-1">
          <p>
            <strong>Applicant:</strong> {s2.fullName || 'Applicant'} • <strong>Loan:</strong>{' '}
            {s1.loanType || 'Personal Loan'} ({formatInr(loanAmount)})
          </p>
          <p>
            <strong>Monthly EMI:</strong> {formatInr(emi)} • <strong>Processing Fee:</strong>{' '}
            {formatInr(processingFee)} • <strong>Total Cost:</strong> {formatInr(totalCost)}
          </p>
          {esignCertificate && (
            <p>
              <strong>e-Sign Cert:</strong> {esignCertificate.verificationId} (Aadhaar{' '}
              {maskLastFour(esignCertificate.maskedAadhaar)})
            </p>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
          >
            Download Summary PDF
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Step Summary with Edit Buttons */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
          Application Summary
        </h3>

        {[
          {
            id: 'step8-first-edit-btn',
            step: 1,
            label: '1. Loan Details',
            value: `${s1.loanType || 'Personal Loan'} • ${formatInr(loanAmount)} for ${tenureMonths} mos`,
          },
          {
            step: 2,
            label: '2. Personal Info',
            value: `${s2.fullName || '—'} • Mobile ${maskLastFour(s2.mobileNumber)}`,
          },
          {
            step: 3,
            label: '3. KYC & Verification',
            value: `PAN ${maskLastFour(s3.panNumber)} (${isPanVerified ? 'Verified' : 'Pending'}) • Aadhaar ${maskLastFour(s3.aadhaarNumber)} (${isAadhaarVerified ? 'Verified' : 'Pending'})`,
          },
          {
            step: 4,
            label: '4. Address',
            value: `${s4.city || '—'}, ${s4.state || '—'} (${s4.pinCode || '—'})`,
          },
          {
            step: 5,
            label: '5. Employment & Income',
            value: `${s5.employmentType || '—'} • Monthly Income ${formatInr(monthlyIncome)}`,
          },
          {
            step: 6,
            label: '6. Co-Applicant & Bank',
            value: `${s6.coApplicantName ? `Co-Applicant: ${s6.coApplicantName} • ` : ''}A/C ${maskLastFour(s6.accountNumber)}`,
          },
          {
            step: 7,
            label: '7. Documents',
            value: hasMandatoryDocs ? 'Mandatory documents attached' : 'Documents pending',
          },
        ].map((item) => (
          <div
            key={item.step}
            className="flex items-center justify-between gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 text-xs"
          >
            <div className="min-w-0">
              <p className="font-bold text-gray-800 dark:text-gray-200">{item.label}</p>
              <p className="text-gray-600 dark:text-gray-400 truncate">{item.value}</p>
            </div>
            <button
              id={item.id}
              type="button"
              onClick={() => setStep(item.step)}
              className="min-h-[44px] px-3 rounded-lg border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 font-bold shrink-0 hover:bg-blue-50 dark:hover:bg-blue-950/40"
            >
              Edit
            </button>
          </div>
        ))}
      </div>

      {/* Pre-Approval Card */}
      <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-300">
            Pre-Approval Summary
          </span>
          <span className="text-[11px] font-mono text-emerald-300">{annualRate}% p.a.</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <p className="text-slate-400">Monthly EMI</p>
            <p className="font-mono font-bold text-sm text-white">{formatInr(emi)}</p>
          </div>
          <div>
            <p className="text-slate-400">Processing Fee</p>
            <p className="font-mono font-bold text-sm text-white">{formatInr(processingFee)}</p>
          </div>
          <div>
            <p className="text-slate-400">Total Interest</p>
            <p className="font-mono font-bold text-sm text-white">{formatInr(totalInterest)}</p>
          </div>
          <div>
            <p className="text-slate-400">Total Cost</p>
            <p className="font-mono font-bold text-sm text-blue-300">{formatInr(totalCost)}</p>
          </div>
        </div>
      </div>

      {/* EMI > 50% Income Advisory Warning (Non-Blocking) */}
      {isEmiAboveHalfIncome && (
        <div
          role="alert"
          className="p-3.5 rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200"
        >
          <strong>Advisory Warning:</strong> Your estimated EMI ({formatInr(emi)}/month) is more than
          50% of your reported monthly income ({formatInr(monthlyIncome)}/month). You may still
          proceed, but consider a longer tenure or lower loan amount for comfort.
        </div>
      )}

      {/* Aadhaar OTP E-Sign Action */}
      <div className="p-4 rounded-2xl border border-gray-200 dark:border-gray-800 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
            Aadhaar OTP Digital Signature
          </span>
          <span className="text-xs font-semibold">
            {hasEsign ? 'Signed' : 'Pending'}
          </span>
        </div>
        {hasEsign && esignCertificate ? (
          <p className="text-xs text-emerald-700 dark:text-emerald-300">
            Certificate {esignCertificate.verificationId} • Aadhaar {maskLastFour(esignCertificate.maskedAadhaar)} • Mobile{' '}
            {maskLastFour(esignCertificate.maskedMobile)}
          </p>
        ) : (
          <button
            type="button"
            onClick={() => setShowEsignModal(true)}
            className="min-h-[44px] w-full rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
          >
            Complete Aadhaar OTP E-Sign
          </button>
        )}
      </div>

      {/* Four Separate, Unticked Consents */}
      <div className="space-y-3 p-4 rounded-2xl border border-gray-200 dark:border-gray-800 text-xs">
        <p className="font-bold uppercase tracking-wider text-gray-500">Mandatory Consents (4)</p>

        <label className="flex items-start gap-3 min-h-[44px] cursor-pointer">
          <input
            type="checkbox"
            checked={consentAccuracy}
            onChange={(e) => {
              setConsentAccuracy(e.target.checked);
              persistConsents({ consentAccuracy: e.target.checked });
            }}
            className="mt-1 h-4 w-4 shrink-0"
          />
          <span>1. I confirm that all information and documents provided are true and accurate.</span>
        </label>

        <label className="flex items-start gap-3 min-h-[44px] cursor-pointer">
          <input
            type="checkbox"
            checked={consentCreditBureau}
            onChange={(e) => {
              setConsentCreditBureau(e.target.checked);
              persistConsents({ consentCreditBureau: e.target.checked });
            }}
            className="mt-1 h-4 w-4 shrink-0"
          />
          <span>2. I authorize credit bureau checks and underwriting evaluation for this loan request.</span>
        </label>

        <label className="flex items-start gap-3 min-h-[44px] cursor-pointer">
          <input
            type="checkbox"
            checked={consentEsignTerms}
            onChange={(e) => {
              setConsentEsignTerms(e.target.checked);
              persistConsents({ consentEsignTerms: e.target.checked });
            }}
            className="mt-1 h-4 w-4 shrink-0"
          />
          <span>3. I agree to authenticate and execute my application via Aadhaar OTP e-Sign.</span>
        </label>

        <label className="flex items-start gap-3 min-h-[44px] cursor-pointer">
          <input
            type="checkbox"
            checked={consentDataPolicy}
            onChange={(e) => {
              setConsentDataPolicy(e.target.checked);
              persistConsents({ consentDataPolicy: e.target.checked });
            }}
            className="mt-1 h-4 w-4 shrink-0"
          />
          <span>4. I accept the privacy, data protection, and loan terms & conditions.</span>
        </label>
      </div>

      {/* Gated Final Submit */}
      {!canSubmit && (
        <p role="alert" className="text-xs text-amber-700 dark:text-amber-300">
          Submission stays locked until PAN & Aadhaar are verified, mandatory documents are uploaded,
          Aadhaar OTP e-Sign is completed, and all 4 consents are checked.
        </p>
      )}

      <button
        type="button"
        disabled={!canSubmit}
        onClick={handleFinalSubmit}
        className={`min-h-[44px] w-full rounded-xl text-sm font-bold transition-all ${
          canSubmit
            ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-md'
            : 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
        }`}
      >
        Submit Final Application
      </button>

      <AadhaarEsignModal
        isOpen={showEsignModal}
        applicantName={s2.fullName || 'Applicant'}
        aadhaarNumber={s3.aadhaarNumber || ''}
        mobileNumber={s2.mobileNumber || ''}
        onEsignSuccess={handleEsignSuccess}
        onClose={() => setShowEsignModal(false)}
      />
    </div>
  );
};