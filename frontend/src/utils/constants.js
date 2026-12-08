// Centralized frontend constants matching backend domain rules.

export const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export const STATUS_ORDER = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
];

// Single source of truth for appointment status pill colours (used only by AppointmentCard).
export const STATUS_COLOR_MAP = {
  booked: '#2563EB',
  'checked-in': '#0D9488',
  'in-consultation': '#EA580C',
  completed: '#16A34A',
  cancelled: '#6B7280',
};

export const VISIT_TYPES = ['in-person', 'video'];

// Shared fee rule matching backend utils/fee.js.
export const calculateFee = (consultationFee, visitType) => {
  if (!consultationFee) return 0;
  return visitType === 'video'
    ? Math.round(0.8 * consultationFee)
    : consultationFee;
};
