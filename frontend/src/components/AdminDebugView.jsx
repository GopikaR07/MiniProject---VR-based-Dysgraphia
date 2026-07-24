import React, { useState } from 'react';
import { Cpu, CheckCircle2, Sliders, ListFilter, Eye, Code } from 'lucide-react';

export function AdminDebugView({ lastResult }) {
  const [viewMode, setViewMode] = useState('simple'); // 'simple' or 'technical'

  if (!lastResult) {
    return (
      <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
        <Cpu size={42} color="#818cf8" style={{ marginBottom: '12px' }} />
        <h3 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>How the AI Sees This Session</h3>
        <p style={{ color: 'var(--text-muted)', maxWidth: '500px', margin: '0 auto' }}>
          Complete an exercise trace on the canvas to see real-time AI breakdown and feature group insights.
        </p>
      </div>
    );
  }

  const { quality_label, recommendation, old_difficulty, new_difficulty, consecutive_success, extracted_features } = lastResult;

  // Feature Group Definitions for Simple View
  const featureGroups = [
    {
      title: "How Closely They Followed the Template",
      description: "Measures trace precision and alignment against reference guide lines.",
      features: [
        { key: "trace_accuracy", label: "Accuracy Score", unit: "%", value: extracted_features?.trace_accuracy },
        { key: "path_deviation", label: "Path Offset", unit: "px", value: extracted_features?.path_deviation },
        { key: "template_similarity", label: "Shape Match", unit: "%", value: extracted_features?.template_similarity }
      ]
    },
    {
      title: "Control & Motor Smoothness",
      description: "Measures hand stability, trajectory smoothness, and jerkiness.",
      features: [
        { key: "smoothness", label: "Motor Control", unit: "", value: extracted_features?.smoothness },
        { key: "curvature", label: "Curve Flow", unit: "", value: extracted_features?.curvature },
        { key: "jerk", label: "Jerk Magnitude", unit: "", value: extracted_features?.jerk },
        { key: "direction_changes", label: "Direction Turns", unit: "", value: extracted_features?.direction_changes }
      ]
    },
    {
      title: "How Fast They Wrote",
      description: "Measures movement speed, acceleration, and speed consistency.",
      features: [
        { key: "writing_time_sec", label: "Writing Time", unit: "s", value: extracted_features?.writing_time_sec },
        { key: "avg_speed", label: "Average Speed", unit: "px/s", value: extracted_features?.avg_speed },
        { key: "max_speed", label: "Peak Speed", unit: "px/s", value: extracted_features?.max_speed },
        { key: "acceleration", label: "Acceleration", unit: "", value: extracted_features?.acceleration }
      ]
    },
    {
      title: "Where They Hesitated",
      description: "Tracks mid-stroke pauses, pen lifts, and movement stops.",
      features: [
        { key: "pen_lifts", label: "Stylus Lifts", unit: "", value: extracted_features?.pen_lifts },
        { key: "stops", label: "Pause Count", unit: "", value: extracted_features?.stops },
        { key: "pause_duration_sec", label: "Pause Time", unit: "s", value: extracted_features?.pause_duration_sec }
      ]
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header Banner with View Toggle */}
      <div className="glass-card" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Cpu size={24} color="#818cf8" /> How the AI Sees This Session
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2px' }}>
            Plain-language feature insights & dual XGBoost ML pipeline decisions
          </p>
        </div>

        {/* View Toggle Switch */}
        <div style={{ display: 'flex', gap: '6px', background: 'rgba(0,0,0,0.3)', padding: '4px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
          <button
            className={viewMode === 'simple' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setViewMode('simple')}
            style={{ padding: '6px 14px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Eye size={14} /> Simple View
          </button>
          <button
            className={viewMode === 'technical' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setViewMode('technical')}
            style={{ padding: '6px 14px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Code size={14} /> Technical View
          </button>
        </div>
      </div>

      {/* Model Decision Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        
        <div className="glass-card" style={{ padding: '20px', borderLeft: '4px solid #818cf8' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#818cf8' }}>
            Model 1 — Handwriting Quality
          </span>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '6px', color: '#fff' }}>
            {quality_label} Quality
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '6px' }}>
            Analyzes 20 movement features to rate execution standard.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '20px', borderLeft: '4px solid #ec4899' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#ec4899' }}>
            Model 2 — Rehabilitation Progression
          </span>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '6px', color: '#fff' }}>
            {recommendation} Difficulty
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '6px' }}>
            Transition: Level {old_difficulty} → <strong style={{ color: '#10b981' }}>Level {new_difficulty}</strong>
          </p>
        </div>
      </div>

      {/* SIMPLE VIEW */}
      {viewMode === 'simple' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {featureGroups.map((group, idx) => (
            <div key={idx} className="glass-card" style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '1.1rem', color: '#818cf8', marginBottom: '4px' }}>{group.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px' }}>{group.description}</p>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
                {group.features.map((f) => (
                  <div key={f.key} style={{ background: 'rgba(255,255,255,0.04)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{f.label}</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fff', marginTop: '4px' }}>
                      {f.value !== undefined ? f.value : 'N/A'} {f.unit}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* TECHNICAL VIEW */
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', color: '#818cf8' }}>Raw Extracted 20 Features Data Stream</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
            {extracted_features &&
              Object.entries(extracted_features).map(([key, val]) => (
                <div key={key} style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)', fontFamily: 'monospace' }}>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{key}</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#10b981', marginTop: '2px' }}>{val}</div>
                </div>
              ))}
          </div>
        </div>
      )}

    </div>
  );
}
