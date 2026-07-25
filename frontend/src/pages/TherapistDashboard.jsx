import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MOCK_THERAPIST_PATIENTS } from '../data/mockData';
import { ProgressDashboard } from '../components/ProgressDashboard';
import { getChildren } from '../api/client';
import {
  Activity, Users, Search, FileText, MessageSquare, BookOpen,
  TrendingUp, Settings, LogOut, ChevronRight, Plus, X,
} from 'lucide-react';

const NAV = [
  { key: 'patients', icon: Users, label: 'Patients' },
  { key: 'reports', icon: FileText, label: 'Reports' },
  { key: 'recommendations', icon: TrendingUp, label: 'Recommendations' },
];

const NOTES_KEY = 'rehab_therapist_notes';
function loadNotes() { try { return JSON.parse(localStorage.getItem(NOTES_KEY)) || {}; } catch { return {}; } }
function saveNotes(n) { localStorage.setItem(NOTES_KEY, JSON.stringify(n)); }

export default function TherapistDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeNav, setActiveNav] = useState('patients');
  const [search, setSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(MOCK_THERAPIST_PATIENTS[0]);
  const [notes, setNotes] = useState(loadNotes());
  const [noteInput, setNoteInput] = useState('');
  const [showHwModal, setShowHwModal] = useState(false);

  const filtered = MOCK_THERAPIST_PATIENTS.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleLogout = () => { logout(); navigate('/'); };

  const saveNote = () => {
    if (!noteInput.trim()) return;
    const updated = { ...loadNotes(), [selectedPatient.id]: (loadNotes()[selectedPatient.id] || selectedPatient.notes || '') + '\n[' + new Date().toLocaleDateString() + '] ' + noteInput };
    saveNotes(updated);
    setNotes(updated);
    setNoteInput('');
  };

  const patientNote = notes[selectedPatient?.id] || selectedPatient?.notes || '';

  const accuracyColor = (acc) => acc >= 80 ? '#10b981' : acc >= 60 ? '#f59e0b' : '#ef4444';

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>

      {/* ── Therapist Sidebar ── */}
      <aside style={{
        width: '240px', minHeight: '100vh', flexShrink: 0,
        background: 'rgba(15,23,42,0.9)', backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', flexDirection: 'column', padding: '24px 0',
        position: 'sticky', top: 0,
      }}>
        <div style={{ padding: '0 20px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={22} color="#ec4899" />
            <span style={{ fontSize: '0.95rem', fontWeight: 800, background: 'linear-gradient(90deg, #ec4899, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Handwriting Rehab</span>
          </div>
          <p style={{ fontSize: '0.7rem', color: '#475569', marginTop: '2px', paddingLeft: '30px' }}>Therapist Portal</p>
        </div>

        {/* Therapist avatar */}
        <div style={{ margin: '0 16px 24px', padding: '14px', borderRadius: '12px', background: 'rgba(236,72,153,0.1)', border: '1px solid rgba(236,72,153,0.2)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <img src={user?.avatar} alt="avatar" style={{ width: '36px', height: '36px', borderRadius: '50%' }} />
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
            <div style={{ fontSize: '0.7rem', color: '#ec4899' }}>Therapist</div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '0 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {NAV.map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              onClick={() => setActiveNav(key)}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '11px 14px', borderRadius: '10px', textAlign: 'left', width: '100%',
                fontWeight: 600, fontSize: '0.88rem', transition: 'all 0.2s ease',
                background: activeNav === key ? 'rgba(236,72,153,0.2)' : 'transparent',
                color: activeNav === key ? '#ec4899' : '#64748b',
                border: activeNav === key ? '1px solid rgba(236,72,153,0.3)' : '1px solid transparent',
              }}
            >
              <Icon size={17} /> {label}
            </button>
          ))}
        </nav>

        <div style={{ padding: '12px 12px 0', borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: '8px' }}>
          <button style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 14px', borderRadius: '10px', background: 'none', border: 'none', fontWeight: 600, fontSize: '0.88rem', color: '#64748b', width: '100%' }}>
            <Settings size={17} /> Settings
          </button>
          <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 14px', borderRadius: '10px', background: 'none', border: 'none', fontWeight: 600, fontSize: '0.88rem', color: '#ef4444', textAlign: 'left', cursor: 'pointer', width: '100%' }}>
            <LogOut size={17} /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* Patient List Panel */}
        <div style={{ width: '280px', flexShrink: 0, borderRight: '1px solid rgba(255,255,255,0.06)', padding: '24px 16px', overflowY: 'auto' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '16px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Patients ({MOCK_THERAPIST_PATIENTS.length})
          </h2>

          {/* Search */}
          <div style={{ position: 'relative', marginBottom: '16px' }}>
            <Search size={14} color="#64748b" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patients..."
              style={{ width: '100%', padding: '9px 12px 9px 32px', background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
            />
          </div>

          {/* Patient list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPatient(p)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px', padding: '12px',
                  borderRadius: '10px', textAlign: 'left', width: '100%', border: 'none', cursor: 'pointer',
                  background: selectedPatient?.id === p.id ? 'rgba(236,72,153,0.15)' : 'rgba(255,255,255,0.03)',
                  outline: selectedPatient?.id === p.id ? '1px solid rgba(236,72,153,0.3)' : '1px solid rgba(255,255,255,0.06)',
                  transition: 'all 0.2s ease',
                }}
              >
                <img src={p.photo} alt={p.name} style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Level {p.currentLevel} · {p.avgAccuracy}% avg</div>
                </div>
                <ChevronRight size={14} color="#64748b" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Detail Panel */}
        {selectedPatient && (
          <main style={{ flex: 1, padding: '28px', overflowY: 'auto' }}>

            {/* Patient Header */}
            <div className="glass-card" style={{ padding: '24px', marginBottom: '20px', display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
              <img src={selectedPatient.photo} alt={selectedPatient.name} style={{ width: '72px', height: '72px', borderRadius: '50%', border: '2px solid rgba(236,72,153,0.4)' }} />
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '4px' }}>{selectedPatient.name}</h2>
                <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '10px' }}>
                  Age {selectedPatient.age} · {selectedPatient.gender} · {selectedPatient.dominantHand} Hand
                </p>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  {[
                    { label: 'Level', value: selectedPatient.currentLevel, color: '#818cf8' },
                    { label: 'Accuracy', value: `${selectedPatient.avgAccuracy}%`, color: accuracyColor(selectedPatient.avgAccuracy) },
                    { label: 'Sessions', value: selectedPatient.sessionsCompleted, color: '#10b981' },
                    { label: 'Last Session', value: selectedPatient.lastSession, color: '#f59e0b' },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{ padding: '8px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: '8px', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.95rem', fontWeight: 800, color }}>{value}</div>
                      <div style={{ fontSize: '0.68rem', color: '#64748b' }}>{label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '10px', flexShrink: 0, flexWrap: 'wrap' }}>
                <button
                  className="btn-secondary"
                  onClick={() => setShowHwModal(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', padding: '9px 16px' }}
                >
                  <BookOpen size={15} /> Assign Homework
                </button>
              </div>
            </div>

            {/* Therapy Goals */}
            <div className="glass-card" style={{ padding: '18px 22px', marginBottom: '18px', borderLeft: '4px solid #6366f1' }}>
              <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#818cf8', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Therapy Goals</p>
              <p style={{ color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.6 }}>{selectedPatient.therapyGoals}</p>
            </div>

            {/* Homework */}
            {selectedPatient.homework?.length > 0 && (
              <div className="glass-card" style={{ padding: '18px 22px', marginBottom: '18px' }}>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#f59e0b', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>📋 Assigned Homework</p>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '6px', listStyle: 'none' }}>
                  {selectedPatient.homework.map((hw, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', color: '#cbd5e1' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#f59e0b', flexShrink: 0 }} />
                      {hw}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Notes */}
            <div className="glass-card" style={{ padding: '20px', marginBottom: '24px' }}>
              <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#10b981', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                <MessageSquare size={13} style={{ display: 'inline', marginRight: '6px' }} /> Therapist Notes
              </p>
              <textarea
                value={patientNote}
                readOnly
                rows={4}
                style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', color: '#94a3b8', fontSize: '0.85rem', resize: 'vertical', outline: 'none', boxSizing: 'border-box', marginBottom: '10px' }}
              />
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add a note..."
                  onKeyDown={(e) => e.key === 'Enter' && saveNote()}
                  style={{ flex: 1, padding: '10px 14px', background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '0.85rem', outline: 'none' }}
                />
                <button onClick={saveNote} className="btn-primary" style={{ padding: '10px 18px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Plus size={15} /> Add Note
                </button>
              </div>
            </div>
          </main>
        )}
      </div>

      {/* Assign Homework Modal */}
      {showHwModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '420px', padding: '28px', position: 'relative' }}>
            <button onClick={() => setShowHwModal(false)} style={{ position: 'absolute', top: '14px', right: '14px', background: 'none', color: '#64748b' }}><X size={18} /></button>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>Assign Homework</h3>
            <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '20px' }}>Current homework for {selectedPatient?.name}:</p>
            <ul style={{ marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {selectedPatient?.homework?.map((hw, i) => (
                <li key={i} style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: '8px', fontSize: '0.88rem', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <BookOpen size={14} color="#818cf8" /> {hw}
                </li>
              ))}
            </ul>
            <button onClick={() => setShowHwModal(false)} className="btn-primary" style={{ width: '100%', padding: '12px', fontSize: '0.9rem' }}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}
