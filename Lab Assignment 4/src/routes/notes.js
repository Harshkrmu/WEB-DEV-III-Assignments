const express = require('express');
const db = require('../utils/db');
const appEvents = require('../utils/events');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect); // every notes route needs a valid JWT

// Finds a note and checks that the current user owns it (admins may access any).
function getOwned(req, res) {
  const note = db.notes.findOne((n) => n._id === req.params.id);
  if (!note) { res.status(404).json({ message: 'Note not found' }); return null; }
  if (note.owner !== req.user.id && req.user.role !== 'admin') {
    res.status(403).json({ message: 'Not your note' }); return null;
  }
  return note;
}

// CREATE
router.post('/', (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) return res.status(400).json({ message: 'title and content are required' });
  const note = db.notes.insert({ title, content, owner: req.user.id });
  appEvents.emit('note:created', note);
  res.status(201).json(note);
});

// READ all (only the caller's notes)
router.get('/', (req, res) => {
  res.json(db.notes.find((n) => n.owner === req.user.id));
});

// READ one
router.get('/:id', (req, res) => {
  const note = getOwned(req, res);
  if (note) res.json(note);
});

// UPDATE
router.put('/:id', (req, res) => {
  const note = getOwned(req, res);
  if (!note) return;
  const { title, content } = req.body;
  res.json(db.notes.update(note._id, {
    ...(title && { title }),
    ...(content && { content }),
  }));
});

// DELETE
router.delete('/:id', (req, res) => {
  const note = getOwned(req, res);
  if (!note) return;
  db.notes.remove(note._id);
  appEvents.emit('note:deleted', note);
  res.json({ message: 'Note deleted' });
});

module.exports = router;
