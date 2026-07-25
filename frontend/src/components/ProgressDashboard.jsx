import React, { useEffect, useState } from 'react';
import { getProgress, downloadPdfReport } from '../api/client';
import { useNavigate } from 'react-router-dom';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Download, Activity, Award, TrendingUp, AlertTriangle, Sparkles, Clock, PieChart, Flame, Target, Trophy, CalendarCheck, Star } from 'lucide-react';
import { ACHIEVEMENT_META } from '../data/mockData';

const META_KEY = 'rehab_children_meta';
function loadChildMeta(childId) {
  try { const all = JSON.parse(localStorage.getItem(META_KEY)) || {}; return all[childId] || {}; }
  catch { return {}; }
}

export function ProgressDashboard({ childId }) {
  const [range, setRange] = useState('week');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!childId) return;
    setLoading(true);
    getProgress(childId, range)
      .then((res) => {
        setReport(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [childId, range]);

  if (loading) {
    return <div className="glass-card" style={{ padding: '32px', textAlign: 'center' }}>Loading Progress Analytics...</div>;
  }

  if (!report) {
    return <div className="glass-card" style={{ padding: '32px', textAlign: 'center' }}>No progress data available yet. Complete a session first!</div>;
  }

  const chartData = (report.history || []).map((pt, idx) => ({
    session: `#${idx + 1}`,
    accuracy: Math.round(pt.accuracy),
    smoothness: Math.round(pt.smoothness * 100),
    difficulty: pt.difficulty
  }));

  const pdfUrl = downloadPdfReport(childId, range);
  const childMeta = loadChildMeta(childId);
  const navigate = useNavigate();

  // Goals data
  const weeklyGoal = childMeta.weeklyGoal || 5;
  const weeklyCompleted = childMeta.weeklyCompleted || 0;
  const monthlyGoal = childMeta.monthlyGoal || 20;
  const monthlyCompleted = childMeta.monthlyCompleted || 0;
  const streak = childMeta.streak || 0;
  const achievements = childMeta.achievements || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* ─── Goals / Streak / Achievements Section (NEW) ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>

        {/* Weekly Goal */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: '#94a3b8', fontWeight: 600 }}>
              <Target size={16} color="#818cf8" /> Weekly Goal
            </div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#818cf8' }}>{weeklyCompleted}/{weeklyGoal}</span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min((weeklyCompleted / weeklyGoal) * 100, 100)}%`, height: '100%', background: 'linear-gradient(90deg, #6366f1, #818cf8)', borderRadius: '4px', transition: 'width 0.5s ease' }} />
          </div>
          <p style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '6px' }}>{weeklyGoal - weeklyCompleted > 0 ? `${weeklyGoal - weeklyCompleted} sessions left this week` : '🎉 Weekly goal achieved!'}</p>
        </div>

        {/* Monthly Goal */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: '#94a3b8', fontWeight: 600 }}>
              <Trophy size={16} color="#10b981" /> Monthly Goal
            </div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#10b981' }}>{monthlyCompleted}/{monthlyGoal}</span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min((monthlyCompleted / monthlyGoal) * 100, 100)}%`, height: '100%', background: 'linear-gradient(90deg, #10b981, #34d399)', borderRadius: '4px', transition: 'width 0.5s ease' }} />
          </div>
          <p style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '6px' }}>{monthlyGoal - monthlyCompleted > 0 ? `${monthlyGoal - monthlyCompleted} sessions left this month` : '🏆 Monthly goal achieved!'}</p>
        </div>

        {/* Streak + Quick Start */}
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Flame size={22} color="#f59e0b" />
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f59e0b' }}>{streak} days</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Current Streak 🔥</div>
            </div>
          </div>
          <button
            className="btn-primary"
            onClick={() => navigate('/parent/therapy')}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px', fontSize: '0.82rem' }}
          >
            <CalendarCheck size={14} /> Quick Start Today's Therapy
          </button>
        </div>
      </div>

      {/* Achievements Row */}
      {achievements.length > 0 && (
        <div className="glass-card" style={{ padding: '18px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Star size={16} color="#f59e0b" fill="#f59e0b" />
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Achievements</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {achievements.map((achKey) => {
              const ach = ACHIEVEMENT_META[achKey];
              if (!ach) return null;
              return (
                <div key={achKey} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 14px', borderRadius: '999px', background: `${ach.color}18`, border: `1px solid ${ach.color}40`, fontSize: '0.78rem', fontWeight: 600, color: ach.color }}>
                  {ach.icon} {ach.label}
                </div>
              );
            })}
          </div>
        </div>
      )}
      
      {/* Top Header & Range Selection & PDF Export */}
      <div className="glass-card" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Parent & Therapist Rehabilitation Report</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Child Profile: <strong>{report.child_name}</strong></p>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '12px' }}>
            <button
              className={range === 'week' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setRange('week')}
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            >
              Weekly
            </button>
            <button
              className={range === 'month' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setRange('month')}
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            >
              Monthly
            </button>
          </div>

          {/* Priority 4: Download PDF Report Button */}
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 18px', fontSize: '0.85rem', background: 'linear-gradient(135deg, #10b981, #059669)' }}
          >
            <Download size={16} /> Download PDF Report
          </a>
        </div>
      </div>

      {/* Metric KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '8px' }}>
            <Activity size={18} color="#818cf8" /> Total Sessions
          </div>
          <span style={{ fontSize: '1.8rem', fontWeight: 800 }}>{report.total_sessions}</span>
        </div>

        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '8px' }}>
            <TrendingUp size={18} color="#10b981" /> Avg Accuracy
          </div>
          <span style={{ fontSize: '1.8rem', fontWeight: 800, color: '#10b981' }}>{report.average_accuracy}%</span>
        </div>

        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '8px' }}>
            <Award size={18} color="#ec4899" /> Current Level
          </div>
          <span style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ec4899' }}>Level {report.current_difficulty}</span>
        </div>
      </div>

      {/* Priority 5: Needs Focus vs Most Improved Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
        <div className="glass-card" style={{ padding: '20px', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f59e0b', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>
            <AlertTriangle size={16} /> Needs Focus
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>
            {report.needs_focus_exercise}
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px' }}>Template showing lowest accuracy score.</p>
        </div>

        <div className="glass-card" style={{ padding: '20px', borderLeft: '4px solid #10b981' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>
            <Sparkles size={16} /> Most Improved / Strongest
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>
            {report.most_improved_exercise}
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px' }}>Template demonstrating best fine motor accuracy.</p>
        </div>
      </div>

      {/* Accuracy & Smoothness Trend Line Chart */}
      <div className="glass-card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', color: '#818cf8' }}>Accuracy & Smoothness Trend Over Time</h3>
        {chartData.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No completed sessions in this range.</p>
        ) : (
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="session" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" domain={[0, 100]} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                <Line type="monotone" dataKey="accuracy" name="Trace Accuracy (%)" stroke="#10b981" strokeWidth={3} dot={{ r: 5 }} />
                <Line type="monotone" dataKey="smoothness" name="Control Smoothness (%)" stroke="#ec4899" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Priority 5: Category Breakdown & Difficulty Progression Timeline */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        
        {/* Category Breakdown */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1.1rem', color: '#818cf8', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <PieChart size={18} /> Category Breakdown
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {report.category_breakdown && report.category_breakdown.length > 0 ? (
              report.category_breakdown.map((cat, idx) => (
                <div key={idx} style={{ background: 'rgba(255,255,255,0.04)', padding: '12px 16px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong style={{ color: '#fff' }}>{cat.category}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{cat.session_count} session(s)</div>
                  </div>
                  <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#10b981' }}>
                    {cat.average_accuracy}% avg
                  </span>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No category data yet.</p>
            )}
          </div>
        </div>

        {/* Difficulty Level Progression Timeline */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1.1rem', color: '#ec4899', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={18} /> Difficulty Progression Timeline
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '220px', overflowY: 'auto' }}>
            {report.difficulty_timeline && report.difficulty_timeline.length > 0 ? (
              report.difficulty_timeline.map((event, idx) => (
                <div key={idx} style={{ borderLeft: '2px solid #818cf8', paddingLeft: '12px', fontSize: '0.85rem' }}>
                  <div style={{ color: '#fff', fontWeight: 600 }}>
                    Session #{idx + 1} — {event.exercise_label} (Level {event.difficulty})
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    AI Recommendation: <strong style={{ color: event.recommendation === 'Increase' ? '#10b981' : '#f59e0b' }}>{event.recommendation}</strong>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No level progression history yet.</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
