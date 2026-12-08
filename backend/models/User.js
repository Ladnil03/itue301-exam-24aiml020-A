const mongoose = require('mongoose');
const { USER_ROLES } = require('../utils/constants');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      // Exclude password hash by default so queries never leak credentials accidentally.
      select: false,
    },
    phone: {
      type: String,
      match: [/^[0-9]{10}$/, 'Phone number must be exactly 10 digits'],
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: 'patient',
    },
  },
  {
    timestamps: true,
    // Explicit collection name prevents Mongoose from pluralizing to 'users'.
    collection: 'User',
  }
);

// Password hashing is handled in authController rather than a schema hook
// so the model remains purely declarative and easy to reason about.
module.exports = mongoose.model('User', userSchema);
