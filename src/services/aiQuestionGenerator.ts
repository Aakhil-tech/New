/**
 * Generative AI Question Generation Service
 * 
 * Uses AI (OpenAI or similar) to dynamically generate adaptive questions
 * based on performance patterns and learning objectives.
 * 
 * IMPORTANT: No medical references or diagnostic language in questions.
 */

import { QuestionPerformance, QuestionGenerationContext, GeneratedQuestion, DifficultyLevel, GameType } from './questionGenerator';

interface AIQuestionRequest {
  gameType: GameType;
  context: QuestionGenerationContext;
  previousQuestions: GeneratedQuestion[];
}

interface AIResponse {
  question: {
    id: string;
    difficulty: DifficultyLevel;
    prompt: string;
    options: string[];
    correctAnswer: string;
    explanation?: string;
  };
  reasoning: string;
}

/**
 * Generate next question using AI based on performance context
 * 
 * This uses generative AI to analyze performance patterns and create
 * the most appropriate next question for the child's learning progression.
 */
export async function generateNextQuestionWithAI(
  context: QuestionGenerationContext,
  previousQuestions: GeneratedQuestion[] = []
): Promise<GeneratedQuestion | null> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  const apiUrl = import.meta.env.VITE_AI_API_URL || 'https://api.openai.com/v1/chat/completions';

  // If no API key, fall back to rule-based generation
  if (!apiKey) {
    console.warn('AI API key not configured. Falling back to rule-based generation.');
    return null;
  }

  try {
    const request: AIQuestionRequest = {
      gameType: context.gameType,
      context,
      previousQuestions: previousQuestions.slice(-5), // Last 5 questions for context
    };

    // Build AI prompt for question generation
    const prompt = buildAIPrompt(request);

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini', // Use cost-effective model
        messages: [
          {
            role: 'system',
            content: `You are an educational question generator for children aged 5-9. 
Generate questions that are:
- Age-appropriate and engaging
- Progressive in difficulty (easy → medium → hard)
- Free of medical or diagnostic language
- Fun and game-like

The child is learning through interactive games. Adapt questions based on their performance.`,
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      throw new Error(`AI API error: ${response.statusText}`);
    }

    const data = await response.json();
    const aiResponse = parseAIResponse(data, context.gameType);

    if (!aiResponse) {
      return null;
    }

    return {
      id: aiResponse.question.id,
      difficulty: aiResponse.question.difficulty,
      prompt: aiResponse.question.prompt,
      options: aiResponse.question.options,
      correctAnswer: aiResponse.question.correctAnswer,
      metadata: {
        aiGenerated: true,
        reasoning: aiResponse.reasoning,
      },
    };
  } catch (error) {
    console.error('Error generating AI question:', error);
    // Fall back to rule-based generation on error
    return null;
  }
}

/**
 * Build AI prompt for question generation
 */
function buildAIPrompt(request: AIQuestionRequest): string {
  const { gameType, context, previousQuestions } = request;

  const gameTypeDescription = {
    emotion: 'emotion recognition game where children identify emotions from emojis or images',
    sound: 'listening game where children follow audio instructions',
    direction: 'spatial reasoning game where children follow directional commands',
  }[gameType];

  const performanceSummary = `
Current Performance:
- Average Accuracy: ${(context.averageAccuracy * 100).toFixed(1)}%
- Average Response Time: ${(context.averageResponseTime / 1000).toFixed(1)}s
- Questions Completed: ${context.completedQuestions.length}

Recent Performance Pattern:
${context.completedQuestions.slice(-3).map((q, i) => 
  `Question ${i + 1}: ${q.difficulty} difficulty, ${q.accuracy ? 'correct' : 'incorrect'}, ${(q.responseTime / 1000).toFixed(1)}s`
).join('\n')}
`;

  const difficultyReasoning = determineDifficultyReasoning(context);

  return `Generate the next question for a ${gameTypeDescription} suitable for children aged 5-9.

${performanceSummary}

Difficulty Analysis: ${difficultyReasoning}

Previous Questions (last ${previousQuestions.length}):
${previousQuestions.map((q, i) => `Q${i + 1}: ${q.difficulty} - ${q.prompt}`).join('\n')}

Requirements:
1. Generate a question appropriate for the recommended difficulty level
2. The question should match the ${gameType} game type
3. Provide 2-4 answer options (including correct answer)
4. Make it engaging and age-appropriate
5. NO medical or diagnostic language
6. For emotion game: Use an emoji as the prompt, text-only options
7. Return as JSON: { "question": { "id": "unique_id", "difficulty": "easy|medium|hard", "prompt": "...", "options": ["...", "..."], "correctAnswer": "..." }, "reasoning": "why this question was chosen" }`;
}

/**
 * Determine difficulty reasoning for AI
 */
function determineDifficultyReasoning(context: QuestionGenerationContext): string {
  const recentQuestions = context.completedQuestions.slice(-3);
  const recentAccuracy = recentQuestions.length > 0
    ? recentQuestions.filter(q => q.accuracy).length / recentQuestions.length
    : context.averageAccuracy;

  if (recentAccuracy >= 0.8 && context.averageResponseTime < 5000) {
    return 'Child is performing well. Recommend increasing difficulty to maintain engagement and challenge.';
  }
  if (recentAccuracy >= 0.6 && recentAccuracy < 0.8) {
    return 'Child is performing adequately. Maintain current difficulty or slightly increase if ready.';
  }
  if (recentAccuracy < 0.6) {
    return 'Child may be struggling. Consider maintaining or reducing difficulty to build confidence.';
  }
  return 'Determine difficulty based on overall progress and engagement.';
}

/**
 * Parse AI response into question format
 */
function parseAIResponse(data: any, gameType: GameType): AIResponse | null {
  try {
    const content = data.choices[0]?.message?.content;
    if (!content) {
      return null;
    }

    // Extract JSON from response (handle markdown code blocks)
    let jsonStr = content.trim();
    if (jsonStr.includes('```json')) {
      jsonStr = jsonStr.split('```json')[1].split('```')[0].trim();
    } else if (jsonStr.includes('```')) {
      jsonStr = jsonStr.split('```')[1].split('```')[0].trim();
    }

    const parsed = JSON.parse(jsonStr);

    // Validate structure
    if (!parsed.question || !parsed.question.prompt || !parsed.question.options || !parsed.question.correctAnswer) {
      return null;
    }

    // Ensure difficulty is valid
    const difficulty = ['easy', 'medium', 'hard'].includes(parsed.question.difficulty)
      ? parsed.question.difficulty
      : 'medium';

    return {
      question: {
        id: parsed.question.id || `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        difficulty: difficulty as DifficultyLevel,
        prompt: parsed.question.prompt,
        options: Array.isArray(parsed.question.options) ? parsed.question.options : [],
        correctAnswer: parsed.question.correctAnswer,
        explanation: parsed.question.explanation,
      },
      reasoning: parsed.reasoning || 'AI-generated based on performance context',
    };
  } catch (error) {
    console.error('Error parsing AI response:', error);
    return null;
  }
}

/**
 * Hybrid approach: Try AI first, fall back to rule-based
 */
export async function generateNextQuestionHybrid(
  context: QuestionGenerationContext,
  previousQuestions: GeneratedQuestion[] = []
): Promise<GeneratedQuestion> {
  // Try AI generation first
  const aiQuestion = await generateNextQuestionWithAI(context, previousQuestions);
  
  if (aiQuestion) {
    return aiQuestion;
  }

  // Fall back to rule-based generation
  const { generateNextQuestion } = await import('./questionGenerator');
  return generateNextQuestion(context);
}