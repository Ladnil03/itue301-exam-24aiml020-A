import { STATUS_COLOR_MAP } from '../utils/constants';
import { formatDate } from '../utils/formatDate';

/**
 * Purely presentational card for a single appointment.
 * Displays all 7 appointment fields, status pill, optional VIDEO tag, and Cancel action.
 */
const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) => {
  const badgeColor = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.booked;

  return (
    <article className="card appointment-card">
      <div className="appointment-header">
        <h3 className="appointment-title">{doctorName}</h3>
        <div className="appointment-badges">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span
            className="status-pill"
            style={{ backgroundColor: badgeColor }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="appointment-meta">
        <div>
          <span className="appointment-meta-label">Appointment No</span>
          <strong>{appointmentNo}</strong>
        </div>
        <div>
          <span className="appointment-meta-label">Date</span>
          <span>{formatDate(date)}</span>
        </div>
        <div>
          <span className="appointment-meta-label">Time Slot</span>
          <span>{timeSlot}</span>
        </div>
        <div>
          <span className="appointment-meta-label">Visit Type</span>
          <span>{visitType}</span>
        </div>
        <div>
          <span className="appointment-meta-label">Fee</span>
          <strong>₹{fee}</strong>
        </div>
      </div>

      {status === 'booked' && onCancel && (
        <div className="appointment-actions">
          <button
            type="button"
            className="btn-danger"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
};

export default AppointmentCard;
