const mongoose = require('mongoose');
const {
  TIME_SLOTS,
  VISIT_TYPES,
  APPOINTMENT_STATUSES,
} = require('../utils/constants');

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: [true, 'Appointment number is required'],
      unique: true,
      trim: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient reference is required'],
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: [true, 'Doctor reference is required'],
    },
    date: {
      type: Date,
      required: [true, 'Appointment date is required'],
    },
    timeSlot: {
      type: String,
      enum: TIME_SLOTS,
      required: [true, 'Time slot is required'],
    },
    visitType: {
      type: String,
      enum: VISIT_TYPES,
      default: 'in-person',
    },
    fee: {
      type: Number,
      min: [0, 'Fee cannot be negative'],
    },
    status: {
      type: String,
      enum: APPOINTMENT_STATUSES,
      default: 'booked',
    },
  },
  {
    timestamps: true,
    // Explicit collection name prevents Mongoose from pluralizing to 'appointments'.
    collection: 'Appointment',
  }
);

// Speeds up slot-conflict checks when booking a doctor at a given date and time.
appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 });
// Speeds up fetching a patient's appointment history sorted newest-first.
appointmentSchema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
