import { useState, useEffect } from 'react';
import axios from 'axios';

export default function PaymentModal({ plan, email, onClose }) {
  const [channel, setChannel] = useState('alipay'); // 'alipay' or 'wechat'
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [emailInput, setEmailInput] = useState(email || '');
  const [countdown, setCountdown] = useState(1800); // 30 分钟倒计时

  // 创建订单
  const createOrder = async () => {
    if (!emailInput) {
      alert('请输入邮箱地址');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/payment/create', {
        amount: plan.price,
        channel,
        email: emailInput
      });
      setOrderData(response.data.data);
    } catch (error) {
      alert('创建订单失败：' + (error.response?.data?.error || '未知错误'));
    } finally {
      setLoading(false);
    }
  };

  // 模拟支付查询（实际项目需要轮询真实支付状态）
  useEffect(() => {
    if (!orderData) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [orderData]);

  // 模拟支付成功（实际项目中通过 webhook 回调）
  const simulatePayment = async () => {
    if (!orderData) return;

    try {
      await axios.post('/api/payment/callback', {
        orderId: orderData.orderId,
        transactionId: 'MOCK' + Date.now()
      });
      alert('✅ 支付成功！');
      onClose();
    } catch (error) {
      alert('支付处理失败');
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="payment-modal-overlay" onClick={onClose}>
      <div className="payment-modal" onClick={(e) => e.stopPropagation()}>
        <div className="payment-header">
          <h3>支付订单</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="payment-body">
          <div className="order-summary">
            <h4>{plan.name}</h4>
            <p className="price">¥{plan.price}</p>
          </div>

          {!orderData ? (
            <>
              <div className="form-group">
                <label>邮箱地址</label>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="用于接收订单信息和订阅确认"
                />
              </div>

              <div className="payment-channel">
                <label>选择支付方式</label>
                <div className="channel-options">
                  <label className={`channel-option ${channel === 'alipay' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="channel"
                      value="alipay"
                      checked={channel === 'alipay'}
                      onChange={(e) => setChannel(e.target.value)}
                    />
                    <div className="channel-card">
                      <span className="channel-icon">💳</span>
                      <span>支付宝</span>
                    </div>
                  </label>
                  <label className={`channel-option ${channel === 'wechat' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="channel"
                      value="wechat"
                      checked={channel === 'wechat'}
                      onChange={(e) => setChannel(e.target.value)}
                    />
                    <div className="channel-card">
                      <span className="channel-icon">💚</span>
                      <span>微信支付</span>
                    </div>
                  </label>
                </div>
              </div>

              <button
                className="btn-primary pay-btn"
                onClick={createOrder}
                disabled={loading || !emailInput}
              >
                {loading ? '创建订单中...' : `支付 ¥${plan.price}`}
              </button>
            </>
          ) : (
            <>
              <div className="qr-section">
                <div className="countdown">
                  支付剩余时间：<span className="time">{formatTime(countdown)}</span>
                </div>
                <div className="qr-code">
                  {/* 实际项目中这里显示真实的二维码 */}
                  <div className="qr-placeholder">
                    <p>扫描二维码支付</p>
                    <p className="mock-qr">{channel === 'alipay' ? '🅰️' : '💚'}</p>
                  </div>
                </div>
                <p className="amount">需支付：¥{orderData.amount}</p>
                <p className="order-id">订单号：{orderData.orderId}</p>

                {/* 模拟支付按钮 - 仅用于测试 */}
                <button
                  className="btn-success simulate-btn"
                  onClick={simulatePayment}
                >
                  🧪 模拟支付成功（测试用）
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
