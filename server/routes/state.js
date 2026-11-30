import { Router } from 'express';
import { getSnapshot } from '../db.js';

const router = Router();

router.get('/', (req, res) => {
  try {
    const data = getSnapshot();
    res.json(data);
  } catch (error) {
    console.error('Error getting state snapshot:', error);
    res.status(500).json({ error: 'Failed to retrieve state snapshot' });
  }
});

export default router;
