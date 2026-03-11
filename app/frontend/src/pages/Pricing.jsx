import { useState } from 'react';
import axios from 'axios';
import PaymentModal from '../components/PaymentModal';

export default function Pricing() {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [email, setEmail] = useState('');
  const [showPayment, setShowPayment] = useState(false);

  const plans = [
    {
      name: '免费版',
      price: 0,
      period: '',
      features: [
        '每月 100 个链接',
        '基础统计分析',
        '7 天数据保留',
        '标准支持'
      ],
      highlight: false
    },
    {
      name: '专业版',
      price: 29,
      period: '元/月',
      features: [
        '每月 1000 个链接',
        '高级数据分析',
        '365 天数据保留',
        '自定义域名',
        '二维码生成',
        '邮件支持'
      ],
      highlight: true
    },
    {
      name: '企业版',
      price: 99,
      period: '元/月',
      features: [
        '无限链接数量',
        '完整分析报表',
        '永久数据保留',
        '自定义域名',
        'API 访问权限',
        '团队管理',
        '7x24 技术支持'
      ],
      highlight: false
    }
  ];

  const handleSelectPlan = (plan) => {
    if (plan.price === 0) {
      alert('免费版无需支付，直接使用即可！');
      return;
    }
    setSelectedPlan(plan);
    setShowPayment(true);
  };

  return (
    <div className="pricing-page">
      <div className="pricing-header">
        <h2>选择适合您的套餐</h2>
        <p>灵活的价格方案，满足不同用户需求</p>
      </div>

      <div className="pricing-cards">
        {plans.map((plan, index) => (
          <div
            key={index}
            className={`pricing-card ${plan.highlight ? 'highlight' : ''}`}
          >
            {plan.highlight && <div className="popular-tag">最受欢迎</div>}
            <h3>{plan.name}</h3>
            <div className="price">
              <span className="currency">¥</span>
              <span className="amount">{plan.price}</span>
              <span className="period">{plan.period}</span>
            </div>
            <ul className="features">
              {plan.features.map((feature, i) => (
                <li key={i}>✓ {feature}</li>
              ))}
            </ul>
            <button
              className={`btn-${plan.highlight ? 'primary' : 'secondary'}`}
              onClick={() => handleSelectPlan(plan)}
            >
              {plan.price === 0 ? '免费开始' : '立即订阅'}
            </button>
          </div>
        ))}
      </div>

      <div className="payment-info">
        <h3>支付方式</h3>
        <div className="payment-methods">
          <div className="payment-method">
            <span className="icon">💳</span>
            <span>支付宝</span>
          </div>
          <div className="payment-method">
            <span className="icon">💚</span>
            <span>微信支付</span>
          </div>
        </div>
        <p className="secure-notice">
          🔒 安全加密支付，请放心购买
        </p>
      </div>

      {showPayment && selectedPlan && (
        <PaymentModal
          plan={selectedPlan}
          email={email}
          onClose={() => {
            setShowPayment(false);
            setSelectedPlan(null);
          }}
        />
      )}
    </div>
  );
}
