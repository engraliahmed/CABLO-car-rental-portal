import Vehicle from '../models/Vehicle.js';

/**
 * @desc    Get all fleet vehicles
 * @route   GET /api/vehicles
 * @access  Public
 */
export const getVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({});
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching vehicles list.' });
  }
};

/**
 * @desc    Get a single vehicle by its numeric ID
 * @route   GET /api/vehicles/:id
 * @access  Public
 */
export const getVehicleById = async (req, res) => {
  try {
    const vehicle = await Vehicle.findOne({ id: parseInt(req.params.id) });
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found.' });
    }
    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching vehicle details.' });
  }
};

/**
 * @desc    Add a new vehicle to fleet
 * @route   POST /api/vehicles
 * @access  Private (Admin)
 */
export const addVehicle = async (req, res) => {
  const { name, tagline, price, type, category, image, badge, specs, features } = req.body;

  try {
    const lastVehicle = await Vehicle.findOne().sort({ id: -1 });
    const nextId = lastVehicle ? lastVehicle.id + 1 : 1;

    const newVehicle = new Vehicle({
      id: nextId,
      name,
      tagline,
      price,
      type,
      category,
      image,
      badge: badge || '',
      specs: specs || {},
      features: features || []
    });

    const savedVehicle = await newVehicle.save();
    res.status(201).json(savedVehicle);
  } catch (error) {
    res.status(400).json({ message: 'Error creating vehicle. Please verify input data.' });
  }
};

/**
 * @desc    Update a vehicle details
 * @route   PUT /api/vehicles/:id
 * @access  Private (Admin)
 */
export const updateVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findOneAndUpdate(
      { id: parseInt(req.params.id) },
      req.body,
      { new: true, runValidators: true }
    );
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found.' });
    }
    res.json(vehicle);
  } catch (error) {
    res.status(400).json({ message: 'Error updating vehicle record.' });
  }
};

/**
 * @desc    Remove a vehicle from fleet
 * @route   DELETE /api/vehicles/:id
 * @access  Private (Admin)
 */
export const deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findOneAndDelete({ id: parseInt(req.params.id) });
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found.' });
    }
    res.json({ message: 'Vehicle successfully removed from fleet.', id: vehicle.id });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting vehicle record.' });
  }
};
