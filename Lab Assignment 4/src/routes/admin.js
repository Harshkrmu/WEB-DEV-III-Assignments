const express = require('express');
const db = require('../utils/db');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// RBAC demo: only admins can list users.
router.get('/users', protect, authorize('admin'), (req, res) => {
  res.json(db.users.all().map(({ password, ...safe }) => safe));
});

module.exports = router;
