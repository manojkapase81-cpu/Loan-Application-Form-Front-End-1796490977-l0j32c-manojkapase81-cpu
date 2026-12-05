// src/App.tsx
import { useLoanStore } from './stores/loanStore';
import { WizardContainer } from './components/wizard/WizardContainer';

import { Step1LoanType } from './components/steps/Step1LoanType';
import { Step2Personal } from './components/steps/Step2Personal';
import { Step3KYC } from './components/steps/Step3KYC';
import { Step4Address } from './components/steps/Step4Address';
import { Step5Employment } from './components/steps/Step5Employment';
import { Step6CoApplicant } from './components/steps/Step6CoApplicant';
import { Step7Documents } from './components/steps/Step7Documents';
import { Step8Review } from './components/steps/Step8Review';

export function App() {
  const { currentStep, setStep } = useLoanStore();

  const getStepTitle = (step: number) => {
    switch (step) {
      case 1: return 'Select Loan Details';
      case 2: return 'Personal Information';
      case 3: return 'Identity & KYC Verification';
      case 4: return 'Address & Residence Information';
      case 5: return 'Employment & Income Details';
      case 6: return 'Co-Applicant & Bank Account Details';
      case 7: return 'Document Upload & Aadhaar E-Sign';
      case 8: return 'Review, Pre-Approval & Submission';
      default: return 'Loan Application';
    }
  };

  const handleNext = () => {
    // Programmatically trigger validation and submission of the active step's form
    const activeForm = document.getElementById(`step${currentStep}-form`) as HTMLFormElement;
    if (activeForm) {
      activeForm.requestSubmit();
    } else if (currentStep < 8) {
      setStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setStep(currentStep - 1);
    }
  };

  const renderStepComponent = () => {
    const onValidNext = () => {
      if (currentStep < 8) {
        setStep(currentStep + 1);
      }
    };

    switch (currentStep) {
      case 1: return <Step1LoanType onValidNext={onValidNext} />;
      case 2: return <Step2Personal onValidNext={onValidNext} />;
      case 3: return <Step3KYC onValidNext={onValidNext} />;
      case 4: return <Step4Address onValidNext={onValidNext} />;
      case 5: return <Step5Employment onValidNext={onValidNext} />;
      case 6: return <Step6CoApplicant onValidNext={onValidNext} />;
      case 7: return <Step7Documents onValidNext={onValidNext} />;
      case 8: return <Step8Review onValidNext={onValidNext} />;
      default: return <Step1LoanType onValidNext={onValidNext} />;
    }
  };

  return (
    <WizardContainer
      stepNumber={currentStep}
      stepTitle={getStepTitle(currentStep)}
      onPrev={handlePrev}
      onNext={handleNext}
    >
      {renderStepComponent()}
    </WizardContainer>
  );
}

export default App;