const express = require('express');
const path = require('path');
const http = require('http');
const app = express();

// Serve static files from admin-web directory
app.use(express.static(path.join(__dirname, 'admin-web')));

// Proxy API requests to the main server
app.all('/api/trpc/*', (req, res) => {
  const targetPath = req.originalUrl.replace(/^\/api\/trpc/, '');
  
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: `/api/trpc${targetPath}`,
    method: req.method,
    headers: {
      ...req.headers,
      host: 'localhost:3000',
    },
  };

  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });

  proxyReq.on('error', (error) => {
    console.error('Proxy error:', error);
    res.status(500).json({ error: 'Server connection error' });
  });

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    req.pipe(proxyReq);
  } else {
    proxyReq.end();
  }
});

// Serve index.html for all routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin-web', 'index.html'));
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Admin panel running on http://localhost:${PORT}`);
});
