const express = require('express');
const QRCode = require('qrcode');
const router = express.Router();

// Generate QR code
router.post('/generate', async (req, res) => {
  try {
    const { url, size = 300, color = '#000000', bgColor = '#ffffff', margin = 1, format = 'png' } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    const qrOptions = {
      width: size,
      margin: margin,
      color: {
        dark: color,
        light: bgColor
      }
    };

    let qrData;
    if (format === 'svg') {
      qrData = await QRCode.toString(url, { ...qrOptions, type: 'svg' });
      res.set('Content-Type', 'image/svg+xml');
      res.send(qrData);
    } else {
      qrData = await QRCode.toBuffer(url, { ...qrOptions, type: 'png' });
      res.set('Content-Type', 'image/png');
      res.send(qrData);
    }
  } catch (error) {
    console.error('Error generating QR code:', error);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

// Generate QR code as base64
router.post('/generate-base64', async (req, res) => {
  try {
    const { url, size = 300, color = '#000000', bgColor = '#ffffff', margin = 1 } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    const qrData = await QRCode.toDataURL(url, {
      width: size,
      margin: margin,
      color: {
        dark: color,
        light: bgColor
      }
    });

    res.json({
      success: true,
      data: qrData
    });
  } catch (error) {
    console.error('Error generating QR code:', error);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

// Generate QR code for existing link
router.post('/link/:shortCode', async (req, res) => {
  try {
    const { getDb } = require('../models/database');
    const db = getDb();
    const link = db.prepare('SELECT * FROM links WHERE short_code = ?').get(req.params.shortCode);

    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    const { size = 300, color = '#000000', bgColor = '#ffffff', margin = 1, format = 'png' } = req.body;

    const qrOptions = {
      width: size,
      margin: margin,
      color: {
        dark: color,
        light: bgColor
      }
    };

    let qrData;
    if (format === 'svg') {
      qrData = await QRCode.toString(link.original_url, { ...qrOptions, type: 'svg' });
      res.set('Content-Type', 'image/svg+xml');
      res.send(qrData);
    } else {
      qrData = await QRCode.toBuffer(link.original_url, { ...qrOptions, type: 'png' });
      res.set('Content-Type', 'image/png');
      res.send(qrData);
    }
  } catch (error) {
    console.error('Error generating QR code:', error);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

module.exports = router;
