import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { STATUS_COLOR_MAP, STATUS_ORDER } from '../utils/constants';
import { formatDate } from '../utils/formatDate';

const getNextStatus = (currentStatus) => {
  const idx = STATUS_ORDER.indexOf(currentStatus);
  if (idx === -1 || idx === STATUS_ORDER.length - 1) return null;
  return STATUS_ORDER[idx + 1];
};

const DoctorPanel = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const fetchDoctorAppointments = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/appointments/doctor');
        if (active) {
          setAppointments(res.data.data?.appointments || []);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (active) {
          setError(
            err.response?.data?.message ||
              'Unable to load your appointments. Please try again.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchDoctorAppointments();
    return () => {
      active = false;
    };
  }, [logout, navigate]);

  const handleAdvanceStatus = async (appointmentId, nextStatus) => {
    setError('');
    try {
      const res = await api.patch(`/appointments/${appointmentId}/status`, {
        status: nextStatus,
      });
      const updated = res.data.data?.appointment;
      setAppointments((prev) =>
        prev.map((item) =>
          item._id === appointmentId
            ? { ...item, status: updated?.status || nextStatus }
            : item
        )
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.response?.data?.message || 'Unable to update status.');
    }
  };

  return (
    <main className="page-container">
      <h1>Doctor Panel</h1>

      <section className="card" style={{ marginBottom: '20px' }}>
        <h2>Appointment Status Updates</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '8px' }}>
          Only your scheduled patient appointments are shown below.
        </p>
        <p style={{ fontWeight: 600, color: 'var(--color-heading)', margin: 0 }}>
          {STATUS_ORDER.join(' → ')}
        </p>
      </section>

      {loading && <p className="loading-text">Loading appointments...</p>}
      {!loading && error && <p className="error-text">{error}</p>}

      {!loading && !error && appointments.length === 0 && (
        <div className="card">
          <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>
            No appointments assigned to you yet.
          </p>
        </div>
      )}

      {!loading && appointments.length > 0 && (
        <section className="appointments-grid">
          {appointments.map((appt) => {
            const nextStatus = getNextStatus(appt.status);
            const badgeColor =
              STATUS_COLOR_MAP[appt.status] || STATUS_COLOR_MAP.booked;

            return (
              <article key={appt._id} className="card appointment-card">
                <div className="appointment-header">
                  <h3 className="appointment-title">
                    {appt.patientId?.name || 'Patient'}
                  </h3>
                  <div className="appointment-badges">
                    {appt.visitType === 'video' && (
                      <span className="video-tag">VIDEO</span>
                    )}
                    <span
                      className="status-pill"
                      style={{ backgroundColor: badgeColor }}
                    >
                      {appt.status}
                    </span>
                  </div>
                </div>

                <div className="appointment-meta">
                  <div>
                    <span className="appointment-meta-label">Appointment No</span>
                    <strong>{appt.appointmentNo}</strong>
                  </div>
                  <div>
                    <span className="appointment-meta-label">Date</span>
                    <span>{formatDate(appt.date)}</span>
                  </div>
                  <div>
                    <span className="appointment-meta-label">Time Slot</span>
                    <span>{appt.timeSlot}</span>
                  </div>
                  <div>
                    <span className="appointment-meta-label">Visit Type</span>
                    <span>{appt.visitType}</span>
                  </div>
                  <div>
                    <span className="appointment-meta-label">Fee</span>
                    <strong>₹{appt.fee}</strong>
                  </div>
                </div>

                {nextStatus && (
                  <div className="appointment-actions">
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => handleAdvanceStatus(appt._id, nextStatus)}
                    >
                      Mark as {nextStatus}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
};

export default DoctorPanel;
