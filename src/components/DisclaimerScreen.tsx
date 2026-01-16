import { motion } from 'motion/react';
import { AlertCircle, Shield, CheckCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function DisclaimerScreen() {
  const { setCurrentScreen } = useApp();

  const disclaimerPoints = [
    {
      icon: <AlertCircle className="w-6 h-6" />,
      text: 'This application is for screening and analytics purposes only',
      color: 'text-orange-600 bg-orange-50 border-orange-200',
    },
    {
      icon: <Shield className="w-6 h-6" />,
      text: 'This is NOT a medical diagnostic tool',
      color: 'text-red-600 bg-red-50 border-red-200',
    },
    {
      icon: <CheckCircle className="w-6 h-6" />,
      text: 'Results indicate patterns and risks, not confirmed disorders',
      color: 'text-blue-600 bg-blue-50 border-blue-200',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-7xl mb-4"
          >
            ⚠️
          </motion.div>
          <h1 className="text-3xl md:text-4xl mb-2 text-purple-600">
            Important Information
          </h1>
          <p className="text-lg text-gray-600">
            Please read carefully before continuing
          </p>
        </div>

        {/* Disclaimer cards */}
        <div className="space-y-4 mb-8">
          {disclaimerPoints.map((point, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.15 }}
              className={`border-2 rounded-2xl p-6 ${point.color}`}
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  {point.icon}
                </div>
                <p className="text-lg flex-1">
                  {point.text}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Additional info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-3xl shadow-xl p-6 md:p-8 mb-8"
        >
          <h2 className="text-2xl mb-4 text-gray-800">What This App Does:</h2>
          <ul className="space-y-3 text-gray-700">
            <li className="flex items-start gap-3">
              <span className="text-green-500 text-xl flex-shrink-0">✓</span>
              <span>Provides fun, engaging games for children</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-green-500 text-xl flex-shrink-0">✓</span>
              <span>Analyzes performance patterns over time</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-green-500 text-xl flex-shrink-0">✓</span>
              <span>Identifies potential areas of difficulty</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-green-500 text-xl flex-shrink-0">✓</span>
              <span>Helps parents decide if professional evaluation is needed</span>
            </li>
          </ul>

          <h2 className="text-2xl mt-6 mb-4 text-gray-800">What This App Does NOT Do:</h2>
          <ul className="space-y-3 text-gray-700">
            <li className="flex items-start gap-3">
              <span className="text-red-500 text-xl flex-shrink-0">✗</span>
              <span>Diagnose learning disabilities</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-red-500 text-xl flex-shrink-0">✗</span>
              <span>Replace professional medical evaluation</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-red-500 text-xl flex-shrink-0">✗</span>
              <span>Provide medical treatment or intervention</span>
            </li>
          </ul>
        </motion.div>

        {/* Recommendation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-purple-50 border-2 border-purple-200 rounded-2xl p-6 mb-8"
        >
          <div className="flex items-start gap-3">
            <span className="text-3xl">👨‍⚕️</span>
            <div>
              <h3 className="text-xl mb-2 text-purple-700">Our Recommendation:</h3>
              <p className="text-gray-700">
                If you have concerns about your child's development, always consult with a qualified 
                healthcare professional, educational psychologist, or specialist for a comprehensive evaluation.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Accept button */}
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.9 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setCurrentScreen('setup-guide')}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xl py-5 rounded-2xl shadow-lg hover:shadow-xl transition-all"
        >
          I Understand & Accept
        </motion.button>
      </motion.div>
    </div>
  );
}
