// Automated end-to-end check. Start the server first (npm start), then: npm test
const { io } = require('socket.io-client');
const BASE = 'http://localhost:' + (process.env.PORT || 5000);
const j = (path, opts = {}, token) =>
  fetch(BASE + path, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
  }).then(async (r) => ({ status: r.status, body: await r.json() }));
const check = (name, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + name); if (!ok) process.exitCode = 1; };

(async () => {
  const id = Date.now();
  const creds = { username: 'u' + id, email: `u${id}@example.com`, password: '123456' };
  let r = await j('/api/auth/signup', { method: 'POST', body: JSON.stringify(creds) });
  check('signup 201', r.status === 201);
  r = await j('/api/auth/login', { method: 'POST', body: JSON.stringify(creds) });
  check('login returns token', r.status === 200 && !!r.body.token);
  const token = r.body.token;
  r = await j('/api/auth/login', { method: 'POST', body: JSON.stringify({ ...creds, password: 'bad' }) });
  check('wrong password 401', r.status === 401);
  r = await j('/api/notes');
  check('notes blocked without token (403)', r.status === 403);
  r = await j('/api/notes', { method: 'POST', body: JSON.stringify({ title: 'T', content: 'C' }) }, token);
  check('create note 201', r.status === 201);
  const nid = r.body._id;
  r = await j('/api/notes', {}, token);
  check('list notes', r.status === 200 && r.body.length === 1);
  r = await j('/api/notes/' + nid, { method: 'PUT', body: JSON.stringify({ title: 'T2' }) }, token);
  check('update note', r.body.title === 'T2');
  r = await j('/api/admin/users', {}, token);
  check('RBAC: normal user blocked from admin route', r.status === 403);
  r = await j('/api/notes/' + nid, { method: 'DELETE' }, token);
  check('delete note', r.status === 200);

  const got = await new Promise((resolve) => {
    const s = io(BASE, { auth: { token } });
    s.on('connect', () => s.emit('joinRoom', 'general'));
    s.on('system', () => s.emit('chatMessage', 'hello'));
    s.on('chatMessage', (m) => { s.close(); resolve(m); });
    setTimeout(() => resolve(null), 3000);
  });
  check('socket chat message received', got && got.text === 'hello');
  const bad = await new Promise((resolve) => {
    const s = io(BASE, { auth: {} });
    s.on('connect_error', (e) => { s.close(); resolve(e.message); });
  });
  check('socket rejected without token', bad === 'No token provided');
})();
