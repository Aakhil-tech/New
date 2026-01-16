import { motion } from 'motion/react';
import { Lock, Mail, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useState } from 'react';

export function ParentLogin() {
  const { setCurrentScreen, parentPin, setIsParentAuthenticated } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simple validation for demo
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email');
      return;
    }

    setIsParentAuthenticated(true);
    
    // If PIN not set, go to PIN setup, otherwise go to child profile
    if (!parentPin) {
      setCurrentScreen('pin-setup');
    } else {
      setCurrentScreen('child-profile');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
      {/* Back button */}
      <button
        onClick={() => setCurrentScreen('accessibility')}
        className="absolute top-4 left-4 md:top-8 md:left-8 bg-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all"
        aria-label="Go back"
      >
        <ArrowLeft className="w-6 h-6 text-gray-700" />
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-4 shadow-xl">
            <Lock className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl mb-2 text-purple-600">
            Parent Login
          </h1>
          <p className="text-gray-600">
            Sign in to manage your child's profile
          </p>
        </div>

        {/* Login form */}
        <form onSubmit={handleLogin} className="bg-white rounded-3xl shadow-xl p-8 space-y-6">
          {/* Email field */}
          <div>
            <label htmlFor="email" className="block text-lg mb-2 text-gray-700">
              Email or Phone
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                id="email"
                type="text"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-2xl text-lg focus:border-purple-500 focus:outline-none transition-colors"
                placeholder="parent@example.com"
              />
            </div>
          </div>

          {/* Password field */}
          <div>
            <label htmlFor="password" className="block text-lg mb-2 text-gray-700">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-2xl text-lg focus:border-purple-500 focus:outline-none transition-colors"
                placeholder="Enter password"
              />
            </div>
          </div>

          {/* Error message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border-2 border-red-200 rounded-xl p-4 text-red-600"
            >
              {error}
            </motion.div>
          )}

          {/* Submit button */}
          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xl py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all"
          >
            Sign In
          </motion.button>

          {/* Demo credentials note */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 text-sm text-blue-700">
            <p className="mb-1">📝 Demo Mode:</p>
            <p>Enter any email and password to continue</p>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
