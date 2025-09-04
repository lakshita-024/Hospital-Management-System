const mongoose = require('mongoose');
const Bed = require('../models/Bed');
const AppError = require('../utils/appError'); // Adjust path as needed to your AppError

exports.getAllBeds = async (req, res, next) => {
  try {
    const beds = await Bed.find();
    res.json(beds);
  } catch (error) {
    next(error);
  }
};

exports.createBed = async (req, res, next) => {
  try {
    const bed = new Bed(req.body);
    const savedBed = await bed.save();
    res.status(201).json(savedBed);
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({
        errors: Object.values(error.errors).map(e => ({
          field: e.path,
          message: e.message
        }))
      });
    }
    next(error);
  }
};

exports.getBedById = async (req, res, next) => {
  try {
    const bed = await Bed.findById(req.params.id);
    if (!bed) {
      return next(new AppError('Bed not found', 404));
    }
    res.json(bed);
  } catch (error) {
    next(error);
  }
};

exports.updateBedById = async (req, res, next) => {
  try {
    const updatedBed = await Bed.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedBed) {
      return next(new AppError('Bed not found', 404));
    }
    res.json(updatedBed);
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({
        errors: Object.values(error.errors).map(e => ({
          field: e.path,
          message: e.message
        }))
      });
    }
    next(error);
  }
};

exports.deleteBedById = async (req, res, next) => {
  try {
    const deletedBed = await Bed.findByIdAndDelete(req.params.id);
    if (!deletedBed) {
      return next(new AppError('Bed not found', 404));
    }
    res.json({ message: 'Bed deleted' });
  } catch (error) {
    next(error);
  }
};
