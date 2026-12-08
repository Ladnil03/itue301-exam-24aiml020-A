import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (token) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/book'} replace />;
  }

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const toggleMode = () => {
    setIsRegister((prev) => !prev);
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      if (isRegister) {
        await api.post('/auth/register', {
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
        });
        setSuccessMsg('Account created! Please log in with your credentials.');
        setIsRegister(false);
        setForm((prev) => ({ ...prev, password: '' }));
      } else {
        const res = await api.post('/auth/login', {
          email: form.email,
          password: form.password,
        });
        const { token: jwtToken, user } = res.data.data;
        login(jwtToken, user);
        navigate(user.role === 'doctor' ? '/doctor' : '/book');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-wrapper">
      <section className="card auth-card">
        <h1>{isRegister ? 'Create MediSlot Account' : 'MediSlot Login'}</h1>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '20px' }}>
          {isRegister
            ? 'Register as a patient to book clinic or video appointments.'
            : 'Sign in to manage your clinic appointments.'}
        </p>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                name="name"
                type="text"
                className="input"
                value={form.name}
                onChange={handleChange}
                placeholder="Aarav Verma"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              className="input"
              value={form.email}
              onChange={handleChange}
              placeholder="patient@medislot.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              className="input"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          {isRegister && (
            <div className="form-group">
              <label htmlFor="phone">Phone (10 digits)</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                className="input"
                value={form.phone}
                onChange={handleChange}
                placeholder="9876543210"
                pattern="[0-9]{10}"
                required
              />
            </div>
          )}

          {error && <p className="error-text">{error}</p>}
          {successMsg && <p className="success-text">{successMsg}</p>}

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting
              ? 'Please wait...'
              : isRegister
                ? 'Register'
                : 'Login'}
          </button>
        </form>

        <p className="auth-toggle">
          {isRegister ? 'Already have an account? ' : 'New patient? '}
          <button type="button" onClick={toggleMode}>
            {isRegister ? 'Login' : 'Register'}
          </button>
        </p>
      </section>
    </main>
  );
};

export default LoginPage;
