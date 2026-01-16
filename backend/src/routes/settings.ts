import { Router, Request, Response } from 'express';
import { dataStore } from '../models/DataStore';
import { GameSettings } from '../types';

const router = Router();

// Get settings for a profile
router.get('/:profileId', (req: Request, res: Response) => {
  try {
    const settings = dataStore.getSettings(req.params.profileId);
    if (!settings) {
      return res.status(404).json({ error: 'Settings not found' });
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// Create or update settings
router.post('/:profileId', (req: Request, res: Response) => {
  try {
    const {
      nvldEnabled,
      apdEnabled,
      lpdEnabled,
      dailySessionLimit,
      sessionDuration,
    } = req.body;

    if (
      nvldEnabled === undefined ||
      apdEnabled === undefined ||
      lpdEnabled === undefined ||
      dailySessionLimit === undefined ||
      sessionDuration === undefined
    ) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const settings = dataStore.createOrUpdateSettings(req.params.profileId, {
      nvldEnabled: Boolean(nvldEnabled),
      apdEnabled: Boolean(apdEnabled),
      lpdEnabled: Boolean(lpdEnabled),
      dailySessionLimit: Number(dailySessionLimit),
      sessionDuration: Number(sessionDuration),
    });

    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save settings' });
  }
});

// Update settings (partial update)
router.put('/:profileId', (req: Request, res: Response) => {
  try {
    const existing = dataStore.getSettings(req.params.profileId);
    if (!existing) {
      return res.status(404).json({ error: 'Settings not found' });
    }

    const updates: Partial<GameSettings> = {};
    if (req.body.nvldEnabled !== undefined) updates.nvldEnabled = Boolean(req.body.nvldEnabled);
    if (req.body.apdEnabled !== undefined) updates.apdEnabled = Boolean(req.body.apdEnabled);
    if (req.body.lpdEnabled !== undefined) updates.lpdEnabled = Boolean(req.body.lpdEnabled);
    if (req.body.dailySessionLimit !== undefined) updates.dailySessionLimit = Number(req.body.dailySessionLimit);
    if (req.body.sessionDuration !== undefined) updates.sessionDuration = Number(req.body.sessionDuration);

    const settings = dataStore.createOrUpdateSettings(req.params.profileId, {
      ...existing,
      ...updates,
    } as any);

    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

export default router;
