const Specialization = require('../models/Specialization');
const AppError = require('../utils/appError'); // Adjust path if needed

exports.getAllSpecializations = async (req, res, next) => {
  try {
    const specs = await Specialization.find();
    res.json(specs);
  } catch (error) {
    next(error);
  }
};

exports.getSpecializationById = async (req, res, next) => {
  try {
    const spec = await Specialization.findById(req.params.id);
    if (!spec) {
      return next(new AppError('Specialization not found', 404));
    }
    res.json(spec);
  } catch (error) {
    next(error);
  }
};

exports.createSpecialization = async (req, res, next) => {
  try {
    const newSpec = new Specialization(req.body);
    const savedSpec = await newSpec.save();
    res.status(201).json(savedSpec);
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

exports.updateSpecialization = async (req, res, next) => {
  try {
    const updatedSpec = await Specialization.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedSpec) {
      return next(new AppError('Specialization not found', 404));
    }
    res.json(updatedSpec);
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

exports.deleteSpecialization = async (req, res, next) => {
  try {
    const deletedSpec = await Specialization.findByIdAndDelete(req.params.id);
    if (!deletedSpec) {
      return next(new AppError('Specialization not found', 404));
    }
    res.json({ message: 'Specialization deleted' });
  } catch (error) {
    next(error);
  }
};
