const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();
const { getDb } = require('../models/database');

// 生成订单号
function generateOrderId() {
  return 'PAY' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();
}

// 创建支付订单
router.post('/create', (req, res) => {
  try {
    const { amount, channel, email } = req.body;

    // channel: 'alipay' (支付宝) 或 'wechat' (微信)
    if (!amount || !channel) {
      return res.status(400).json({ error: '金额和支付方式为必填项' });
    }

    if (!['alipay', 'wechat'].includes(channel)) {
      return res.status(400).json({ error: '不支持的支付方式' });
    }

    const db = getDb();
    const orderId = generateOrderId();

    // 模拟生成支付二维码（实际项目需要调用支付宝/微信 API）
    // 这里使用一个模拟的二维码数据
    const qrCodeData = `mock_${channel}_qr_${orderId}`;

    // 订单 30 分钟后过期
    const expiredAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    db.prepare(`
      INSERT INTO payments (order_id, user_email, amount, channel, qr_code, expired_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(orderId, email || null, amount, channel, qrCodeData, expiredAt);

    res.json({
      success: true,
      data: {
        orderId,
        amount,
        channel,
        qrCode: qrCodeData,
        expiredAt
      }
    });
  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(500).json({ error: '创建订单失败' });
  }
});

// 查询订单状态
router.get('/status/:orderId', (req, res) => {
  try {
    const db = getDb();
    const { orderId } = req.params;

    const payment = db.prepare(`
      SELECT * FROM payments WHERE order_id = ?
    `).get(orderId);

    if (!payment) {
      return res.status(404).json({ error: '订单不存在' });
    }

    // 检查是否过期
    if (payment.status === 'pending' && new Date(payment.expired_at) < new Date()) {
      db.prepare(`
        UPDATE payments SET status = 'expired' WHERE order_id = ?
      `).run(orderId);
      payment.status = 'expired';
    }

    res.json({
      success: true,
      data: {
        orderId: payment.order_id,
        amount: payment.amount,
        channel: payment.channel,
        status: payment.status,
        createdAt: payment.created_at,
        expiredAt: payment.expired_at
      }
    });
  } catch (error) {
    console.error('Error querying payment:', error);
    res.status(500).json({ error: '查询订单失败' });
  }
});

// 模拟支付回调（实际项目中这是支付宝/微信回调的 endpoint）
router.post('/callback', (req, res) => {
  try {
    const { orderId, transactionId } = req.body;
    const db = getDb();

    const payment = db.prepare(`
      SELECT * FROM payments WHERE order_id = ?
    `).get(orderId);

    if (!payment) {
      return res.status(404).json({ error: '订单不存在' });
    }

    if (payment.status !== 'pending') {
      return res.status(400).json({ error: '订单状态不正确' });
    }

    // 更新订单状态
    db.prepare(`
      UPDATE payments
      SET status = 'paid', transaction_id = ?, updated_at = CURRENT_TIMESTAMP
      WHERE order_id = ?
    `).run(transactionId || 'TXN' + Date.now(), orderId);

    // 如果是订阅支付，创建订阅记录
    if (payment.amount >= 9) {
      let plan = 'free';
      if (payment.amount >= 29) {
        plan = 'business';
      } else if (payment.amount >= 9) {
        plan = 'pro';
      }

      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 1);

      db.prepare(`
        INSERT INTO subscriptions (user_email, plan, payment_id, end_date)
        VALUES (?, ?, (SELECT id FROM payments WHERE order_id = ?), ?)
      `).run(payment.user_email, plan, orderId, endDate.toISOString());
    }

    res.json({
      success: true,
      message: '支付成功'
    });
  } catch (error) {
    console.error('Error handling callback:', error);
    res.status(500).json({ error: '处理回调失败' });
  }
});

// 获取用户的订阅状态
router.get('/subscription', (req, res) => {
  try {
    const db = getDb();
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({ error: '邮箱地址为必填项' });
    }

    const subscription = db.prepare(`
      SELECT * FROM subscriptions
      WHERE user_email = ? AND status = 'active'
      ORDER BY end_date DESC
      LIMIT 1
    `).get(email);

    if (!subscription) {
      return res.json({
        success: true,
        data: {
          plan: 'free',
          status: 'free',
          limits: {
            links: 100,
            analytics: 7
          }
        }
      });
    }

    const limits = {
      pro: { links: 1000, analytics: 365 },
      business: { links: -1, analytics: -1 } // -1 表示无限
    };

    res.json({
      success: true,
      data: {
        plan: subscription.plan,
        status: subscription.status,
        startDate: subscription.start_date,
        endDate: subscription.end_date,
        limits: limits[subscription.plan] || limits.pro
      }
    });
  } catch (error) {
    console.error('Error querying subscription:', error);
    res.status(500).json({ error: '查询订阅失败' });
  }
});

module.exports = router;
