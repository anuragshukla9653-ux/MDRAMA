import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import LiveNotificationModal from './components/LiveNotificationModal';
import Loader from './components/Loader';

// Public pages
import Login from './pages/Login';
import Register from './pages/Register';
import Unauthorized from './pages/Unauthorized';

// Patient pages
import Dashboard from './pages/Dashboard';
import Medicines from './pages/Medicines';
import AddMedicine from './pages/AddMedicine';
import MedicineHistory from './pages/MedicineHistory';
import HealthMonitoring from './pages/HealthMonitoring';
import HealthHistory from './pages/HealthHistory';
import Caregiver from './pages/Caregiver';
import Profile from './pages/Profile';

// Caregiver / Admin pages
import AdminPanel from './pages/AdminPanel';

// ─── Role-based home redirect ───────────────────────────────────────────────
const ROLE_HOME = {
  patient: '/dashboard',
  caregiver: '/admin',
  admin: '/admin'
};

const RoleHomeRedirect = () => {
  const { user } = useAuth();
  return <Navigate to={ROLE_HOME[user?.role] || '/dashboard'} replace />;
};

// ─── Main App Layout (only rendered when logged in) ─────────────────────────
const AppLayout = () => {
  const { user, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeAlarm, setActiveAlarm] = useState(null);
  const location = useLocation();

  const isAuthPage =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/unauthorized';

  if (loading) {
    return <Loader fullScreen message="Authenticating session..." />;
  }

  // Unauthenticated or public pages
  if (isAuthPage || !user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  const handleTriggerDemoAlarm = () => {
    setActiveAlarm({
      medicineId: 'med_demo_alarm',
      name: 'Paracetamol',
      dosage: '500',
      dosageUnit: 'mg',
      instructions: 'Take after meals with warm water',
      scheduledTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
  };

  const handleAlarmAction = (medId, time, status) => {
    console.log(`Action taken on alarm: ${status} for med ${medId}`);
    setActiveAlarm(null);
  };

  return (
    <div className="app-container">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-content">
        <Navbar
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onTriggerDemoAlarm={handleTriggerDemoAlarm}
        />

        <main className="page-container">
          <Routes>
            {/* ── /unauthorized (accessible to anyone logged in) ── */}
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* ── PATIENT-ONLY routes ────────────────────────────── */}
            <Route element={<ProtectedRoute allowedRoles={['patient']} />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/medicines" element={<Medicines />} />
              <Route path="/medicines/add" element={<AddMedicine />} />
              <Route path="/medicine-history" element={<MedicineHistory />} />
              <Route path="/health" element={<HealthMonitoring />} />
              <Route path="/health/add" element={<HealthMonitoring />} />
              <Route path="/health/history" element={<HealthHistory />} />
              <Route path="/caregiver" element={<Caregiver />} />
            </Route>

            {/* ── CAREGIVER + ADMIN routes ───────────────────────── */}
            <Route element={<ProtectedRoute allowedRoles={['caregiver', 'admin']} />}>
              <Route path="/admin" element={<AdminPanel />} />
            </Route>

            {/* ── ALL authenticated users ────────────────────────── */}
            <Route element={<ProtectedRoute />}>
              <Route path="/profile" element={<Profile />} />
            </Route>

            {/* ── Default redirect based on role ─────────────────── */}
            <Route path="/" element={<RoleHomeRedirect />} />
            <Route path="*" element={<RoleHomeRedirect />} />
          </Routes>
        </main>
      </div>

      <LiveNotificationModal
        isOpen={!!activeAlarm}
        onClose={() => setActiveAlarm(null)}
        medicine={activeAlarm}
        onAction={handleAlarmAction}
      />
    </div>
  );
};

// ─── Root App ────────────────────────────────────────────────────────────────
const App = () => {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppLayout />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
};

export default App;
