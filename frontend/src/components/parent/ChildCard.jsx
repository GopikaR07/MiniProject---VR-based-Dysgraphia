import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, User, Edit2, Trash2, Calendar, TrendingUp, Award } from 'lucide-react';

export function ChildCard({ child, meta, onStartSession, onEditChild, onDeleteChild }) {
  const navigate = useNavigate();

  const accuracy = meta?.avgAccuracy ?? 0;
  const level = child.current_difficulty ?? 1;
  const accuracyColor = accuracy >= 80 ? '#10b981' : accuracy >= 60 ? '#f59e0b' : '#ef4444';

  return (
    <div
      className="glass-card"
      style={{
        padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        position: 'relative', overflow: 'hidden',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 20px 50px rgba(0,0,0,0.45)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = ''; }}
    >
      {/* Subtle gradient accent */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg, #6366f1, #ec4899)' }} />

      {/* Header: Avatar + Name + Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <img
          src={meta?.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(child.name)}&background=818cf8&color=fff&size=80&rounded=true`}
          alt={child.name}
          style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(129,140,248,0.4)' }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f1f5f9', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {child.name}
          </h3>
          <p style={{ fontSize: '0.78rem', color: '#64748b' }}>Age {meta?.age ?? '—'} · {meta?.gender ?? '—'}</p>
        </div>
        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          <button
            onClick={() => onEditChild(child)}
            title="Edit"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '6px', color: '#94a3b8' }}
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={() => onDeleteChild(child)}
            title="Delete"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', padding: '6px', color: '#ef4444' }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
        <div style={{ textAlign: 'center', padding: '10px 6px', background: 'rgba(255,255,255,0.04)', borderRadius: '10px' }}>
          <Award size={14} color="#ec4899" style={{ marginBottom: '4px' }} />
          <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#ec4899' }}>Lv {level}</div>
          <div style={{ fontSize: '0.68rem', color: '#475569' }}>Level</div>
        </div>
        <div style={{ textAlign: 'center', padding: '10px 6px', background: 'rgba(255,255,255,0.04)', borderRadius: '10px' }}>
          <TrendingUp size={14} color={accuracyColor} style={{ marginBottom: '4px' }} />
          <div style={{ fontSize: '0.95rem', fontWeight: 800, color: accuracyColor }}>{accuracy}%</div>
          <div style={{ fontSize: '0.68rem', color: '#475569' }}>Accuracy</div>
        </div>
        <div style={{ textAlign: 'center', padding: '10px 6px', background: 'rgba(255,255,255,0.04)', borderRadius: '10px' }}>
          <Calendar size={14} color="#818cf8" style={{ marginBottom: '4px' }} />
          <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#818cf8', lineHeight: 1.4 }}>{meta?.lastSession ?? 'No sessions'}</div>
          <div style={{ fontSize: '0.68rem', color: '#475569' }}>Last Session</div>
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          className="btn-primary"
          onClick={() => onStartSession(child)}
          style={{ flex: 1, padding: '10px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
        >
          <Play size={15} /> Start Session
        </button>
        <button
          className="btn-secondary"
          onClick={() => navigate(`/parent/child/${child.id}`)}
          style={{ flex: 1, padding: '10px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
        >
          <User size={15} /> View Profile
        </button>
      </div>
    </div>
  );
}
