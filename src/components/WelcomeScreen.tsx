import { motion } from 'motion/react';
import { Sparkles, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useState, useEffect } from 'react';

export function WelcomeScreen() {
  const { setCurrentScreen } = useApp();
  const [isSpeaking, setIsSpeaking] = useState(false);

  const welcomeMessage = "Hello! I'm Buddy, your learning friend. Let's play and learn together!";

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.2;
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    // Auto-play welcome message after 1 second
    const timer = setTimeout(() => {
      speak(welcomeMessage);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
      {/* Floating shapes background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-10 w-20 h-20 bg-yellow-300 rounded-full opacity-30"
          animate={{ y: [0, 20, 0], rotate: [0, 180, 360] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute top-40 right-20 w-16 h-16 bg-pink-300 rounded-full opacity-30"
          animate={{ y: [0, -20, 0], x: [0, 10, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-32 left-1/4 w-24 h-24 bg-blue-300 rounded-full opacity-30"
          animate={{ scale: [1, 1.2, 1], rotate: [0, -180, -360] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="relative z-10 max-w-2xl w-full">
        {/* Mascot */}
        <motion.div
          className="mb-8 flex justify-center"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", duration: 1, bounce: 0.5 }}
        >
          <div className="relative">
            <motion.div
              className="w-48 h-48 md:w-64 md:h-64 bg-gradient-to-br from-purple-400 via-pink-400 to-orange-400 rounded-full flex items-center justify-center shadow-2xl"
              animate={{ 
                boxShadow: [
                  "0 20px 60px rgba(168, 85, 247, 0.4)",
                  "0 20px 60px rgba(236, 72, 153, 0.4)",
                  "0 20px 60px rgba(251, 146, 60, 0.4)",
                  "0 20px 60px rgba(168, 85, 247, 0.4)",
                ]
              }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <div className="relative">
                {/* Face */}
                <div className="text-8xl md:text-9xl">😊</div>
                
                {/* Sparkles */}
                <motion.div
                  className="absolute -top-4 -right-4"
                  animate={{ rotate: [0, 20, 0], scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Sparkles className="w-8 h-8 text-yellow-300" fill="currentColor" />
                </motion.div>
              </div>
            </motion.div>

            {/* Bouncing animation */}
            <motion.div
              className="absolute inset-0"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        </motion.div>

        {/* Welcome text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl md:text-6xl mb-4 text-purple-600">
            Hi There! 👋
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 px-4">
            {welcomeMessage}
          </p>
        </motion.div>

        {/* Sound button */}
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.7 }}
          onClick={() => speak(welcomeMessage)}
          className="mx-auto mb-8 flex items-center gap-3 px-8 py-4 bg-white rounded-full shadow-lg hover:shadow-xl transition-all"
          aria-label="Hear welcome message"
        >
          <Volume2 className={`w-6 h-6 text-purple-600 ${isSpeaking ? 'animate-pulse' : ''}`} />
          <span className="text-lg text-gray-700">Hear Buddy</span>
        </motion.button>

        {/* CTA Button */}
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.9 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setCurrentScreen('accessibility')}
          className="w-full max-w-md mx-auto block bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white text-2xl md:text-3xl py-6 px-8 rounded-3xl shadow-2xl hover:shadow-3xl transition-all"
        >
          <span className="flex items-center justify-center gap-3">
            Let's Play & Learn! 
            <Sparkles className="w-8 h-8" />
          </span>
        </motion.button>

        {/* Parent login link */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="text-center mt-8"
        >
          <button
            onClick={() => setCurrentScreen('parent-login')}
            className="text-gray-600 underline text-sm md:text-base hover:text-purple-600 transition-colors"
          >
            Parent Login
          </button>
        </motion.div>
      </div>
    </div>
  );
}
