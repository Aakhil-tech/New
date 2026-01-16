import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useState } from 'react';

export function ReadinessChecklist() {
  const { setCurrentScreen } = useApp();
  const [checkedItems, setCheckedItems] = useState<boolean[]>([false, false, false, false]);

  const checklistItems = [
    {
      text: 'I am in a quiet environment',
      emoji: '🤫',
    },
    {
      text: 'Headphones are ready (for sound games)',
      emoji: '🎧',
    },
    {
      text: 'The room has good lighting',
      emoji: '💡',
    },
    {
      text: 'My child is ready and comfortable',
      emoji: '😊',
    },
  ];

  const toggleItem = (index: number) => {
    const newChecked = [...checkedItems];
    newChecked[index] = !newChecked[index];
    setCheckedItems(newChecked);
  };

  const allChecked = checkedItems.every(item => item);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">✅</div>
          <h1 className="text-3xl md:text-4xl mb-2 text-purple-600">
            Ready to Start?
          </h1>
          <p className="text-lg text-gray-600">
            Let's make sure everything is set up correctly
          </p>
        </div>

        {/* Checklist */}
        <div className="bg-white rounded-3xl shadow-xl p-6 md:p-8 mb-8">
          <div className="space-y-4">
            {checklistItems.map((item, index) => (
              <motion.button
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => toggleItem(index)}
                className={`
                  w-full p-5 rounded-2xl transition-all text-left flex items-center gap-4
                  ${checkedItems[index]
                    ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300'
                    : 'bg-gray-50 border-2 border-gray-200 hover:border-purple-300'
                  }
                `}
              >
                <div
                  className={`
                    w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all
                    ${checkedItems[index]
                      ? 'bg-green-500 shadow-lg'
                      : 'bg-white border-2 border-gray-300'
                    }
                  `}
                >
                  {checkedItems[index] && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500 }}
                    >
                      <Check className="w-5 h-5 text-white" />
                    </motion.div>
                  )}
                </div>
                <span className="text-lg text-gray-700 flex-1">{item.text}</span>
                <span className="text-3xl">{item.emoji}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Info card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 mb-8"
        >
          <div className="flex items-start gap-3">
            <span className="text-2xl">ℹ️</span>
            <div>
              <p className="text-gray-700 mb-2">
                You'll see this checklist before every session to ensure consistency.
              </p>
              <p className="text-gray-700">
                Remember: This should be fun! If your child seems tired or frustrated, it's okay to stop and try again later.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Buttons */}
        <div className="space-y-4">
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.7 }}
            whileHover={{ scale: allChecked ? 1.02 : 1 }}
            whileTap={{ scale: allChecked ? 0.98 : 1 }}
            onClick={() => allChecked && setCurrentScreen('main-dashboard')}
            disabled={!allChecked}
            className={`
              w-full text-white text-xl py-5 rounded-2xl shadow-lg transition-all
              ${allChecked
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:shadow-xl cursor-pointer'
                : 'bg-gray-300 cursor-not-allowed'
              }
            `}
          >
            {allChecked ? "Let's Go! 🚀" : 'Please check all items to continue'}
          </motion.button>

          <button
            onClick={() => setCurrentScreen('setup-guide')}
            className="w-full text-gray-600 underline hover:text-purple-600 transition-colors"
          >
            ← Back to Setup Guide
          </button>
        </div>
      </motion.div>
    </div>
  );
}
