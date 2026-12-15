import React from 'react';
import { Link } from 'react-router-dom';
import { useMedicines } from '../hooks/useMedicines';
import { medicineAPI } from '../services/medicine.api';
import MedicineCard from '../components/MedicineCard';
import Loader from '../components/Loader';
import { Pill, PlusCircle } from 'lucide-react';

const Medicines = () => {
  const { medicines, loading, refreshMedicines, error } = useMedicines();

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to remove this medicine schedule?')) {
      await medicineAPI.deleteMedicine(id);
      refreshMedicines();
    }
  };

  if (loading) {
    return <Loader message="Fetching scheduled medicines..." />;
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Pill color="var(--accent-primary)" size={28} />
            My Medicines
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Manage your daily prescription medications, dosages, and refill inventory alerts.
          </p>
        </div>

        <Link to="/medicines/add" className="btn btn-primary">
          <PlusCircle size={18} /> Add Medicine
        </Link>
      </div>

      {medicines.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <Pill size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No Medicines Scheduled Yet</h3>
          <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1.5rem 0', fontSize: '0.9rem' }}>
            Start by adding your prescriptions and setting your daily notification times.
          </p>
          <Link to="/medicines/add" className="btn btn-primary">
            <PlusCircle size={18} /> Add Your First Medicine
          </Link>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '1.5rem'
        }}>
          {medicines.map((med) => (
            <MedicineCard
              key={med._id}
              medicine={med}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Medicines;
