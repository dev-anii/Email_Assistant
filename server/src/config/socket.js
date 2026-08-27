const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const env = require('./env');

let ioInstance = null;

function initSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: [env.CLIENT_URL, 'http://localhost:3000', 'http://127.0.0.1:3000'],
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    },
  });

  // Socket Auth Middleware
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
      if (token) {
        const decoded = jwt.verify(token, env.JWT_SECRET);
        socket.userId = decoded.userId || decoded.id;
      }
    } catch (err) {
      // Allow unauthenticated connection or mark guest
      socket.userId = null;
    }
    next();
  });

  io.on('connection', (socket) => {
    if (socket.userId) {
      const userRoom = `user:${socket.userId}`;
      socket.join(userRoom);
      console.log(`[Socket] User ${socket.userId} joined room ${userRoom}`);
    }

    socket.on('join:user', (userId) => {
      if (userId) {
        socket.join(`user:${userId}`);
        console.log(`[Socket] Client joined user room user:${userId}`);
      }
    });

    socket.on('disconnect', () => {
      // Disconnected
    });
  });

  ioInstance = io;
  return io;
}

function getIO() {
  return ioInstance;
}

function emitToUser(userId, event, data) {
  if (!ioInstance) return;
  const userRoom = `user:${userId}`;
  ioInstance.to(userRoom).emit(event, data);
  // Also emit globally for demo/dev clients that might not have joined specific room
  ioInstance.emit(`user:${userId}:${event}`, data);
}

function emitGlobal(event, data) {
  if (!ioInstance) return;
  ioInstance.emit(event, data);
}

module.exports = { initSocket, getIO, emitToUser, emitGlobal };
