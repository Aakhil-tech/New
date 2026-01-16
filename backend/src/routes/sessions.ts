import { Router, Request, Response } from 'express';
import { dataStore } from '../models/DataStore';
import { SessionData } from '../types';

const router = Router();

// Get all sessions (optionally filtered by profileId)
router.get('/', (req: Request, res: Response) => {
  try {
    const { profileId } = req.query;
    
    if (profileId) {
      const sessions = dataStore.getSessionsByProfile(profileId as string);
      return res.json(sessions);
    }
    
    const sessions = dataStore.getAllSessions();
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

// Get a specific session by ID
router.get('/:id', (req: Request, res: Response) => {
  try {
    const session = dataStore.getSession(req.params.id);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    res.json(session);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch session' });
  }
});

// Create a new session
router.post('/', (req: Request, res: Response) => {
  try {
    const {
      profileId,
      gameType,
      score,
      totalQuestions,
      correctAnswers,
      timestamp,
      responseTime,
      difficulty,
      questionResponses, // Detailed per-question metrics
      signals, // Signal observation data
    } = req.body;

    if (!profileId || !gameType || score === undefined || !totalQuestions || !correctAnswers) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Generate anonymized user ID if not provided
    const anonymizedUserId = req.body.anonymizedUserId || `user_${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 9)}`;

    const session = dataStore.createSession({
      profileId,
      gameType,
      score: Number(score),
      totalQuestions: Number(totalQuestions),
      correctAnswers: Number(correctAnswers),
      timestamp: timestamp || new Date().toISOString(),
      responseTime: responseTime || [],
      difficulty: difficulty || 'medium',
      questionResponses: questionResponses || [],
      signals: signals ? {
        ...signals,
        anonymizedUserId,
      } : undefined,
    });

    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create session' });
  }
});

// Get sessions for a specific profile
router.get('/profile/:profileId', (req: Request, res: Response) => {
  try {
    const sessions = dataStore.getSessionsByProfile(req.params.profileId);
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

export default router;
