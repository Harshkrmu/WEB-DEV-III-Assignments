// Event-driven features using Node.js EventEmitter.
const EventEmitter = require('events');
const appEvents = new EventEmitter();

appEvents.on('user:signup', (u) => console.log(`[event] user:signup -> ${u.username} (${u.role})`));
appEvents.on('user:login', (u) => console.log(`[event] user:login  -> ${u.username}`));
appEvents.on('note:created', (n) => console.log(`[event] note:created -> "${n.title}" by ${n.owner}`));
appEvents.on('note:deleted', (n) => console.log(`[event] note:deleted -> "${n.title}"`));

module.exports = appEvents;
