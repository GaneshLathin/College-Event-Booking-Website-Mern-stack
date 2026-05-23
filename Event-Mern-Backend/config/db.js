const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`🟢 MongoDB Connected: ${conn.connection.host}`);

    // Seed default ADMIN user
    await seedAdminUser();
  } catch (error) {
    console.error(`🔴 MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

const seedAdminUser = async () => {
  try {
    const adminEmail = 'selvaraj06061974@gmail.com';
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('Ganesh@123', 10);
      const admin = new User({
        name: 'Admin User',
        email: adminEmail,
        password: hashedPassword,
        role: 'ADMIN',
        interests: []
      });

      await admin.save();
      console.log(`👥 Default ADMIN user seeded successfully: ${adminEmail}`);
    } else {
      // Force update password to guarantee it matches Ganesh@123
      const hashedPassword = await bcrypt.hash('Ganesh@123', 10);
      existingAdmin.password = hashedPassword;
      existingAdmin.role = 'ADMIN';
      await existingAdmin.save();
      console.log(`👥 Default ADMIN user credentials verified and updated: ${adminEmail}`);
    }
  } catch (error) {
    console.error(`🔴 Seeding ADMIN user failed: ${error.message}`);
  }
};

module.exports = connectDB;
