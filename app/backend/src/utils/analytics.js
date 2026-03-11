const useragent = require('useragent');
const { getDb } = require('../models/database');

// Simple IP to country lookup (in-memory, basic implementation)
// For production, use maxmind GeoIP2 database
const countryLookup = {
  // This is a simplified version - in production you'd use a GeoIP database
  'CN': 'China',
  'US': 'United States',
  'GB': 'United Kingdom',
  'DE': 'Germany',
  'FR': 'France',
  'JP': 'Japan',
  'KR': 'South Korea',
  'IN': 'India',
  'BR': 'Brazil',
  'RU': 'Russia',
};

function parseUserAgent(uaString) {
  const agent = useragent.parse(uaString);
  const os = agent.os.toJSON();

  let deviceType = 'desktop';
  if (/mobile|android|iphone|ipad/i.test(uaString)) {
    deviceType = 'mobile';
  } else if (/tablet|ipad/i.test(uaString)) {
    deviceType = 'tablet';
  }

  return {
    browser: agent.family,
    browserVersion: agent.toVersionString(),
    os: os.family,
    osVersion: agent.os.toVersionString(),
    deviceType
  };
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.connection.remoteAddress || 'unknown';
}

function extractDomain(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.hostname;
  } catch {
    return null;
  }
}

function recordAnalytics(linkId, req) {
  try {
    const db = getDb();
    const ip = getClientIp(req);
    const ua = parseUserAgent(req.headers['user-agent'] || '');
    const referer = extractDomain(req.headers['referer']);

    // Simple geo lookup (would use MaxMind in production)
    const country = 'Unknown';

    // Insert analytics record
    db.prepare(`
      INSERT INTO analytics (link_id, ip_address, country, referer, user_agent, device_type, browser, os)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(linkId, ip, country, referer, req.headers['user-agent'] || '', ua.deviceType, ua.browser, ua.os);

    // Update link click count
    db.prepare('UPDATE links SET clicks = clicks + 1 WHERE id = ?').run(linkId);
  } catch (error) {
    console.error('Error recording analytics:', error);
  }
}

module.exports = {
  parseUserAgent,
  getClientIp,
  extractDomain,
  recordAnalytics,
  countryLookup
};
