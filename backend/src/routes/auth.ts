import { Router, Request, Response } from 'express';
import { dataStore } from '../models/DataStore';

const router = Router();

// Verify PIN
router.post('/verify', (req: Request, res: Response) => {
  try {
    const { profileId, pin } = req.body;

    if (!profileId || !pin) {
      return res.status(400).json({ error: 'Missing profileId or pin' });
    }

    const isValid = dataStore.verifyPin(profileId, pin);
    res.json({ valid: isValid });
  } catch (error) {
    res.status(500).json({ error: 'Failed to verify PIN' });
  }
});

// Set or update PIN
router.post('/pin', (req: Request, res: Response) => {
  try {
    const { profileId, pin } = req.body;

    if (!profileId || !pin) {
      return res.status(400).json({ error: 'Missing profileId or pin' });
    }

    const auth = dataStore.createOrUpdateAuth(profileId, pin);
    res.json({ message: 'PIN saved successfully', profileId: auth.profileId });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save PIN' });
  }
});

export default router;
