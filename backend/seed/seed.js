require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

const DOCTORS_DATA = [
  {
    name: 'Dr. Ananya Sharma',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Mehta',
    specialization: 'General Medicine',
    consultationFee: 300,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Patel',
    specialization: 'Orthopedics',
    consultationFee: 1000,
    isAvailable: false,
  },
];

const seedDatabase = async () => {
  await connectDB();

  // Clear existing records so re-running the seed script is idempotent.
  await Doctor.deleteMany({});
  await User.deleteMany({});

  const doctors = await Doctor.insertMany(DOCTORS_DATA);

  const doctorPasswordPlain = 'doctor123';
  const patientPasswordPlain = 'patient123';

  // Hash passwords explicitly with bcryptjs (10 salt rounds).
  const [doctorPasswordHash, patientPasswordHash] = await Promise.all([
    bcrypt.hash(doctorPasswordPlain, 10),
    bcrypt.hash(patientPasswordPlain, 10),
  ]);

  const users = await User.insertMany([
    {
      name: 'Dr. Ananya Sharma',
      email: 'doctor@medislot.com',
      password: doctorPasswordHash,
      phone: '9876543210',
      role: 'doctor',
    },
    {
      name: 'Aarav Verma',
      email: 'patient@medislot.com',
      password: patientPasswordHash,
      phone: '9123456780',
      role: 'patient',
    },
  ]);

  console.log(`\nSeeded ${doctors.length} doctors and ${users.length} users.`);
  console.log('--- Demo Credentials ---');
  console.log(`Doctor  | email: doctor@medislot.com  | password: ${doctorPasswordPlain}`);
  console.log(`Patient | email: patient@medislot.com | password: ${patientPasswordPlain}`);
  console.log('------------------------\n');

  await mongoose.connection.close();
};

seedDatabase().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});
