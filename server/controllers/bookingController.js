import Booking from '../models/Booking.js';
import Vehicle from '../models/Vehicle.js';

/**
 * @desc    Create a new booking
 * @route   POST /api/bookings
 * @access  Private
 */
export const createBooking = async (req, res) => {
  const { vehicleId, pickupDate, dropoffDate, location, totalPrice, days, protectionAdded, extras, appliedPromo, discountPercentage } = req.body;

  try {
    if (!vehicleId || !pickupDate || !dropoffDate || !location || !totalPrice || !days) {
      return res.status(400).json({ message: 'Missing booking details. Verification failed.' });
    }

    const vehicle = await Vehicle.findOne({ id: vehicleId });
    if (!vehicle) {
      return res.status(404).json({ message: 'Selected vehicle not found.' });
    }

    if (vehicle.status !== 'Available') {
      return res.status(400).json({ message: `This vehicle is currently unavailable (${vehicle.status}).` });
    }

    const booking = new Booking({
      user: req.user._id,
      vehicle: vehicle._id,
      pickupDate,
      dropoffDate,
      location,
      totalPrice,
      days,
      protectionAdded: protectionAdded !== false,
      extras: extras || [],
      appliedPromo: appliedPromo || '',
      discountPercentage: discountPercentage || 0
    });

    const savedBooking = await booking.save();
    await savedBooking.populate('vehicle');

    res.status(201).json(savedBooking);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: 'Error processing booking request.' });
  }
};

/**
 * @desc    Get logged in user's bookings
 * @route   GET /api/bookings/my
 * @access  Private
 */
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('vehicle')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching bookings list.' });
  }
};

/**
 * @desc    Cancel a booking
 * @route   DELETE /api/bookings/:id
 * @access  Private
 */
export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Unauthorized cancellation request.' });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({ message: 'Booking successfully cancelled.', bookingId: booking._id });
  } catch (error) {
    res.status(500).json({ message: 'Error cancelling booking.' });
  }
};

/**
 * @desc    Get all bookings
 * @route   GET /api/bookings
 * @access  Private (Admin)
 */
export const getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({})
      .populate('user', 'name email phone')
      .populate('vehicle')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching all bookings.' });
  }
};

/**
 * @desc    Update booking status
 * @route   PUT /api/bookings/:id/status
 * @access  Private (Admin)
 */
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    booking.status = status;
    await booking.save();
    
    res.json(booking);
  } catch (error) {
    res.status(400).json({ message: 'Error updating booking status.' });
  }
};

/**
 * @desc    Update booking details (or handle pending extensions/payment requirements)
 * @route   PUT /api/bookings/:id
 * @access  Private (Admin)
 */
