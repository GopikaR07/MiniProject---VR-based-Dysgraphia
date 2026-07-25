import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ParentSidebar } from '../components/parent/ParentSidebar';
import { getChildren, getExercises, startSession } from '../api/client';
import { getTherapyPlan } from '../data/mockData';
import { Brain, Play, Clock, Award, ChevronRight, CalendarCheck } from 'lucide-react';

const META_KEY = 'rehab_children_meta';
function loadMeta() { try { return JSON.parse(localStorage.getItem(META_KEY)) || {}; } catch { return {}; } }

const DIFFICULTY_COLORS = { 1: '#10b981', 2: '#818cf8', 3: '#f59e0b', 4: '#ec4899', 5: '#ef4444' };

export default function TherapyPlanner() {
  const navigate = useNavigate();
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [plan, setPlan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startingId, setStartingId] = useState(null);
  const meta = loadMeta();

  useEffect(() => {
    Promise.all([getChildren(), getExercises()])
      .then(([childRes, exRes]) => {
        const kids = childRes.data;
        setChildren(kids);
        if (kids.length > 0) {
          setSelectedChild(kids[0]);
          setPlan(getTherapyPlan(exRes.data, kids[0].current_difficulty));
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleChildChange = async (childId) => {
    const child = children.find((c) => c.id === parseInt(childId));
    if (!child) return;
    setSelectedChild(child);
    const exRes = await getExercises();
    setPlan(getTherapyPlan(exRes.data, child.current_difficulty));
  };

  const handleStart = async (exercise) => {
    if (!selectedChild) return;
    setStartingId(exercise.id);
    try {
      navigate('/parent/session', { state: { child: selectedChild, exerciseId: exercise.id } });
    } catch {
      setStartingId(null);
    }
  };

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <ParentSidebar />
      <main style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <CalendarCheck size={24} color="#818cf8" />
              <h1 style={{ fontSize: '1.7rem', fontWeight: 800, color: '#f1f5f9' }}>Today's Therapy</h1>
            </div>
            <p style={{ color: '#64748b', fontSize: '0.88rem' }}>{today}</p>
          </div>

          {/* Child selector */}
          {children.length > 1 && (
            <select
              value={selectedChild?.id || ''}
              onChange={(e) => handleChildChange(e.target.value)}
              style={{ padding: '10px 16px', background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', color: '#fff', fontSize: '0.9rem', outline: 'none' }}
            >
              {children.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          )}
        </div>

        {/* AI banner */}
        <div className="glass-card" style={{ padding: '20px 24px', marginBottom: '28px', display: 'flex', alignItems: 'center', gap: '16px', borderLeft: '4px solid #818cf8', background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(236,72,153,0.08))' }}>
          <Brain size={28} color="#818cf8" />
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '2px' }}>AI-Recommended Plan</h3>
            <p style={{ color: '#64748b', fontSize: '0.85rem' }}>
              {selectedChild
                ? `Exercises tailored for ${selectedChild.name} at Level ${selectedChild.current_difficulty}.`
                : 'Select a child to generate a personalised therapy plan.'}
            </p>
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="glass-card" style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>Generating therapy plan...</div>
        ) : plan.length === 0 ? (
          <div className="glass-card" style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>
            <Brain size={40} style={{ marginBottom: '12px' }} />
            <p>No exercises available. Make sure the backend is running.</p>
          </div>
        ) : (
          <>
            <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '16px' }}>
              {plan.length} exercise{plan.length !== 1 ? 's' : ''} recommended for today
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {plan.map((ex, idx) => {
                const diffColor = DIFFICULTY_COLORS[ex.difficulty] || '#818cf8';
                return (
                  <div
                    key={ex.id}
                    className="glass-card"
                    style={{ padding: '22px 24px', display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}
                  >
                    {/* Step number */}
                    <div style={{
                      width: '44px', height: '44px', borderRadius: '12px', flexShrink: 0,
                      background: `${diffColor}20`, border: `1px solid ${diffColor}40`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '1.1rem', fontWeight: 800, color: diffColor,
                    }}>
                      {idx + 1}
                    </div>

                    {/* Exercise info */}
                    <div style={{ flex: 1, minWidth: '200px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px', flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f1f5f9' }}>{ex.label}</h3>
                        <span style={{
                          fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase',
                          padding: '3px 10px', borderRadius: '999px',
                          background: `${diffColor}18`, border: `1px solid ${diffColor}40`, color: diffColor,
                        }}>
                          {ex.category}
                        </span>
                      </div>
                      <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.5 }}>{ex.reason}</p>
                    </div>

                    {/* Meta chips */}
                    <div style={{ display: 'flex', gap: '12px', flexShrink: 0, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: '#64748b' }}>
                        <Award size={14} color={diffColor} />
                        <span>Level {ex.difficulty}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: '#64748b' }}>
                        <Clock size={14} />
                        <span>{ex.estimatedDuration}</span>
                      </div>
                    </div>

                    {/* Start button */}
                    <button
                      className="btn-primary"
                      onClick={() => handleStart(ex)}
                      disabled={startingId === ex.id}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', fontSize: '0.88rem', flexShrink: 0 }}
                    >
                      <Play size={15} /> Start Exercise <ChevronRight size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
