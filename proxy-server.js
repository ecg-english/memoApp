const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');

const app = express();
const PORT = 3001;

// CORSを有効化
app.use(cors());

// プロキシ設定
app.use('/api', createProxyMiddleware({
  target: 'https://script.google.com',
  changeOrigin: true,
  followRedirects: false,
  pathRewrite: {
    '^/api': '/macros/s/AKfycbziJrhvvLtj2V3qzbCbptF4XVhUt67T962_--vHkfWxBKLXndd8GQ-LSAUf_8lQmSNzjQ/exec'
  },
  onProxyReq: (proxyReq, req, res) => {
    console.log('Proxying request:', req.url);
    // リダイレクトを無効化
    proxyReq.setHeader('User-Agent', 'Mozilla/5.0 (compatible; MemoApp/1.0)');
  },
  onProxyRes: (proxyRes, req, res) => {
    // CORSヘッダーを追加
    proxyRes.headers['Access-Control-Allow-Origin'] = '*';
    proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    proxyRes.headers['Access-Control-Allow-Headers'] = 'Content-Type';
  },
  onError: (err, req, res) => {
    console.error('Proxy error:', err);
    res.status(500).json({ error: 'Proxy error' });
  }
}));

app.listen(PORT, () => {
  console.log(`Proxy server running on http://localhost:${PORT}`);
});