export const updateBooking = async (req, res) => {
  const { pickupDate, dropoffDate, location, totalPrice, days, protectionAdded, extras, status, vehicleId, appliedPromo, discountPercentage, reason, bypassPayment } = req.body;
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    let assignedVehicleDbId = booking.vehicle;
    if (vehicleId) {
      const vehicle = await Vehicle.findOne({ id: vehicleId });
      if (!vehicle) {
        return res.status(404).json({ message: 'Assigned vehicle not found.' });
      }
      assignedVehicleDbId = vehicle._id;
    }

    const finalStatus = status || booking.status;
    if (finalStatus === 'confirmed') {
      const finalPickupDate = pickupDate || booking.pickupDate;
      const finalDropoffDate = dropoffDate || booking.dropoffDate;

      const conflict = await Booking.findOne({
        _id: { $ne: booking._id },
        vehicle: assignedVehicleDbId,
        status: 'confirmed',
        $or: [
          {
            pickupDate: { $lte: finalDropoffDate },
            dropoffDate: { $gte: finalPickupDate }
          }
        ]
      });

      if (conflict) {
        return res.status(400).json({ message: 'Scheduling conflict: This vehicle is already reserved for the selected dates.' });
      }
    }

    const isPriceIncrease = totalPrice !== undefined && totalPrice > booking.totalPrice;
    const requiresPayment = isPriceIncrease && !bypassPayment;

    if (requiresPayment) {
      const additionalAmount = totalPrice - booking.totalPrice;
      booking.pendingChange = {
        pickupDate: pickupDate || booking.pickupDate,
        dropoffDate: dropoffDate || booking.dropoffDate,
        location: location || booking.location,
        days: days !== undefined ? days : booking.days,
        totalPrice: totalPrice,
        protectionAdded: protectionAdded !== undefined ? protectionAdded : booking.protectionAdded,
        extras: extras !== undefined ? extras : booking.extras,
        vehicle: assignedVehicleDbId,
        additionalAmount: parseFloat(additionalAmount.toFixed(2)),
        reason: reason || 'Booking Modification Request',
        paymentStatus: 'pending'
      };

      booking.auditLogs.push({
        action: 'Booking Changed',
        details: `Requested change: New total £${totalPrice.toFixed(2)} (Pending customer payment of £${additionalAmount.toFixed(2)}).`,
        reason: reason || 'Booking Modification Request'
      });

      const savedBooking = await booking.save();
      await savedBooking.populate('user', 'name email phone');
      await savedBooking.populate('vehicle');
      return res.json(savedBooking);
    }

    booking.pendingChange = {
      pickupDate: '',
      dropoffDate: '',
      location: '',
      days: 0,
      totalPrice: 0,
      protectionAdded: true,
      extras: [],
      additionalAmount: 0,
      reason: '',
      paymentStatus: 'none'
    };

    const changes = [];
    const isExtension = (days !== undefined && days > booking.days);

    if (isExtension) {
      const extraDays = days - booking.days;
      const oldPrice = booking.totalPrice || 0;
      const newPrice = totalPrice !== undefined ? totalPrice : oldPrice;
      const extraCost = newPrice - oldPrice;
      changes.push(`Extended by ${extraDays} more day(s). (Paid before: £${oldPrice.toFixed(2)}, Additional cost: £${extraCost.toFixed(2)}, New total: £${newPrice.toFixed(2)}).`);
    } else {
      if (pickupDate && pickupDate !== booking.pickupDate) changes.push(`Pickup date changed from ${booking.pickupDate} to ${pickupDate}.`);
      if (dropoffDate && dropoffDate !== booking.dropoffDate) changes.push(`Return date changed from ${booking.dropoffDate} to ${dropoffDate}.`);
      if (days !== undefined && days !== booking.days) changes.push(`Rental days changed from ${booking.days} days to ${days} days.`);
    }

    if (location && location !== booking.location) changes.push(`Pickup location changed from ${booking.location} to ${location}.`);
    if (!isExtension && totalPrice !== undefined && totalPrice !== booking.totalPrice) changes.push(`Total price changed from £${booking.totalPrice.toFixed(2)} to £${totalPrice.toFixed(2)}.`);
    if (status && status !== booking.status) changes.push(`Booking status changed from ${booking.status} to ${status}.`);
    if (vehicleId && booking.vehicle.toString() !== assignedVehicleDbId.toString()) changes.push(`Assigned car changed.`);

    if (changes.length > 0) {
      booking.auditLogs.push({
        action: isExtension ? 'Extended Booking' : 'Changed Booking',
        details: changes.join(' '),
        reason: reason || 'No reason provided'
      });
    }

    if (pickupDate) booking.pickupDate = pickupDate;
    if (dropoffDate) booking.dropoffDate = dropoffDate;
    if (location) booking.location = location;
    if (totalPrice !== undefined) booking.totalPrice = totalPrice;
    if (days !== undefined) booking.days = days;
    if (protectionAdded !== undefined) booking.protectionAdded = protectionAdded;
    if (extras !== undefined) booking.extras = extras;
    if (status) booking.status = status;
    if (appliedPromo !== undefined) booking.appliedPromo = appliedPromo;
    if (discountPercentage !== undefined) booking.discountPercentage = discountPercentage;
    booking.vehicle = assignedVehicleDbId;

    const savedBooking = await booking.save();
    await savedBooking.populate('user', 'name email phone');
    await savedBooking.populate('vehicle');

    res.json(savedBooking);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: 'Error updating booking details.' });
  }
};

/**
 * @desc    Process balance payment for extension (Client only)
 * @route   POST /api/bookings/:id/pay-extension
 * @access  Private
 */
