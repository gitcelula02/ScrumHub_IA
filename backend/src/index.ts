import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { prisma, connectMongo } from './config/db.js';
import { env } from './config/env.js';
import projectRoutes from './routes/projectRoutes.js';
import authRoutes from './routes/authRoutes.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: env.FRONTEND_URL,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    credentials: true
  }
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "ws:", "wss:"],
    },
  },
}));

app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Contextual injection
app.use((req: any, _res: Response, next: NextFunction) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);

// Health Check
app.get('/health', (_req: Request, res: Response) => {
  res.json({ 
    status: 'SYSTEM_OPERATIONAL', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    databases: {
      postgres: 'connected',
      mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
    }
  });
});

// Advanced Global Error Handling
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const statusCode = err.status || 500;
  console.error(`[INTERNAL_ERROR] ${new Date().toISOString()}:`, err.stack);
  
  res.status(statusCode).json({
    status: 'CRITICAL_FAILURE',
    message: err.message || 'An unexpected error occurred in the system core.',
    ...(env.NODE_ENV === 'development' && { stack: err.stack, details: err })
  });
});

// Socket.io Events
io.on('connection', (socket) => {
  socket.on('join-project', (projectId: string) => {
    socket.join(`project:${projectId}`);
  });
});

// Bootstrap Server
const bootstrap = async () => {
  try {
    await prisma.$connect();
    await connectMongo();
    
    httpServer.listen(env.PORT, () => {
      console.log(`
      🚀 SCRUMHUB_BACKEND: INITIALIZED
      ---------------------------------
      PORT: ${env.PORT}
      ENV:  ${env.NODE_ENV}
      CORS: ${env.FRONTEND_URL}
      ---------------------------------
      `);
    });
  } catch (error) {
    console.error('❌ SYSTEM_BOOT_FAILED:', error);
    process.exit(1);
  }
};

export { io };
bootstrap();
