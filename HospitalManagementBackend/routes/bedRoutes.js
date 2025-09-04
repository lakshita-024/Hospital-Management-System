const express = require('express');
const router = express.Router();
const bedController = require('../controllers/bedController');

router.get('/', bedController.getAllBeds);
router.post('/', bedController.createBed);
router.get('/:id', bedController.getBedById);
router.put('/:id', bedController.updateBedById);
router.delete('/:id', bedController.deleteBedById);

module.exports = router;
