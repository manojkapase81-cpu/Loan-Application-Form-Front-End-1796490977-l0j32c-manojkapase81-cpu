// src/components/common/AadhaarEsignModal.tsx
import React, { useState, useEffect } from 'react';

interface AadhaarEsignModalProps {
  isOpen: boolean;
  applicantName: string;
  aadhaarNumber: string;
  mobileNumber: string;
  onEsignSuccess: (certificateData: {
    applicantName: string;
    maskedAadhaar: string;
    maskedMobile: string;
    timestamp: string;
    verificationId: string;
  }) => void;
  onClose: () => void;
}

export const AadhaarEsignModal: React.FC<AadhaarEsignModalProps> = ({
  isOpen,
  applicantName,
  aadhaarNumber,
  mobileNumber,
  onEsignSuccess,
  onClose,
}) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isOpen && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isOpen, timer]);

  if (!isOpen) return null;

  const maskedAadhaar = `XXXX-XXXX-${aadhaarNumber?.slice(-4) || '1234'}`;
  const maskedMobile = `XXXXXX${mobileNumber?.slice(-4) || '7890'}`;

  const handleChange = (value: string, index: number) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      const nextInput = document.getElementById(`esign-otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = otp.join('');
    if (entered.length < 6) {
      setError('Please enter the complete 6-digit Aadhaar OTP.');
      return;
    }
    setError('');
    setIsVerifying(true);

    setTimeout(() => {
      setIsVerifying(false);
      const verificationId = `ESIGN-UIDAI-${Math.floor(10000000 + Math.random() * 90000000)}` ;
      const timestamp = new Date().toISOString();

      onEsignSuccess({
        applicantName: applicantName || 'Verified Applicant',
        maskedAadhaar,
        maskedMobile,
        timestamp,
        verificationId,
      });
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl space-y-5">
        <div className="text-center space-y-1">
          <span className="text-[10px] font-mono uppercase bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-bold">
            UIDAI e-Sign Gateway
          </span>
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Aadhaar OTP Digital Signature</h3>
          <p className="text-xs text-gray-500">
            OTP sent to mobile linked with Aadhaar ending in <span className="font-semibold text-gray-800 dark:text-gray-200">{maskedMobile}</span>
          </p>
        </div>

        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div className="flex justify-center gap-2">
            {otp.map((digit, idx) => (
              <input
                key={idx}
                id={`esign-otp-${idx}`}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(e.target.value, idx)}
                className="w-11 h-11 text-center text-lg font-bold rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            ))}
          </div>

          {error && <p className="text-xs text-center text-red-500 font-medium">{error}</p>}

          <div className="flex items-center justify-between text-xs text-gray-500 px-1">
            <span>{timer > 0 ? `Resend OTP in ${timer}s` : "Didn't receive code?"}</span>
            {timer === 0 && (
              <button
                type="button"
                onClick={() => setTimer(30)}
                className="text-blue-600 font-semibold hover:underline"
              >
                Resend OTP
              </button>
            )}
          </div>

          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl text-[11px] text-gray-600 dark:text-gray-400 space-y-1">
            <p><strong>Signatory:</strong> {applicantName}</p>
            <p><strong>Authenticated ID:</strong> {maskedAadhaar}</p>
          </div>

          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isVerifying}
              className="w-1/2 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isVerifying ? 'Signing...' : 'Verify & Sign'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};