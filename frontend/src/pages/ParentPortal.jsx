import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getChildren, createChild } from '../api/client';
import { ChildCard } from '../components/parent/ChildCard';
import { ParentSidebar } from '../components/parent/ParentSidebar';
import { DEFAULT_CHILD_META, ACHIEVEMENT_META } from '../data/mockData';
import { UserPlus, X, Flame, Target, Trophy, CalendarCheck, Brain } from 'lucide-react';

// Persist extended child metadata in localStorage
const META_KEY = 'rehab_children_meta';
function loadMeta() { try { return JSON.parse(localStorage.getItem(META_KEY)) || {}; } catch { return {}; } }
function saveMeta(m) { localStorage.setItem(META_KEY, JSON.stringify(m)); }

export default function ParentPortal() {
  const navigate = useNavigate();
  const [children, setChildren] = useState([]);
  const [meta, setMeta] = useState(loadMeta());
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState({ name: '', age: '', gender: 'Male', dominantHand: 'Right', therapyGoals: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    setLoading(true);
    try {
      const res = await getChildren();
      setChildren(res.data);
      // Ensure each child has meta
      const current = loadMeta();
      let changed = false;
      res.data.forEach((c) => {
        if (!current[c.id]) {
          current[c.id] = DEFAULT_CHILD_META(c.name, c.id);
          changed = true;
        }
      });
      if (changed) { saveMeta(current); setMeta(current); }
    } catch (err) {
      setError('Could not connect to backend. Make sure FastAPI is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddChild = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    try {
      const res = await createChild(form.name.trim());
      const newChild = res.data;
      const newMeta = {
        ...loadMeta(),
        [newChild.id]: {
          ...DEFAULT_CHILD_META(newChild.name, newChild.id),
          age: parseInt(form.age) || 8,
          gender: form.gender,
          dominantHand: form.dominantHand,
          therapyGoals: form.therapyGoals,
        },
      };
      saveMeta(newMeta);
      setMeta(newMeta);
      setShowAddModal(false);
      setForm({ name: '', age: '', gender: 'Male', dominantHand: 'Right', therapyGoals: '' });
      await fetchChildren();
    } catch {
      setError('Failed to add child. Check backend connection.');
    }
  };

  const handleEditSave = (e) => {
    e.preventDefault();
    if (!editTarget) return;
    const current = loadMeta();
    current[editTarget.id] = {
      ...current[editTarget.id],
      age: parseInt(form.age) || 8,
      gender: form.gender,
      dominantHand: form.dominantHand,
      therapyGoals: form.therapyGoals,
    };
    saveMeta(current);
    setMeta({ ...current });
    setShowEditModal(false);
    setEditTarget(null);
  };

  const openEdit = (child) => {
    const m = meta[child.id] || {};
    setEditTarget(child);
    setForm({ name: child.name, age: m.age || 8, gender: m.gender || 'Male', dominantHand: m.dominantHand || 'Right', therapyGoals: m.therapyGoals || '' });
    setShowEditModal(true);
  };

  const handleDelete = (child) => {
    if (!window.confirm(`Remove ${child.name} from your profile list?`)) return;
    const current = loadMeta();
    delete current[child.id];
    saveMeta(current);
    setMeta({ ...current });
    setChildren((prev) => prev.filter((c) => c.id !== child.id));
  };

  const handleStartSession = (child) => {
    navigate('/parent/session', { state: { child } });
  };

  // Aggregate stats for summary header
  const totalSessions = children.reduce((acc, c) => acc + (meta[c.id]?.weeklyCompleted ?? 0), 0);
  const maxStreak = Math.max(...children.map((c) => meta[c.id]?.streak ?? 0), 0);
  const avgAcc = children.length
    ? Math.round(children.reduce((acc, c) => acc + (meta[c.id]?.avgAccuracy ?? 75), 0) / children.length)
    : 0;

  const FormModal = ({ title, onSubmit, onClose }) => (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '460px', padding: '32px', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', color: '#64748b' }}><X size={20} /></button>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '24px' }}>{title}</h2>
        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {!editTarget && (
            <input
              placeholder="Child's Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              style={{ padding: '11px 14px', background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', color: '#fff', fontSize: '0.9rem', outline: 'none' }}
            />
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <input
              type="number"
              placeholder="Age"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              style={{ padding: '11px 14px', background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', color: '#fff', fontSize: '0.9rem', outline: 'none' }}
            />
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              style={{ padding: '11px 14px', background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', color: '#fff', fontSize: '0.9rem', outline: 'none' }}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <select
            value={form.dominantHand}
            onChange={(e) => setForm({ ...form, dominantHand: e.target.value })}
            style={{ padding: '11px 14px', background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', color: '#fff', fontSize: '0.9rem', outline: 'none' }}
          >
            <option value="Right">Right Hand</option>
            <option value="Left">Left Hand</option>
            <option value="Ambidextrous">Ambidextrous</option>
          </select>
          <textarea
            placeholder="Therapy Goals (optional)"
            value={form.therapyGoals}
            onChange={(e) => setForm({ ...form, therapyGoals: e.target.value })}
            rows={3}
            style={{ padding: '11px 14px', background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', color: '#fff', fontSize: '0.9rem', outline: 'none', resize: 'vertical' }}
          />
          <button type="submit" className="btn-primary" style={{ padding: '12px', fontSize: '0.95rem' }}>
            {editTarget ? 'Save Changes' : 'Add Child'}
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <ParentSidebar />

      <main style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '1.7rem', fontWeight: 800, color: '#f1f5f9' }}>My Children</h1>
            <p style={{ color: '#64748b', fontSize: '0.88rem', marginTop: '4px' }}>Manage therapy profiles and track progress</p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              className="btn-secondary"
              onClick={() => navigate('/parent/therapy')}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', padding: '10px 18px' }}
            >
              <CalendarCheck size={16} /> Today's Therapy
            </button>
            <button
              className="btn-primary"
              onClick={() => { setEditTarget(null); setForm({ name: '', age: '', gender: 'Male', dominantHand: 'Right', therapyGoals: '' }); setShowAddModal(true); }}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', padding: '10px 18px' }}
            >
              <UserPlus size={16} /> Add Child
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        {children.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px' }}>
            {[
              { icon: Target, color: '#818cf8', label: 'Children', value: children.length },
              { icon: Flame, color: '#f59e0b', label: 'Best Streak', value: `${maxStreak} days` },
              { icon: Trophy, color: '#10b981', label: 'Avg Accuracy', value: `${avgAcc}%` },
              { icon: Brain, color: '#ec4899', label: 'Sessions This Week', value: totalSessions },
            ].map(({ icon: Icon, color, label, value }) => (
              <div key={label} className="glass-card" style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={20} color={color} />
                </div>
                <div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#f1f5f9' }}>{value}</div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{label}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{ padding: '14px 18px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', color: '#fca5a5', fontSize: '0.88rem', marginBottom: '20px' }}>
            ⚠️ {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="glass-card" style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>Loading children profiles...</div>
        ) : children.length === 0 ? (
          <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
            <UserPlus size={48} color="#6366f1" style={{ marginBottom: '16px' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>No Children Added Yet</h3>
            <p style={{ color: '#64748b', marginBottom: '24px', fontSize: '0.9rem' }}>Add a child profile to start tracking their therapy progress.</p>
            <button className="btn-primary" onClick={() => setShowAddModal(true)}>Add First Child</button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
            {children.map((child) => (
              <ChildCard
                key={child.id}
                child={child}
                meta={meta[child.id]}
                onStartSession={handleStartSession}
                onEditChild={openEdit}
                onDeleteChild={handleDelete}
              />
            ))}
          </div>
        )}
      </main>

      {showAddModal && (
        <FormModal title="Add New Child" onSubmit={handleAddChild} onClose={() => setShowAddModal(false)} />
      )}
      {showEditModal && (
        <FormModal title={`Edit — ${editTarget?.name}`} onSubmit={handleEditSave} onClose={() => setShowEditModal(false)} />
      )}
    </div>
  );
}
