import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { useAuth } from './context/AuthContext';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ParentPortal from './pages/ParentPortal';
import ParentSession from './pages/ParentSession';
import ChildProfile from './pages/ChildProfile';
import TherapyPlanner from './pages/TherapyPlanner';
import ExerciseLibrary from './pages/ExerciseLibrary';
import TherapistDashboard from './pages/TherapistDashboard';

// Keep Admin experience using existing components
import { AdminDebugView } from './components/AdminDebugView';
import { Navbar } from './components/Navbar';
import { useNavigate } from 'react-router-dom';

// ── Admin Shell ── wraps the existing AdminDebugView with a simple layout
function AdminShell() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activeTab="debug"
        setActiveTab={() => {}}
        selectedChild={null}
        onSwitchChild={() => { logout(); navigate('/'); }}
      />
      <main style={{ flex: 1, padding: '0 24px 32px', maxWidth: '1100px', margin: '0 auto', width: '100%' }}>
        <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#818cf8' }}>Admin / ML Debug Panel</h2>
            <p style={{ color: '#64748b', fontSize: '0.85rem' }}>Complete a session to see AI feature analysis</p>
          </div>
          <button
            className="btn-secondary"
            onClick={() => { logout(); navigate('/'); }}
            style={{ fontSize: '0.82rem', padding: '8px 16px' }}
          >
            Sign Out
          </button>
        </div>
        <AdminDebugView lastResult={null} />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Parent Routes */}
      <Route
        path="/parent"
        element={<ProtectedRoute allowedRoles={['parent']}><ParentPortal /></ProtectedRoute>}
      />
      <Route
        path="/parent/session"
        element={<ProtectedRoute allowedRoles={['parent']}><ParentSession /></ProtectedRoute>}
      />
      <Route
        path="/parent/child/:id"
        element={<ProtectedRoute allowedRoles={['parent']}><ChildProfile /></ProtectedRoute>}
      />
      <Route
        path="/parent/therapy"
        element={<ProtectedRoute allowedRoles={['parent']}><TherapyPlanner /></ProtectedRoute>}
      />
      <Route
        path="/parent/library"
        element={<ProtectedRoute allowedRoles={['parent']}><ExerciseLibrary /></ProtectedRoute>}
      />

      {/* Therapist Routes */}
      <Route
        path="/therapist"
        element={<ProtectedRoute allowedRoles={['therapist']}><TherapistDashboard /></ProtectedRoute>}
      />

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={<ProtectedRoute allowedRoles={['admin']}><AdminShell /></ProtectedRoute>}
      />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
