const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();
const { getDb } = require('../models/database');

// Middleware to verify admin API key
function verifyAdmin(req, res, next) {
  const adminKey = process.env.ADMIN_API_KEY;

  if (!adminKey) {
    return next(); // Allow if no admin key set
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.substring(7);
  if (token !== adminKey) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  next();
}

// Get dashboard stats
router.get('/dashboard', verifyAdmin, (req, res) => {
  try {
    const db = getDb();

    const stats = {
      totalLinks: db.prepare('SELECT COUNT(*) as count FROM links').get().count,
      activeLinks: db.prepare('SELECT COUNT(*) as count FROM links WHERE is_active = 1').get().count,
      totalClicks: db.prepare('SELECT SUM(clicks) as total FROM links').get().total || 0,
      totalApiKeys: db.prepare('SELECT COUNT(*) as count FROM api_keys WHERE is_active = 1').get().count,
      clicksToday: db.prepare(`
        SELECT COUNT(*) as count FROM analytics
        WHERE DATE(timestamp) = DATE('now')
      `).get().count,
      topLinks: db.prepare(`
        SELECT short_code, original_url, clicks FROM links
        ORDER BY clicks DESC LIMIT 5
      `).all()
    };

    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Error fetching dashboard:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard' });
  }
});

// Get all API keys
router.get('/api-keys', verifyAdmin, (req, res) => {
  try {
    const db = getDb();
    const keys = db.prepare('SELECT * FROM api_keys ORDER BY created_at DESC').all();
    res.json({ success: true, data: keys });
  } catch (error) {
    console.error('Error fetching API keys:', error);
    res.status(500).json({ error: 'Failed to fetch API keys' });
  }
});

// Create new API key
router.post('/api-keys', verifyAdmin, (req, res) => {
  try {
    const db = getDb();
    const { name, rateLimit } = req.body;

    const apiKey = uuidv4().replace(/-/g, '');

    db.prepare(`
      INSERT INTO api_keys (key, name, rate_limit)
      VALUES (?, ?, ?)
    `).run(apiKey, name || 'Unnamed Key', rateLimit || 1000);

    res.json({
      success: true,
      data: {
        key: apiKey,
        name: name || 'Unnamed Key',
        rateLimit: rateLimit || 1000,
        message: 'Save this key securely. It cannot be retrieved later.'
      }
    });
  } catch (error) {
    console.error('Error creating API key:', error);
    res.status(500).json({ error: 'Failed to create API key' });
  }
});

// Delete API key
router.delete('/api-keys/:id', verifyAdmin, (req, res) => {
  try {
    const db = getDb();
    db.prepare('DELETE FROM api_keys WHERE id = ?').run(req.params.id);
    res.json({ success: true, message: 'API key deleted' });
  } catch (error) {
    console.error('Error deleting API key:', error);
    res.status(500).json({ error: 'Failed to delete API key' });
  }
});

// Get all links (admin view)
router.get('/links', verifyAdmin, (req, res) => {
  try {
    const db = getDb();
    const links = db.prepare(`
      SELECT l.*,
             (SELECT COUNT(*) FROM analytics WHERE link_id = l.id) as analytic_count
      FROM links l
      ORDER BY l.created_at DESC
      LIMIT 100
    `).all();
    res.json({ success: true, data: links });
  } catch (error) {
    console.error('Error fetching links:', error);
    res.status(500).json({ error: 'Failed to fetch links' });
  }
});

// Delete link (admin)
router.delete('/links/:id', verifyAdmin, (req, res) => {
  try {
    const db = getDb();
    db.prepare('DELETE FROM analytics WHERE link_id = ?').run(req.params.id);
    db.prepare('DELETE FROM links WHERE id = ?').run(req.params.id);
    res.json({ success: true, message: 'Link and analytics deleted' });
  } catch (error) {
    console.error('Error deleting link:', error);
    res.status(500).json({ error: 'Failed to delete link' });
  }
});

// Get settings
router.get('/settings', verifyAdmin, (req, res) => {
  try {
    const db = getDb();
    const settings = db.prepare('SELECT * FROM settings').all();
    const settingsObj = {};
    settings.forEach(s => {
      settingsObj[s.key] = s.value;
    });
    res.json({ success: true, data: settingsObj });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// Update setting
router.put('/settings/:key', verifyAdmin, (req, res) => {
  try {
    const db = getDb();
    const { value } = req.body;

    db.prepare(`
      UPDATE settings SET value = ? WHERE key = ?
    `).run(value, req.params.key);

    res.json({ success: true, message: 'Setting updated' });
  } catch (error) {
    console.error('Error updating setting:', error);
    res.status(500).json({ error: 'Failed to update setting' });
  }
});

// Cleanup old analytics
router.post('/cleanup', verifyAdmin, (req, res) => {
  try {
    const db = getDb();
    const { days = 90 } = req.body;

    const result = db.prepare(`
      DELETE FROM analytics
      WHERE timestamp < datetime('now', ? || ' days')
    `).run(`-${days}`);

    res.json({
      success: true,
      message: `Deleted ${result.changes} old analytics records`
    });
  } catch (error) {
    console.error('Error cleaning up:', error);
    res.status(500).json({ error: 'Failed to cleanup' });
  }
});

module.exports = router;
