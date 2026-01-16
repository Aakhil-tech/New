/**
 * Adaptive Question Generation Service
 * 
 * Uses generative AI principles to create questions that adapt based on performance.
 * Questions progress from EASY → MEDIUM → HARD based on accuracy and response time.
 * 
 * IMPORTANT: No medical references or diagnostic language in questions.
 */

export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type GameType = 'emotion' | 'sound' | 'direction';

export interface QuestionPerformance {
  questionId: string;
  difficulty: DifficultyLevel;
  responseTime: number; // milliseconds
  accuracy: boolean;
}

export interface QuestionGenerationContext {
  gameType: GameType;
  completedQuestions: QuestionPerformance[];
  averageAccuracy: number;
  averageResponseTime: number;
}

export interface GeneratedQuestion {
  id: string;
  difficulty: DifficultyLevel;
  prompt: string;
  options: string[];
  correctAnswer: string;
  metadata?: Record<string, any>;
}

/**
 * Determine next difficulty level based on performance
 */
function determineNextDifficulty(context: QuestionGenerationContext): DifficultyLevel {
  const { completedQuestions, averageAccuracy, averageResponseTime } = context;
  
  if (completedQuestions.length === 0) {
    return 'easy'; // Always start with easy
  }

  // Recent performance (last 3 questions)
  const recentQuestions = completedQuestions.slice(-3);
  const recentAccuracy = recentQuestions.length > 0
    ? recentQuestions.filter(q => q.accuracy).length / recentQuestions.length
    : averageAccuracy;

  // Very good performance: increase difficulty
  if (recentAccuracy >= 0.8 && averageResponseTime < 5000) {
    if (completedQuestions.length < 3) return 'easy';
    if (completedQuestions.length < 6) return 'medium';
    return 'hard';
  }

  // Moderate performance: maintain current difficulty
  if (recentAccuracy >= 0.6 && recentAccuracy < 0.8) {
    const currentDifficulty = recentQuestions[recentQuestions.length - 1]?.difficulty || 'easy';
    if (currentDifficulty === 'easy' && completedQuestions.length >= 3) return 'medium';
    if (currentDifficulty === 'medium' && completedQuestions.length >= 6) return 'hard';
    return currentDifficulty;
  }

  // Struggling: maintain or reduce difficulty
  if (recentAccuracy < 0.6) {
    const currentDifficulty = recentQuestions[recentQuestions.length - 1]?.difficulty || 'easy';
    if (currentDifficulty === 'hard' && completedQuestions.length >= 3) return 'medium';
    return currentDifficulty === 'easy' ? 'easy' : currentDifficulty;
  }

  // Default progression
  if (completedQuestions.length < 3) return 'easy';
  if (completedQuestions.length < 7) return 'medium';
  return 'hard';
}

/**
 * Generate Emotion Game Question
 */
