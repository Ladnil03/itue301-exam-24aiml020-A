import { STATUS_ORDER } from '../utils/constants';

const DoctorPanel = () => {
  return (
    <main className="page-container">
      <h1>Doctor Panel</h1>

      <section className="card">
        <h2>Appointment Status Updates</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '12px' }}>
          Manage patient consultation progress along the clinical workflow:
        </p>
        <p style={{ fontWeight: 600, color: 'var(--color-heading)', margin: 0 }}>
          {STATUS_ORDER.join(' → ')}
        </p>
      </section>
    </main>
  );
};

export default DoctorPanel;
