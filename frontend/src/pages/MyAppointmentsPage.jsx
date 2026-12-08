import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';
import { STATUS_COLOR_MAP, VISIT_TYPES } from '../utils/constants';

const STATUS_OPTIONS = Object.keys(STATUS_COLOR_MAP);

const MyAppointmentsPage = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [visitTypeFilter, setVisitTypeFilter] = useState('all');

  useEffect(() => {
    let active = true;

    const fetchAppointments = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/appointments/my');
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
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchAppointments();
    return () => {
      active = false;
    };
  }, [logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((item) => item.appointmentNo === appointmentNo);
    if (!target) return;

    setActionError('');
    try {
      const res = await api.patch(`/appointments/${target._id}/cancel`);
      const updated = res.data.data?.appointment;
      // Update only the cancelled item in state without refetching the whole list.
      setAppointments((prev) =>
        prev.map((item) =>
          item._id === target._id
            ? { ...item, status: updated?.status || 'cancelled' }
            : item
        )
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setActionError(err.response?.data?.message || 'Unable to cancel appointment.');
    }
  };

  const filteredAppointments = appointments.filter((item) => {
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchesVisitType =
      visitTypeFilter === 'all' || item.visitType === visitTypeFilter;
    return matchesStatus && matchesVisitType;
  });

  return (
    <main className="page-container">
      <h1>My Appointments</h1>

      <section className="card filter-toolbar" aria-label="Filter appointments">
        <div className="form-group">
          <label htmlFor="statusFilter">Status</label>
          <select
            id="statusFilter"
            className="input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="visitTypeFilter">Visit Type</label>
          <select
            id="visitTypeFilter"
            className="input"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            <option value="all">All Visit Types</option>
            {VISIT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </section>

      {loading && <p className="loading-text">Loading appointments...</p>}
      {!loading && error && <p className="error-text">{error}</p>}
      {actionError && <p className="error-text">{actionError}</p>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="card">
          <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>
            No appointments match the selected filters.
          </p>
        </div>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <section className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || 'Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </section>
      )}
    </main>
  );
};

export default MyAppointmentsPage;
