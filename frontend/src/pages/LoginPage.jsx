import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Activity, Mail, Lock, User, Shield, Eye, EyeOff, ArrowRight, Users } from 'lucide-react';

const ROLES = [
  { value: 'parent', label: 'Parent', icon: Users, desc: 'Monitor your child\'s therapy progress', color: '#818cf8' },
  { value: 'therapist', label: 'Therapist', icon: Shield, desc: 'Manage patients and assign exercises', color: '#ec4899' },
  { value: 'admin', label: 'Admin', icon: Activity, desc: 'Access ML debug and system analytics', color: '#10b981' },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, getRoleHome } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('parent');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400)); // UX delay
    const result = login(email, password);
    setLoading(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    navigate(from || getRoleHome(result.user.role), { replace: true });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) { setError('Please enter your full name.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    const result = register(name, email, password, role);
    setLoading(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    navigate(getRoleHome(result.user.role), { replace: true });
  };

  const quickLogin = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('demo123');
    setMode('login');
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px', position: 'relative',
    }}>
      {/* Background orbs */}
      <div style={{ position: 'fixed', top: '10%', left: '5%', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '10%', right: '5%', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(236,72,153,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: '480px', position: 'relative', zIndex: 1 }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <Activity size={30} color="#818cf8" />
            <span style={{
              fontSize: '1.3rem', fontWeight: 800,
              background: 'linear-gradient(90deg, #818cf8, #ec4899)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>Adaptive Handwriting Rehab</span>
          </div>
          <p style={{ color: '#64748b', fontSize: '0.85rem' }}>2D Prototype — VR Pipeline Ready</p>
        </div>

        <div className="glass-card" style={{ padding: '40px' }}>

          {/* Mode Toggle */}
          <div style={{ display: 'flex', background: 'rgba(0,0,0,0.3)', borderRadius: '12px', padding: '4px', marginBottom: '32px' }}>
            {['login', 'register'].map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); }}
                className={mode === m ? 'btn-primary' : 'btn-secondary'}
                style={{ flex: 1, fontSize: '0.9rem', padding: '10px', textTransform: 'capitalize' }}
              >
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <form onSubmit={mode === 'login' ? handleLogin : handleRegister}>
            {/* Name field — register only */}
            {mode === 'register' && (
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', color: '#94a3b8', marginBottom: '8px', fontWeight: 600 }}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} color="#64748b" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    required
                    style={{
                      width: '100%', padding: '12px 16px 12px 42px',
                      background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '10px', color: '#fff', fontSize: '0.95rem', outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#94a3b8', marginBottom: '8px', fontWeight: 600 }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} color="#64748b" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  style={{
                    width: '100%', padding: '12px 16px 12px 42px',
                    background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '10px', color: '#fff', fontSize: '0.95rem', outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#94a3b8', marginBottom: '8px', fontWeight: 600 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} color="#64748b" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Min. 6 characters' : 'Enter password'}
                  required
                  style={{
                    width: '100%', padding: '12px 44px 12px 42px',
                    background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '10px', color: '#fff', fontSize: '0.95rem', outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', color: '#64748b' }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Role Selector — register only */}
            {mode === 'register' && (
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', color: '#94a3b8', marginBottom: '10px', fontWeight: 600 }}>I am a...</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {ROLES.map((r) => {
                    const Icon = r.icon;
                    return (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => setRole(r.value)}
                        style={{
                          padding: '12px 16px', borderRadius: '10px', textAlign: 'left',
                          background: role === r.value ? `${r.color}20` : 'rgba(0,0,0,0.2)',
                          border: `1px solid ${role === r.value ? r.color + '60' : 'rgba(255,255,255,0.08)'}`,
                          display: 'flex', alignItems: 'center', gap: '12px',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <Icon size={18} color={role === r.value ? r.color : '#64748b'} />
                        <div>
                          <div style={{ fontWeight: 600, color: role === r.value ? r.color : '#cbd5e1', fontSize: '0.9rem' }}>{r.label}</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{r.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div style={{ padding: '10px 14px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', color: '#fca5a5', fontSize: '0.85rem', marginBottom: '16px' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ width: '100%', padding: '14px', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: loading ? 0.7 : 1 }}
            >
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          {/* Demo Quick Login */}
          {mode === 'login' && (
            <div style={{ marginTop: '28px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '24px' }}>
              <p style={{ fontSize: '0.78rem', color: '#64748b', textAlign: 'center', marginBottom: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>
                Quick Demo Login
              </p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {[
                  { label: 'Parent', email: 'parent@demo.com', color: '#818cf8' },
                  { label: 'Therapist', email: 'therapist@demo.com', color: '#ec4899' },
                  { label: 'Admin', email: 'admin@demo.com', color: '#10b981' },
                ].map((d) => (
                  <button
                    key={d.label}
                    onClick={() => quickLogin(d.email)}
                    style={{
                      flex: 1, padding: '9px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600,
                      background: `${d.color}18`, border: `1px solid ${d.color}40`, color: d.color,
                    }}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
              <p style={{ fontSize: '0.75rem', color: '#475569', textAlign: 'center', marginTop: '10px' }}>
                Password for all demo accounts: <code style={{ color: '#94a3b8' }}>demo123</code>
              </p>
            </div>
          )}
        </div>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.82rem', color: '#475569' }}>
          This is a demo application.{' '}
          <button onClick={() => navigate('/')} style={{ background: 'none', color: '#818cf8', textDecoration: 'underline', fontSize: '0.82rem' }}>
            Back to Landing Page
          </button>
        </p>
      </div>
    </div>
  );
}
