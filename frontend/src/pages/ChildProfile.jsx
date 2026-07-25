import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ParentSidebar } from '../components/parent/ParentSidebar';
import { ProgressDashboard } from '../components/ProgressDashboard';
import { getChildren } from '../api/client';
import { DEFAULT_CHILD_META, ACHIEVEMENT_META } from '../data/mockData';
import { ArrowLeft, User, Hand, Target, Activity, Calendar } from 'lucide-react';

const META_KEY = 'rehab_children_meta';
function loadMeta() { try { return JSON.parse(localStorage.getItem(META_KEY)) || {}; } catch { return {}; } }

export default function ChildProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [child, setChild] = useState(null);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getChildren()
      .then((res) => {
        const found = res.data.find((c) => String(c.id) === String(id));
        setChild(found || null);
        const m = loadMeta();
        setMeta(m[id] || DEFAULT_CHILD_META(found?.name || 'Child', id));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <ParentSidebar />
      <main style={{ flex: 1, padding: '48px', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading profile...</main>
    </div>
  );

  if (!child) return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <ParentSidebar />
      <main style={{ flex: 1, padding: '48px', textAlign: 'center', color: '#64748b' }}>
        <p style={{ marginBottom: '16px' }}>Child profile not found.</p>
        <button className="btn-secondary" onClick={() => navigate('/parent')}>Back to Dashboard</button>
      </main>
    </div>
  );

  const infoItems = [
    { icon: User, label: 'Full Name', value: child.name, color: '#818cf8' },
    { icon: Calendar, label: 'Age', value: meta?.age ? `${meta.age} years old` : '—', color: '#ec4899' },
    { icon: User, label: 'Gender', value: meta?.gender || '—', color: '#10b981' },
    { icon: Hand, label: 'Dominant Hand', value: meta?.dominantHand || '—', color: '#f59e0b' },
  ];

  const statsItems = [
    { label: 'Current Level', value: `Level ${child.current_difficulty}`, color: '#ec4899' },
    { label: 'Overall Accuracy', value: `${meta?.avgAccuracy || 75}%`, color: '#10b981' },
    { label: 'Sessions Completed', value: meta?.weeklyCompleted || 0, color: '#818cf8' },
    { label: 'Current Streak', value: `${meta?.streak || 0} days 🔥`, color: '#f59e0b' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <ParentSidebar />
      <main style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>

        {/* Back button + Header */}
        <div style={{ marginBottom: '28px' }}>
          <button
            onClick={() => navigate('/parent')}
            className="btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', padding: '8px 16px', marginBottom: '20px' }}
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800 }}>Child Profile</h1>
          <p style={{ color: '#64748b', fontSize: '0.88rem' }}>Detailed therapy profile and progress analytics</p>
        </div>

        {/* Profile Card */}
        <div className="glass-card" style={{ padding: '28px', marginBottom: '24px', display: 'flex', gap: '28px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <img
            src={meta?.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(child.name)}&background=818cf8&color=fff&size=120&rounded=true`}
            alt={child.name}
            style={{ width: '90px', height: '90px', borderRadius: '50%', border: '3px solid rgba(129,140,248,0.5)', objectFit: 'cover', flexShrink: 0 }}
          />
          <div style={{ flex: 1, minWidth: '200px' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '4px' }}>{child.name}</h2>
            <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '16px' }}>Therapy Patient</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
              {infoItems.map(({ icon: Icon, label, value, color }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.04)', padding: '10px 14px', borderRadius: '10px' }}>
                  <Icon size={16} color={color} />
                  <div>
                    <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#e2e8f0' }}>{value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          {statsItems.map(({ label, value, color }) => (
            <div key={label} className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color }}>{value}</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Therapy Goals */}
        {meta?.therapyGoals && (
          <div className="glass-card" style={{ padding: '20px', marginBottom: '24px', borderLeft: '4px solid #6366f1' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <Target size={16} color="#818cf8" />
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#818cf8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Therapy Goals</span>
            </div>
            <p style={{ color: '#cbd5e1', fontSize: '0.92rem', lineHeight: 1.7 }}>{meta.therapyGoals}</p>
          </div>
        )}

        {/* Achievements */}
        {meta?.achievements?.length > 0 && (
          <div className="glass-card" style={{ padding: '20px', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '14px', color: '#f1f5f9' }}>🏅 Achievements</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {meta.achievements.map((achKey) => {
                const ach = ACHIEVEMENT_META[achKey];
                if (!ach) return null;
                return (
                  <div key={achKey} style={{
                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                    padding: '8px 16px', borderRadius: '999px',
                    background: `${ach.color}18`, border: `1px solid ${ach.color}40`,
                    fontSize: '0.82rem', fontWeight: 600, color: ach.color,
                  }}>
                    {ach.icon} {ach.label}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Progress Analytics — reuse existing ProgressDashboard */}
        <div style={{ marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Activity size={20} color="#818cf8" /> Progress Analytics
          </h2>
          <ProgressDashboard childId={parseInt(id)} />
        </div>

      </main>
    </div>
  );
}
