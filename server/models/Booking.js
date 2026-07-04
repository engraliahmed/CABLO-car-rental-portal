import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  vehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: true
  },
  pickupDate: {
    type: String,
    required: true
  },
  dropoffDate: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  totalPrice: {
    type: Number,
    required: true
  },
  days: {
    type: Number,
    required: true
  },
  protectionAdded: {
    type: Boolean,
    default: true
  },
  extras: {
    type: [String],
    default: []
  },
  status: {
    type: String,
    enum: ['confirmed', 'cancelled'],
    default: 'confirmed'
  },
  appliedPromo: {
    type: String,
    default: ''
  },
  discountPercentage: {
    type: Number,
    default: 0
  },
  pendingChange: {
    pickupDate: { type: String, default: '' },
    dropoffDate: { type: String, default: '' },
    location: { type: String, default: '' },
    days: { type: Number, default: 0 },
    totalPrice: { type: Number, default: 0 },
    protectionAdded: { type: Boolean, default: true },
    extras: { type: [String], default: [] },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    additionalAmount: { type: Number, default: 0 },
    reason: { type: String, default: '' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'none'], default: 'none' }
  },
  auditLogs: [{
    action: { type: String, default: 'Booking Changed' },
    timestamp: { type: Date, default: Date.now },
    details: { type: String, default: '' },
    reason: { type: String, default: '' }
  }]
}, {
  timestamps: true
});

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
