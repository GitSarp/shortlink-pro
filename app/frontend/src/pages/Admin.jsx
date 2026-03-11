import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Admin() {
  const [dashboard, setDashboard] = useState(null);
  const [apiKey, setApiKey] = useState(null);
  const [apiKeyName, setApiKeyName] = useState('');
  const [showKeyForm, setShowKeyForm] = useState(false);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await axios.get('/api/admin/dashboard');
      setDashboard(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    }
  };

  const handleCreateApiKey = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/admin/api-keys', {
        name: apiKeyName
      });
      setApiKey(response.data.data);
      setApiKeyName('');
      setShowKeyForm(false);
    } catch (error) {
      alert('创建 API Key 失败');
    }
  };

  const handleCleanup = async () => {
    if (!confirm('确定要删除 90 天前的分析数据吗？')) return;
    try {
      await axios.post('/api/admin/cleanup', { days: 90 });
      alert('清理完成');
    } catch (error) {
      alert('清理失败');
    }
  };

  return (
    <div className="admin-page">
      <h2>管理后台</h2>

      {dashboard && (
        <div className="stats-grid">
          <div className="stat-card">
            <h3>总链接数</h3>
            <p className="stat-value">{dashboard.totalLinks}</p>
          </div>
          <div className="stat-card">
            <h3>活跃链接</h3>
            <p className="stat-value">{dashboard.activeLinks}</p>
          </div>
          <div className="stat-card">
            <h3>总点击数</h3>
            <p className="stat-value">{dashboard.totalClicks}</p>
          </div>
          <div className="stat-card">
            <h3>今日点击</h3>
            <p className="stat-value">{dashboard.clicksToday}</p>
          </div>
        </div>
      )}

      <div className="admin-sections">
        <div className="admin-section">
          <h3>API Keys</h3>
          <button
            className="btn-primary"
            onClick={() => setShowKeyForm(!showKeyForm)}
          >
            + 新建 API Key
          </button>

          {showKeyForm && (
            <form onSubmit={handleCreateApiKey} className="api-key-form">
              <input
                type="text"
                placeholder="Key 名称（可选）"
                value={apiKeyName}
                onChange={(e) => setApiKeyName(e.target.value)}
              />
              <button type="submit" className="btn-primary">
                生成
              </button>
            </form>
          )}

          {apiKey && (
            <div className="api-key-result">
              <p>
                <strong>⚠️ 请保存此密钥！无法再次获取。</strong>
              </p>
              <code>{apiKey.key}</code>
              <p>名称：{apiKey.name}</p>
              <p>速率限制：{apiKey.rateLimit} 请求/天</p>
            </div>
          )}
        </div>

        <div className="admin-section">
          <h3>维护</h3>
          <button onClick={handleCleanup} className="btn-secondary">
            清理旧分析数据（90 天以上）
          </button>
        </div>

        <div className="admin-section">
          <h3>系统信息</h3>
          <div className="system-info">
            <p>
              <strong>版本：</strong> 1.0.0
            </p>
            <p>
              <strong>数据库：</strong> SQLite
            </p>
            <p>
              <strong>后端：</strong> Node.js + Express
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
