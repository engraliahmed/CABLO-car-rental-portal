import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  tagline: {
    type: String,
    trim: true
  },
  price: {
    type: Number,
    required: true
  },
  type: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  image: {
    type: String,
    required: true
  },
  badge: {
    type: String,
    default: ''
  },
  specs: {
    seats: { type: Number, default: 5 },
    luggage: { type: Number, default: 2 },
    transmission: { type: String, default: 'Automatic' },
    fuel: { type: String, default: 'Electric' },
    drive: { type: String, default: 'AWD' }
  },
  features: {
    type: [String],
    default: []
  },
  status: {
    type: String,
    enum: ['Available', 'Maintenance', 'Rented'],
    default: 'Available'
  }
}, {
  timestamps: true
});

const Vehicle = mongoose.model('Vehicle', vehicleSchema);
export default Vehicle;
