import { Router, Request, Response } from 'express';
import { dataStore } from '../models/DataStore';
import { ChildProfile } from '../types';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// Get all profiles
router.get('/', (req: Request, res: Response) => {
  try {
    const profiles = dataStore.getAllProfiles();
    res.json(profiles);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profiles' });
  }
});

// Get a specific profile by ID
router.get('/:id', (req: Request, res: Response) => {
  try {
    const profile = dataStore.getProfile(req.params.id);
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Create a new profile
router.post('/', (req: Request, res: Response) => {
  try {
    const { name, age, accessibilityMode, language } = req.body;

    if (!name || !age || !accessibilityMode || !language) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const profile = dataStore.createProfile({
      name,
      age: Number(age),
      accessibilityMode,
      language,
    });

    res.status(201).json(profile);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create profile' });
  }
});

// Update a profile
router.put('/:id', (req: Request, res: Response) => {
  try {
    const { name, age, accessibilityMode, language } = req.body;
    const updates: Partial<ChildProfile> = {};

    if (name !== undefined) updates.name = name;
    if (age !== undefined) updates.age = Number(age);
    if (accessibilityMode !== undefined) updates.accessibilityMode = accessibilityMode;
    if (language !== undefined) updates.language = language;

    const updated = dataStore.updateProfile(req.params.id, updates);
    if (!updated) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Delete a profile
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const deleted = dataStore.deleteProfile(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    res.json({ message: 'Profile deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete profile' });
  }
});

export default router;
