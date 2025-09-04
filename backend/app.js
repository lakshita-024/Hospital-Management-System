require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xssClean = require('xss-clean');
const { body, validationResult } = require('express-validator');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./middleware/logger');

const Sentry = require('@sentry/node');

const hospitalRoutes = require('./routes/hospitalRoutes');
const bedRoutes = require('./routes/bedRoutes');
const specializationRoutes = require('./routes/specializationRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const authRoutes = require('./routes/authRoutes');
const authenticateJWT = require('./middleware/authenticateJWT');
const appointmentRoutes = require('./routes/appointments');
const hospitalUserRoutes = require('./routes/hospitalUser');
const doctorUserRoutes = require('./routes/doctorUser');

const app = express();

// Logger middleware - logs every incoming request
app.use((req, res, next) => {
  if (logger && typeof logger.info === 'function') {
    logger.info('%s %s HTTP/%s', req.method, req.url, req.httpVersion);
  } else {
    console.log('%s %s HTTP/%s', req.method, req.url, req.httpVersion);
  }
  next();
});

// Initialize Sentry error tracking
Sentry.init({
  dsn:
    process.env.SENTRY_DSN ||
    'https://2d0200993707c8ef0fbfadc3d0880c1c@o4509896176107521.ingest.us.sentry.io/4509896286994432',
  tracesSampleRate: 1.0,
});

// Optionally enable Sentry middlewares if needed
// app.use(Sentry.Handlers.requestHandler());
// app.use(Sentry.Handlers.tracingHandler());

// Security middlewares
app.use(helmet());
//app.use(mongoSanitize());
//app.use(xssClean());
app.use(cors());

// Body parser middleware
app.use(express.json());

// Rate limiting middleware
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Too many requests from this IP, please try again later.',
});
app.use(limiter);

// Test validation example route
app.post(
  '/test-validation',
  [
    body('username').notEmpty().withMessage('Username is required').trim().escape(),
    body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });
    res.json({ message: 'Validation passed!', data: req.body });
  }
);

// Register API routes
app.use('/api/auth', authRoutes);
app.use('/api/bookings', authenticateJWT, bookingRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/beds', bedRoutes);
app.use('/api/specializations', specializationRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/hospital-users', hospitalUserRoutes);
app.use('/api/doctor-users', doctorUserRoutes);
// Root route - simple health check or welcome message
app.get('/', (req, res) => {
  res.send('Hello from Hospital Management Backend!');
});

// 404 handler for unknown routes (should be after all route handlers)
app.use((req, res, next) => {
  res.status(404).json({ message: 'Not found' });
});

// Optionally enable Sentry error handler middleware if using Sentry error tracking
// app.use(Sentry.Handlers.errorHandler());

// Centralized error handler middleware (should be last)
//app.use(errorHandler);

module.exports = app;
