const express = require('express');
const { getDb } = require('../models/database');
const { recordAnalytics } = require('../utils/analytics');
const router = express.Router();

// Redirect short link to original URL
router.get('/:shortCode', async (req, res) => {
  try {
    const db = getDb();
    const { shortCode } = req.params;

    // Find the link
    const link = db.prepare('SELECT * FROM links WHERE short_code = ?').get(shortCode);

    if (!link) {
      // Check for custom domain
      const host = req.get('host');
      const customLink = db.prepare(`
        SELECT * FROM links WHERE custom_domain = ? AND short_code = ?
      `).get(host, shortCode);

      if (!customLink) {
        return res.status(404).send(`
          <!DOCTYPE html>
          <html>
            <head><title>Link Not Found - ShortLink Pro</title></head>
            <body style="font-family:system-ui,-apple-system,sans-serif;text-align:center;padding:50px;">
              <h1>🔗 Link Not Found</h1>
              <p>The short link you're looking for doesn't exist.</p>
              <a href="/" style="color:#0070f3;">Go to Homepage</a>
            </body>
          </html>
        `);
      }

      // Record analytics and redirect for custom domain link
      recordAnalytics(customLink.id, req);
      return res.redirect(customLink.original_url);
    }

    // Check if link is active
    if (!link.is_active) {
      return res.status(410).send(`
        <!DOCTYPE html>
        <html>
          <head><title>Link Expired - ShortLink Pro</title></head>
          <body style="font-family:system-ui,-apple-system,sans-serif;text-align:center;padding:50px;">
            <h1>⚠️ Link Expired</h1>
            <p>This short link is no longer active.</p>
            <a href="/" style="color:#0070f3;">Go to Homepage</a>
          </body>
        </html>
      `);
    }

    // Check if link has expired
    if (link.expires_at && new Date(link.expires_at) < new Date()) {
      db.prepare('UPDATE links SET is_active = 0 WHERE id = ?').run(link.id);
      return res.status(410).send(`
        <!DOCTYPE html>
        <html>
          <head><title>Link Expired - ShortLink Pro</title></head>
          <body style="font-family:system-ui,-apple-system,sans-serif;text-align:center;padding:50px;">
            <h1>⚠️ Link Expired</h1>
            <p>This short link has passed its expiration date.</p>
            <a href="/" style="color:#0070f3;">Go to Homepage</a>
          </body>
        </html>
      `);
    }

    // Record analytics
    recordAnalytics(link.id, req);

    // Redirect to original URL
    res.redirect(link.original_url);
  } catch (error) {
    console.error('Redirect error:', error);
    res.status(500).send('Redirect failed');
  }
});

module.exports = router;
