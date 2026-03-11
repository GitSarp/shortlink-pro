const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();
const { getDb } = require('../models/database');

// Generate short code
function generateShortCode(length = 6) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Create short link
router.post('/', (req, res) => {
  try {
    const { url, customCode, apiKey, expiresAt, title } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    // Validate URL
    let originalUrl = url;
    if (!/^https?:\/\//i.test(url)) {
      originalUrl = 'https://' + url;
    }

    const db = getDb();
    let shortCode = customCode || generateShortCode();

    // Check if custom code is available
    if (customCode) {
      const existing = db.prepare('SELECT id FROM links WHERE short_code = ?').get(customCode);
      if (existing) {
        return res.status(400).json({ error: 'Custom code already exists' });
      }
    }

    // Insert link
    const stmt = db.prepare(`
      INSERT INTO links (short_code, original_url, title, api_key, expires_at)
      VALUES (?, ?, ?, ?, ?)
    `);

    stmt.run(shortCode, originalUrl, title || null, apiKey || null, expiresAt || null);

    const baseUrl = process.env.BASE_URL || req.get('host');

    res.json({
      success: true,
      data: {
        id: db.prepare('SELECT last_insert_rowid() as id').get().id,
        shortCode,
        shortUrl: `${baseUrl}/${shortCode}`,
        originalUrl,
        title: title || null,
        createdAt: new Date().toISOString(),
        expiresAt: expiresAt || null
      }
    });
  } catch (error) {
    console.error('Error creating link:', error);
    res.status(500).json({ error: 'Failed to create link' });
  }
});

// Get all links (with pagination)
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const apiKey = req.query.apiKey;

    let query = 'SELECT * FROM links';
    let countQuery = 'SELECT COUNT(*) as total FROM links';

    if (apiKey) {
      query += ' WHERE api_key = ?';
      countQuery += ' WHERE api_key = ?';
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';

    const links = apiKey
      ? db.prepare(query).all(apiKey, limit, offset)
      : db.prepare(query).all(limit, offset);

    const total = apiKey
      ? db.prepare(countQuery).get(apiKey).total
      : db.prepare(countQuery).get().total;

    const baseUrl = process.env.BASE_URL || req.get('host');

    res.json({
      success: true,
      data: links.map(link => ({
        ...link,
        shortUrl: `${baseUrl}/${link.short_code}`,
        clicks: link.clicks
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching links:', error);
    res.status(500).json({ error: 'Failed to fetch links' });
  }
});

// Get single link
router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const link = db.prepare('SELECT * FROM links WHERE id = ?').get(req.params.id);

    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    const baseUrl = process.env.BASE_URL || req.get('host');

    res.json({
      success: true,
      data: {
        ...link,
        shortUrl: `${baseUrl}/${link.short_code}`
      }
    });
  } catch (error) {
    console.error('Error fetching link:', error);
    res.status(500).json({ error: 'Failed to fetch link' });
  }
});

// Update link
router.put('/:id', (req, res) => {
  try {
    const db = getDb();
    const { url, title, isActive, expiresAt } = req.body;
    const link = db.prepare('SELECT * FROM links WHERE id = ?').get(req.params.id);

    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    const stmt = db.prepare(`
      UPDATE links
      SET original_url = COALESCE(?, original_url),
          title = COALESCE(?, title),
          is_active = COALESCE(?, is_active),
          expires_at = COALESCE(?, expires_at),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    stmt.run(url || null, title || null, isActive !== undefined ? (isActive ? 1 : 0) : null, expiresAt || null, req.params.id);

    res.json({ success: true, message: 'Link updated successfully' });
  } catch (error) {
    console.error('Error updating link:', error);
    res.status(500).json({ error: 'Failed to update link' });
  }
});

// Delete link
router.delete('/:id', (req, res) => {
  try {
    const db = getDb();
    const link = db.prepare('SELECT * FROM links WHERE id = ?').get(req.params.id);

    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    db.prepare('DELETE FROM links WHERE id = ?').run(req.params.id);

    res.json({ success: true, message: 'Link deleted successfully' });
  } catch (error) {
    console.error('Error deleting link:', error);
    res.status(500).json({ error: 'Failed to delete link' });
  }
});

// Bulk create links
router.post('/bulk', (req, res) => {
  try {
    const { urls, apiKey } = req.body;

    if (!Array.isArray(urls) || urls.length === 0) {
      return res.status(400).json({ error: 'URLs array is required' });
    }

    const db = getDb();
    const baseUrl = process.env.BASE_URL || req.get('host');
    const results = [];

    const insertStmt = db.prepare(`
      INSERT INTO links (short_code, original_url, api_key)
      VALUES (?, ?, ?)
    `);

    db.transaction(() => {
      for (const url of urls) {
        const shortCode = generateShortCode();
        let originalUrl = url;
        if (!/^https?:\/\//i.test(url)) {
          originalUrl = 'https://' + url;
        }
        insertStmt.run(shortCode, originalUrl, apiKey || null);
        results.push({
          originalUrl,
          shortCode,
          shortUrl: `${baseUrl}/${shortCode}`
        });
      }
    })();

    res.json({
      success: true,
      data: results,
      count: results.length
    });
  } catch (error) {
    console.error('Error bulk creating links:', error);
    res.status(500).json({ error: 'Failed to create links' });
  }
});

module.exports = router;
