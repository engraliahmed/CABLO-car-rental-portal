import express from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import {
  createInquiry,
  getInquiries,
  updateInquiryReadStatus,
  updateInquiryNotes,
  deleteInquiry
} from '../controllers/inquiryController.js';

const router = express.Router();

// @route   POST /api/inquiries
// @desc    Submit a corporate/business inquiry
router.post('/', createInquiry);

// @route   GET /api/inquiries
// @desc    Get all inquiries (Admin only)
router.get('/', protect, adminOnly, getInquiries);

// @route   PUT /api/inquiries/:id/read
// @desc    Update inquiry read status (Admin only)
router.put('/:id/read', protect, adminOnly, updateInquiryReadStatus);

// @route   PUT /api/inquiries/:id/notes
// @desc    Update admin notes for inquiry (Admin only)
router.put('/:id/notes', protect, adminOnly, updateInquiryNotes);

// @route   DELETE /api/inquiries/:id
// @desc    Delete corporate inquiry (Admin only)
router.delete('/:id', protect, adminOnly, deleteInquiry);

export default router;
