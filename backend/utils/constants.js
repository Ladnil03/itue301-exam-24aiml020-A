// Centralized domain constants so validation, schemas, and controllers stay in sync.

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

// Forward-only clinical workflow order; 'cancelled' is handled separately.
const STATUS_ORDER = ['booked', 'checked-in', 'in-consultation', 'completed'];

const APPOINTMENT_STATUSES = [...STATUS_ORDER, 'cancelled'];

const VISIT_TYPES = ['in-person', 'video'];

const USER_ROLES = ['patient', 'doctor', 'admin'];

const STATUS_COLORS = {
  booked: 'blue',
  'checked-in': 'amber',
  'in-consultation': 'purple',
  completed: 'green',
  cancelled: 'red',
};

module.exports = {
  TIME_SLOTS,
  STATUS_ORDER,
  APPOINTMENT_STATUSES,
  VISIT_TYPES,
  USER_ROLES,
  STATUS_COLORS,
};
