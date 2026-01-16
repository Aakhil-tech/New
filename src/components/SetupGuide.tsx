import { motion } from 'motion/react';
import { Volume2, Sun, Clock, Calendar, Headphones } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function SetupGuide() {
  const { setCurrentScreen } = useApp();

  const setupSteps = [
    {
      icon: <Volume2 className="w-8 h-8" />,
      title: 'Quiet Environment',
      description: 'Find a calm, quiet space free from distractions',
      emoji: '🤫',
    },
    {
      icon: <Headphones className="w-8 h-8" />,
      title: 'Use Headphones',
      description: 'Recommended for Auditory Processing Disorder (APD) tasks',
      emoji: '🎧',
    },
    {
      icon: <Sun className="w-8 h-8" />,
      title: 'Good Lighting',
      description: 'Ensure proper lighting for visual tasks and facial expressions',
      emoji: '💡',
    },
    {
      icon: <Clock className="w-8 h-8" />,
      title: 'Session Duration',
      description: '10-15 minutes per session works best',
      emoji: '⏱️',
    },
    {
      icon: <Calendar className="w-8 h-8" />,
      title: 'Frequency',
      description: '2-3 sessions per week for accurate patterns',
      emoji: '📅',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-3xl"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">📋</div>
          <h1 className="text-3xl md:text-4xl mb-2 text-purple-600">
            Setup Guide
          </h1>
          <p className="text-lg text-gray-600">
            Follow these recommendations for the best experience
          </p>
        </div>

        {/* Setup steps */}
        <div className="bg-white rounded-3xl shadow-xl p-6 md:p-8 mb-8 space-y-6">
          {setupSteps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-start gap-4 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl"
            >
              <div className="flex-shrink-0">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-white shadow-lg">
                  {step.icon}
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-xl mb-1 text-gray-800 flex items-center gap-2">
                  {step.title}
                  <span className="text-2xl">{step.emoji}</span>
                </h3>
                <p className="text-gray-600">{step.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 mb-8"
        >
          <h3 className="text-xl mb-3 text-blue-800 flex items-center gap-2">
            <span className="text-2xl">💡</span>
            Helpful Tips
          </h3>
          <ul className="space-y-2 text-gray-700">
            <li className="flex items-start gap-2">
              <span className="text-blue-500 flex-shrink-0">•</span>
              <span>Let your child take breaks between games</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 flex-shrink-0">•</span>
              <span>Encourage them, but don't provide answers</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 flex-shrink-0">•</span>
              <span>Keep sessions fun and stress-free</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 flex-shrink-0">•</span>
              <span>Consistency is more important than perfection</span>
            </li>
          </ul>
        </motion.div>

        {/* Continue button */}
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setCurrentScreen('readiness-checklist')}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xl py-5 rounded-2xl shadow-lg hover:shadow-xl transition-all"
        >
          Continue to Checklist →
        </motion.button>
      </motion.div>
    </div>
  );
}
