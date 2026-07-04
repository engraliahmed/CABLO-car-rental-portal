import express from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import {
  getPromos,
  createPromo,
  updatePromo,
  deletePromo,
  validatePromo
} from '../controllers/promoController.js';

const router = express.Router();

// @route   GET /api/promos
// @desc    Get all promo codes (Admin only)
router.get('/', protect, adminOnly, getPromos);

// @route   POST /api/promos
// @desc    Create a new promo code (Admin only)
router.post('/', protect, adminOnly, createPromo);

// @route   PUT /api/promos/:id
// @desc    Update a promo code (Admin only)
router.put('/:id', protect, adminOnly, updatePromo);

// @route   DELETE /api/promos/:id
// @desc    Delete a promo code (Admin only)
router.delete('/:id', protect, adminOnly, deletePromo);

// @route   POST /api/promos/validate
// @desc    Validate a promo code for users
router.post('/validate', validatePromo);

export default router;
