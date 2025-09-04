const mongoose = require('mongoose');
const ObjectId = mongoose.Types.ObjectId;
const Booking = require('../models/Booking');
const AppError = require('../utils/appError'); // Adjust path as needed

exports.getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate(['hospital', 'bed']); // Populate both hospital and bed fields
    res.json(bookings);
  } catch (error) {
    next(error);
  }
};

exports.createBooking = async (req, res, next) => {
  try {
    const bookingData = {
      patientName: req.body.patientName,
      contact: req.body.contact,
      hospital: new ObjectId(req.body.hospitalId),
      bed: new ObjectId(req.body.bedId),
      user: new ObjectId(req.body.userId),
      bookingDate: req.body.bookingDate,
      status: req.body.status || 'pending',
    };

    const booking = new Booking(bookingData);
    const savedBooking = await booking.save();
    res.status(201).json(savedBooking);
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message,
      }));
      return res.status(400).json({ errors });
    }
    next(error);
  }
};

exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate(['hospital', 'bed']);
    if (!booking) {
      return next(new AppError('Booking not found', 404));
    }
    res.json(booking);
  } catch (error) {
    next(error);
  }
};

exports.updateBookingById = async (req, res, next) => {
  try {
    if (req.body.hospitalId) req.body.hospital = new ObjectId(req.body.hospitalId);
    if (req.body.bedId) req.body.bed = new ObjectId(req.body.bedId);
    if (req.body.userId) req.body.user = new ObjectId(req.body.userId);

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate(['hospital', 'bed']);

    if (!updatedBooking) {
      return next(new AppError('Booking not found', 404));
    }
    res.json(updatedBooking);
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message,
      }));
      return res.status(400).json({ errors });
    }
    next(error);
  }
};

exports.deleteBookingById = async (req, res, next) => {
  try {
    const deletedBooking = await Booking.findByIdAndDelete(req.params.id);
    if (!deletedBooking) {
      return next(new AppError('Booking not found', 404));
    }
    res.json({ message: 'Booking deleted' });
  } catch (error) {
    next(error);
  }
};
