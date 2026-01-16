import { motion } from 'motion/react';
import { Lock, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useState } from 'react';

interface PinVerificationProps {
  onVerified: () => void;
  onCancel: () => void;
  action: string;
}

export function PinVerification({ onVerified, onCancel, action }: PinVerificationProps) {
  const { parentPin } = useApp();
  const [pin, setPin] = useState(['', '', '', '']);
  const [error, setError] = useState('');

  const handlePinChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newPin = [...pin];
    newPin[index] = value.slice(-1);
    setPin(newPin);

    if (value && index < 3) {
      const nextInput = document.getElementById(`verify-pin-${index + 1}`);
      nextInput?.focus();
    }

    setError('');
  };

  const handleVerify = () => {
    const enteredPin = pin.join('');
    if (enteredPin.length !== 4) {
      setError('Please enter all 4 digits');
      return;
    }

    if (enteredPin !== parentPin) {
      setError('Incorrect PIN. Please try again.');
      setPin(['', '', '', '']);
      return;
    }

    onVerified();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md"
      >
        {/* Close button */}
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="w-6 h-6 text-gray-500" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-4">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl mb-2 text-gray-800">Parent Verification</h2>
          <p className="text-gray-600">Enter your PIN to {action}</p>
        </div>

        {/* PIN input */}
        <div className="flex justify-center gap-3 mb-6">
          {[0, 1, 2, 3].map((index) => (
            <input
              key={index}
              id={`verify-pin-${index}`}
              type="password"
              inputMode="numeric"
              maxLength={1}
              value={pin[index]}
              onChange={(e) => handlePinChange(index, e.target.value)}
              className="w-14 h-14 text-center text-2xl border-4 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition-colors"
            />
          ))}
        </div>

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-4 bg-red-50 border-2 border-red-200 rounded-xl p-3 text-red-600 text-center text-sm"
          >
            {error}
          </motion.div>
        )}

        {/* Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleVerify}
            disabled={pin.some(d => !d)}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Verify
          </button>
          <button
            onClick={onCancel}
            className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
