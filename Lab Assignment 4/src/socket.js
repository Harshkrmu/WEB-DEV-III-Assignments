const { Server } = require('socket.io');
const { verify, extractToken } = require('./utils/token');

// Real-time chat. Sockets are authenticated with the same JWT as the REST API.
module.exports = function initSocket(httpServer) {
  const io = new Server(httpServer);

  io.use((socket, next) => {
    const token = socket.handshake.auth.token || extractToken(socket.handshake.headers);
    if (!token) return next(new Error('No token provided'));
    try {
      socket.user = verify(token);
      next();
    } catch (e) {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('joinRoom', (room = 'general') => {
      socket.join(room);
      socket.data.room = room;
      console.log(`${socket.id} joined room ${room}`);
      io.to(room).emit('system', `${socket.user.username} joined ${room}`);
    });

    socket.on('chatMessage', (text) => {
      const room = socket.data.room || 'general';
      if (!text || !String(text).trim()) return;
      console.log(`[${room}] ${socket.user.username}: ${text}`);
      io.to(room).emit('chatMessage', {
        username: socket.user.username,
        text: String(text),
        time: new Date().toISOString(),
      });
    });

    socket.on('disconnect', () => console.log(`User disconnected: ${socket.id}`));
  });

  return io;
};
