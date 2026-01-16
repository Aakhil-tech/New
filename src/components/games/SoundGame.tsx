import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { Volume2, VolumeX, Star, ArrowLeft, Play } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface SoundTask {
  instruction: string;
  correctAnswer: string;
  options: string[];
  backgroundNoise: string;
}

const soundTasks: SoundTask[] = [
  {
    instruction: 'Clap your hands',
    correctAnswer: 'Clap',
    options: ['Clap', 'Wave', 'Jump', 'Spin'],
    backgroundNoise: 'classroom',
  },
  {
    instruction: 'Touch your nose',
    correctAnswer: 'Nose',
    options: ['Nose', 'Ear', 'Eye', 'Mouth'],
    backgroundNoise: 'traffic',
  },
  {
    instruction: 'Stomp your feet',
    correctAnswer: 'Stomp',
    options: ['Stomp', 'Clap', 'Wave', 'Nod'],
    backgroundNoise: 'rain',
  },
  {
    instruction: 'Wave hello',
    correctAnswer: 'Wave',
    options: ['Wave', 'Point', 'Clap', 'Jump'],
    backgroundNoise: 'classroom',
  },
  {
    instruction: 'Touch your ears',
    correctAnswer: 'Ears',
    options: ['Ears', 'Eyes', 'Nose', 'Hair'],
    backgroundNoise: 'traffic',
  },
  {
    instruction: 'Nod your head',
    correctAnswer: 'Nod',
    options: ['Nod', 'Shake', 'Turn', 'Tilt'],
    backgroundNoise: 'rain',
  },
  {
    instruction: 'Point up',
    correctAnswer: 'Up',
    options: ['Up', 'Down', 'Left', 'Right'],
    backgroundNoise: 'classroom',
  },
  {
    instruction: 'Raise your hand',
    correctAnswer: 'Hand',
    options: ['Hand', 'Foot', 'Head', 'Arm'],
    backgroundNoise: 'traffic',
  },
];

