// Minimal persistent document store (JSON file) with MongoDB-style 24-char ids.
// Chosen so the project runs with zero external database setup.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const FILE = path.join(__dirname, '..', '..', 'data', 'db.json');
let state = { users: [], notes: [] };

if (fs.existsSync(FILE)) {
  try { state = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { /* start fresh */ }
}

const save = () => fs.writeFileSync(FILE, JSON.stringify(state, null, 2));
const newId = () => crypto.randomBytes(12).toString('hex');

function collection(name) {
  return {
    all: () => state[name],
    find: (pred) => state[name].filter(pred),
    findOne: (pred) => state[name].find(pred) || null,
    insert(doc) {
      const now = new Date().toISOString();
      const record = { _id: newId(), ...doc, createdAt: now, updatedAt: now };
      state[name].push(record);
      save();
      return record;
    },
    update(id, changes) {
      const record = state[name].find((d) => d._id === id);
      if (!record) return null;
      Object.assign(record, changes, { updatedAt: new Date().toISOString() });
      save();
      return record;
    },
    remove(id) {
      const i = state[name].findIndex((d) => d._id === id);
      if (i === -1) return false;
      state[name].splice(i, 1);
      save();
      return true;
    },
  };
}

module.exports = { users: collection('users'), notes: collection('notes') };
