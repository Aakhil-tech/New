import { motion } from 'motion/react';
import { Smile, Volume2, Navigation, Settings, Home, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useState, useEffect } from 'react';
import { PinVerification } from './PinVerification';

export function MainDashboard() {
  const { 
    setCurrentScreen, 
    childProfile, 
    accessibilityMode, 
    setCurrentGameType,
    gameSettings,
    todaySessionCount,
  } = useApp();
  
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showPinVerify, setShowPinVerify] = useState(false);
  const [mascotMessage, setMascotMessage] = useState("What would you like to play today?");

  const games = [
    {
      id: 'emotion',
      title: 'Emotion Game',
      description: 'Learn about feelings!',
      emoji: '😊',
      icon: <Smile className="w-12 h-12" />,
      color: 'from-yellow-400 to-orange-500',
      bgColor: 'bg-yellow-50',
      enabled: gameSettings.nvldEnabled && accessibilityMode !== 'blind',
      disabledReason: accessibilityMode === 'blind' 
        ? "This game uses pictures! Let's try another fun game! 🎮"
        : null,
    },
    {
      id: 'sound',
      title: 'Sound Focus Game',
      description: 'Listen carefully!',
      emoji: '🎧',
      icon: <Volume2 className="w-12 h-12" />,
      color: 'from-blue-400 to-purple-500',
      bgColor: 'bg-blue-50',
      enabled: gameSettings.apdEnabled && accessibilityMode !== 'deaf',
      disabledReason: accessibilityMode === 'deaf' 
        ? "This game uses sound! Let's try another fun game! 🎮"
        : null,
    },
    {
      id: 'direction',
      title: 'Direction Game',
      description: 'Follow the path!',
      emoji: '🧭',
      icon: <Navigation className="w-12 h-12" />,
      color: 'from-green-400 to-teal-500',
      bgColor: 'bg-green-50',
      enabled: gameSettings.lpdEnabled,
      disabledReason: null,
    },
  ];

  const speak = (text: string) => {
    if ('speechSynthesis' in window && accessibilityMode !== 'deaf') {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.2;
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    speak(mascotMessage);
  }, []);

  const handleGameClick = (gameId: string) => {
    const game = games.find(g => g.id === gameId);
    
    if (!game?.enabled) {
      if (game?.disabledReason) {
        setMascotMessage(game.disabledReason);
        speak(game.disabledReason);
      }
      return;
    }

    if (todaySessionCount >= gameSettings.dailySessionLimit) {
      const message = "Great job today! You've done enough learning. Come back tomorrow! 🌟";
      setMascotMessage(message);
      speak(message);
      return;
    }

    setCurrentGameType(gameId as 'emotion' | 'sound' | 'direction');
    setCurrentScreen(`${gameId}-game` as any);
  };

  const handleLogout = () => {
    setShowPinVerify(true);
  };

  const handlePinVerified = () => {
    setShowPinVerify(false);
    setCurrentScreen('welcome');
  };

  const sessionLimitReached = todaySessionCount >= gameSettings.dailySessionLimit;

  return (
    <>
      <div className="min-h-screen p-4 md:p-8">
        {/* Header */}
        <div className="max-w-6xl mx-auto mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl md:text-4xl text-purple-600 mb-2">
                Hi, {childProfile?.name || 'Friend'}! 👋
              </h1>
              <p className="text-gray-600">
                Sessions today: {todaySessionCount} / {gameSettings.dailySessionLimit}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentScreen('settings')}
                className="p-3 md:p-4 bg-white rounded-full shadow-lg hover:shadow-xl transition-all"
                aria-label="Settings"
              >
                <Settings className="w-6 h-6 text-purple-600" />
              </button>
              <button
                onClick={handleLogout}
                className="p-3 md:p-4 bg-white rounded-full shadow-lg hover:shadow-xl transition-all"
                aria-label="Logout"
              >
                <LogOut className="w-6 h-6 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Mascot */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-4xl mx-auto mb-8"
        >
          <div className="bg-white rounded-3xl shadow-xl p-6 md:p-8">
            <div className="flex items-center gap-4 md:gap-6">
              <motion.div
                animate={{ 
                  rotate: [0, 5, -5, 0],
                  scale: [1, 1.05, 1],
                }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                className="flex-shrink-0"
              >
                <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-5xl md:text-6xl shadow-lg">
                  😊
                </div>
              </motion.div>
              <div className="flex-1">
                <p className="text-xl md:text-2xl text-gray-700">
                  {mascotMessage}
                </p>
              </div>
              {accessibilityMode !== 'deaf' && (
                <button
                  onClick={() => speak(mascotMessage)}
                  className="flex-shrink-0 p-3 bg-purple-100 rounded-full hover:bg-purple-200 transition-colors"
                  aria-label="Hear message"
                >
                  <Volume2 className="w-6 h-6 text-purple-600" />
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Session limit warning */}
        {sessionLimitReached && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto mb-8 bg-orange-50 border-2 border-orange-200 rounded-2xl p-6"
          >
            <div className="flex items-center gap-3">
              <span className="text-4xl">⭐</span>
              <div>
                <h3 className="text-xl text-orange-800 mb-1">Amazing Work Today!</h3>
                <p className="text-orange-700">
                  You've completed all your sessions for today. Great job! Come back tomorrow for more fun! 🎉
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Game cards */}
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {games.map((game, index) => {
            const isDisabled = !game.enabled || sessionLimitReached;
            
            return (
              <motion.button
                key={game.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={!isDisabled ? { scale: 1.05, y: -10 } : {}}
                whileTap={!isDisabled ? { scale: 0.95 } : {}}
                onClick={() => handleGameClick(game.id)}
                disabled={isDisabled}
                className={`
                  relative p-8 rounded-3xl transition-all
                  ${isDisabled 
                    ? 'opacity-50 cursor-not-allowed' 
                    : 'shadow-xl hover:shadow-2xl cursor-pointer'
                  }
                  ${game.bgColor}
                `}
                aria-label={game.title}
              >
                {/* Emoji */}
                <div className="text-7xl mb-4">{game.emoji}</div>

                {/* Icon */}
                <div className={`mx-auto mb-4 w-20 h-20 bg-gradient-to-br ${game.color} rounded-full flex items-center justify-center text-white shadow-lg`}>
                  {game.icon}
                </div>

                {/* Title */}
                <h3 className="text-2xl md:text-3xl mb-2 text-gray-800">
                  {game.title}
                </h3>

                {/* Description */}
                <p className="text-lg text-gray-600">
                  {game.description}
                </p>

                {/* Disabled overlay */}
                {isDisabled && game.disabledReason && (
                  <div className="absolute inset-0 flex items-center justify-center p-4 bg-white/90 rounded-3xl">
                    <p className="text-center text-lg text-gray-700">
                      {game.disabledReason}
                    </p>
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Footer info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="max-w-4xl mx-auto mt-8 text-center text-gray-500 text-sm"
        >
          <p>This is a screening tool, not a diagnostic tool</p>
        </motion.div>
      </div>

      {/* PIN Verification Modal */}
      {showPinVerify && (
        <PinVerification
          onVerified={handlePinVerified}
          onCancel={() => setShowPinVerify(false)}
          action="logout"
        />
      )}
    </>
  );
}
