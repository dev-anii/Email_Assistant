const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const cookieParser = require('cookie-parser');

const env = require('./config/env');
const { connectDB } = require('./config/db');
const { initSocket } = require('./config/socket');
const { notFoundHandler, globalErrorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const emailRoutes = require('./routes/emailRoutes');
const aiRoutes = require('./routes/aiRoutes');
const integrationRoutes = require('./routes/integrationRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
initSocket(server);

// Security & Middlewares
app.use(
  helmet({
    contentSecurityPolicy: false, // Allows flexible cross-origin in dev
  })
);
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5000',
  'http://127.0.0.1:3000',
  'https://email-assistant-mu-ecru.vercel.app',
  typeof env !== 'undefined' ? env.CLIENT_URL : process.env.CLIENT_URL
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) !== -1 || /\.vercel\.app$/.test(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  })
);
app.use(morgan('dev'));
app.use(compression());
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date(),
    version: '1.0.0',
    service: 'EmailAI_Assistant_Backend',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/emails', emailRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/integrations', integrationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/activity', analyticsRoutes);

// Error Handling
app.use(notFoundHandler);
app.use(globalErrorHandler);

// Start Server
async function start() {
  await connectDB();

  server.listen(env.PORT, () => {
    console.log(`=======================================================`);
    console.log(`🚀 Intelligent Email Assistant Backend running`);
    console.log(`📡 URL: http://localhost:${env.PORT}`);
    console.log(`🌐 Health: http://localhost:${env.PORT}/api/health`);
    console.log(`💻 Environment: ${env.NODE_ENV}`);
    console.log(`=======================================================`);
  });
}

start().catch((err) => {
  console.error('Fatal Server Boot Error:', err);
  process.exit(1);
});

module.exports = { app, server };
