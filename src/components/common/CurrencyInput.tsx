// src/components/common/CurrencyInput.tsx
import React, { forwardRef } from 'react';

interface CurrencyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  error?: string;
  helpText?: string; // <--- Ensure this line is present
  value: number | string;
  onChange: (value: number) => void;
}

export const CurrencyInput = forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ label, error, helpText, value, onChange, id, name, ...props }, ref) => {
    const inputId = id || name;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const rawValue = e.target.value.replace(/[^0-9]/g, '');
      const numericValue = rawValue ? parseInt(rawValue, 10) : 0;
      onChange(numericValue);
    };

    const formattedValue = value ? Number(value).toLocaleString('en-IN') : '';

    return (
      <div className="flex flex-col gap-1.5 w-full">
        <label 
          htmlFor={inputId} 
          className="text-sm font-semibold text-gray-700 dark:text-gray-200"
        >
          {label} {props.required && <span className="text-lendswift-error">*</span>}
        </label>
        
        <div className="relative flex items-center">
          <span className="absolute left-3 text-gray-500 font-medium text-sm">₹</span>
          <input
            ref={ref}
            id={inputId}
            name={name}
            type="text"
            value={formattedValue}
            onChange={handleChange}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? `${inputId}-error` : helpText ? `${inputId}-help` : undefined}
            className={`w-full pl-8 pr-4 py-2.5 rounded-lg border text-sm font-mono transition-colors duration-150 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-lendswift-primary focus-visible:ring-offset-2 ${
              error 
                ? 'border-lendswift-error' 
                : 'border-gray-300 dark:border-gray-700 hover:border-gray-400'
            }`}
            {...props}
          />
        </div>

        {helpText && !error && (
          <p id={`${inputId}-help`} className="text-xs text-gray-500">
            {helpText}
          </p>
        )}

        {error && (
          <p 
            id={`${inputId}-error`} 
            role="alert" 
            aria-live="polite" 
            className="text-xs font-medium text-lendswift-error mt-0.5"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

CurrencyInput.displayName = 'CurrencyInput';