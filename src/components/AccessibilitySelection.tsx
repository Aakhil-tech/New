import { motion } from 'motion/react';
import { Eye, EyeOff, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { useApp, AccessibilityMode } from '../context/AppContext';
import { useState } from 'react';

export function AccessibilitySelection() {
  const { setCurrentScreen, setAccessibilityMode } = useApp();
  const [selected, setSelected] = useState<AccessibilityMode | null>(null);

  const modes = [
    {
      id: 'normal' as AccessibilityMode,
      title: 'I Can See & Hear',
      icon: <Sparkles className="w-16 h-16" />,
      color: 'from-green-400 to-emerald-500',
      bgColor: 'bg-green-50',
      emoji: '😊',
    },
    {
      id: 'blind' as AccessibilityMode,
      title: 'I Need Help Seeing',
      icon: <EyeOff className="w-16 h-16" />,
      color: 'from-blue-400 to-indigo-500',
      bgColor: 'bg-blue-50',
      emoji: '👂',
    },
    {
      id: 'deaf' as AccessibilityMode,
      title: 'I Need Help Hearing',
      icon: <VolumeX className="w-16 h-16" />,
      bgColor: 'bg-purple-50',
      color: 'from-purple-400 to-pink-500',
      emoji: '👀',
    },
  ];

  const handleSelect = (mode: AccessibilityMode) => {
    setSelected(mode);
    setAccessibilityMode(mode);
    
    // Speak selection for accessibility
    if ('speechSynthesis' in window && mode !== 'deaf') {
      const utterance = new SpeechSynthesisUtterance(
        modes.find(m => m.id === mode)?.title || ''
      );
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleContinue = () => {
    if (selected) {
      setCurrentScreen('parent-login');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
      {/* Back button */}
      <button
        onClick={() => setCurrentScreen('welcome')}
        className="absolute top-4 left-4 md:top-8 md:left-8 bg-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all"
        aria-label="Go back"
      >
        <span className="text-2xl">←</span>
      </button>

      <div className="max-w-5xl w-full">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="text-6xl md:text-8xl mb-4">🎨</div>
          <h1 className="text-3xl md:text-5xl mb-4 text-purple-600">
            How Do You Like to Learn?
          </h1>
          <p className="text-lg md:text-xl text-gray-600">
            Choose what works best for you
          </p>
        </motion.div>

        {/* Mode selection cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {modes.map((mode, index) => (
            <motion.button
              key={mode.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleSelect(mode.id)}
              className={`
                relative p-8 rounded-3xl transition-all
                ${selected === mode.id 
                  ? 'ring-8 ring-purple-400 shadow-2xl' 
                  : 'ring-2 ring-gray-200 shadow-lg hover:shadow-xl'
                }
                ${mode.bgColor}
              `}
              aria-label={mode.title}
            >
              {/* Selected indicator */}
              {selected === mode.id && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-4 -right-4 w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center shadow-lg"
                >
                  <span className="text-2xl">✓</span>
                </motion.div>
              )}

              {/* Emoji */}
              <div className="text-7xl mb-4">{mode.emoji}</div>

              {/* Icon */}
              <div className={`mx-auto mb-4 w-20 h-20 bg-gradient-to-br ${mode.color} rounded-full flex items-center justify-center text-white shadow-lg`}>
                {mode.icon}
              </div>

              {/* Title */}
              <h3 className="text-xl md:text-2xl text-gray-800">
                {mode.title}
              </h3>
            </motion.button>
          ))}
        </div>

        {/* Continue button */}
        {selected && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleContinue}
            className="w-full max-w-md mx-auto block bg-gradient-to-r from-purple-500 to-pink-500 text-white text-2xl md:text-3xl py-6 px-8 rounded-3xl shadow-2xl"
          >
            Continue →
          </motion.button>
        )}
      </div>
    </div>
  );
}
