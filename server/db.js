import mongoose from 'mongoose';
import Vehicle from './models/Vehicle.js';
import User from './models/User.js';

const initialFleet = [
  {
    id: 1,
    name: "BMW 5 Series",
    tagline: "Luxury Performance Sedan",
    price: 145,
    type: "Sedan",
    category: "Luxury",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAj4rnWmSQEnR-YWXJ7DL1N4drtlAQSHyZ5uV15sr6NF3M185CuSS33BS5cArJzHQ3M5UpZsUsiBUOvQYZZqQiBovCf6TKFJ1sWMcmAyEgAwAsa1HKYX8XL4jEsKsBNfuiSJzmuL9E1_zTlrKwZJrtW-zk6vl-IiEXKzJtSXMq1Crr6WCMb76pDMUSQUWHzCik-tX_Dg9Uy6tarG6SilaBzus2ppESPSqVddvpRZvWxHX4ADrLkdu8AC-SVd5rO8U320pxlFLyT1G4",
    badge: "Recommended",
    specs: {
      seats: 5,
      luggage: 2,
      transmission: "Automatic",
      fuel: "Petrol/Diesel",
      drive: "RWD"
    },
    features: ["Leather Seats", "GPS Navigation", "Sunroof"]
  },
  {
    id: 2,
    name: "Tesla Model 3",
    tagline: "Sustainable Innovation",
    price: 120,
    type: "Sedan",
    category: "Electric",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDfsYb29GPalDFX2bhluGIGZUq2HXBOcNpZ_xqGJAdemLoBYsxApoTDrYSYr4ZwkXJS9QeKw86nvlA_VDtxPM2dUMe67mcjnSGULdazC3iM8pgoQrNf69MavHCxU2LpM2uIYUw_8NH7B3zkUXc_p8AL6pxcJXiej-69NaYTqQPTPZsQjUdv_18RVZ0r7RMAbjEfFLoK3D8303_9BTB2fUg42Opv_-_6dwSSTn5hD6OiXSrQ1X-HalfHGp2wtZteOAjyYGIkFkKKOCw",
    badge: "All Electric",
    specs: {
      seats: 5,
      luggage: 1,
      transmission: "Automatic",
      fuel: "Electric",
      drive: "AWD"
    },
    features: ["GPS Navigation", "Leather Seats"]
  },
  {
    id: 3,
    name: "Range Rover Velar",
    tagline: "Premium All-Terrain SUV",
    price: 210,
    type: "SUV",
    category: "Luxury",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuD_CTx15_q7yNw7yoW6pe4FuXBkgDXQh9b50Zpyb8O7uvNTaqy1fxkvkxOJ5xCD3aZ761yHLayyx0lO6l-KMlCCmaCY-WaDMY0CJuelrqYbHcq4Xhw2RZV2MhMmlKI2F057BEXpVW-aTQCyssmxKYziaGhu66VDSLPcsqk5TaRs4X4nJnfxSU9Z3Txa-0QHX8AIUK1vxTPKPx8Vb_mIde_atnMG-YyR9MUzLUnBKTE2DMkxrWPwHfhoaZmOSP_CeOu4GCsUfKMDtcU",
    badge: "",
    specs: {
      seats: 5,
      luggage: 4,
      transmission: "Automatic",
      fuel: "Petrol/Diesel",
      drive: "4WD"
    },
    features: ["Leather Seats", "GPS Navigation", "Sunroof"]
  },
  {
    id: 4,
    name: "Audi A4",
    tagline: "Business Excellence",
    price: 98,
    type: "Sedan",
    category: "Luxury",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuA2PHLSIN4v91GDH6Yfb9_XOl_CHeQkPG1_NKpamPG2bULN6KLNpSzOTRIRgdRL59dd_jbNljL4P3VqNnxMGtdOjcUqyXmzZWHi_A1e9PJ4GKawLkwcHmPt4kNN2Q3U9ZwGV8gq-sHuU7QHwrcRtf5LXOLlymLPN1VKvjWuEe96PC_GenLz1voNx3-ngZflrhkRz86LFqqEOyH-yGi2GeLUL7jodmhOmJpghVc0pd7CJZJQXdTiX1tGTQGGMABbNv1Qz0sSBlWuCNw",
    badge: "",
    specs: {
      seats: 5,
      luggage: 2,
      transmission: "Automatic",
      fuel: "Hybrid",
      drive: "AWD"
    },
    features: ["GPS Navigation"]
  },
  {
    id: 5,
    name: "Tesla Model S Plaid",
    tagline: "The Architectural Driving Experience",
    price: 245,
    type: "Sedan",
    category: "Electric",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCDQbyGYctrmMP_vt91M7aVRwt09xYSErBy2538aVGkGL4WeU8kdgiVrfkupcZ82BLGTotIT29YtnGNDDb8irCTROy3HKFZ54KxiCXcf93OhnePT1ImV93MF0Hvh-LZwz9bj9b32OCnlVA8XOuYCDHVVcJW_BR400G0eIoXrQqbAKCvyA8Byx8QBX4EwxTBTvkqKgmbopC2ET-2pQADrI786XEviqQpBSPHXd1_634ttxIDTHJIjc2ViHtrZMh0jnxfTINQycEJfno",
    badge: "Plaid",
    specs: {
      seats: 5,
      luggage: 3,
      transmission: "Automatic",
      fuel: "Electric",
      drive: "AWD"
    },
    features: ["GPS Navigation", "Leather Seats", "Sunroof"]
  }
];

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/car-rental');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Seed default admin user on startup if it doesn't exist
    const adminEmail = process.env.SYSTEM_ADMIN_EMAIL || 'admin@cablo.com';
    const adminPassword = process.env.INITIAL_ADMIN_PASSWORD || 'AdminPassword123';

    const adminExists = await User.findOne({ email: adminEmail });
    if (!adminExists) {
      console.log(`Admin user ${adminEmail} not found. Seeding default admin user...`);
      const defaultAdmin = new User({
        name: 'Cablo Admin',
        email: adminEmail,
        password: adminPassword, // Will be hashed automatically by the User pre-save hook
        phone: '+1 (800) 555-0199',
        licenseNumber: 'ADMIN-000000',
        role: 'admin'
      });
      await defaultAdmin.save();
      console.log(`Successfully seeded default admin user: ${adminEmail}`);
    } else {
      // Ensure the designated admin email always has the admin role
      await User.updateOne({ email: adminEmail }, { role: 'admin' });
    }

    // Seed vehicles if empty
    const count = await Vehicle.countDocuments();
    if (count === 0) {
      console.log('Seeding initial fleet into database...');
      await Vehicle.insertMany(initialFleet);
      console.log('Seeding completed successfully!');
    }
  } catch (error) {
    console.error(`Database connection error: ${error.message}`);
    process.exit(1);
  }
};
