import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ParentSidebar } from '../components/parent/ParentSidebar';
import { ExerciseCanvas } from '../components/ExerciseCanvas';
import { TemplatePicker } from '../components/TemplatePicker';
import { FeedbackModal } from '../components/FeedbackModal';
import { AdminDebugView } from '../components/AdminDebugView';
import { Navbar } from '../components/Navbar';
import { startSession, submitSession } from '../api/client';
import { Layers, ArrowLeft, Cpu } from 'lucide-react';

export default function ParentSession() {
  const location = useLocation();
  const navigate = useNavigate();

  // Child + optional exerciseId passed from ParentPortal / TherapyPlanner / Library
  const stateChild = location.state?.child || null;
  const stateExerciseId = location.state?.exerciseId || null;

  const [selectedChild, setSelectedChild] = useState(stateChild);
  const [currentSession, setCurrentSession] = useState(null);
  const [activeTab, setActiveTab] = useState('exercise');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (selectedChild) {
      loadNextSession(selectedChild.id, stateExerciseId);
    }
  }, []);

  const loadNextSession = async (childId, exerciseId = null) => {
    try {
      setErrorMsg('');
      const res = await startSession(childId, exerciseId);
      setCurrentSession(res.data);
      setActiveTab('exercise');
    } catch {
      setErrorMsg('Failed to connect to backend server. Make sure FastAPI is running on port 8000.');
    }
  };

  const handleSubmitTrace = async (points) => {
    if (!selectedChild || !currentSession) return;
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const res = await submitSession(selectedChild.id, currentSession.exercise.id, points);
      setLastResult(res.data);
      setShowFeedback(true);
      setSelectedChild((prev) => ({
        ...prev,
        current_difficulty: res.data.new_difficulty,
        consecutive_success: res.data.consecutive_success,
      }));
    } catch (err) {
      const detail = err.response?.data?.detail || 'Error processing trace points.';
      setErrorMsg(detail);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextExercise = () => {
    setShowFeedback(false);
    if (selectedChild) loadNextSession(selectedChild.id);
  };

  if (!selectedChild) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <ParentSidebar />
        <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px' }}>
          <div className="glass-card" style={{ padding: '40px', textAlign: 'center', maxWidth: '420px' }}>
            <h3 style={{ marginBottom: '12px', fontSize: '1.2rem' }}>No Child Selected</h3>
            <p style={{ color: '#64748b', marginBottom: '24px', fontSize: '0.9rem' }}>
              Please go back to the Dashboard and select a child to start a session.
            </p>
            <button className="btn-primary" onClick={() => navigate('/parent')}>
              <ArrowLeft size={16} style={{ marginRight: '6px' }} /> Go to Dashboard
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <ParentSidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
        {/* Re-use the existing Navbar for sub-tab switching */}
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          selectedChild={selectedChild}
          onSwitchChild={() => navigate('/parent')}
        />

        <main style={{ flex: 1, padding: '0 24px 32px 24px', maxWidth: '1100px', margin: '0 auto', width: '100%' }}>
          {activeTab === 'exercise' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  className="btn-secondary"
                  onClick={() => setActiveTab('picker')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}
                >
                  <Layers size={16} /> Choose / Override Template
                </button>
              </div>
              <ExerciseCanvas
                exercise={currentSession?.exercise}
                onSubmit={handleSubmitTrace}
                isSubmitting={isSubmitting}
                errorMsg={errorMsg}
              />
            </div>
          )}
          {activeTab === 'picker' && (
            <TemplatePicker
              currentDifficulty={selectedChild.current_difficulty}
              onSelectExercise={(exId) => loadNextSession(selectedChild.id, exId)}
            />
          )}
          {activeTab === 'progress' && (
            <div style={{ marginTop: '16px' }}>
              {/* Import here to avoid circular dependency */}
              <DynamicProgressDashboard childId={selectedChild.id} />
            </div>
          )}
          {activeTab === 'debug' && (
            <AdminDebugView lastResult={lastResult} />
          )}
        </main>

        {showFeedback && (
          <FeedbackModal result={lastResult} onNextExercise={handleNextExercise} />
        )}
      </div>
    </div>
  );
}

// Lazy-load ProgressDashboard to avoid circular imports
function DynamicProgressDashboard({ childId }) {
  const [Comp, setComp] = React.useState(null);
  React.useEffect(() => {
    import('../components/ProgressDashboard').then((m) => setComp(() => m.ProgressDashboard));
  }, []);
  if (!Comp) return <div style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>Loading...</div>;
  return <Comp childId={childId} />;
}
