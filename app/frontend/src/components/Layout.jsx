import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import '../styles/index.css';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: '/', label: '首页', icon: '🏠' },
    { path: '/links', label: '链接管理', icon: '🔗' },
    { path: '/analytics', label: '数据分析', icon: '📊' },
    { path: '/qr', label: '二维码', icon: '📱' },
    { path: '/pricing', label: '价格套餐', icon: '💰' },
    { path: '/admin', label: '管理后台', icon: '⚙️' },
  ];

  return (
    <div className="app">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h1 className="logo">
            <span className="logo-icon">🔗</span>
            ShortLink Pro
          </h1>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <p className="version">v1.0.0</p>
        </div>
      </aside>

      <div className="main-content">
        <header className="top-bar">
          <button
            className="menu-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
          <div className="top-bar-right">
            <span className="status-indicator">
              <span className="status-dot"></span>
              运行中
            </span>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
