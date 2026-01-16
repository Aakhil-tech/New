import { Router, Request, Response } from 'express';
import { dataStore } from '../models/DataStore';
import { SessionSignals, QuestionResponse } from '../types';

const router = Router();

/**
 * Store detailed signal observations for a session
 * 
 * This endpoint stores anonymized signal observation data
 * No personal identifying information is stored.
 */
router.post('/session/:sessionId', (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const { 
      anonymizedUserId,
      responses,
      patterns,
    } = req.body;

    if (!anonymizedUserId || !responses || !Array.isArray(responses)) {
      return res.status(400).json({ error: 'Missing required fields: anonymizedUserId, responses' });
    }

    // Get the session to attach signals to
    const session = dataStore.getSession(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Calculate signals from responses
    const signals: SessionSignals = {
      anonymizedUserId,
      sessionId,
      averageResponseTime: calculateAverageResponseTime(responses),
      responseTimeVariability: calculateResponseTimeVariability(responses),
      overallAccuracy: calculateOverallAccuracy(responses),
      accuracyByDifficulty: calculateAccuracyByDifficulty(responses),
      averageChangesPerQuestion: calculateAverageChanges(responses),
      patterns: patterns || [],
    };

    // Update session with signals (in a production system, you might store this separately)
    const updatedSession = {
      ...session,
      signals,
      questionResponses: responses as QuestionResponse[],
    };

    // In production, you would update the session in the database
    // For now, we'll just return the signals
    res.status(201).json({
      success: true,
      sessionId,
      signals,
    });
  } catch (error) {
    console.error('Error storing signal observations:', error);
    res.status(500).json({ error: 'Failed to store signal observations' });
  }
});

/**
 * Get signal observations for a session
 */
router.get('/session/:sessionId', (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const session = dataStore.getSession(sessionId);
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json({
      sessionId,
      signals: session.signals || null,
      questionResponses: session.questionResponses || [],
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch signal observations' });
  }
});

// Helper functions to calculate signals
function calculateAverageResponseTime(responses: QuestionResponse[]): number {
  if (responses.length === 0) return 0;
  const sum = responses.reduce((acc, r) => acc + r.responseTime, 0);
  return Math.round(sum / responses.length);
}

function calculateResponseTimeVariability(responses: QuestionResponse[]): number {
  if (responses.length === 0) return 0;
  const avg = calculateAverageResponseTime(responses);
  const variance = responses.reduce((acc, r) => {
    const diff = r.responseTime - avg;
    return acc + (diff * diff);
  }, 0) / responses.length;
  return Math.round(Math.sqrt(variance));
}

function calculateOverallAccuracy(responses: QuestionResponse[]): number {
  if (responses.length === 0) return 0;
  const correctCount = responses.filter(r => r.accuracy).length;
  return Math.round((correctCount / responses.length) * 100 * 100) / 100;
}

function calculateAccuracyByDifficulty(responses: QuestionResponse[]): {
  easy: number;
  medium: number;
  hard: number;
} {
  const byDifficulty = {
    easy: responses.filter(r => r.difficultyLevel === 'easy'),
    medium: responses.filter(r => r.difficultyLevel === 'medium'),
    hard: responses.filter(r => r.difficultyLevel === 'hard'),
  };

  return {
    easy: calculateAccuracy(byDifficulty.easy),
    medium: calculateAccuracy(byDifficulty.medium),
    hard: calculateAccuracy(byDifficulty.hard),
  };
}

function calculateAccuracy(responses: QuestionResponse[]): number {
  if (responses.length === 0) return 0;
  const correctCount = responses.filter(r => r.accuracy).length;
  return Math.round((correctCount / responses.length) * 100 * 100) / 100;
}

function calculateAverageChanges(responses: QuestionResponse[]): number {
  if (responses.length === 0) return 0;
  const sum = responses.reduce((acc, r) => acc + r.numberOfChanges, 0);
  return Math.round((sum / responses.length) * 100) / 100;
}

export default router;