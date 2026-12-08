const mongoose = require('mongoose');
const { TIME_SLOTS, VISIT_TYPES } = require('../utils/constants');

/**
 * Validates appointment booking inputs before any database query runs,
 * failing fast with 400 on malformed IDs, past dates, or disallowed slots/types.
 */
const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Valid doctorId is required',
    });
  }

  if (!date) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date is required',
    });
  }

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment date format',
    });
  }

  // Compare UTC midnight timestamps so same-day bookings are allowed regardless of time of day.
  const bookingUtcMidnight = Date.UTC(
    parsedDate.getUTCFullYear(),
    parsedDate.getUTCMonth(),
    parsedDate.getUTCDate()
  );
  const now = new Date();
  const todayUtcMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );

  if (bookingUtcMidnight < todayUtcMidnight) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past',
    });
  }

  if (!timeSlot || !TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `timeSlot must be one of: ${TIME_SLOTS.join(', ')}`,
    });
  }

  if (visitType !== undefined && !VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: `visitType must be one of: ${VISIT_TYPES.join(', ')}`,
    });
  }

  return next();
};

module.exports = validateAppointment;
