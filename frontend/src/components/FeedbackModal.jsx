import React from 'react';
import { Star, Award, ArrowRight, TrendingUp, CheckCircle, Flame, ThumbsUp, AlertCircle, Brain } from 'lucide-react';
import { getMotivationalMessage } from '../data/mockData';

export function FeedbackModal({ result, onNextExercise }) {
  if (!result) return null;

  const { quality_label, recommendation, old_difficulty, new_difficulty, metrics } = result;

  const acc = metrics?.accuracy || 75;
  const smoothness = Math.round((metrics?.smoothness || 0.7) * 100);
  const numStars = acc >= 85 ? 3 : acc >= 65 ? 2 : 1;

  const getSmiley = () => {
    if (numStars === 3) return '🌟 Outstanding!';
    if (numStars === 2) return '👍 Great Effort!';
    return '💪 Keep Practicing!';
  };

  const difficultyChanged = new_difficulty !== old_difficulty;
  const difficultyIncreased = new_difficulty > old_difficulty;

  // Derive Strengths & Areas to Improve from metrics
  const strengths = [];
  const improvements = [];

  if (acc >= 80) strengths.push('Excellent trace accuracy');
  else improvements.push('Work on tracing closer to the guideline');

  if (smoothness >= 75) strengths.push('Great hand movement control');
  else improvements.push('Try to move your hand more smoothly');

  if ((metrics?.pen_lifts || 0) <= 2) strengths.push('Minimal pen lifts — steady hand!');
  else improvements.push('Reduce pen lifts for a more continuous stroke');

  if ((metrics?.stops || 0) <= 3) strengths.push('Good flow — few unnecessary pauses');
  else improvements.push('Fewer pauses will improve your score');

  // Suggested next exercise
  const suggestedDiff = recommendation === 'Increase' ? new_difficulty : old_difficulty;
  const nextSuggestion = suggestedDiff <= 2 ? 'Try tracing a letter next!' : suggestedDiff >= 4 ? 'Challenge yourself with a word!' : 'Try a more complex shape!';

  const motivationalMsg = getMotivationalMessage(numStars);

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100, padding: '20px', overflowY: 'auto' }}>
      <div className="glass-card" style={{ width: '90%', maxWidth: '520px', padding: '32px', textAlign: 'center', animation: 'pulseGlow 3s infinite' }}>

        {/* Star Rating */}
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

        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '6px', color: '#fff' }}>{getSmiley()}</h2>
        <p style={{ color: '#94a3b8', marginBottom: '4px', fontSize: '0.95rem' }}>
          Handwriting Quality: <span style={{ color: '#818cf8', fontWeight: 700 }}>{quality_label}</span>
        </p>
        <p style={{ color: '#64748b', fontSize: '0.82rem', marginBottom: '20px', fontStyle: 'italic' }}>{motivationalMsg}</p>

        {/* Metrics Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '20px' }}>
          {[
            { label: 'Accuracy', value: `${Math.round(acc)}%`, color: acc >= 80 ? '#10b981' : acc >= 60 ? '#f59e0b' : '#ef4444' },
            { label: 'Smoothness', value: `${smoothness}%`, color: smoothness >= 75 ? '#818cf8' : '#f59e0b' },
            { label: 'Pen Lifts', value: metrics?.pen_lifts ?? 0, color: (metrics?.pen_lifts ?? 0) <= 2 ? '#10b981' : '#f59e0b' },
            { label: 'Shape Match', value: `${Math.round((metrics?.template_similarity || 0.7) * 100)}%`, color: '#ec4899' },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ padding: '10px 6px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color }}>{value}</div>
              <div style={{ fontSize: '0.68rem', color: '#64748b', marginTop: '2px' }}>{label}</div>
            </div>
          ))}
        </div>

        {/* AI Recommendation badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          padding: '8px 18px', borderRadius: '999px', marginBottom: '20px',
          background: recommendation === 'Increase' ? 'rgba(16,185,129,0.15)' : recommendation === 'Decrease' ? 'rgba(239,68,68,0.12)' : 'rgba(99,102,241,0.15)',
          border: `1px solid ${recommendation === 'Increase' ? 'rgba(16,185,129,0.4)' : recommendation === 'Decrease' ? 'rgba(239,68,68,0.3)' : 'rgba(99,102,241,0.35)'}`,
          color: recommendation === 'Increase' ? '#10b981' : recommendation === 'Decrease' ? '#ef4444' : '#818cf8',
          fontSize: '0.85rem', fontWeight: 700,
        }}>
          <Brain size={15} />
          AI Recommendation: {recommendation} Difficulty
        </div>

        {/* Strengths & Improvements — 2 column */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px', textAlign: 'left' }}>
          {strengths.length > 0 && (
            <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '10px', padding: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', fontSize: '0.78rem', fontWeight: 700, marginBottom: '8px', textTransform: 'uppercase' }}>
                <ThumbsUp size={13} /> Strengths
              </div>
              {strengths.slice(0, 2).map((s, i) => (
                <div key={i} style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'flex', gap: '6px', marginBottom: '4px' }}>
                  <CheckCircle size={11} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} /> {s}
                </div>
              ))}
            </div>
          )}
          {improvements.length > 0 && (
            <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '10px', padding: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f59e0b', fontSize: '0.78rem', fontWeight: 700, marginBottom: '8px', textTransform: 'uppercase' }}>
                <AlertCircle size={13} /> Improve
              </div>
              {improvements.slice(0, 2).map((s, i) => (
                <div key={i} style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'flex', gap: '6px', marginBottom: '4px' }}>
                  <TrendingUp size={11} color="#f59e0b" style={{ flexShrink: 0, marginTop: '2px' }} /> {s}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Smoothness progress bar (existing) */}
        <div style={{ margin: '0 0 16px', background: 'rgba(255,255,255,0.08)', borderRadius: '12px', padding: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.82rem' }}>
            <span>Smoothness & Control</span>
            <span style={{ fontWeight: 700, color: '#10b981' }}>{smoothness}%</span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${smoothness}%`, height: '100%', background: 'linear-gradient(90deg, #10b981, #34d399)', borderRadius: '4px', transition: 'width 0.5s ease' }} />
          </div>
        </div>

        {/* Suggested next */}
        <div style={{ background: 'rgba(129,140,248,0.1)', border: '1px solid rgba(129,140,248,0.25)', borderRadius: '10px', padding: '10px 16px', marginBottom: '20px', fontSize: '0.82rem', color: '#a5b4fc', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Award size={14} /> Suggested next: <strong>{nextSuggestion}</strong>
        </div>

        {/* Difficulty transition banner (existing) */}
        {difficultyChanged && (
          <div className="level-banner" style={{ background: difficultyIncreased ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #f59e0b, #d97706)', padding: '14px', borderRadius: '12px', color: '#fff', margin: '0 0 20px', fontWeight: 700, fontSize: '1.05rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
            <Flame size={24} />
            {difficultyIncreased ? `Great job! Moving to Level ${new_difficulty} 🎉` : `Adjusting to Level ${new_difficulty} for comfortable practice!`}
          </div>
        )}

        <button className="btn-primary" onClick={onNextExercise} style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', padding: '14px', fontSize: '1rem' }}>
          Next Exercise <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
