const express = require('express');
const router = express.Router();
const specializationController = require('../controllers/specializationController');

router.get('/', specializationController.getAllSpecializations);
router.post('/', specializationController.createSpecialization);
router.get('/:id', specializationController.getSpecializationById);
router.put('/:id', specializationController.updateSpecialization);    // fixed
router.delete('/:id', specializationController.deleteSpecialization);  // fixed

module.exports = router;