export function SoundGame() {
  const { setCurrentScreen, accessibilityMode, addSession, incrementSessionCount } = useApp();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [questions, setQuestions] = useState<SoundTask[]>([]);
  const [responseTimes, setResponseTimes] = useState<number[]>([]);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [stars, setStars] = useState(0);
  const [hasPlayedInstruction, setHasPlayedInstruction] = useState(false);
  const [backgroundAudio, setBackgroundAudio] = useState<HTMLAudioElement | null>(null);

  const totalQuestions = 8;

  // Background noise audio URLs (using free audio sources)
  // In production, these would be local audio files
  const backgroundNoiseAudio: Record<string, string> = {
    classroom: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // Placeholder - replace with actual classroom noise
    traffic: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', // Placeholder - replace with actual traffic noise
    rain: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', // Placeholder - replace with actual rain noise
  };

  useEffect(() => {
    const selectedTasks = [...soundTasks]
      .sort(() => 0.5 - Math.random())
      .slice(0, totalQuestions);
    setQuestions(selectedTasks);
    setQuestionStartTime(Date.now());
  }, []);

  useEffect(() => {
    if (questions.length > 0 && currentQuestion < questions.length && !hasPlayedInstruction) {
      playInstruction();
      setHasPlayedInstruction(true);
    }
  }, [currentQuestion, questions, hasPlayedInstruction]);

  const playInstruction = () => {
    if ('speechSynthesis' in window && questions[currentQuestion]) {
      const task = questions[currentQuestion];
      
      // Stop any existing background audio
      if (backgroundAudio) {
        backgroundAudio.pause();
        backgroundAudio.currentTime = 0;
      }

      // Play real background noise audio
      const audioUrl = backgroundNoiseAudio[task.backgroundNoise];
      if (audioUrl) {
        const audio = new Audio(audioUrl);
        audio.loop = true;
        audio.volume = 0.3; // Lower volume for background
        audio.play().catch((error) => {
          console.warn('Background audio playback failed:', error);
          // Fallback to text description if audio fails
          const noiseText = `You hear ${task.backgroundNoise} sounds in the background.`;
          const noiseUtterance = new SpeechSynthesisUtterance(noiseText);
          noiseUtterance.rate = 0.8;
          noiseUtterance.volume = 0.3;
          window.speechSynthesis.speak(noiseUtterance);
        });
        setBackgroundAudio(audio);
      } else {
        // Fallback to text description if audio URL not available
        const noiseText = `You hear ${task.backgroundNoise} sounds in the background.`;
        const noiseUtterance = new SpeechSynthesisUtterance(noiseText);
        noiseUtterance.rate = 0.8;
        noiseUtterance.volume = 0.3;
        window.speechSynthesis.speak(noiseUtterance);
      }

      // Then play the instruction
      setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(task.instruction);
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        window.speechSynthesis.speak(utterance);
      }, 1500);
    }
  };

  // Cleanup audio when component unmounts or question changes
  useEffect(() => {
    return () => {
      if (backgroundAudio) {
        backgroundAudio.pause();
        backgroundAudio.currentTime = 0;
      }
    };
  }, [backgroundAudio]);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleAnswer = (answer: string) => {
    if (showFeedback || !questions[currentQuestion]) return;

    const responseTime = Date.now() - questionStartTime;
    setResponseTimes([...responseTimes, responseTime]);

    const correct = answer === questions[currentQuestion].correctAnswer;
    setIsCorrect(correct);
    setSelectedAnswer(answer);
    setShowFeedback(true);

    if (correct) {
      setScore(score + 1);
      setStars(stars + 1);
      speak('Perfect! You heard it correctly!');
    } else {
      speak('Good effort! Keep listening carefully!');
    }

    setTimeout(() => {
      if (currentQuestion < totalQuestions - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setShowFeedback(false);
        setSelectedAnswer(null);
        setQuestionStartTime(Date.now());
        setHasPlayedInstruction(false);
      } else {
        addSession({
          gameType: 'sound',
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

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl text-gray-600">Loading...</div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="min-h-screen p-4 md:p-8">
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
                    ? 'bg-blue-500 w-4 h-4'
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
              <h2 className="text-2xl md:text-3xl text-blue-600 mb-2">
                Listen Carefully! 🎧
              </h2>
              <p className="text-gray-600">Question {currentQuestion + 1} of {totalQuestions}</p>
            </div>

            {/* Sound visualization */}
            <div className="mb-12 flex flex-col items-center">
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-48 h-48 md:w-64 md:h-64 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full shadow-2xl flex items-center justify-center mb-6"
              >
                <Volume2 className="w-24 h-24 md:w-32 md:h-32 text-white" />
              </motion.div>

              {/* Play again button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={playInstruction}
                className="px-8 py-4 bg-white rounded-full shadow-lg hover:shadow-xl transition-all flex items-center gap-3"
              >
                <Play className="w-6 h-6 text-blue-600" />
                <span className="text-lg text-gray-700">Play Again</span>
              </motion.button>

              {/* Background noise indicator */}
              <div className="mt-6 px-6 py-3 bg-blue-50 border-2 border-blue-200 rounded-full">
                <p className="text-sm text-blue-700 flex items-center gap-2">
                  <VolumeX className="w-4 h-4" />
                  Background: {question.backgroundNoise} sounds
                </p>
              </div>
            </div>

            {/* Options */}
            <div className="grid grid-cols-2 gap-4 md:gap-6">
              {question.options.map((option, index) => (
                <motion.button
                  key={option}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: showFeedback ? 1 : 1.05 }}
                  whileTap={{ scale: showFeedback ? 1 : 0.95 }}
                  onClick={() => handleAnswer(option)}
                  disabled={showFeedback}
                  className={`
                    p-6 md:p-8 rounded-3xl shadow-xl transition-all text-xl md:text-2xl
                    ${showFeedback && selectedAnswer === option
                      ? isCorrect
                        ? 'bg-green-100 border-4 border-green-500 text-green-800'
                        : 'bg-red-100 border-4 border-red-500 text-red-800'
                      : showFeedback && option === question.correctAnswer
                      ? 'bg-green-100 border-4 border-green-500 text-green-800'
                      : 'bg-white hover:bg-blue-50 text-gray-800'
                    }
                    ${showFeedback ? 'cursor-not-allowed' : 'cursor-pointer'}
                  `}
                >
                  {option}
                </motion.button>
              ))}
            </div>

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
                    <span className="text-4xl">🎉</span>
                    <span>Great listening! You got it!</span>
                    <span className="text-4xl">🎉</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-4xl">🎯</span>
                    <span>Keep trying! You're doing great!</span>
                    <span className="text-4xl">🎯</span>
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
