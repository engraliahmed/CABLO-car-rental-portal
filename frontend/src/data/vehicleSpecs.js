export const MOCK_GALLERY_IMAGES = {
  Electric: [
    'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?q=80&w=2070&auto=format&fit=crop'
  ],
  SUV: [
    'https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=2069&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?q=80&w=2070&auto=format&fit=crop'
  ],
  default: [
    'https://images.unsplash.com/photo-1542282088-fe8426682b8f?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?q=80&w=2070&auto=format&fit=crop'
  ]
};

export const VEHICLE_METRICS = {
  1: { speed: '155 mph', accel: '4.7s', power: '335 hp', range: '580 mi', drivetrain: 'RWD' }, // BMW 5 Series
  2: { speed: '140 mph', accel: '5.8s', power: '283 hp', range: '272 mi', drivetrain: 'RWD' }, // Tesla Model 3
  3: { speed: '135 mph', accel: '6.2s', power: '247 hp', range: '450 mi', drivetrain: 'AWD' }, // Range Rover Velar
  4: { speed: '130 mph', accel: '7.3s', power: '201 hp', range: '520 mi', drivetrain: 'AWD' }, // Audi A4
  5: { speed: '200 mph', accel: '1.99s', power: '1020 hp', range: '396 mi', drivetrain: 'AWD' } // Tesla Model S Plaid
};

export const getVehicleSpecs = (carId) => {
  return VEHICLE_METRICS[carId] || { speed: '145 mph', accel: '5.2s', power: '280 hp', range: '480 mi', drivetrain: 'AWD' };
};
