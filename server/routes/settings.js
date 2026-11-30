import { Router } from 'express';
import { queryAll, queryOne, execute } from '../db.js';
import { requireRole } from '../auth.js';

const router = Router();

// GET all settings
router.get('/', (req, res) => {
  try {
    const settingsRows = queryAll('SELECT * FROM system_settings');
    const settings = {};
    for (const r of settingsRows) {
      try {
        settings[r.key] = JSON.parse(r.value);
      } catch {
        settings[r.key] = r.value;
      }
    }

    const wards = queryAll('SELECT * FROM wards ORDER BY id ASC').map(w => ({
      id: w.id,
      name: w.name,
      code: w.code,
      councillor: w.councillor,
      population: w.population,
      areaSqKm: w.area_sq_km,
      healthScore: w.health_score,
      color: w.color,
      baselineAvgResolutionDays: w.baseline_resolution_days || 15,
      monthlyBudgetInr: w.monthly_budget_inr || 3500000
    }));

    const categories = queryAll('SELECT * FROM categories ORDER BY id ASC').map(c => ({
      id: c.id,
      name: c.name,
      defaultSlaHours: c.default_sla_hours,
      approvalCostThreshold: c.approval_cost_threshold,
      icon: c.icon
    }));

    res.json({ settings, wards, categories });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH settings
router.patch('/', requireRole(['ADMIN_COMMISSIONER']), (req, res) => {
  try {
    const updates = req.body;
    for (const [key, value] of Object.entries(updates)) {
      const valStr = typeof value === 'object' ? JSON.stringify(value) : String(value);
      execute('INSERT OR REPLACE INTO system_settings (key, value) VALUES (?, ?)', [key, valStr]);
    }
    res.json({ success: true, updated: updates });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH ward
router.patch('/wards/:id', requireRole(['ADMIN_COMMISSIONER', 'TOWN_PLANNER']), (req, res) => {
  try {
    const { id } = req.params;
    const { name, councillor, population, baselineAvgResolutionDays, monthlyBudgetInr } = req.body;

    const existing = queryOne('SELECT * FROM wards WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Ward not found' });

    execute(`
      UPDATE wards
      SET name = COALESCE(?, name),
          councillor = COALESCE(?, councillor),
          population = COALESCE(?, population),
          baseline_resolution_days = COALESCE(?, baseline_resolution_days),
          monthly_budget_inr = COALESCE(?, monthly_budget_inr)
      WHERE id = ?
    `, [
      name || null,
      councillor || null,
      population !== undefined ? Number(population) : null,
      baselineAvgResolutionDays !== undefined ? Number(baselineAvgResolutionDays) : null,
      monthlyBudgetInr !== undefined ? Number(monthlyBudgetInr) : null,
      id
    ]);

    res.json({ success: true, wardId: id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH category
router.patch('/categories/:id', requireRole(['ADMIN_COMMISSIONER']), (req, res) => {
  try {
    const { id } = req.params;
    const { defaultSlaHours, approvalCostThreshold } = req.body;

    execute(`
      UPDATE categories
      SET default_sla_hours = COALESCE(?, default_sla_hours),
          approval_cost_threshold = COALESCE(?, approval_cost_threshold)
      WHERE id = ?
    `, [
      defaultSlaHours !== undefined ? Number(defaultSlaHours) : null,
      approvalCostThreshold !== undefined ? Number(approvalCostThreshold) : null,
      id
    ]);

    res.json({ success: true, categoryId: id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
