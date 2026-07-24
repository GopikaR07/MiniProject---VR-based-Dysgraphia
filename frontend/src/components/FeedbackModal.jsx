import React from 'react';
import { Star, Award, ArrowRight, TrendingUp, CheckCircle, Flame } from 'lucide-react';

export function FeedbackModal({ result, onNextExercise }) {
  if (!result) return null;

  const { quality_label, recommendation, old_difficulty, new_difficulty, metrics } = result;

  // Compute stars based on trace accuracy
  const acc = metrics?.accuracy || 75;
  const numStars = acc >= 85 ? 3 : acc >= 65 ? 2 : 1;

  const getSmiley = () => {
    if (numStars === 3) return '🌟 Outstanding!';
    if (numStars === 2) return '👍 Great Effort!';
    return '💪 Keep Practicing!';
  };

  const difficultyChanged = new_difficulty !== old_difficulty;
  const difficultyIncreased = new_difficulty > old_difficulty;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 }}>
      <div className="glass-card" style={{ width: '90%', maxWidth: '480px', padding: '32px', textAlign: 'center', animation: 'pulseGlow 3s infinite' }}>
        
        {/* Star Rating Display */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '16px' }}>
          {[1, 2, 3].map((starIndex) => (
            <Star
              key={starIndex}
              size={48}
              fill={starIndex <= numStars ? '#f59e0b' : 'rgba(255,255,255,0.15)'}
              color={starIndex <= numStars ? '#fbbf24' : 'rgba(255,255,255,0.2)'}
            />
          ))}
        </div>

        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px', color: '#fff' }}>
          {getSmiley()}
        </h2>

        <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '1rem' }}>
          Handwriting Quality: <span style={{ color: '#818cf8', fontWeight: 700 }}>{quality_label}</span>
        </p>

        {/* Kid-friendly Progress Bar */}
        <div style={{ margin: '16px 0', background: 'rgba(255,255,255,0.08)', borderRadius: '12px', padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
            <span>Smoothness & Control</span>
            <span style={{ fontWeight: 700, color: '#10b981' }}>{Math.round((metrics?.smoothness || 0.7) * 100)}%</span>
          </div>
          <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '5px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.round((metrics?.smoothness || 0.7) * 100)}%`, height: '100%', background: 'linear-gradient(90deg, #10b981, #34d399)', borderRadius: '5px' }} />
          </div>
        </div>

        {/* Encouraging Difficulty Transition Moment */}
        {difficultyChanged && (
          <div className="level-banner" style={{ background: difficultyIncreased ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #f59e0b, #d97706)', padding: '14px', borderRadius: '12px', color: '#fff', margin: '20px 0', fontWeight: 700, fontSize: '1.05rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
            <Flame size={24} />
            {difficultyIncreased
              ? `Great job! Moving to Level ${new_difficulty} 🎉`
              : `Adjusting to Level ${new_difficulty} for comfortable practice!`}
          </div>
        )}

        <button className="btn-primary" onClick={onNextExercise} style={{ width: '100%', marginTop: '16px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', padding: '14px' }}>
          Next Exercise <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
