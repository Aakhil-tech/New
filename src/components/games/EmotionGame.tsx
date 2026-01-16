import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect, useRef } from 'react';
import { Volume2, Star, Trophy, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { QuestionResponse, calculateSessionSignals, detectPatterns, generateObservationReport } from '../../utils/signalObservation';

interface Emotion {
  name: string;
  emoji: string;
  description: string;
  voiceTone?: string;
}

const emotions: Emotion[] = [
  { name: 'Happy', emoji: '😊', description: 'Feeling joyful and smiling', voiceTone: 'happy' },
  { name: 'Sad', emoji: '😢', description: 'Feeling down and crying', voiceTone: 'sad' },
  { name: 'Angry', emoji: '😠', description: 'Feeling mad and upset', voiceTone: 'angry' },
  { name: 'Surprised', emoji: '😲', description: 'Feeling shocked and amazed', voiceTone: 'surprised' },
  { name: 'Scared', emoji: '😨', description: 'Feeling afraid and worried', voiceTone: 'scared' },
  { name: 'Excited', emoji: '🤩', description: 'Feeling energetic and thrilled', voiceTone: 'excited' },
];

export function EmotionGame() {
  const { setCurrentScreen, accessibilityMode, addSession, incrementSessionCount } = useApp();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Array<{ emotion: Emotion; options: Emotion[]; difficulty: 'easy' | 'medium' | 'hard'; id: string }>>([]);
  const [responseTimes, setResponseTimes] = useState<number[]>([]);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [stars, setStars] = useState(0);
  // Track answer changes per question for signal observation
  const [answerChanges, setAnswerChanges] = useState<Record<number, number>>({});
  const previousSelectionRef = useRef<string | null>(null);
  // Store detailed per-question responses for logging
  const [detailedResponses, setDetailedResponses] = useState<QuestionResponse[]>([]);

  const totalQuestions = 10;

  useEffect(() => {
    // Generate initial questions with adaptive AI-based generation
    const generateInitialQuestions = async () => {
      try {
        // Import AI question generator (will fall back to rule-based if AI unavailable)
        const { generateNextQuestionHybrid, generateQuestionBatch } = await import('../../services/questionGenerator');
        
        // Start with rule-based batch generation for initial questions
        // Then switch to AI-based adaptive generation during gameplay
        const batch = generateQuestionBatch('emotion', totalQuestions);
        
        // Convert batch questions to emotion game format
        const generatedQuestions = batch.map((q, i) => {
          const correctEmotion = emotions.find(e => e.name === q.correctAnswer) || emotions[0];
          const wrongEmotions = emotions
            .filter(e => e.name !== correctEmotion.name)
            .sort(() => 0.5 - Math.random())
            .slice(0, 3);
          const options = [correctEmotion, ...wrongEmotions].sort(() => 0.5 - Math.random());
          
          return {
            emotion: correctEmotion,
            options,
            difficulty: q.difficulty,
            id: q.id,
            isAIGenerated: q.metadata?.aiGenerated || false,
          };
        });
        
        setQuestions(generatedQuestions);
        setQuestionStartTime(Date.now());
        // Reset tracking
        setAnswerChanges({});
        previousSelectionRef.current = null;
      } catch (error) {
        console.error('Error generating questions:', error);
        // Fallback to simple generation
        const generatedQuestions = [];
        for (let i = 0; i < totalQuestions; i++) {
          const correctEmotion = emotions[Math.floor(Math.random() * emotions.length)];
          const wrongEmotions = emotions
            .filter(e => e.name !== correctEmotion.name)
            .sort(() => 0.5 - Math.random())
            .slice(0, 3);
          const options = [correctEmotion, ...wrongEmotions].sort(() => 0.5 - Math.random());
          
          let difficulty: 'easy' | 'medium' | 'hard' = 'easy';
          if (i >= totalQuestions * 0.6) {
            difficulty = 'hard';
          } else if (i >= totalQuestions * 0.3) {
            difficulty = 'medium';
          }
          
          generatedQuestions.push({ 
            emotion: correctEmotion, 
            options,
            difficulty,
            id: `question_${i}_${Date.now()}`,
            isAIGenerated: false,
          });
        }
        setQuestions(generatedQuestions);
        setQuestionStartTime(Date.now());
        setAnswerChanges({});
        previousSelectionRef.current = null;
      }
    };

    generateInitialQuestions();
  }, []);

  useEffect(() => {
    if (questions.length > 0 && currentQuestion < questions.length) {
      const question = questions[currentQuestion];
      
      if (accessibilityMode === 'blind') {
        // Speak the emotion description
        speak(`How does this person sound? ${question.emotion.description}`);
        playEmotionalTone(question.emotion.voiceTone || 'happy');
      } else {
        speak(`How is this character feeling?`);
      }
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

  const playEmotionalTone = (tone: string) => {
    // In a real app, this would play actual audio files with emotional tones
    // For demo, we'll just speak with different rates and pitches
    const emotionalPhrases: Record<string, { phrase: string; rate: number; pitch: number }> = {
      happy: { phrase: 'Yay! This is so much fun!', rate: 1.2, pitch: 1.4 },
      sad: { phrase: 'Oh no... I feel so down...', rate: 0.7, pitch: 0.8 },
      angry: { phrase: 'This makes me so mad!', rate: 1.1, pitch: 0.7 },
      surprised: { phrase: 'Wow! I cannot believe it!', rate: 1.3, pitch: 1.5 },
      scared: { phrase: 'Help! I am so worried!', rate: 1.0, pitch: 1.2 },
      excited: { phrase: 'This is amazing! I love it!', rate: 1.4, pitch: 1.5 },
    };

    const config = emotionalPhrases[tone] || emotionalPhrases.happy;
    
    if ('speechSynthesis' in window && accessibilityMode === 'blind') {
      setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(config.phrase);
        utterance.rate = config.rate;
        utterance.pitch = config.pitch;
        window.speechSynthesis.speak(utterance);
      }, 1000);
    }
  };

  const handleAnswer = (emotionName: string) => {
    if (showFeedback || !questions[currentQuestion]) return;

    // Track answer changes for signal observation
    // If user changes selection before submitting, increment change count
    if (previousSelectionRef.current && previousSelectionRef.current !== emotionName) {
      const currentChanges = answerChanges[currentQuestion] || 0;
      setAnswerChanges({ ...answerChanges, [currentQuestion]: currentChanges + 1 });
    }
    previousSelectionRef.current = emotionName;

    const responseTime = Date.now() - questionStartTime;
    setResponseTimes([...responseTimes, responseTime]);

    const correct = emotionName === questions[currentQuestion].emotion.name;
    setIsCorrect(correct);
    setSelectedEmotion(emotionName);
    setShowFeedback(true);

    if (correct) {
      setScore(score + 1);
      setStars(stars + 1);
      speak('Great job! That is correct!');
    } else {
      speak('Good try! Let us keep going!');
    }

    // Store detailed response for this question
    const question = questions[currentQuestion];
    const numberOfChanges = answerChanges[currentQuestion] || 0;
    const detailedResponse: QuestionResponse = {
      questionId: question.id,
      difficultyLevel: question.difficulty,
      responseTime,
      accuracy: correct,
      numberOfChanges,
      timestamp: new Date(),
    };
    
    const updatedResponses = [...detailedResponses, detailedResponse];
    setDetailedResponses(updatedResponses);

    setTimeout(async () => {
      if (currentQuestion < totalQuestions - 1) {
        // Use AI to generate next question based on performance
        // This adapts the next question based on how the child is performing
        try {
          const questionGen = await import('../../services/questionGenerator');
          
          // Build performance context for AI
          const completedQuestions = updatedResponses.map(r => ({
            questionId: r.questionId,
            difficulty: r.difficultyLevel,
            responseTime: r.responseTime,
            accuracy: r.accuracy,
          }));
          
          const averageAccuracy = completedQuestions.length > 0
            ? completedQuestions.filter((q: any) => q.accuracy).length / completedQuestions.length
            : 1.0;
          
          const averageResponseTime = completedQuestions.length > 0
            ? completedQuestions.reduce((sum: number, q: any) => sum + q.responseTime, 0) / completedQuestions.length
            : 3000;
          
          const context = {
            gameType: 'emotion' as const,
            completedQuestions,
            averageAccuracy,
            averageResponseTime,
          };
          
          // Generate next question using AI (falls back to rule-based if AI unavailable)
          const nextQuestion = await questionGen.generateNextQuestionHybrid(context as any);
          
          if (nextQuestion && nextQuestion.metadata?.aiGenerated) {
            // Convert AI-generated question to emotion game format
            const correctEmotion = emotions.find(e => e.name === nextQuestion.correctAnswer) || emotions[0];
            const wrongEmotions = emotions
              .filter(e => e.name !== correctEmotion.name)
              .sort(() => 0.5 - Math.random())
              .slice(0, 3);
            const options = [correctEmotion, ...wrongEmotions].sort(() => 0.5 - Math.random());
            
            // Update questions array with AI-generated question
            const newQuestions = [...questions];
            if (currentQuestion + 1 < newQuestions.length) {
              newQuestions[currentQuestion + 1] = {
                emotion: correctEmotion,
                options,
                difficulty: nextQuestion.difficulty,
                id: nextQuestion.id,
                isAIGenerated: true,
              };
              setQuestions(newQuestions);
            }
          }
        } catch (error) {
          console.log('AI question generation not available, using pre-generated questions:', error);
        }
        
        setCurrentQuestion(currentQuestion + 1);
        setShowFeedback(false);
        setSelectedEmotion(null);
        setQuestionStartTime(Date.now());
        previousSelectionRef.current = null;
      } else {
        // Game complete - calculate signal observations
        const finalScore = (score + (correct ? 1 : 0)) / totalQuestions * 100;
        
        // Generate anonymized user ID (in production, use proper hashing)
        const anonymizedUserId = `user_${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 9)}`;
        const sessionId = `session_${Date.now()}`;
        
        try {
          // Calculate session signals
          const signals = calculateSessionSignals(anonymizedUserId, sessionId, updatedResponses);
          
          // Detect patterns
          const patterns = detectPatterns(signals);
          
          // Generate observation report (for logging/backend, not displayed to user)
          const observationReport = generateObservationReport(signals, patterns);
          console.log('Session Signal Observations:', observationReport); // Log for backend collection
          
          // Add session with enhanced data
          addSession({
            gameType: 'emotion',
            score: finalScore,
            totalQuestions,
            correctAnswers: score + (correct ? 1 : 0),
            timestamp: new Date(),
            responseTime: [...responseTimes, responseTime],
            difficulty: 'adaptive', // Now using adaptive difficulty
          });
          
          // Store detailed signals (in production, send to backend)
          // This would typically be sent via API to backend for storage
        } catch (error) {
          console.error('Error calculating signal observations:', error);
          // Continue with session completion even if signal calculation fails
          addSession({
            gameType: 'emotion',
            score: finalScore,
            totalQuestions,
            correctAnswers: score + (correct ? 1 : 0),
            timestamp: new Date(),
            responseTime: [...responseTimes, responseTime],
            difficulty: 'adaptive',
          });
        }
        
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
                    ? 'bg-purple-500 w-4 h-4'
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
              <h2 className="text-2xl md:text-3xl text-purple-600 mb-2">
                {accessibilityMode === 'blind' 
                  ? 'How does this person sound?'
                  : 'How is this character feeling?'
                }
              </h2>
              <p className="text-gray-600">Question {currentQuestion + 1} of {totalQuestions}</p>
            </div>

            {/* Emotion display (Normal and Deaf mode) */}
            {accessibilityMode !== 'blind' && (
              <motion.div
                className="mb-12 flex justify-center"
                animate={{ 
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0],
                }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
              >
                <div className="w-48 h-48 md:w-64 md:h-64 bg-white rounded-full shadow-2xl flex items-center justify-center text-9xl md:text-[12rem]">
                  {question.emotion.emoji}
                </div>
              </motion.div>
            )}

            {/* Voice indicator for blind mode */}
            {accessibilityMode === 'blind' && (
              <div className="mb-12 flex justify-center">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="w-48 h-48 md:w-64 md:h-64 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full shadow-2xl flex items-center justify-center"
                >
                  <Volume2 className="w-24 h-24 text-white" />
                </motion.div>
              </div>
            )}

            {/* Options */}
            <div className="grid grid-cols-2 gap-4 md:gap-6">
              {question.options.map((emotion, index) => (
                <motion.button
                  key={emotion.name}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: showFeedback ? 1 : 1.05 }}
                  whileTap={{ scale: showFeedback ? 1 : 0.95 }}
                  onClick={() => handleAnswer(emotion.name)}
                  disabled={showFeedback}
                  className={`
                    p-6 md:p-8 rounded-3xl shadow-xl transition-all
                    ${showFeedback && selectedEmotion === emotion.name
                      ? isCorrect
                        ? 'bg-green-100 border-4 border-green-500'
                        : 'bg-red-100 border-4 border-red-500'
                      : showFeedback && emotion.name === question.emotion.name
                      ? 'bg-green-100 border-4 border-green-500'
                      : 'bg-white hover:bg-purple-50'
                    }
                    ${showFeedback ? 'cursor-not-allowed' : 'cursor-pointer'}
                  `}
                >
                  <div className="text-xl md:text-2xl text-gray-800">{emotion.name}</div>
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
                    <span className="text-4xl">⭐</span>
                    <span>Amazing! You got it!</span>
                    <span className="text-4xl">⭐</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-4xl">💫</span>
                    <span>Good try! Keep going!</span>
                    <span className="text-4xl">💫</span>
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
