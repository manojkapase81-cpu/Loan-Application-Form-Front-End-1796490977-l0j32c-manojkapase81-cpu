// src/components/wizard/WizardContainer.tsx
import React from 'react';
import { useLoanStore } from '../../stores/loanStore';
import { useAutoSave } from '../../hooks/useAutoSave';
import { StepNavigation } from './StepNavigation';

interface WizardContainerProps {
  children: React.ReactNode;
  stepTitle: string;
  stepNumber: number;
  onPrev: () => void;
  onNext: () => void;
  isSubmitting?: boolean;
}

export const WizardContainer: React.FC<WizardContainerProps> = ({
  children,
  stepTitle,
  stepNumber,
  onPrev,
  onNext,
  isSubmitting,
}) => {
  const { resetForm } = useLoanStore();
  const { lastSaved, isSaving } = useAutoSave();

  const validStep = Number(stepNumber) && !isNaN(stepNumber) ? stepNumber : 1;
  const progressPercent = Math.min(Math.max(Math.round((validStep / 8) * 100), 0), 100);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col justify-between transition-colors duration-200">
      {/* Top Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md sticky top-0 z-40 px-6 py-4">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-lg shadow-md shadow-blue-500/20">
              L
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight">LendSwift</h1>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Digital Lending Protocol</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-xs text-gray-400 flex items-center gap-1.5" role="status" aria-live="polite">
              <span className={`w-2 h-2 rounded-full ${isSaving ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'}`} />
              <span>{isSaving ? 'Saving Draft...' : lastSaved ? `Draft Saved at ${lastSaved}` : 'Encrypted & Secure'}</span>
            </div>

            <button
              onClick={() => {
                localStorage.clear();
                resetForm();
                window.location.reload();
              }}
              className="px-3 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
            >
              Start Fresh
            </button>
          </div>
        </div>
      </header>

      {/* Main Form Card Container */}
      <main className="max-w-2xl w-full mx-auto px-4 py-8 flex-1 flex flex-col justify-center">
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl shadow-xl p-8 space-y-6 relative overflow-hidden">
          {/* Progress Bar Header */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-gray-400 uppercase tracking-wider">
              <span>Step {validStep} of 8</span>
              <span>{progressPercent}% Completed</span>
            </div>
            <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <h2 className="text-xl font-black text-gray-900 dark:text-gray-100 pt-2">{stepTitle}</h2>
          </div>

          {/* Active Step Content */}
          <section tabIndex={0} aria-label={stepTitle} className="focus:outline-none">
            {children}
          </section>

          {/* Navigation Footer Buttons */}
          <StepNavigation
            currentStep={validStep}
            onPrev={onPrev}
            onNext={onNext}
            isSubmitting={isSubmitting}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-xs text-gray-400 border-t border-gray-200 dark:border-gray-800">
        <p>LendSwift Digital Lending Protocol • 256-Bit TLS Encrypted Environment</p>
      </footer>
    </div>
  );
};