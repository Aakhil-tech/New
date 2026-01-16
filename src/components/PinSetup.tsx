import { motion } from 'motion/react';
import { Shield, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useState } from 'react';

export function PinSetup() {
  const { setCurrentScreen, setParentPin } = useApp();
  const [pin, setPin] = useState(['', '', '', '']);
  const [confirmPin, setConfirmPin] = useState(['', '', '', '']);
  const [step, setStep] = useState<'create' | 'confirm'>('create');
  const [error, setError] = useState('');

  const handlePinChange = (index: number, value: string, isConfirm: boolean = false) => {
    if (!/^\d*$/.test(value)) return; // Only allow numbers

    const newPin = isConfirm ? [...confirmPin] : [...pin];
    newPin[index] = value.slice(-1); // Only last character
    
    if (isConfirm) {
      setConfirmPin(newPin);
    } else {
      setPin(newPin);
    }

    // Auto-focus next input
    if (value && index < 3) {
      const nextInput = document.getElementById(
        `${isConfirm ? 'confirm-' : ''}pin-${index + 1}`
      );
      nextInput?.focus();
    }

    setError('');
  };

  const handleCreatePin = () => {
    const pinString = pin.join('');
    if (pinString.length !== 4) {
      setError('Please enter a 4-digit PIN');
      return;
    }
    setStep('confirm');
  };

  const handleConfirmPin = () => {
    const pinString = pin.join('');
    const confirmString = confirmPin.join('');

    if (confirmString.length !== 4) {
      setError('Please enter a 4-digit PIN');
      return;
    }

    if (pinString !== confirmString) {
      setError('PINs do not match. Please try again.');
      setConfirmPin(['', '', '', '']);
      return;
    }

    setParentPin(pinString);
    setCurrentScreen('child-profile');
  };

  const currentPin = step === 'create' ? pin : confirmPin;
  const isCreate = step === 'create';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mx-auto w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-xl"
          >
            <Shield className="w-12 h-12 text-white" />
          </motion.div>
          <h1 className="text-3xl md:text-4xl mb-2 text-purple-600">
            {isCreate ? 'Create Your PIN' : 'Confirm Your PIN'}
          </h1>
          <p className="text-gray-600">
            {isCreate 
              ? 'Set a 4-digit PIN for parental controls'
              : 'Enter your PIN again to confirm'
            }
          </p>
        </div>

        {/* PIN input */}
        <div className="bg-white rounded-3xl shadow-xl p-8">
          <div className="flex justify-center gap-4 mb-6">
            {[0, 1, 2, 3].map((index) => (
              <input
                key={index}
                id={`${isCreate ? '' : 'confirm-'}pin-${index}`}
                type="password"
                inputMode="numeric"
                maxLength={1}
                value={currentPin[index]}
                onChange={(e) => handlePinChange(index, e.target.value, !isCreate)}
                className="w-16 h-16 md:w-20 md:h-20 text-center text-3xl border-4 border-gray-200 rounded-2xl focus:border-purple-500 focus:outline-none transition-colors"
                aria-label={`PIN digit ${index + 1}`}
              />
            ))}
          </div>

          {/* Error message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 bg-red-50 border-2 border-red-200 rounded-xl p-4 text-red-600 text-center"
            >
              {error}
            </motion.div>
          )}

          {/* Continue button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={isCreate ? handleCreatePin : handleConfirmPin}
            disabled={currentPin.some(d => !d)}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xl py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCreate ? 'Continue' : 'Confirm PIN'}
          </motion.button>

          {/* Info */}
          <div className="mt-6 bg-blue-50 border-2 border-blue-200 rounded-xl p-4 text-sm text-blue-700">
            <div className="flex items-start gap-2">
              <Shield className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="mb-1">This PIN will be required for:</p>
                <ul className="list-disc list-inside space-y-1 text-xs">
                  <li>Accessing parent dashboard</li>
                  <li>Changing settings</li>
                  <li>Viewing analytics</li>
                  <li>Logging out</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
