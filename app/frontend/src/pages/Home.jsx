import { useState } from 'react';
import axios from 'axios';

export default function Home() {
  const [url, setUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/links', {
        url,
        customCode: customCode || undefined,
      });
      setResult(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || '创建链接失败');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      alert('已复制！');
    } catch {
      alert('复制失败');
    }
  };

  return (
    <div className="home">
      <div className="hero">
        <h1>缩短您的链接</h1>
        <p>创建简短、易记的链接，附带强大的数据分析功能</p>
      </div>

      <div className="shorten-form">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="url">原始 URL</label>
            <input
              type="text"
              id="url"
              placeholder="https://example.com/very/long/url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="customCode">自定义后缀（可选）</label>
            <input
              type="text"
              id="customCode"
              placeholder="my-custom-link"
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value)}
              pattern="[a-zA-Z0-9-_]+"
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? '创建中...' : '生成短链'}
          </button>
        </form>

        {error && <div className="error-message">{error}</div>}

        {result && (
          <div className="result-card">
            <h3>✅ 链接创建成功！</h3>
            <div className="result-url">
              <input type="text" value={result.shortUrl} readOnly />
              <button onClick={() => copyToClipboard(result.shortUrl)}>
                复制
              </button>
            </div>
            <div className="result-details">
              <p>
                <strong>原始链接：</strong> {result.originalUrl}
              </p>
              <p>
                <strong>短码：</strong> {result.shortCode}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="features">
        <div className="feature">
          <span className="feature-icon">📊</span>
          <h3>数据分析</h3>
          <p>追踪点击量、来源地区和设备信息</p>
        </div>
        <div className="feature">
          <span className="feature-icon">🔒</span>
          <h3>安全可靠</h3>
          <p>API Key 认证保护您的链接</p>
        </div>
        <div className="feature">
          <span className="feature-icon">⚡</span>
          <h3>快速稳定</h3>
          <p>毫秒级重定向响应</p>
        </div>
      </div>
    </div>
  );
}
