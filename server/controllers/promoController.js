import PromoCode from '../models/PromoCode.js';

/**
 * @desc    Get all promo codes
 * @route   GET /api/promos
 * @access  Private (Admin)
 */
export const getPromos = async (req, res) => {
  try {
    const promos = await PromoCode.find({}).sort({ createdAt: -1 });
    res.json(promos);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching promo codes.' });
  }
};

/**
 * @desc    Create a new promo code
 * @route   POST /api/promos
 * @access  Private (Admin)
 */
export const createPromo = async (req, res) => {
  const { code, discountPercentage, expiresAt, isActive } = req.body;

  try {
    if (!code || discountPercentage === undefined || !expiresAt) {
      return res.status(400).json({ message: 'Please enter all required fields.' });
    }

    if (typeof code !== 'string' || typeof expiresAt !== 'string') {
      return res.status(400).json({ message: 'Invalid input types. Fields must be strings.' });
    }

    const promoExists = await PromoCode.findOne({ code: code.toUpperCase().trim() });
    if (promoExists) {
      return res.status(400).json({ message: 'A promotional code with this name already exists.' });
    }

    const promo = new PromoCode({
      code: code.toUpperCase().trim(),
      discountPercentage: parseFloat(discountPercentage),
      expiresAt,
      isActive: isActive !== false
    });

    const savedPromo = await promo.save();
    res.status(201).json(savedPromo);
  } catch (error) {
    res.status(400).json({ message: 'Error creating promotional code.' });
  }
};

/**
 * @desc    Update a promo code
 * @route   PUT /api/promos/:id
 * @access  Private (Admin)
 */
export const updatePromo = async (req, res) => {
  const { code, discountPercentage, expiresAt, isActive } = req.body;

  try {
    const promo = await PromoCode.findById(req.params.id);
    if (!promo) {
      return res.status(404).json({ message: 'Promotional code not found.' });
    }

    if (code) promo.code = code.toUpperCase().trim();
    if (discountPercentage !== undefined) promo.discountPercentage = parseFloat(discountPercentage);
    if (expiresAt) promo.expiresAt = expiresAt;
    if (isActive !== undefined) promo.isActive = isActive;

    const updatedPromo = await promo.save();
    res.json(updatedPromo);
  } catch (error) {
    res.status(400).json({ message: 'Error updating promotional code.' });
  }
};

/**
 * @desc    Delete a promo code
 * @route   DELETE /api/promos/:id
 * @access  Private (Admin)
 */
export const deletePromo = async (req, res) => {
  try {
    const promo = await PromoCode.findByIdAndDelete(req.params.id);
    if (!promo) {
      return res.status(404).json({ message: 'Promotional code not found.' });
    }
    res.json({ message: 'Promotional code deleted successfully.', id: promo._id });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting promotional code.' });
  }
};

/**
 * @desc    Validate a promo code for users
 * @route   POST /api/promos/validate
 * @access  Public
 */
export const validatePromo = async (req, res) => {
  const { code } = req.body;

  try {
    if (!code) {
      return res.status(400).json({ message: 'Please enter a coupon code.' });
    }

    if (typeof code !== 'string') {
      return res.status(400).json({ message: 'Invalid input types. Code must be a string.' });
    }

    const promo = await PromoCode.findOne({ code: code.toUpperCase().trim() });
    if (!promo) {
      return res.status(404).json({ message: 'Invalid coupon code. Please try another one.' });
    }

    if (!promo.isActive) {
      return res.status(400).json({ message: 'This coupon code has been deactivated.' });
    }

    const todayStr = new Date().toISOString().split('T')[0];
    if (promo.expiresAt < todayStr) {
      return res.status(400).json({ message: 'This coupon code has expired.' });
    }

    res.json({
      code: promo.code,
      discountPercentage: promo.discountPercentage
    });
  } catch (error) {
    res.status(550).json({ message: 'Error validating coupon code.' });
  }
};
