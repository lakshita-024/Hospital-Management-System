require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xssClean = require('xss-clean');
const { body, validationResult } = require('express-validator');
const { errorHandler } = require('./middleware/errorHandler');
const logger = require('./middleware/logger');

const Sentry = require('@sentry/node');

const hospitalRoutes = require('./routes/hospitalRoutes');
const bedRoutes = require('./routes/bedRoutes');
const specializationRoutes = require('./routes/specializationRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const authRoutes = require('./routes/authRoutes');
const authenticateJWT = require('./middleware/authenticateJWT');

const app = express();

// Initialize Sentry (latest SDK automatically instruments Express)
Sentry.init({
  dsn:
    process.env.SENTRY_DSN ||
    'https://2d0200993707c8ef0fbfadc3d0880c1c@o4509896176107521.ingest.us.sentry.io/4509896286994432',
  tracesSampleRate: 1.0,
});

// The Sentry request handler must be the first middleware on the app
app.use(Sentry.Handlers.requestHandler());
// Performance monitoring middleware - tracingHandler - must be before other middlewares
app.use(Sentry.Handlers.tracingHandler());

// Security Middlewares
app.use(helmet());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Too many requests from this IP, please try again later.',
});
app.use(limiter);

app.use(mongoSanitize());
app.use(xssClean());

app.use(cors());
app.use(express.json());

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

// Register routes
app.use('/api/auth', authRoutes);
app.use('/api/bookings', authenticateJWT, bookingRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/beds', bedRoutes);
app.use('/api/specializations', specializationRoutes);

app.get('/', (req, res) => {
  res.send('Hello from Hospital Management Backend!');
});

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ message: 'Not found' });
});

// Sentry error handler middleware - should be before regular error handler
app.use(Sentry.Handlers.errorHandler());

// App centralized error handler
app.use(errorHandler);

// Logger middleware
app.use((req, res, next) => {
  logger.info('%s %s HTTP/%s', req.method, req.url, req.httpVersion);
  next();
});

module.exports = app;
