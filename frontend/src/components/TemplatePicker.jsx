import React, { useEffect, useState } from 'react';
import { getExercises } from '../api/client';
import { Sparkles, Star, Layers, Play } from 'lucide-react';

export function TemplatePicker({ currentDifficulty, onSelectExercise }) {
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    getExercises()
      .then((res) => {
        setExercises(res.data);
        // Default select recommended exercise matching current difficulty
        const rec = res.data.find((e) => e.difficulty === currentDifficulty) || res.data[0];
        if (rec) setSelectedId(rec.id);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [currentDifficulty]);

  if (loading) {
    return <div className="glass-card" style={{ padding: '32px', textAlign: 'center' }}>Loading Exercise Templates...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      <div className="glass-card" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={22} color="#818cf8" /> Choose Exercise Template
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2px' }}>
            Select any exercise or use the recommended template for Level {currentDifficulty}
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        {exercises.map((ex) => {
          const isRecommended = ex.difficulty === currentDifficulty;
          const isSelected = selectedId === ex.id;

          return (
            <div
              key={ex.id}
              onClick={() => setSelectedId(ex.id)}
              className="glass-card"
              style={{
                padding: '20px',
                cursor: 'pointer',
                border: isSelected ? '2px solid #818cf8' : '1px solid rgba(255,255,255,0.1)',
                background: isSelected ? 'rgba(99, 102, 241, 0.15)' : 'var(--panel-bg)',
                transition: 'all 0.2s ease',
                position: 'relative'
              }}
            >
              {isRecommended && (
                <div style={{ position: 'absolute', top: '-10px', right: '12px', background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '10px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Star size={10} fill="#fff" /> Recommended
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.5px' }}>
                  {ex.category}
                </span>
                <span style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.08)', padding: '2px 8px', borderRadius: '8px' }}>
                  Level {ex.difficulty}
                </span>
              </div>

              <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#fff', marginBottom: '16px' }}>
                {ex.label}
              </h3>

              <button
                className={isSelected ? 'btn-primary' : 'btn-secondary'}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectExercise(ex.id);
                }}
                style={{ width: '100%', fontSize: '0.85rem', padding: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}
              >
                <Play size={14} /> Start Tracing
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
