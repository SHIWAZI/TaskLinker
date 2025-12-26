import http from 'http';
import app from './app';
import config from './config/config';
import { connectDB, sequelize } from './DB';
import { Server as SocketIOServer } from 'socket.io';
import { verifyJwt } from './utils/jwt';
import Task from './models/Task';

async function start() {
  try {
    await connectDB();

    const httpServer = http.createServer(app);

    const io = new SocketIOServer(httpServer, {
      cors: {
        origin:[
  'http://localhost:5173',
  process.env.FRONTEND_URL
].filter(Boolean),
        methods: ['GET', 'POST'],
        credentials: true
      }
    });

    // Socket.IO authentication middleware
    io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token;
        if (!token) {
          return next(new Error('Missing authentication token'));
        }

        const payload = verifyJwt(token);
        if (!payload?.userId) {
          return next(new Error('Invalid token'));
        }

        socket.data.userId = payload.userId;
        socket.data.role = payload.role;
        next();
      } catch (err) {
        next(new Error('Authentication failed'));
      }
    });     

    io.on('connection', (socket) => {
      console.log(`[Socket] Connected: ${socket.id} (user: ${socket.data.userId})`);

      socket.on('join_task_room', async (payload) => {
        try {
          const { taskId } = payload || {};
          if (!taskId || typeof taskId !== 'string') {
            socket.emit('error', { message: 'Invalid taskId' });
            return;
          }

          // Verify user has access to task
          const task = await Task.findByPk(taskId);
          if (!task) {
            socket.emit('error', { message: 'Task not found' });
            return;
          }

          const hasAccess = socket.data.role === 'admin' ||
            task.clientId === socket.data.userId ||
            task.assignedContractorId === socket.data.userId;

          if (!hasAccess) {
            socket.emit('error', { message: 'Forbidden' });
            return;
          }

          socket.join(`task_${taskId}`);
          console.log(`[Socket] User ${socket.data.userId} joined task_${taskId}`);
        } catch (err) {
          console.error('[Socket] join_task_room error:', err);
          socket.emit('error', { message: 'Server error' });
        }
      });

      socket.on('location:update', (payload) => {
        try {
          const { taskId, lat, lng } = payload || {};

          // Validate payload
          if (!taskId || typeof lat !== 'number' || typeof lng !== 'number') {
            return socket.emit('error', { message: 'Invalid location data' });
          }

          // Validate coordinates
          if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            return socket.emit('error', { message: 'Invalid coordinates' });
          }

          // Broadcast to room (throttle in production with Redis)
          return io.to(`task_${taskId}`).emit('location:update', {
            userId: socket.data.userId,
            taskId,
            lat,
            lng,
            timestamp: Date.now()
          });
        } catch (err) {
          console.error('[Socket] location:update error:', err);
          return socket.emit('error', { message: 'Server error' });
        }
      });

      socket.on('disconnect', () => {
        console.log(`[Socket] Disconnected: ${socket.id} (user: ${socket.data.userId})`);
      });
    });

    const port = Number(config.port);
    httpServer.listen(port, () => {
      console.log(`🚀 Server running on http://localhost:${port}`);
    });

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      console.log('SIGTERM received, shutting down gracefully...');
      httpServer.close(() => {
        console.log('HTTP server closed');
        sequelize.close();
        process.exit(0);
      });
    });

    process.on('SIGINT', async () => {
      console.log('SIGINT received, shutting down gracefully...');
      httpServer.close(() => {
        console.log('HTTP server closed');
        sequelize.close();
        process.exit(0);
      });
    });

  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
}

start();
