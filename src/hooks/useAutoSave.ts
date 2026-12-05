// src/hooks/useAutoSave.ts
import { useEffect, useState } from 'react';
import { useLoanStore } from '../stores/loanStore';

const DRAFT_EXPIRY_HOURS = 72;

export const useAutoSave = () => {
  const { formData, currentStep } = useLoanStore();
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsSaving(true);
      const timestamp = new Date().toISOString();
      const draftMetadata = {
        formData,
        currentStep,
        savedAt: timestamp,
      };
      localStorage.setItem('lendswift_draft_meta', JSON.stringify(draftMetadata));
      
      setTimeout(() => {
        setIsSaving(false);
        setLastSaved(new Date().toLocaleTimeString());
      }, 600);
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, [formData, currentStep]);

  useEffect(() => {
    const meta = localStorage.getItem('lendswift_draft_meta');
    if (meta) {
      try {
        const parsed = JSON.parse(meta);
        const savedTime = new Date(parsed.savedAt).getTime();
        const now = new Date().getTime();
        const hoursElapsed = (now - savedTime) / (1000 * 60 * 60);

        if (hoursElapsed > DRAFT_EXPIRY_HOURS) {
          localStorage.removeItem('lendswift_draft_meta');
          localStorage.removeItem('lendswift-secure-store');
        }
      } catch {
        // Handle parse error silently
      }
    }
  }, []);

  return { lastSaved, isSaving };
};