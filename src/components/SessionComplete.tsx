import { motion } from 'motion/react';
import { Trophy, Star, Home, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useEffect } from 'react';

export function SessionComplete() {
  const { setCurrentScreen, sessions, childProfile } = useApp();

  const lastSession = sessions[sessions.length - 1];
  
  const gameNames = {
    emotion: 'Emotion Game',
    sound: 'Sound Focus Game',
    direction: 'Direction Game',
  };

  const gameEmojis = {
    emotion: '😊',
    sound: '🎧',
    direction: '🧭',
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.2;
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    const message = `Amazing job ${childProfile?.name || 'friend'}! You scored ${Math.round(lastSession?.score || 0)} percent!`;
    speak(message);
  }, []);

  const getEncouragementMessage = (score: number) => {
    if (score >= 90) return "You're a superstar! Incredible work!";
    if (score >= 75) return "Fantastic job! You're doing great!";
    if (score >= 60) return "Great effort! Keep it up!";
    return "Good try! Practice makes perfect!";
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
      <div className="max-w-2xl w-full">
        {/* Celebration animation */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.8, bounce: 0.5 }}
          className="text-center mb-8"
        >
          <div className="relative inline-block">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 0.5, repeat: 3 }}
              className="text-9xl mb-4"
            >
              🎉
            </motion.div>
            
            {/* Floating stars */}
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ 
                  opacity: [0, 1, 0],
                  scale: [0, 1.5, 0],
                  x: Math.cos(i * 60 * Math.PI / 180) * 100,
                  y: Math.sin(i * 60 * Math.PI / 180) * 100,
                }}
                transition={{ duration: 1.5, delay: 0.2 }}
                className="absolute top-1/2 left-1/2"
              >
                <Star className="w-8 h-8 text-yellow-400" fill="currentColor" />
              </motion.div>
            ))}
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-4xl md:text-5xl mb-4 text-purple-600"
          >
            Amazing Work!
          </motion.h1>
        </motion.div>

        {/* Results card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-3xl shadow-2xl p-8 mb-8"
        >
          {/* Game info */}
          <div className="text-center mb-6">
            <div className="text-7xl mb-4">
              {gameEmojis[lastSession?.gameType || 'emotion']}
            </div>
            <h2 className="text-2xl md:text-3xl text-gray-800 mb-2">
              {gameNames[lastSession?.gameType || 'emotion']}
            </h2>
          </div>

          {/* Score */}
          <div className="text-center mb-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.7, duration: 0.8 }}
              className="inline-block"
            >
              <div className="w-48 h-48 mx-auto bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center shadow-2xl">
                <div className="text-center">
                  <div className="text-6xl text-white mb-2">
                    {lastSession?.correctAnswers || 0}
                  </div>
                  <div className="text-xl text-white">
                    out of {lastSession?.totalQuestions || 0}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Stars earned */}
          <div className="flex justify-center gap-2 mb-6">
            {[...Array(lastSession?.correctAnswers || 0)].slice(0, 10).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0, rotate: 0 }}
                animate={{ opacity: 1, scale: 1, rotate: 360 }}
                transition={{ delay: 0.8 + i * 0.05, type: 'spring' }}
              >
                <Star className="w-6 h-6 md:w-8 md:h-8 text-yellow-400" fill="currentColor" />
              </motion.div>
            ))}
          </div>

          {/* Encouragement */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6 text-center"
          >
            <p className="text-xl md:text-2xl text-gray-800">
              {getEncouragementMessage(lastSession?.score || 0)}
            </p>
          </motion.div>
        </motion.div>

        {/* Rewards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4 }}
          className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-6 mb-8"
        >
          <div className="flex items-center gap-4">
            <Trophy className="w-12 h-12 text-yellow-500" />
            <div>
              <h3 className="text-xl text-yellow-800 mb-1">You Earned:</h3>
              <div className="flex items-center gap-2">
                <Star className="w-6 h-6 text-yellow-500" fill="currentColor" />
                <span className="text-2xl text-yellow-700">
                  {lastSession?.correctAnswers || 0} stars
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Buttons */}
        <div className="space-y-4">
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.6 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setCurrentScreen('main-dashboard')}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xl md:text-2xl py-5 rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-3"
          >
            <Home className="w-6 h-6" />
            Back to Games
          </motion.button>

          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.8 }}
            onClick={() => setCurrentScreen('parent-dashboard')}
            className="w-full bg-white text-gray-700 text-lg py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
          >
            <TrendingUp className="w-5 h-5" />
            View Progress (Parents)
          </motion.button>
        </div>

        {/* Footer message */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="mt-8 text-center text-gray-500 text-sm"
        >
          <p>Great job today! Come back soon for more fun! 🌟</p>
        </motion.div>
      </div>
    </div>
  );
}
