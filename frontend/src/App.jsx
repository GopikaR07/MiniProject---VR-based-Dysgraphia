import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ExerciseCanvas } from './components/ExerciseCanvas';
import { TemplatePicker } from './components/TemplatePicker';
import { FeedbackModal } from './components/FeedbackModal';
import { ProgressDashboard } from './components/ProgressDashboard';
import { AdminDebugView } from './components/AdminDebugView';
import { getChildren, createChild, startSession, submitSession } from './api/client';
import { UserPlus, Layers, Play } from 'lucide-react';

export default function App() {
  const [childrenList, setChildrenList] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [newChildName, setNewChildName] = useState('');
  
  const [activeTab, setActiveTab] = useState('exercise'); // 'exercise', 'picker', 'progress', 'debug'
  const [currentSession, setCurrentSession] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch children list on mount
  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    try {
      const res = await getChildren();
      setChildrenList(res.data);
      if (res.data.length > 0 && !selectedChild) {
        handleSelectChild(res.data[0]);
      }
    } catch (err) {
      console.error('Error loading children profiles:', err);
    }
  };

  const handleCreateChild = async (e) => {
    e.preventDefault();
    if (!newChildName.trim()) return;
    try {
      const res = await createChild(newChildName.trim());
      setNewChildName('');
      await fetchChildren();
      handleSelectChild(res.data);
    } catch (err) {
      console.error('Error creating child profile:', err);
    }
  };

  const handleSelectChild = (child) => {
    setSelectedChild(child);
    loadNextSession(child.id);
  };

  const loadNextSession = async (childId, exerciseId = null) => {
    try {
      setErrorMsg('');
      const res = await startSession(childId, exerciseId);
      setCurrentSession(res.data);
      setActiveTab('exercise');
    } catch (err) {
      console.error('Error starting session:', err);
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

      // Update selected child state difficulty
      setSelectedChild((prev) => ({
        ...prev,
        current_difficulty: res.data.new_difficulty,
        consecutive_success: res.data.consecutive_success
      }));
    } catch (err) {
      console.error('Submission error:', err);
      const detail = err.response?.data?.detail || 'Error processing trace points.';
      setErrorMsg(detail);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextExercise = () => {
    setShowFeedback(false);
    if (selectedChild) {
      loadNextSession(selectedChild.id);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedChild={selectedChild}
        onSwitchChild={() => setSelectedChild(null)}
      />

      <main style={{ flex: 1, padding: '0 24px 32px 24px', maxWidth: '1100px', margin: '0 auto', width: '100%' }}>
        
        {/* Child Profile Selection Screen */}
        {!selectedChild ? (
          <div className="glass-card" style={{ padding: '40px', maxWidth: '520px', margin: '60px auto', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.6rem', marginBottom: '8px', color: '#fff' }}>Welcome to Handwriting Rehab</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
              Select an existing child profile or add a new patient / student
            </p>
            
            {childrenList.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
                {childrenList.map((c) => (
                  <button
                    key={c.id}
                    className="btn-secondary"
                    onClick={() => handleSelectChild(c)}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px' }}
                  >
                    <span style={{ fontWeight: 600, fontSize: '1rem' }}>{c.name}</span>
                    <span style={{ fontSize: '0.8rem', background: '#6366f1', color: '#fff', padding: '4px 12px', borderRadius: '12px' }}>
                      Level {c.current_difficulty}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleCreateChild} style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                placeholder="Enter Child's Name..."
                value={newChildName}
                onChange={(e) => setNewChildName(e.target.value)}
                style={{ flex: 1, padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--panel-border)', background: 'rgba(0,0,0,0.3)', color: '#fff', outline: 'none' }}
              />
              <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <UserPlus size={18} /> Add
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* View Tabs */}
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
              <ProgressDashboard childId={selectedChild.id} />
            )}

            {activeTab === 'debug' && (
              <AdminDebugView lastResult={lastResult} />
            )}
          </>
        )}
      </main>

      {/* Kid-friendly Feedback Modal */}
      {showFeedback && (
        <FeedbackModal
          result={lastResult}
          onNextExercise={handleNextExercise}
        />
      )}
    </div>
  );
}
