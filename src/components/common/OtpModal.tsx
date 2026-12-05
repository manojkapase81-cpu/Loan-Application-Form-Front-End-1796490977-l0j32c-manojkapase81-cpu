import React, { useState, useEffect } from 'react';

interface OtpModalProps {
  isOpen: boolean;
  mobileNumber: string;
  onVerified: () => void;
  onClose: () => void;
}

export const OtpModal: React.FC<OtpModalProps> = ({ isOpen, mobileNumber, onVerified, onClose }) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [error, setError] = useState('');
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isOpen && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isOpen, timer]);

  if (!isOpen) return null;

  const handleChange = (value: string, index: number) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredOtp = otp.join('');
    if (enteredOtp.length < 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }
    setError('');
    onVerified();
  };

  const handleResend = () => {
    setIsResending(true);
    setTimer(30);
    setOtp(['', '', '', '', '', '']);
    setTimeout(() => setIsResending(false), 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl space-y-5">
        <div className="text-center space-y-1">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Aadhaar / Mobile OTP Verification</h3>
          <p className="text-xs text-gray-500">
            Enter the 6-digit verification code sent to registered mobile <span className="font-semibold text-gray-800 dark:text-gray-200">{mobileNumber || '+91 XXXXX XXXXX'}</span>
          </p>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <div className="flex justify-center gap-2">
            {otp.map((digit, idx) => (
              <input
                key={idx}
                id={`otp-input-${idx}`}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(e.target.value, idx)}
                className="w-12 h-12 text-center text-lg font-bold rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-lendswift-primary"
              />
            ))}
          </div>

          {error && <p className="text-xs text-center text-lendswift-error font-medium">{error}</p>}

          <div className="flex items-center justify-between text-xs text-gray-500 px-1">
            <span>{timer > 0 ? `Resend OTP in ${timer}s` : "Didn't receive code?"}</span>
            {timer === 0 && (
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="text-lendswift-primary font-semibold hover:underline"
              >
                Resend OTP
              </button>
            )}
          </div>

          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-1/2 py-2.5 rounded-lg bg-lendswift-primary text-white text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Verify & Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};