// src/components/wizard/ProgressBar.tsx
import React from 'react';
import { motion } from 'framer-motion';

interface ProgressBarProps {
  currentStep: number;
  stepNames: string[];
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ currentStep, stepNames }) => {
  const progressPercentage = (currentStep / stepNames.length) * 100;

  return (
    <div className="fintech-card p-5 mb-6 space-y-3">
      <div className="flex justify-between items-center text-xs font-semibold">
        <span className="text-lendswift-primary uppercase tracking-wider">
          Step {currentStep} of {stepNames.length}
        </span>
        <span className="text-gray-400 font-mono">
          {Math.round(progressPercentage)}% Completed
        </span>
      </div>
      <h2 className="text-lg font-bold text-gray-900 tracking-tight">
        {stepNames[currentStep - 1]}
      </h2>
      
      {/* Animated Progress Bar Track */}
      <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
        <motion.div
          className="bg-lendswift-primary h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercentage}%` }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
        />
      </div>
    </div>
  );
};