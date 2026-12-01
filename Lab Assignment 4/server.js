require('dotenv').config();
const path = require('path');
const http = require('http');
const express = require('express');

if (!process.env.JWT_SECRET) {
  console.error('Missing JWT_SECRET in .env');
  process.exit(1);
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/notes', require('./src/routes/notes'));
app.use('/api/admin', require('./src/routes/admin'));

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

const server = http.createServer(app);
require('./src/socket')(server);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`[server] listening on http://localhost:${PORT}`));
