const express = require('express');
const path = require('path');
const app = express();

// Serve static files from admin-web directory
app.use(express.static(path.join(__dirname, 'admin-web')));

// Serve index.html for all routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin-web', 'index.html'));
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Admin panel running on http://localhost:${PORT}`);
});
