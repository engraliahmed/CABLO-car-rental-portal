import Inquiry from '../models/Inquiry.js';

/**
 * @desc    Submit a corporate/business inquiry
 * @route   POST /api/inquiries
 * @access  Public
 */
export const createInquiry = async (req, res) => {
  const { name, email, company, fleetSize, message } = req.body;

  try {
    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required.' });
    }

    const inquiry = new Inquiry({
      name,
      email,
      company: company || '',
      fleetSize: fleetSize || '5 - 20 Vehicles',
      message: message || ''
    });

    const savedInquiry = await inquiry.save();
    res.status(201).json(savedInquiry);
  } catch (error) {
    res.status(400).json({ message: 'Error submitting your inquiry. Please try again.' });
  }
};

/**
 * @desc    Get all inquiries
 * @route   GET /api/inquiries
 * @access  Private (Admin)
 */
export const getInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find({}).sort({ createdAt: -1 });
    res.json(inquiries);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching inquiries.' });
  }
};

/**
 * @desc    Update inquiry read status
 * @route   PUT /api/inquiries/:id/read
 * @access  Private (Admin)
 */
export const updateInquiryReadStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const inquiry = await Inquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry message not found.' });
    }

    inquiry.status = status;
    await inquiry.save();

    res.json(inquiry);
  } catch (error) {
    res.status(400).json({ message: 'Error updating message status.' });
  }
};

/**
 * @desc    Update admin notes for inquiry
 * @route   PUT /api/inquiries/:id/notes
 * @access  Private (Admin)
 */
export const updateInquiryNotes = async (req, res) => {
  try {
    const { adminNotes } = req.body;
    const inquiry = await Inquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry message not found.' });
    }

    inquiry.adminNotes = adminNotes || '';
    await inquiry.save();

    res.json(inquiry);
  } catch (error) {
    res.status(400).json({ message: 'Error saving follow-up notes.' });
  }
};

/**
 * @desc    Delete corporate inquiry
 * @route   DELETE /api/inquiries/:id
 * @access  Private (Admin)
 */
export const deleteInquiry = async (req, res) => {
  try {
    const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry message not found.' });
    }
    res.json({ message: 'Corporate inquiry message deleted.', id: inquiry._id });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting message.' });
  }
};
