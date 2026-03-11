const express = require('express');
const router = express.Router();
const { getDb } = require('../models/database');

// Get link analytics summary
router.get('/links/:linkId', (req, res) => {
  try {
    const db = getDb();
    const linkId = req.params.linkId;

    // Get link info
    const link = db.prepare('SELECT * FROM links WHERE id = ?').get(linkId);
    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    // Total clicks
    const totalClicks = db.prepare(`
      SELECT COUNT(*) as count FROM analytics WHERE link_id = ?
    `).get(linkId).count;

    // Clicks by date (last 30 days)
    const clicksByDate = db.prepare(`
      SELECT DATE(timestamp) as date, COUNT(*) as clicks
      FROM analytics
      WHERE link_id = ? AND timestamp >= datetime('now', '-30 days')
      GROUP BY DATE(timestamp)
      ORDER BY date DESC
    `).all(linkId);

    // Top referers
    const topReferers = db.prepare(`
      SELECT referer, COUNT(*) as clicks
      FROM analytics
      WHERE link_id = ? AND referer IS NOT NULL AND referer != ''
      GROUP BY referer
      ORDER BY clicks DESC
      LIMIT 10
    `).all(linkId);

    // Top countries
    const topCountries = db.prepare(`
      SELECT country, COUNT(*) as clicks
      FROM analytics
      WHERE link_id = ? AND country IS NOT NULL
      GROUP BY country
      ORDER BY clicks DESC
      LIMIT 10
    `).all(linkId);

    // Device types
    const deviceTypes = db.prepare(`
      SELECT device_type, COUNT(*) as clicks
      FROM analytics
      WHERE link_id = ? AND device_type IS NOT NULL
      GROUP BY device_type
    `).all(linkId);

    // Browser stats
    const browsers = db.prepare(`
      SELECT browser, COUNT(*) as clicks
      FROM analytics
      WHERE link_id = ? AND browser IS NOT NULL
      GROUP BY browser
      ORDER BY clicks DESC
      LIMIT 10
    `).all(linkId);

    // OS stats
    const osStats = db.prepare(`
      SELECT os, COUNT(*) as clicks
      FROM analytics
      WHERE link_id = ? AND os IS NOT NULL
      GROUP BY os
      ORDER BY clicks DESC
      LIMIT 10
    `).all(linkId);

    // Unique visitors (by IP, last 7 days)
    const uniqueVisitors = db.prepare(`
      SELECT COUNT(DISTINCT ip_address) as count
      FROM analytics
      WHERE link_id = ? AND timestamp >= datetime('now', '-7 days')
    `).get(linkId).count;

    res.json({
      success: true,
      data: {
        link: {
          id: link.id,
          shortCode: link.short_code,
          originalUrl: link.original_url,
          title: link.title,
          totalClicks: link.clicks,
          createdAt: link.created_at
        },
        summary: {
          totalClicks,
          uniqueVisitors,
          avgClicksPerDay: (totalClicks / 30).toFixed(2)
        },
        clicksByDate,
        topReferers,
        topCountries,
        deviceTypes,
        browsers,
        osStats
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// Get recent clicks
router.get('/links/:linkId/clicks', (req, res) => {
  try {
    const db = getDb();
    const linkId = req.params.linkId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;

    const clicks = db.prepare(`
      SELECT * FROM analytics
      WHERE link_id = ?
      ORDER BY timestamp DESC
      LIMIT ? OFFSET ?
    `).all(linkId, limit, offset);

    const total = db.prepare(`
      SELECT COUNT(*) as count FROM analytics WHERE link_id = ?
    `).get(linkId).count;

    res.json({
      success: true,
      data: clicks.map(click => ({
        id: click.id,
        timestamp: click.timestamp,
        country: click.country,
        city: click.city,
        referer: click.referer,
        deviceType: click.device_type,
        browser: click.browser,
        os: click.os
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching clicks:', error);
    res.status(500).json({ error: 'Failed to fetch clicks' });
  }
});

// Get overall stats (admin)
router.get('/overview', (req, res) => {
  try {
    const db = getDb();

    const totalLinks = db.prepare('SELECT COUNT(*) as count FROM links').get().count;
    const totalClicks = db.prepare('SELECT SUM(clicks) as total FROM links').get().total || 0;
    const activeLinks = db.prepare('SELECT COUNT(*) as count FROM links WHERE is_active = 1').get().count;
    const totalAnalytics = db.prepare('SELECT COUNT(*) as count FROM analytics').get().count;

    // Clicks in last 24 hours
    const clicksLast24h = db.prepare(`
      SELECT COUNT(*) as count FROM analytics
      WHERE timestamp >= datetime('now', '-24 hours')
    `).get().count;

    // Top links by clicks
    const topLinks = db.prepare(`
      SELECT l.short_code, l.original_url, l.title, l.clicks
      FROM links l
      ORDER BY l.clicks DESC
      LIMIT 10
    `).all();

    res.json({
      success: true,
      data: {
        totalLinks,
        activeLinks,
        totalClicks,
        clicksLast24h,
        totalAnalytics,
        topLinks
      }
    });
  } catch (error) {
    console.error('Error fetching overview:', error);
    res.status(500).json({ error: 'Failed to fetch overview' });
  }
});

module.exports = router;