function generateEmotionQuestion(
  difficulty: DifficultyLevel,
  usedEmotions: string[] = []
): GeneratedQuestion {
  const emotions = [
    { name: 'Happy', emoji: '😊', description: 'Feeling joyful and smiling' },
    { name: 'Sad', emoji: '😢', description: 'Feeling down and crying' },
    { name: 'Angry', emoji: '😠', description: 'Feeling mad and upset' },
    { name: 'Surprised', emoji: '😲', description: 'Feeling shocked and amazed' },
    { name: 'Scared', emoji: '😨', description: 'Feeling afraid and worried' },
    { name: 'Excited', emoji: '🤩', description: 'Feeling energetic and thrilled' },
  ];

  // Select correct emotion (avoid recently used if possible)
  const availableEmotions = emotions.filter(e => !usedEmotions.includes(e.name));
  const emotionPool = availableEmotions.length >= 1 ? availableEmotions : emotions;
  const correctEmotion = emotionPool[Math.floor(Math.random() * emotionPool.length)];

  // Generate wrong options based on difficulty
  let wrongOptions: typeof emotions = [];
  if (difficulty === 'easy') {
    // Easy: use very different emotions
    wrongOptions = emotions
      .filter(e => e.name !== correctEmotion.name)
      .sort(() => 0.5 - Math.random())
      .slice(0, 2);
  } else if (difficulty === 'medium') {
    // Medium: use moderately similar emotions
    wrongOptions = emotions
      .filter(e => e.name !== correctEmotion.name)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
  } else {
    // Hard: use similar emotions that require more careful observation
    wrongOptions = emotions
      .filter(e => e.name !== correctEmotion.name)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
  }

  const options = [correctEmotion, ...wrongOptions]
    .sort(() => 0.5 - Math.random())
    .map(e => e.name);

  return {
    id: `emotion_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    difficulty,
    prompt: correctEmotion.emoji, // Main emoji as prompt (no text in options)
    options,
    correctAnswer: correctEmotion.name,
    metadata: {
      emotion: correctEmotion,
      usedEmotions: [...usedEmotions, correctEmotion.name],
    },
  };
}

/**
 * Generate Sound Game Question
 */
function generateSoundQuestion(
  difficulty: DifficultyLevel,
  usedInstructions: string[] = []
): GeneratedQuestion {
  const soundTasks = [
    { instruction: 'Clap your hands', correctAnswer: 'Clap', options: ['Clap', 'Wave', 'Jump', 'Spin'] },
    { instruction: 'Touch your nose', correctAnswer: 'Nose', options: ['Nose', 'Ear', 'Eye', 'Mouth'] },
    { instruction: 'Stomp your feet', correctAnswer: 'Stomp', options: ['Stomp', 'Clap', 'Wave', 'Nod'] },
    { instruction: 'Wave hello', correctAnswer: 'Wave', options: ['Wave', 'Point', 'Clap', 'Jump'] },
    { instruction: 'Touch your ears', correctAnswer: 'Ears', options: ['Ears', 'Eyes', 'Nose', 'Hair'] },
    { instruction: 'Nod your head', correctAnswer: 'Nod', options: ['Nod', 'Shake', 'Turn', 'Tilt'] },
    { instruction: 'Point up', correctAnswer: 'Up', options: ['Up', 'Down', 'Left', 'Right'] },
    { instruction: 'Raise your hand', correctAnswer: 'Hand', options: ['Hand', 'Foot', 'Head', 'Arm'] },
  ];

  // Adjust options based on difficulty
  const availableTasks = soundTasks.filter(t => !usedInstructions.includes(t.instruction));
  const taskPool = availableTasks.length >= 1 ? availableTasks : soundTasks;
  const task = taskPool[Math.floor(Math.random() * taskPool.length)];

  // For harder difficulties, can use similar-sounding options
  let options = task.options;
  if (difficulty === 'hard') {
    // Hard: Keep options as-is but may add more similar ones in future
    options = task.options;
  }

  return {
    id: `sound_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    difficulty,
    prompt: task.instruction,
    options,
    correctAnswer: task.correctAnswer,
    metadata: {
      backgroundNoise: difficulty === 'hard' ? 'traffic' : difficulty === 'medium' ? 'classroom' : 'quiet',
      usedInstructions: [...usedInstructions, task.instruction],
    },
  };
}

/**
 * Generate Direction Game Question
 */
