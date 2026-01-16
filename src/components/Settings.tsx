import { motion } from 'motion/react';
import { useState } from 'react';
import { ArrowLeft, Settings as SettingsIcon, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PinVerification } from './PinVerification';

/**
 * Settings Page Component
 * PIN-protected settings page accessible from child dashboard.
 * Students cannot access settings without parent PIN.
 */
export function Settings() {
  const { 
    setCurrentScreen, 
    gameSettings, 
    setGameSettings,
    childProfile,
    parentPin,
  } = useApp();
  
  const [showPinVerify, setShowPinVerify] = useState(true);
  const [pin, setPin] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const [isVerified, setIsVerified] = useState(false);

  // PIN verification handler
  const handlePinChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newPin = [...pin];
    newPin[index] = value.slice(-1);
    setPin(newPin);

    if (value && index < 3) {
      const nextInput = document.getElementById(`settings-pin-${index + 1}`);
      nextInput?.focus();
    }

    setError('');
  };

  const handleVerify = async () => {
    const enteredPin = pin.join('');
    if (enteredPin.length !== 4) {
      setError('Please enter all 4 digits');
      return;
    }

    // Verify PIN via backend API (secure verification)
    try {
      const profileId = childProfile?.id || '';
      if (!profileId) {
        setError('Profile not found. Please log in again.');
        return;
      }

      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/auth/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profileId,
          pin: enteredPin,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.valid) {
        setError('Incorrect PIN. Settings access denied.');
        setPin(['', '', '', '']);
        // Close after showing error
        setTimeout(() => {
          setShowPinVerify(false);
          setCurrentScreen('main-dashboard');
        }, 1500);
        return;
      }

      setIsVerified(true);
      setShowPinVerify(false);
    } catch (error) {
      console.error('Error verifying PIN:', error);
      setError('Unable to verify PIN. Please try again.');
    }
  };

  const handleCancel = () => {
    setShowPinVerify(false);
    setCurrentScreen('main-dashboard');
  };

  // If PIN verification is required, show PIN entry
  if (showPinVerify && !isVerified) {
    return (
      <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="max-w-2xl mx-auto mt-20">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl shadow-2xl p-8"
          >
            {/* Header */}
            <div className="text-center mb-8">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-4">
                <Lock className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl mb-2 text-gray-800">Settings Access</h2>
              <p className="text-gray-600">Enter parent PIN to access settings</p>
            </div>

            {/* PIN input */}
            <div className="flex justify-center gap-3 mb-6">
              {[0, 1, 2, 3].map((index) => (
                <input
                  key={index}
                  id={`settings-pin-${index}`}
                  type="password"
                  inputMode="numeric"
                  maxLength={1}
                  value={pin[index]}
                  onChange={(e) => handlePinChange(index, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && pin.every(d => d)) {
                      handleVerify();
                    }
                  }}
                  className="w-16 h-16 text-center text-3xl border-4 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition-colors"
                  aria-label={`PIN digit ${index + 1}`}
                />
              ))}
            </div>

            {/* Error */}
            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mb-6 bg-red-50 border-2 border-red-200 rounded-xl p-4 text-red-600 text-center"
              >
                {error}
              </motion.div>
            )}

            {/* Buttons */}
            <div className="space-y-3">
              <button
                onClick={handleVerify}
                disabled={pin.some(d => !d)}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed text-lg font-semibold"
              >
                Verify PIN
              </button>
              <button
                onClick={handleCancel}
                className="w-full bg-gray-100 text-gray-700 py-4 rounded-xl hover:bg-gray-200 transition-colors text-lg"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // Settings content (only shown after PIN verification)
  return (
    <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => setCurrentScreen('main-dashboard')}
            className="p-3 bg-white rounded-full shadow-lg hover:shadow-xl transition-all mb-4"
            aria-label="Go back"
          >
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>
          
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <SettingsIcon className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl text-purple-600">Settings</h1>
          </div>
        </div>

        {/* Settings Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl p-6 md:p-8 space-y-6"
        >
          {/* Child Profile Info */}
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-2xl mb-4 text-gray-800">Child Profile</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Name</label>
                <p className="text-lg text-gray-800">{childProfile?.name || 'Not set'}</p>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Age</label>
                <p className="text-lg text-gray-800">{childProfile?.age ? `${childProfile.age} years` : 'Not set'}</p>
              </div>
            </div>
          </div>

          {/* Game Settings */}
          <div>
            <h2 className="text-2xl mb-4 text-gray-800">Game Settings</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="font-semibold text-gray-800">Daily Session Limit</p>
                  <p className="text-sm text-gray-600">Maximum sessions per day</p>
                </div>
                <span className="text-xl font-bold text-purple-600">{gameSettings.dailySessionLimit}</span>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="font-semibold text-gray-800">Session Duration</p>
                  <p className="text-sm text-gray-600">Recommended session length (minutes)</p>
                </div>
                <span className="text-xl font-bold text-purple-600">{gameSettings.sessionDuration} min</span>
              </div>
            </div>
          </div>

          {/* Info Note */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> To modify game settings, please access the Parent Dashboard.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}