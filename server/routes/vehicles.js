import express from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import {
  getVehicles,
  getVehicleById,
  addVehicle,
  updateVehicle,
  deleteVehicle
} from '../controllers/vehicleController.js';

const router = express.Router();

// @route   GET /api/vehicles
// @desc    Get all fleet vehicles
router.get('/', getVehicles);

// @route   GET /api/vehicles/:id
// @desc    Get a single vehicle by its numeric ID
router.get('/:id', getVehicleById);

// @route   POST /api/vehicles
// @desc    Add a new vehicle to fleet (Admin only)
router.post('/', protect, adminOnly, addVehicle);

// @route   PUT /api/vehicles/:id
// @desc    Update a vehicle (Admin only)
router.put('/:id', protect, adminOnly, updateVehicle);

// @route   DELETE /api/vehicles/:id
// @desc    Remove a vehicle from fleet (Admin only)
router.delete('/:id', protect, adminOnly, deleteVehicle);

export default router;