function generateDirectionQuestion(
  difficulty: DifficultyLevel
): GeneratedQuestion {
  const directionTasks = [
    { instruction: 'Tap the UP arrow', correctAnswer: 'up', voiceInstruction: 'Swipe up' },
    { instruction: 'Tap the DOWN arrow', correctAnswer: 'down', voiceInstruction: 'Swipe down' },
    { instruction: 'Tap the LEFT arrow', correctAnswer: 'left', voiceInstruction: 'Swipe left' },
    { instruction: 'Tap the RIGHT arrow', correctAnswer: 'right', voiceInstruction: 'Swipe right' },
    { instruction: 'Point to the TOP', correctAnswer: 'up', voiceInstruction: 'Swipe to the top' },
    { instruction: 'Point to the BOTTOM', correctAnswer: 'down', voiceInstruction: 'Swipe to the bottom' },
    { instruction: 'Point to the SIDE (←)', correctAnswer: 'left', voiceInstruction: 'Swipe to the left side' },
    { instruction: 'Point to the SIDE (→)', correctAnswer: 'right', voiceInstruction: 'Swipe to the right side' },
  ];

  // Select task based on difficulty (harder = more complex instructions)
  let taskPool = directionTasks;
  if (difficulty === 'hard') {
    taskPool = directionTasks.filter(t => t.instruction.includes('SIDE') || t.instruction.includes('TOP') || t.instruction.includes('BOTTOM'));
  } else if (difficulty === 'medium') {
    taskPool = directionTasks;
  } else {
    taskPool = directionTasks.filter(t => t.instruction.includes('UP') || t.instruction.includes('DOWN') || t.instruction.includes('LEFT') || t.instruction.includes('RIGHT'));
  }

  const task = taskPool[Math.floor(Math.random() * taskPool.length)];

  return {
    id: `direction_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    difficulty,
    prompt: task.instruction,
    options: ['up', 'down', 'left', 'right'],
    correctAnswer: task.correctAnswer,
    metadata: {
      voiceInstruction: task.voiceInstruction,
    },
  };
}

/**
 * Generate next question based on context
 * 
 * This function adaptively generates questions based on performance:
 * - Starts with easy questions
 * - Progresses to medium/hard based on accuracy and response time
 * - Adjusts difficulty dynamically
 */
export function generateNextQuestion(context: QuestionGenerationContext): GeneratedQuestion {
  const difficulty = determineNextDifficulty(context);

  switch (context.gameType) {
    case 'emotion': {
      const usedEmotions = context.completedQuestions
        .slice(-6)
        .map(q => q.questionId)
        .filter(id => id.startsWith('emotion'))
        .slice(0, 3); // Track last 3 used emotions for variety
      return generateEmotionQuestion(difficulty, usedEmotions as string[]);
    }
    case 'sound': {
      const usedInstructions = context.completedQuestions
        .slice(-8)
        .map(q => q.questionId)
        .filter(id => id.startsWith('sound'))
        .slice(0, 4); // Track last 4 used instructions
      return generateSoundQuestion(difficulty, usedInstructions as string[]);
    }
    case 'direction': {
      return generateDirectionQuestion(difficulty);
    }
    default:
      throw new Error(`Unsupported game type: ${context.gameType}`);
  }
}

/**
 * Export AI hybrid generator for dynamic question generation
 */
export async function generateNextQuestionHybrid(
  context: QuestionGenerationContext
): Promise<GeneratedQuestion> {
  // Try AI generation first if available
  try {
    const { generateNextQuestionWithAI } = await import('./aiQuestionGenerator');
    const aiQuestion = await generateNextQuestionWithAI(context, []);
    if (aiQuestion) {
      return aiQuestion;
    }
  } catch (error) {
    console.log('AI generation not available, using rule-based generation');
  }
  
  // Fall back to rule-based generation
  return generateNextQuestion(context);
}

/**
 * Generate a batch of questions (for initial setup)
 */
export function generateQuestionBatch(
  gameType: GameType,
  count: number = 10
): GeneratedQuestion[] {
  const questions: GeneratedQuestion[] = [];
  const context: QuestionGenerationContext = {
    gameType,
    completedQuestions: [],
    averageAccuracy: 1.0,
    averageResponseTime: 3000,
  };

  for (let i = 0; i < count; i++) {
    const question = generateNextQuestion(context);
    questions.push(question);
    
    // Simulate perfect performance to allow progression
    context.completedQuestions.push({
      questionId: question.id,
      difficulty: question.difficulty,
      responseTime: 3000,
      accuracy: true,
    });
    
    // Update context averages
    context.averageAccuracy = context.completedQuestions
      .filter(q => q.accuracy).length / context.completedQuestions.length;
    context.averageResponseTime = context.completedQuestions
      .reduce((sum, q) => sum + q.responseTime, 0) / context.completedQuestions.length;
  }

  return questions;
}