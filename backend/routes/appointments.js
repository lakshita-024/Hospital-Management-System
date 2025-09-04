const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Appointment = require('../models/Appointment');
const authenticateJWT = require('../middleware/authenticateJWT'); // Auth middleware

// Create a new appointment with validation and authentication
router.post(
  '/',
  authenticateJWT,
  [
    body('patientName').notEmpty().withMessage('Patient name is required').trim(),
    body('hospitalId').notEmpty().withMessage('Hospital ID is required').isMongoId().withMessage('Invalid hospital ID'),
    body('doctorName').notEmpty().withMessage('Doctor name is required').trim(),
    body('appointmentDate').notEmpty().withMessage('Appointment date is required').isISO8601().toDate().withMessage('Invalid date format'),
    body('contact').notEmpty().withMessage('Contact is required').isEmail().withMessage('Invalid email format'),
    body('status').optional().isIn(['pending', 'confirmed', 'cancelled', 'completed']).withMessage('Invalid status value'),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() }); // validation errors
    }

    try {
      const { patientName, hospitalId, doctorName, appointmentDate, status, contact } = req.body;

      const appointment = new Appointment({
        patientName,
        hospital: hospitalId,
        doctorName,
        appointmentDate,
        status,
        contact,
      });

      const savedAppointment = await appointment.save();
      res.status(201).json(savedAppointment);
    } catch (error) {
      error.statusCode = 500;
      error.details = error.message;
      next(error);
    }
  }
);

// Get all appointments (optional filter by hospitalId or patientName)
router.get('/', async (req, res, next) => {
  try {
    const { hospitalId, patientName } = req.query;

    let filter = {};
    if (hospitalId) filter.hospital = hospitalId;
    if (patientName) filter.patientName = patientName;

    const appointments = await Appointment.find(filter).populate('hospital');
    res.json(appointments);
  } catch (error) {
    error.statusCode = 500;
    error.details = error.message;
    next(error);
  }
});

// Get appointments by hospitalId from URL param
router.get('/:hospitalId', async (req, res, next) => {
  try {
    const hospitalId = req.params.hospitalId;
    const appointments = await Appointment.find({ hospital: hospitalId }).populate('hospital');
    res.json(appointments);
  } catch (error) {
    error.statusCode = 500;
    error.details = error.message;
    next(error);
  }
});

// Update appointment status route
router.patch('/:id/status', authenticateJWT, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // TODO: Trigger notifications (email/SMS) here if needed

    res.json(appointment);
  } catch (error) {
    error.statusCode = 500;
    error.details = error.message;
    next(error);
  }
});

module.exports = router;
