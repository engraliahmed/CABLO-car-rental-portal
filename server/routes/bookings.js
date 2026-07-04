import express from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import {
  createBooking,
  getMyBookings,
  cancelBooking,
  getBookings,
  updateBookingStatus,
  updateBooking,
  payExtension,
  deleteBookingPermanently
} from '../controllers/bookingController.js';

const router = express.Router();

// @route   POST /api/bookings
// @desc    Create a new booking
router.post('/', protect, createBooking);

// @route   GET /api/bookings/my
// @desc    Get logged in user's bookings
router.get('/my', protect, getMyBookings);

// @route   DELETE /api/bookings/:id
// @desc    Cancel a booking
router.delete('/:id', protect, cancelBooking);

// @route   GET /api/bookings
// @desc    Get all bookings (Admin only)
router.get('/', protect, adminOnly, getBookings);

// @route   PUT /api/bookings/:id/status
// @desc    Update booking status (Admin only)
router.put('/:id/status', protect, adminOnly, updateBookingStatus);

// @route   PUT /api/bookings/:id
// @desc    Update booking details (or handle pending extensions/payment requirements) (Admin only)
router.put('/:id', protect, adminOnly, updateBooking);

// @route   POST /api/bookings/:id/pay-extension
// @desc    Process additional extension balance payment and finalize booking extension (Client only)
router.post('/:id/pay-extension', protect, payExtension);

// @route   DELETE /api/bookings/:id/permanent
// @desc    Permanently delete booking from database (Admin only)
router.delete('/:id/permanent', protect, adminOnly, deleteBookingPermanently);

export default router;