export const payExtension = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    if (!booking.pendingChange || booking.pendingChange.paymentStatus !== 'pending') {
      return res.status(400).json({ message: 'No pending modifications requiring payment.' });
    }

    const additionalAmount = booking.pendingChange.additionalAmount;
    const originalPrice = booking.totalPrice || 0;
    const oldDays = booking.days || 1;

    const changes = [];
    const isExtension = (booking.pendingChange.days !== undefined && booking.pendingChange.days > oldDays);

    if (isExtension) {
      const extraDays = booking.pendingChange.days - oldDays;
      changes.push(`Extended by ${extraDays} more day(s). Paid before: £${originalPrice.toFixed(2)}, Additional cost paid: £${additionalAmount.toFixed(2)}, New total: £${booking.pendingChange.totalPrice.toFixed(2)}.`);
    } else {
      if (booking.pendingChange.pickupDate && booking.pendingChange.pickupDate !== booking.pickupDate) {
        changes.push(`Pickup date changed from ${booking.pickupDate} to ${booking.pendingChange.pickupDate}.`);
      }
      if (booking.pendingChange.dropoffDate && booking.pendingChange.dropoffDate !== booking.dropoffDate) {
        changes.push(`Return date changed from ${booking.dropoffDate} to ${booking.pendingChange.dropoffDate}.`);
      }
      if (booking.pendingChange.days !== undefined && booking.pendingChange.days !== booking.days) {
        changes.push(`Rental days changed from ${booking.days} days to ${booking.pendingChange.days} days.`);
      }
    }

    if (booking.pendingChange.location && booking.pendingChange.location !== booking.location) {
      changes.push(`Pickup location changed from ${booking.location} to ${booking.pendingChange.location}.`);
    }
    if (!isExtension && booking.pendingChange.totalPrice !== undefined && booking.pendingChange.totalPrice !== booking.totalPrice) {
      changes.push(`Total price changed from £${originalPrice.toFixed(2)} to £${booking.pendingChange.totalPrice.toFixed(2)} (Additional cost paid: £${additionalAmount.toFixed(2)}).`);
    }
    if (booking.pendingChange.vehicle && booking.vehicle.toString() !== booking.pendingChange.vehicle.toString()) {
      changes.push(`Assigned car changed.`);
    }

    const logDetails = changes.join(' ');

    if (booking.pendingChange.pickupDate) booking.pickupDate = booking.pendingChange.pickupDate;
    if (booking.pendingChange.dropoffDate) booking.dropoffDate = booking.pendingChange.dropoffDate;
    if (booking.pendingChange.location) booking.location = booking.pendingChange.location;
    if (booking.pendingChange.days) booking.days = booking.pendingChange.days;
    if (booking.pendingChange.totalPrice) booking.totalPrice = booking.pendingChange.totalPrice;
    if (booking.pendingChange.protectionAdded !== undefined) booking.protectionAdded = booking.pendingChange.protectionAdded;
    if (booking.pendingChange.extras !== undefined) booking.extras = booking.pendingChange.extras;
    if (booking.pendingChange.vehicle) booking.vehicle = booking.pendingChange.vehicle;

    booking.auditLogs.push({
      action: isExtension ? 'Extended Booking' : 'Booking Changed',
      details: logDetails || 'Booking changes applied and payment completed.',
      reason: booking.pendingChange.reason || 'Additional payment completed'
    });

    booking.pendingChange = {
      pickupDate: '',
      dropoffDate: '',
      location: '',
      days: 0,
      totalPrice: 0,
      protectionAdded: true,
      extras: [],
      additionalAmount: 0,
      reason: '',
      paymentStatus: 'none'
    };

    const savedBooking = await booking.save();
    await savedBooking.populate('user', 'name email phone');
    await savedBooking.populate('vehicle');

    res.json(savedBooking);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error processing extension payment transaction.' });
  }
};

/**
 * @desc    Permanently delete a booking
 * @route   DELETE /api/bookings/:id/permanent
 * @access  Private (Admin)
 */
export const deleteBookingPermanently = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    res.json({ message: 'Booking permanently removed from records.', bookingId: booking._id });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting booking.' });
  }
};
