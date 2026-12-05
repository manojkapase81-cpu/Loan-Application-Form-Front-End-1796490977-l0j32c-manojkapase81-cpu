// src/components/wizard/StepNavigation.tsx
import React from 'react';

interface StepNavigationProps {
  currentStep: number;
  totalSteps?: number;
  onPrev: () => void;
  onNext: () => void;
  isSubmitting?: boolean;
}

export const StepNavigation: React.FC<StepNavigationProps> = ({
  currentStep,
  totalSteps = 8,
  onPrev,
  onNext,
  isSubmitting = false,
}) => {
  return (
    <div className="flex justify-between items-center pt-6 mt-6 border-t border-gray-200 dark:border-gray-800">
      <button
        type="button"
        onClick={onPrev}
        disabled={currentStep === 1}
        className={`px-5 py-2.5 rounded-lg text-sm font-semibold border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-lendswift-primary focus-visible:ring-offset-2 ${
          currentStep === 1
            ? 'opacity-40 cursor-not-allowed border-gray-200 text-gray-400'
            : 'border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800'
        }`}
      >
        Previous Step
      </button>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => alert('Draft saved successfully!')}
          className="px-4 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 transition-colors"
        >
          Save Draft
        </button>

        <button
          type="submit"
          onClick={onNext}
          disabled={isSubmitting}
          className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-lendswift-primary text-white hover:bg-blue-700 shadow-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-lendswift-primary focus-visible:ring-offset-2 disabled:opacity-50"
        >
          {currentStep === totalSteps ? (isSubmitting ? 'Submitting...' : 'Submit Application') : 'Save & Continue'}
        </button>
      </div>
    </div>
  );
};