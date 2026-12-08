import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { TIME_SLOTS, VISIT_TYPES, calculateFee } from '../utils/constants';

const getTodayIsoDate = () => new Date().toISOString().split('T')[0];

const BookAppointmentPage = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayIsoDate);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedNo, setBookedNo] = useState('');

  useEffect(() => {
    let active = true;

    const fetchDoctors = async () => {
      try {
        const res = await api.get('/doctors');
        const list = res.data.data?.doctors || [];
        if (active) {
          setDoctors(list);
          const firstAvailable = list.find((d) => d.isAvailable);
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        }
      } catch {
        if (active) {
          setError('Unable to load doctors list. Please refresh.');
        }
      } finally {
        if (active) {
          setLoadingDoctors(false);
        }
      }
    };

    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derive payable fee directly during render instead of storing duplicate state.
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? calculateFee(selectedDoctor.consultationFee, visitType)
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedNo('');
    setSubmitting(true);

    try {
      const res = await api.post('/appointments', {
        doctorId,
        date,
        timeSlot,
        visitType,
      });
      setBookedNo(res.data.data?.appointment?.appointmentNo || '');
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-container">
      <h1>Book Appointment</h1>

      <section className="card" style={{ maxWidth: '560px' }}>
        {loadingDoctors ? (
          <p className="loading-text">Loading doctors...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="doctor">Doctor</label>
              <select
                id="doctor"
                className="input"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select a doctor
                </option>
                {doctors.map((doc) => (
                  <option
                    key={doc._id}
                    value={doc._id}
                    disabled={!doc.isAvailable}
                  >
                    {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                    {!doc.isAvailable ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date">Date</label>
              <input
                id="date"
                type="date"
                className="input"
                min={getTodayIsoDate()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="timeSlot">Time Slot</label>
              <select
                id="timeSlot"
                className="input"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                required
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="visitType">Visit Type</label>
              <select
                id="visitType"
                className="input"
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
                required
              >
                {VISIT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type === 'video' ? 'video (20% off)' : 'in-person'}
                  </option>
                ))}
              </select>
            </div>

            <div className="fee-box">
              Payable fee: ₹{payableFee}
            </div>

            {bookedNo && (
              <div className="alert-success">
                Appointment confirmed! Your appointment number is{' '}
                <strong>{bookedNo}</strong>.
              </div>
            )}

            {error && <div className="alert-error">{error}</div>}

            <button
              type="submit"
              className="btn-primary"
              style={{ width: '100%' }}
              disabled={submitting || !doctorId}
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </form>
        )}
      </section>
    </main>
  );
};

export default BookAppointmentPage;
