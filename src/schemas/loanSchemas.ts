// src/schemas/loanSchemas.ts
import { z } from 'zod';

export const step1Schema = z.object({
  loanType: z.enum(['Personal', 'Home', 'Business']),
  loanAmount: z.number().min(50000, 'Minimum loan amount is ₹50,000'),
  loanTenure: z.number().min(12, 'Minimum tenure is 12 months'),
  loanPurpose: z.string().min(2, 'Please select a loan purpose'),
  referralCode: z.string()
    .regex(/^[A-Z0-9]{6,10}$/, 'Referral code must be 6-10 alphanumeric characters')
    .optional()
    .or(z.literal('')),
});

export type Step1FormData = z.infer<typeof step1Schema>;