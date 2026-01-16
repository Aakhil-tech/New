import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Star, Volume2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface DirectionTask {
  instruction: string;
  correctAnswer: 'up' | 'down' | 'left' | 'right';
  voiceInstruction: string;
}

const directionTasks: DirectionTask[] = [
  { instruction: 'Tap the UP arrow', correctAnswer: 'up', voiceInstruction: 'Swipe up' },
  { instruction: 'Tap the DOWN arrow', correctAnswer: 'down', voiceInstruction: 'Swipe down' },
  { instruction: 'Tap the LEFT arrow', correctAnswer: 'left', voiceInstruction: 'Swipe left' },
  { instruction: 'Tap the RIGHT arrow', correctAnswer: 'right', voiceInstruction: 'Swipe right' },
  { instruction: 'Point to the TOP', correctAnswer: 'up', voiceInstruction: 'Swipe to the top' },
  { instruction: 'Point to the BOTTOM', correctAnswer: 'down', voiceInstruction: 'Swipe to the bottom' },
  { instruction: 'Point to the SIDE (←)', correctAnswer: 'left', voiceInstruction: 'Swipe to the left side' },
  { instruction: 'Point to the SIDE (→)', correctAnswer: 'right', voiceInstruction: 'Swipe to the right side' },
];

export function DirectionGame() {
  const { setCurrentScreen, accessibilityMode, addSession, incrementSessionCount } = useApp();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [selectedDirection, setSelectedDirection] = useState<string | null>(null);
  const [questions, setQuestions] = useState<DirectionTask[]>([]);
  const [responseTimes, setResponseTimes] = useState<number[]>([]);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [stars, setStars] = useState(0);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);

  const totalQuestions = 10;

  useEffect(() => {
    const selectedTasks = [...directionTasks]
      .sort(() => 0.5 - Math.random())
      .slice(0, totalQuestions);
    setQuestions(selectedTasks);
    setQuestionStartTime(Date.now());
  }, []);

  useEffect(() => {
    if (questions.length > 0 && currentQuestion < questions.length) {
      const task = questions[currentQuestion];
      const instruction = accessibilityMode === 'blind' 
        ? task.voiceInstruction 
        : task.instruction;
      speak(instruction);
    }
  }, [currentQuestion, questions]);

  const speak = (text: string) => {
    if ('speechSynthesis' in window && accessibilityMode !== 'deaf') {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleAnswer = (direction: 'up' | 'down' | 'left' | 'right') => {
    if (showFeedback || !questions[currentQuestion]) return;

    const responseTime = Date.now() - questionStartTime;
    setResponseTimes([...responseTimes, responseTime]);

    const correct = direction === questions[currentQuestion].correctAnswer;
    setIsCorrect(correct);
    setSelectedDirection(direction);
    setShowFeedback(true);

    if (correct) {
      setScore(score + 1);
      setStars(stars + 1);
      speak('Perfect! That is the right direction!');
    } else {
      speak('Good try! Let us keep going!');
    }

    setTimeout(() => {
      if (currentQuestion < totalQuestions - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setShowFeedback(false);
        setSelectedDirection(null);
        setQuestionStartTime(Date.now());
      } else {
        addSession({
          gameType: 'direction',
          score: (score + (correct ? 1 : 0)) / totalQuestions * 100,
          totalQuestions,
          correctAnswers: score + (correct ? 1 : 0),
          timestamp: new Date(),
          responseTime: [...responseTimes, responseTime],
          difficulty: 'normal',
        });
        incrementSessionCount();
        setCurrentScreen('session-complete');
      }
    }, 2000);
  };

  // Gesture detection for blind mode
  const handleTouchStart = (e: React.TouchEvent) => {
    if (accessibilityMode !== 'blind') return;
    const touch = e.touches[0];
    setTouchStart({ x: touch.clientX, y: touch.clientY });
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (accessibilityMode !== 'blind' || !touchStart) return;
    
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;
    const threshold = 50;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Horizontal swipe
      if (Math.abs(deltaX) > threshold) {
        handleAnswer(deltaX > 0 ? 'right' : 'left');
      }
    } else {
      // Vertical swipe
      if (Math.abs(deltaY) > threshold) {
        handleAnswer(deltaY > 0 ? 'down' : 'up');
      }
    }

    setTouchStart(null);
  };

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl text-gray-600">Loading...</div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  const directions = [
    { id: 'up', icon: <ArrowUp className="w-12 h-12 md:w-16 md:h-16" />, color: 'from-red-400 to-pink-500' },
    { id: 'down', icon: <ArrowDown className="w-12 h-12 md:w-16 md:h-16" />, color: 'from-blue-400 to-cyan-500' },
    { id: 'left', icon: <ArrowLeft className="w-12 h-12 md:w-16 md:h-16" />, color: 'from-green-400 to-emerald-500' },
    { id: 'right', icon: <ArrowRight className="w-12 h-12 md:w-16 md:h-16" />, color: 'from-yellow-400 to-orange-500' },
  ];

  return (
    <div 
      className="min-h-screen p-4 md:p-8"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentScreen('main-dashboard')}
            className="p-3 bg-white rounded-full shadow-lg hover:shadow-xl transition-all"
            aria-label="Go back"
          >
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>
          
          <div className="flex items-center gap-2">
            {[...Array(totalQuestions)].map((_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full transition-all ${
                  i < currentQuestion
                    ? 'bg-green-500'
                    : i === currentQuestion
                    ? 'bg-green-500 w-4 h-4'
                    : 'bg-gray-300'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-lg">
            <Star className="w-5 h-5 text-yellow-500" fill="currentColor" />
            <span className="text-lg">{stars}</span>
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-8"
          >
            {/* Title */}
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl text-green-600 mb-2">
                {accessibilityMode === 'blind' 
                  ? question.voiceInstruction
                  : question.instruction
                }
              </h2>
              <p className="text-gray-600">Question {currentQuestion + 1} of {totalQuestions}</p>
            </div>

            {/* Instruction display */}
            {accessibilityMode !== 'blind' && (
              <motion.div
                className="mb-12 flex justify-center"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <div className="px-12 py-8 bg-white rounded-3xl shadow-2xl">
                  <p className="text-4xl md:text-5xl text-gray-800 text-center">
                    {question.instruction}
                  </p>
                </div>
              </motion.div>
            )}

            {/* Gesture hint for blind mode */}
            {accessibilityMode === 'blind' && (
              <div className="mb-12 flex justify-center">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="w-48 h-48 md:w-64 md:h-64 bg-gradient-to-br from-green-400 to-teal-500 rounded-full shadow-2xl flex items-center justify-center"
                >
                  <Volume2 className="w-24 h-24 text-white" />
                </motion.div>
              </div>
            )}

            {/* Direction buttons (Normal and Deaf mode) */}
            {accessibilityMode !== 'blind' && (
              <div className="relative w-full max-w-md mx-auto aspect-square">
                {directions.map((dir) => {
                  const position = {
                    up: 'top-0 left-1/2 -translate-x-1/2',
                    down: 'bottom-0 left-1/2 -translate-x-1/2',
                    left: 'left-0 top-1/2 -translate-y-1/2',
                    right: 'right-0 top-1/2 -translate-y-1/2',
                  }[dir.id];

                  return (
                    <motion.button
                      key={dir.id}
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      whileHover={{ scale: showFeedback ? 1 : 1.1 }}
                      whileTap={{ scale: showFeedback ? 1 : 0.9 }}
                      onClick={() => handleAnswer(dir.id as any)}
                      disabled={showFeedback}
                      className={`
                        absolute ${position}
                        w-24 h-24 md:w-32 md:h-32 rounded-full shadow-2xl transition-all
                        flex items-center justify-center text-white
                        ${showFeedback && selectedDirection === dir.id
                          ? isCorrect
                            ? 'bg-green-500 ring-8 ring-green-200'
                            : 'bg-red-500 ring-8 ring-red-200'
                          : showFeedback && dir.id === question.correctAnswer
                          ? 'bg-green-500 ring-8 ring-green-200'
                          : `bg-gradient-to-br ${dir.color} hover:shadow-3xl`
                        }
                        ${showFeedback ? 'cursor-not-allowed' : 'cursor-pointer'}
                      `}
                    >
                      {dir.icon}
                    </motion.button>
                  );
                })}

                {/* Center circle */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 md:w-40 md:h-40 bg-gray-100 rounded-full flex items-center justify-center text-6xl shadow-inner">
                  🧭
                </div>
              </div>
            )}

            {/* Swipe instruction for blind mode */}
            {accessibilityMode === 'blind' && (
              <div className="text-center">
                <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 max-w-md mx-auto">
                  <p className="text-xl text-blue-800">
                    Swipe on the screen to answer
                  </p>
                  <button
                    onClick={() => speak(question.voiceInstruction)}
                    className="mt-4 px-6 py-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
                  >
                    Repeat Instruction
                  </button>
                </div>
              </div>
            )}

            {/* Feedback */}
            {showFeedback && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`
                  mt-8 p-6 rounded-3xl text-center text-2xl
                  ${isCorrect
                    ? 'bg-green-100 text-green-800'
                    : 'bg-orange-100 text-orange-800'
                  }
                `}
              >
                {isCorrect ? (
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-4xl">🎯</span>
                    <span>Perfect direction! You're amazing!</span>
                    <span className="text-4xl">🎯</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-4xl">🌟</span>
                    <span>Good try! Keep going!</span>
                    <span className="text-4xl">🌟</span>
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
