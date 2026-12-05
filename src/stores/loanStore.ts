import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { secureStorage } from '../utils/secureStorage';

interface LoanState {
  currentStep: number;
  formData: Record<string, any>;
  setStep: (step: number) => void;
  updateFormData: (stepKey: string, data: any) => void;
  resetForm: () => void;
}

export const useLoanStore = create<LoanState>()(
  persist(
    (set) => ({
      currentStep: 1,
      formData: {},
      setStep: (step) => set({ currentStep: step }),
      updateFormData: (stepKey, data) =>
        set((state) => ({
          formData: { ...state.formData, [stepKey]: data },
        })),
      resetForm: () => set({ currentStep: 1, formData: {} }),
    }),
    {
      name: 'lendswift-secure-store',
      storage: createJSONStorage(() => secureStorage),
    }
  )
);