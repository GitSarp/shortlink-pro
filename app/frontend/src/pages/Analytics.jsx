import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#0070f3', '#7928ca', '#f0932b', '#eb4d4b', '#00b894', '#0984e3'];

export default function Analytics() {
  const [overview, setOverview] = useState(null);
  const [linkAnalytics, setLinkAnalytics] = useState(null);
  const [selectedLink, setSelectedLink] = useState('');
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOverview();
    fetchLinks();
  }, []);

  const fetchOverview = async () => {
    try {
      const response = await axios.get('/api/analytics/overview');
      setOverview(response.data.data);
    } catch (error) {
      console.error('Error fetching overview:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLinks = async () => {
    try {
      const response = await axios.get('/api/links?limit=100');
      setLinks(response.data.data);
      if (response.data.data.length > 0) {
        fetchLinkAnalytics(response.data.data[0].id);
        setSelectedLink(response.data.data[0].id);
      }
    } catch (error) {
      console.error('Error fetching links:', error);
    }
  };

  const fetchLinkAnalytics = async (linkId) => {
    try {
      const response = await axios.get(`/api/analytics/links/${linkId}`);
      setLinkAnalytics(response.data.data);
    } catch (error) {
      console.error('Error fetching link analytics:', error);
    }
  };

  const handleLinkChange = (e) => {
    const linkId = e.target.value;
    setSelectedLink(linkId);
    fetchLinkAnalytics(linkId);
  };

  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  return (
    <div className="analytics-page">
      <h2>数据分析看板</h2>

      {overview && (
        <div className="stats-grid">
          <div className="stat-card">
            <h3>总链接数</h3>
            <p className="stat-value">{overview.totalLinks}</p>
          </div>
          <div className="stat-card">
            <h3>活跃链接</h3>
            <p className="stat-value">{overview.activeLinks}</p>
          </div>
          <div className="stat-card">
            <h3>总点击数</h3>
            <p className="stat-value">{overview.totalClicks}</p>
          </div>
          <div className="stat-card">
            <h3>24 小时点击</h3>
            <p className="stat-value">{overview.clicksLast24h}</p>
          </div>
        </div>
      )}

      <div className="link-analytics">
        <h3>链接分析</h3>
        <select value={selectedLink} onChange={handleLinkChange}>
          {links.map((link) => (
            <option key={link.id} value={link.id}>
              {link.short_code} - {link.original_url}
            </option>
          ))}
        </select>

        {linkAnalytics && (
          <div className="analytics-details">
            <div className="chart-container">
              <h4>点击趋势</h4>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={linkAnalytics.clicksByDate}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="clicks" fill="#0070f3" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="stats-row">
              <div className="chart-container">
                <h4>来源国家/地区</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={linkAnalytics.topCountries}
                      dataKey="clicks"
                      nameKey="country"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                    >
                      {linkAnalytics.topCountries.map((entry, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-container">
                <h4>设备类型</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={linkAnalytics.deviceTypes}
                      dataKey="clicks"
                      nameKey="device_type"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                    >
                      {linkAnalytics.deviceTypes.map((entry, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="top-referers">
              <h4>热门来源</h4>
              <ul>
                {linkAnalytics.topReferers.map((ref, index) => (
                  <li key={index}>
                    <span>{ref.referer}</span>
                    <span className="count">{ref.clicks} 次点击</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
