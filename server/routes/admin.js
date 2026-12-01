import { Router } from 'express';
import { resetDatabase, getSnapshot } from '../db.js';
import { requireRole } from '../auth.js';
import { broadcast } from '../events.js';

const router = Router();

router.post('/reset-demo', requireRole(['ADMIN_COMMISSIONER']), (req, res) => {
  try {
    resetDatabase();
    const snapshot = getSnapshot();
    broadcast('state.reset', { snapshot });
    res.json({
      success: true,
      message: 'Demo dataset cleanly reset to initial 4-Ward Raigarh pilot baseline.',
      snapshot
    });
  } catch (err) {
    console.error('Failed to reset demo data:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
