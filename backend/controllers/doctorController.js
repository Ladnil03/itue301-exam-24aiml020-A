const Doctor = require('../models/Doctor');

const getDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find().sort({ name: 1 });
    return res.status(200).json({
      success: true,
      message: 'Doctors fetched successfully',
      data: { doctors },
    });
  } catch (error) {
    return next(error);
  }
};

const toggleDoctorAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();

    return res.status(200).json({
      success: true,
      message: `Doctor availability set to ${doctor.isAvailable}`,
      data: { doctor },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getDoctors, toggleDoctorAvailability };
