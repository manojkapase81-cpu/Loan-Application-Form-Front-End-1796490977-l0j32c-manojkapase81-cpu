// src/utils/validators.ts

export type LoanType = 'Personal Loan' | 'Home Loan' | 'Business Loan';

const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

export function maskLastFour(value?: string): string {
  if (!value) return 'XXXX';
  const clean = value.trim();
  if (clean.length <= 4) return clean;
  return `${'X'.repeat(clean.length - 4)}${clean.slice(-4)}`;
}

export function isValidVerhoeff(numStr: string): boolean {
  if (!/^\d{12}$/.test(numStr)) return false;
  let c = 0;
  const reversed = numStr.split('').reverse().map(Number);
  for (let i = 0; i < reversed.length; i++) {
    c = VERHOEFF_D[c][VERHOEFF_P[i % 8][reversed[i]]];
  }
  return c === 0;
}

export function validatePanForLoanType(
  pan: string,
  loanType: LoanType
): { valid: boolean; error?: string } {
  const normalized = (pan || '').trim().toUpperCase();
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(normalized)) {
    return {
      valid: false,
      error: 'PAN must follow AAAAA9999A format (5 letters, 4 digits, 1 letter, e.g., ABCDE1234F).',
    };
  }

  const fourthChar = normalized[3];
  if (loanType === 'Business Loan') {
    if (!['P', 'C', 'F'].includes(fourthChar)) {
      return {
        valid: false,
        error: 'For a Business Loan, the 4th character of PAN must be P (Individual), C (Company), or F (Firm).',
      };
    }
  } else if (fourthChar !== 'P') {
    return {
      valid: false,
      error: `For a ${loanType}, the 4th character of PAN must be 'P' (individual taxpayer).`,
    };
  }

  return { valid: true };
}

export function validateMobileNumber(mobile: string): { valid: boolean; error?: string } {
  const cleaned = (mobile || '').replace(/\D/g, '');
  if (!/^[6-9]\d{9}$/.test(cleaned)) {
    return {
      valid: false,
      error: 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.',
    };
  }
  return { valid: true };
}

export function calculateAgeFromDob(dobString: string): number | null {
  if (!dobString) return null;
  const dob = new Date(dobString);
  if (Number.isNaN(dob.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export function validateAgeAndTenure(
  dobString: string,
  tenureMonths: number
): { valid: boolean; age: number | null; error?: string } {
  const age = calculateAgeFromDob(dobString);
  if (age === null) {
    return { valid: false, age: null, error: 'Please select a valid date of birth.' };
  }
  if (age < 21 || age > 65) {
    return {
      valid: false,
      age,
      error: `Applicant age (${age}) must be between 21 and 65 years. Adjust your date of birth.`,
    };
  }

  const tenureYears = Math.ceil((tenureMonths || 0) / 12);
  if (age + tenureYears > 65) {
    return {
      valid: false,
      age,
      error: `Age (${age}) + loan tenure (${tenureYears} yrs) exceeds 65 years. Lower the tenure or loan amount.`,
    };
  }

  return { valid: true, age };
}

export function getLoanBounds(loanType: LoanType): {
  minAmount: number;
  maxAmount: number;
  minTenureMonths: number;
  maxTenureMonths: number;
} {
  switch (loanType) {
    case 'Home Loan':
      return { minAmount: 300000, maxAmount: 10000000, minTenureMonths: 60, maxTenureMonths: 240 };
    case 'Business Loan':
      return { minAmount: 100000, maxAmount: 5000000, minTenureMonths: 12, maxTenureMonths: 84 };
    case 'Personal Loan':
    default:
      return { minAmount: 50000, maxAmount: 2000000, minTenureMonths: 12, maxTenureMonths: 60 };
  }
}