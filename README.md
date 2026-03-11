# 🔗 ShortLink Pro

一个现代化的 URL 短链服务，带有强大的分析功能和二维码生成器。适合个人使用或作为 SaaS 服务运营。

## ✨ 功能特性

- 🔗 **短链生成** - 支持自定义后缀和批量生成
- 📱 **二维码生成** - 可自定义颜色和尺寸
- 📊 **访问分析** - PV/UV、来源、地区、设备统计
- 🔐 **API Key 认证** - 支持多用户隔离
- ⚙️ **管理后台** - 链接管理、数据清理
- 💰 **支付系统** - 支持支付宝和微信支付
- 🐳 **Docker 部署** - 一键启动，无需复杂配置

## 🚀 快速开始

### 1. 进入项目目录

```bash
cd /root/projects/shortlink-pro
```

### 2. 配置环境变量（可选）

```bash
cp .env.example .env
# 编辑 .env 文件自定义配置
```

### 3. 启动服务

```bash
docker compose up -d --build
```

### 4. 访问应用

打开浏览器访问：http://localhost:8814

API 端点：http://localhost:8814/api/health

## 📁 目录结构

```
shortlink-pro/
├── app/
│   ├── backend/          # Node.js 后端服务
│   │   ├── src/
│   │   │   ├── routes/   # API 路由
│   │   │   ├── models/   # 数据模型
│   │   │   ├── utils/    # 工具函数
│   │   │   └── index.js  # 入口文件
│   │   ├── package.json
│   │   └── Dockerfile
│   └── frontend/         # React 前端
│       ├── src/
│       │   ├── components/
│       │   ├── pages/
│       │   └── styles/
│       ├── package.json
│       └── vite.config.js
│       └── Dockerfile
├── nginx/
│   ├── Dockerfile        # Nginx + 前端构建
│   └── nginx.conf        # Nginx 配置
├── data/                 # SQLite 数据库（自动创建）
├── docker-compose.yml
├── .env.example
└── README.md
```

## 📡 API 接口

### 创建短链

```bash
POST /api/links
Content-Type: application/json

{
  "url": "https://example.com/long-url",
  "customCode": "my-link"  // 可选
}
```

### 获取链接列表

```bash
GET /api/links?page=1&limit=20
```

### 获取分析数据

```bash
GET /api/analytics/links/:linkId
```

### 生成二维码

```bash
POST /api/qr/generate-base64
Content-Type: application/json

{
  "url": "https://example.com",
  "size": 300,
  "color": "#000000",
  "bgColor": "#ffffff"
}
```

### 管理接口

```bash
# 获取后台数据
GET /api/admin/dashboard

# 创建 API Key
POST /api/admin/api-keys

# 清理旧数据
POST /api/admin/cleanup
```

## 💰 盈利模式

| 套餐 | 价格 | 功能 |
|------|------|------|
| Free | $0 | 100 链接/月，基础统计，7 天数据保留 |
| Pro | $9/月 | 1000 链接/月，高级统计，自定义域名 |
| Business | $29/月 | 无限链接，API 访问，团队管理 |

## 🔧 配置说明

| 变量 | 说明 | 默认值 |
|------|------|--------|
| PORT | 服务端口 | 8080 |
| BASE_URL | 服务 URL | http://localhost |
| ADMIN_API_KEY | 管理员密钥 | 空（可选） |

## 🛠️ 开发模式

### 后端开发

```bash
cd app/backend
npm install
npm run dev
```

### 前端开发

```bash
cd app/frontend
npm install
npm run dev
```

## 📊 技术栈

- **后端**: Node.js + Express + SQLite
- **前端**: React 18 + Vite + Recharts
- **部署**: Docker + Docker Compose + Nginx
- **分析**: UserAgent 解析、访问追踪

## 🔒 安全建议

1. 生产环境设置 `ADMIN_API_KEY`
2. 使用 HTTPS（通过 Nginx 反向代理）
3. 定期清理分析数据
4. 设置合理的速率限制

## 📝 待办事项

- [ ] 用户注册/登录系统
- [ ] 支付集成（Stripe）
- [ ] 自定义域名支持
- [ ] GeoIP 地理位置数据库
- [ ] Webhook 通知
- [ ] 浏览器扩展

## 📄 License

MIT License

---

**ShortLink Pro** - 让链接更短，让数据更有价值 🚀
