const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const appointmentEvents = require('../events/appointmentEvents');
const { STATUS_ORDER } = require('../utils/constants');
const { calculateFee } = require('../utils/fee');

// Normalizes any date input to midnight UTC so slot uniqueness matches per calendar day.
const normalizeToUtcMidnight = (dateInput) => {
  const d = new Date(dateInput);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

// Generates a unique-looking clinic reference number: MS + epoch ms + 3 random digits.
const generateAppointmentNo = () => {
  const randomThreeDigits = Math.floor(100 + Math.random() * 900);
  return `MS${Date.now()}${randomThreeDigits}`;
};

// Returns the immediate next clinical status in STATUS_ORDER, or null if terminal/cancelled.
const getNextAllowedStatus = (currentStatus) => {
  const index = STATUS_ORDER.indexOf(currentStatus);
  if (index === -1 || index === STATUS_ORDER.length - 1) {
    return null;
  }
  return STATUS_ORDER[index + 1];
};

const bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Doctor not found or currently unavailable',
      });
    }

    const normalizedDate = normalizeToUtcMidnight(date);

    // Prevent double-booking unless the previous appointment for that slot was cancelled.
    const existingSlot = await Appointment.findOne({
      doctorId,
      date: normalizedDate,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existingSlot) {
      return res.status(409).json({
        success: false,
        message: 'Selected time slot is already booked',
      });
    }

    // Always compute fee on the server so clients cannot tamper with pricing.
    const fee = calculateFee(doctor.consultationFee, visitType);

    const appointment = await Appointment.create({
      appointmentNo: generateAppointmentNo(),
      patientId: req.user.id,
      doctorId,
      date: normalizedDate,
      timeSlot,
      visitType,
      fee,
      status: 'booked',
    });

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      data: { appointment },
    });

    // Emit after queuing the 201 response so the client never waits on the reminder listener.
    setImmediate(() => {
      appointmentEvents.emit('appointment-booked', {
        appointmentNo: appointment.appointmentNo,
        doctorName: doctor.name,
        date: normalizedDate.toISOString().split('T')[0],
        timeSlot: appointment.timeSlot,
      });
    });

    return undefined;
  } catch (error) {
    return next(error);
  }
};

const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      message: 'Appointments fetched successfully',
      data: { appointments },
    });
  } catch (error) {
    return next(error);
  }
};

const getDoctorAppointments = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const doctor = user ? await Doctor.findOne({ name: user.name }) : null;

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found for this account',
      });
    }

    const appointments = await Appointment.find({ doctorId: doctor._id })
      .sort({ date: -1 })
      .populate('patientId', 'name email phone');

    return res.status(200).json({
      success: true,
      message: 'Doctor appointments fetched successfully',
      data: { appointments },
    });
  } catch (error) {
    return next(error);
  }
};

const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only cancel your own appointments',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only booked appointments can be cancelled',
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: { appointment },
    });
  } catch (error) {
    return next(error);
  }
};

const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    const nextStatus = getNextAllowedStatus(appointment.status);
    if (!nextStatus || status !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${appointment.status}'. Expected '${nextStatus || 'none'}'`,
      });
    }

    appointment.status = nextStatus;
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: `Appointment status updated to ${nextStatus}`,
      data: { appointment },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  getDoctorAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
