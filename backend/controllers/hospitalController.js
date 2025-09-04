const Hospital = require('../models/Hospital');
const AppError = require('../utils/appError'); // Assuming AppError class is exported here

exports.getAllHospitals = async (req, res, next) => {
  try {
    const hospitals = await Hospital.find();
    res.json(hospitals);
  } catch (error) {
    next(error);
  }
};

exports.getHospitalById = async (req, res, next) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      return next(new AppError('Hospital not found', 404));
    }
    res.json(hospital);
  } catch (error) {
    next(error);
  }
};

exports.createHospital = async (req, res, next) => {
  try {
    const newHospital = new Hospital(req.body);
    const savedHospital = await newHospital.save();
    res.status(201).json(savedHospital);
  } catch (error) {
    if (error.name === 'ValidationError') {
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

exports.updateHospital = async (req, res, next) => {
  try {
    const updatedHospital = await Hospital.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedHospital) {
      return next(new AppError('Hospital not found', 404));
    }
    res.json(updatedHospital);
  } catch (error) {
    if (error.name === 'ValidationError') {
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

exports.deleteHospital = async (req, res, next) => {
  try {
    const deleted = await Hospital.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return next(new AppError('Hospital not found', 404));
    }
    res.json({ message: 'Hospital deleted' });
  } catch (error) {
    next(error);
  }
};
