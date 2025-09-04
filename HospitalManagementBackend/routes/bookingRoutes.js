const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const authenticateJWT = require('../middleware/authenticateJWT');
const authorizeRole = require('../middleware/authorizeRole');

// Validation middleware for booking creation
const validateBooking = [
  body('hospitalId').notEmpty().withMessage('Hospital ID is required'),
  body('bedId').notEmpty().withMessage('Bed ID is required'),
  body('userId').notEmpty().withMessage('User ID is required'),
  body('bookingDate').isISO8601().withMessage('Valid booking date is required'),
];

// Validation result handler
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Routes
router.post(
  '/',
  authenticateJWT,
  authorizeRole(['admin', 'user']),
  validateBooking,
  handleValidation,
  bookingController.createBooking
);

router.get(
  '/',
  authenticateJWT,
  authorizeRole(['admin', 'user']),
  bookingController.getAllBookings
);

router.get(
  '/:id',
  authenticateJWT,
  authorizeRole(['admin', 'user']),
  bookingController.getBookingById
);

router.put(
  '/:id',
  authenticateJWT,
  authorizeRole(['admin', 'user']),
  bookingController.updateBookingById
);

router.delete(
  '/:id',
  authenticateJWT,
  authorizeRole(['admin']),
  bookingController.deleteBookingById
);

module.exports = router;
