// src/components/wizard/AnimatedStep.tsx
import React from 'react';
import { motion } from 'framer-motion';

interface AnimatedStepProps {
  children: React.ReactNode;
  stepKey: number;
}

export const AnimatedStep: React.FC<AnimatedStepProps> = ({ children, stepKey }) => {
  return (
    <motion.div
      key={stepKey}
      initial={{ opacity: 0, y: 12, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.99 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
};