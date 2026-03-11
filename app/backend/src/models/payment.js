const { getDb } = require('../models/database');

// 创建支付表
function initPaymentTable() {
  const db = getDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT UNIQUE NOT NULL,
      user_email TEXT,
      amount REAL NOT NULL,
      currency TEXT DEFAULT 'CNY',
      channel TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      qr_code TEXT,
      transaction_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      expired_at DATETIME
    );

    CREATE TABLE IF NOT EXISTS subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_email TEXT NOT NULL,
      plan TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      start_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      end_date DATETIME,
      payment_id INTEGER,
      FOREIGN KEY (payment_id) REFERENCES payments(id)
    );

    CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id);
    CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
    CREATE INDEX IF NOT EXISTS idx_subscriptions_email ON subscriptions(user_email);
  `);
  console.log('Payment tables initialized');
}

module.exports = { initPaymentTable };
