import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Links() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newUrl, setNewUrl] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      const response = await axios.get('/api/links?limit=50');
      setLinks(response.data.data);
    } catch (error) {
      console.error('Error fetching links:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/links', { url: newUrl });
      setNewUrl('');
      setShowCreate(false);
      fetchLinks();
    } catch (error) {
      alert('创建链接失败');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('确定要删除这个链接吗？')) return;
    try {
      await axios.delete(`/api/links/${id}`);
      fetchLinks();
    } catch (error) {
      alert('删除链接失败');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('已复制！');
  };

  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  return (
    <div className="links-page">
      <div className="page-header">
        <h2>我的链接</h2>
        <button className="btn-primary" onClick={() => setShowCreate(!showCreate)}>
          + 新建链接
        </button>
      </div>

      {showCreate && (
        <div className="create-form">
          <form onSubmit={handleCreate}>
            <input
              type="url"
              placeholder="输入要缩短的 URL..."
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              required
            />
            <button type="submit" className="btn-primary">创建</button>
          </form>
        </div>
      )}

      <div className="links-table">
        <table>
          <thead>
            <tr>
              <th>短链接</th>
              <th>原始 URL</th>
              <th>点击数</th>
              <th>创建时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {links.map((link) => (
              <tr key={link.id}>
                <td>
                  <a
                    href={link.shortUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="short-url"
                  >
                    {link.shortUrl}
                  </a>
                  <button
                    className="btn-copy"
                    onClick={() => copyToClipboard(link.shortUrl)}
                  >
                    📋
                  </button>
                </td>
                <td className="original-url">{link.original_url}</td>
                <td className="clicks">{link.clicks}</td>
                <td className="created">
                  {new Date(link.created_at).toLocaleDateString()}
                </td>
                <td>
                  <button
                    className="btn-danger"
                    onClick={() => handleDelete(link.id)}
                  >
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {links.length === 0 && (
          <div className="empty-state">
            <p>暂无链接，创建您的第一个短链吧！</p>
          </div>
        )}
      </div>
    </div>
  );
}
