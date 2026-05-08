import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { prisma } from './config/db.js';
import { env } from './config/env.js';
import projectRoutes from './routes/projectRoutes.js';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import rateLimit from 'express-rate-limit';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: env.FRONTEND_URL,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    credentials: true
  }
});

// Global Rate Limiting (Increased for dev/real-time stability)
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // increased from 100 to 1000 for dashboard stability
  message: { error: 'TOO_MANY_REQUESTS: High traffic detected. Please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Security & Middleware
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

app.use('/api', globalLimiter);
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
app.use('/api/tasks', taskRoutes);
app.use('/api/ai', aiRoutes);

// Health Check
app.get('/health', (_req: Request, res: Response) => {
  res.json({ 
    status: 'SYSTEM_OPERATIONAL', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    databases: {
      postgres: 'connected'
    }
  });
});

// Global Error Handling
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
  console.log(`[Socket] New connection: ${socket.id}`);
  socket.on('join-project', (projectId: string) => {
    socket.join(`project:${projectId}`);
  });
});

// Bootstrap Server
const bootstrap = async () => {
  try {
    await prisma.$connect();
    
    httpServer.on('error', (err: any) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`\n❌ PORT ${env.PORT} is already in use.\n   Run: fuser -k ${env.PORT}/tcp  then retry.\n`);
        process.exit(1);
      }
    });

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
