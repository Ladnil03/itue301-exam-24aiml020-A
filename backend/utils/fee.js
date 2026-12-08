/**
 * Calculates the final appointment fee.
 * Video consultations receive a 20% discount, rounded to the nearest integer.
 */
const calculateFee = (consultationFee, visitType) => {
  if (visitType === 'video') {
    return Math.round(0.8 * consultationFee);
  }
  return consultationFee;
};

module.exports = { calculateFee };
