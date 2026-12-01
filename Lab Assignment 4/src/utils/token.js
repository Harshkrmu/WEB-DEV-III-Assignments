const jwt = require('jsonwebtoken');

const sign = (user) =>
  jwt.sign({ id: user._id, username: user.username, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

const verify = (token) => jwt.verify(token, process.env.JWT_SECRET);

// Reads a named value from a raw Cookie header (no extra libraries needed).
const readCookie = (header = '', name) => {
  const hit = header.split(';').map((c) => c.trim()).find((c) => c.startsWith(name + '='));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : null;
};

// Token may come from "Authorization: Bearer x" or the "token" cookie.
const extractToken = (headers) => {
  const auth = headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7);
  return readCookie(headers.cookie, 'token');
};

module.exports = { sign, verify, extractToken };
