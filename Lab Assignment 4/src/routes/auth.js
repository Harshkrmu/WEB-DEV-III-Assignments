const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../utils/db');
const { sign } = require('../utils/token');
const appEvents = require('../utils/events');
const { protect } = require('../middleware/auth');

const router = express.Router();
const publicUser = (u) => ({ id: u._id, username: u.username, email: u.email, role: u.role });

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'username, email and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }
  const mail = email.toLowerCase();
  if (db.users.findOne((u) => u.email === mail || u.username === username)) {
    return res.status(409).json({ message: 'User already exists' });
  }
  const hashed = await bcrypt.hash(password, 10);
  const role = mail === (process.env.ADMIN_EMAIL || '').toLowerCase() ? 'admin' : 'user';
  const user = db.users.insert({ username, email: mail, password: hashed, role });
  appEvents.emit('user:signup', user);
  res.status(201).json({ message: 'User registered', ...publicUser(user) });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'email and password are required' });
  const user = db.users.findOne((u) => u.email === email.toLowerCase());
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  const token = sign(user);
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 24 * 60 * 60 * 1000 });
  appEvents.emit('user:login', user);
  res.json({ message: 'Login successful', token, user: publicUser(user) });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out' });
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => res.json(req.user));

module.exports = router;
