import React from 'react';
import { Activity, BarChart2, Cpu, User, RefreshCw } from 'lucide-react';

export function Navbar({ activeTab, setActiveTab, selectedChild, onSwitchChild }) {
  return (
    <header className="glass-card" style={{ margin: '16px 24px', padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Activity size={28} color="#818cf8" />
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, background: 'linear-gradient(90deg, #818cf8, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Adaptive Handwriting Rehab
          </h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>2D AI Prototype (VR Pipeline Ready)</p>
        </div>
      </div>

      <nav style={{ display: 'flex', gap: '8px' }}>
        <button
          className={activeTab === 'exercise' ? 'btn-primary' : 'btn-secondary'}
          onClick={() => setActiveTab('exercise')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Activity size={18} /> Exercise Canvas
        </button>

        <button
          className={activeTab === 'progress' ? 'btn-primary' : 'btn-secondary'}
          onClick={() => setActiveTab('progress')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <BarChart2 size={18} /> Parent Dashboard
        </button>

        <button
          className={activeTab === 'debug' ? 'btn-primary' : 'btn-secondary'}
          onClick={() => setActiveTab('debug')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Cpu size={18} /> Admin / ML Debug
        </button>
      </nav>

      {selectedChild && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.05)', padding: '6px 14px', borderRadius: '12px' }}>
          <User size={18} color="#ec4899" />
          <span style={{ fontWeight: 600 }}>{selectedChild.name}</span>
          <span style={{ fontSize: '0.8rem', background: '#6366f1', padding: '2px 8px', borderRadius: '8px' }}>
            Level {selectedChild.current_difficulty}
          </span>
          <button onClick={onSwitchChild} title="Switch Profile" style={{ background: 'transparent', color: 'var(--text-muted)' }}>
            <RefreshCw size={14} />
          </button>
        </div>
      )}
    </header>
  );
}
