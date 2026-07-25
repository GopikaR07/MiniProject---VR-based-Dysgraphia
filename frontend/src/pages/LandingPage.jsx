import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Brain, BarChart2, FileText, Shield, Zap, Users, ChevronDown, Star, ArrowRight } from 'lucide-react';

const FEATURES = [
  {
    icon: Activity,
    color: '#818cf8',
    title: 'Exercise Canvas',
    desc: 'Interactive drawing canvas with real-time stroke analysis and guided templates for shapes, letters, and numbers.',
  },
  {
    icon: Brain,
    color: '#ec4899',
    title: 'Dual AI Models',
    desc: 'Two XGBoost models score handwriting quality and recommend adaptive difficulty adjustments after every session.',
  },
  {
    icon: BarChart2,
    color: '#10b981',
    title: 'Progress Analytics',
    desc: 'Rich charts tracking accuracy, smoothness, stroke quality, and difficulty progression over time.',
  },
  {
    icon: FileText,
    color: '#f59e0b',
    title: 'PDF Reports',
    desc: 'Professional therapy reports with session summaries, AI recommendations, and therapist notes — one click download.',
  },
  {
    icon: Shield,
    color: '#6366f1',
    title: 'Role-Based Access',
    desc: 'Separate portals for Parents, Therapists, and Admins — each with tailored dashboards and controls.',
  },
  {
    icon: Zap,
    color: '#a78bfa',
    title: 'Adaptive Therapy',
    desc: 'AI-powered daily planner recommends personalized exercise sets based on the child\'s recent performance data.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Register & Setup',
    desc: 'Create an account as a Parent or Therapist and set up your child\'s profile with their age, dominant hand, and therapy goals.',
    color: '#818cf8',
  },
  {
    step: '02',
    title: 'Get a Daily Plan',
    desc: 'The AI Therapy Planner automatically recommends a personalised set of exercises based on the child\'s current level.',
    color: '#ec4899',
  },
  {
    step: '03',
    title: 'Practice & Submit',
    desc: 'The child traces templates on the interactive canvas. 20 kinetic features are extracted from every stroke in real time.',
    color: '#10b981',
  },
  {
    step: '04',
    title: 'Review & Improve',
    desc: 'Instantly see AI feedback, star ratings, and updated progress charts. Download a professional PDF report for the therapist.',
    color: '#f59e0b',
  },
];

const PREVIEW_CARDS = [
  { title: 'Exercise Canvas', badge: 'Interactive', color: '#6366f1', icon: '✏️', desc: 'Trace shapes, letters & numbers with real-time AI feedback' },
  { title: 'Progress Dashboard', badge: 'Analytics', color: '#10b981', icon: '📊', desc: 'Accuracy trends, difficulty progression & category breakdown' },
  { title: 'AI Therapy Planner', badge: 'AI-Powered', color: '#ec4899', icon: '🧠', desc: 'Personalised daily exercise recommendations for each child' },
  { title: 'Therapist Portal', badge: 'Professional', color: '#f59e0b', icon: '👩‍⚕️', desc: 'Manage patients, add notes & assign homework exercises' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div style={{ minHeight: '100vh', overflowX: 'hidden' }}>

      {/* ── Sticky Navbar ── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 999,
        padding: '0 48px',
        height: '68px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: scrolled ? 'rgba(15,23,42,0.95)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.08)' : 'none',
        transition: 'all 0.3s ease',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Activity size={26} color="#818cf8" />
          <span style={{
            fontSize: '1.15rem', fontWeight: 800,
            background: 'linear-gradient(90deg, #818cf8, #ec4899)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            Adaptive Handwriting Rehab
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <button onClick={() => scrollTo('home')} style={{ background: 'none', color: '#94a3b8', fontWeight: 500, fontSize: '0.95rem' }}>Home</button>
          <button onClick={() => scrollTo('features')} style={{ background: 'none', color: '#94a3b8', fontWeight: 500, fontSize: '0.95rem' }}>Features</button>
          <button onClick={() => scrollTo('how-it-works')} style={{ background: 'none', color: '#94a3b8', fontWeight: 500, fontSize: '0.95rem' }}>How It Works</button>
          <button
            className="btn-primary"
            onClick={() => navigate('/login')}
            style={{ padding: '10px 22px', fontSize: '0.9rem' }}
          >
            Login
          </button>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section id="home" ref={heroRef} style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', padding: '120px 24px 80px',
        position: 'relative',
      }}>
        {/* Background glow orbs */}
        <div style={{
          position: 'absolute', top: '20%', left: '15%',
          width: '400px', height: '400px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', top: '30%', right: '10%',
          width: '350px', height: '350px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(236,72,153,0.14) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.35)',
          borderRadius: '999px', padding: '6px 18px', marginBottom: '28px',
          fontSize: '0.82rem', fontWeight: 600, color: '#818cf8',
        }}>
          <Star size={13} fill="#818cf8" /> AI-Powered Dysgraphia Rehabilitation Platform
        </div>

        <h1 style={{
          fontSize: 'clamp(2.4rem, 6vw, 4.2rem)',
          fontWeight: 900, lineHeight: 1.1,
          maxWidth: '820px', marginBottom: '24px',
        }}>
          Smarter{' '}
          <span style={{
            background: 'linear-gradient(135deg, #818cf8 0%, #ec4899 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            Handwriting Therapy
          </span>
          {' '}for Every Child
        </h1>

        <p style={{
          fontSize: 'clamp(1rem, 2vw, 1.2rem)',
          color: '#94a3b8', maxWidth: '600px', lineHeight: 1.7, marginBottom: '44px',
        }}>
          An AI-driven rehabilitation platform that analyses children's handwriting in real time,
          adapts exercise difficulty automatically, and helps therapists track progress with
          professional-grade reports.
        </p>

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            className="btn-primary"
            onClick={() => navigate('/login')}
            style={{ padding: '16px 36px', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '10px' }}
          >
            Start Demo <ArrowRight size={20} />
          </button>
          <button
            className="btn-secondary"
            onClick={() => scrollTo('features')}
            style={{ padding: '16px 32px', fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '10px' }}
          >
            Explore Features <ChevronDown size={18} />
          </button>
        </div>

        {/* Demo credentials hint */}
        <div style={{
          marginTop: '48px', padding: '16px 28px',
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '14px', fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.8,
        }}>
          <strong style={{ color: '#818cf8' }}>Demo Credentials</strong> &nbsp;|&nbsp;
          Parent: <code style={{ color: '#10b981' }}>parent@demo.com</code> &nbsp;|&nbsp;
          Therapist: <code style={{ color: '#ec4899' }}>therapist@demo.com</code> &nbsp;|&nbsp;
          Admin: <code style={{ color: '#f59e0b' }}>admin@demo.com</code> &nbsp;|&nbsp;
          Password: <code style={{ color: '#a78bfa' }}>demo123</code>
        </div>

        {/* Scroll indicator */}
        <div
          onClick={() => scrollTo('features')}
          style={{ marginTop: '60px', cursor: 'pointer', animation: 'bounce 2s infinite', color: '#94a3b8' }}
        >
          <ChevronDown size={28} />
        </div>
      </section>

      {/* ── Features Section ── */}
      <section id="features" style={{ padding: '100px 48px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <div style={{
            display: 'inline-block', fontSize: '0.8rem', fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '2px',
            color: '#818cf8', marginBottom: '16px',
          }}>
            Platform Features
          </div>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 800, marginBottom: '16px' }}>
            Everything a Rehabilitation Platform Needs
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '1.05rem', maxWidth: '560px', margin: '0 auto' }}>
            Built for therapists, parents, and children — combining clinical insight with an engaging, child-friendly experience.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          {FEATURES.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <div
                key={i}
                className="glass-card"
                style={{
                  padding: '32px', transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                  cursor: 'default',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-6px)';
                  e.currentTarget.style.boxShadow = `0 20px 50px rgba(0,0,0,0.4)`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = '';
                }}
              >
                <div style={{
                  width: '52px', height: '52px', borderRadius: '14px',
                  background: `${feat.color}20`, border: `1px solid ${feat.color}40`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '20px',
                }}>
                  <Icon size={24} color={feat.color} />
                </div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '10px', color: '#fff' }}>{feat.title}</h3>
                <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.7 }}>{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── How It Works Section ── */}
      <section id="how-it-works" style={{ padding: '100px 48px', background: 'rgba(255,255,255,0.02)', borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <div style={{
              display: 'inline-block', fontSize: '0.8rem', fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '2px',
              color: '#ec4899', marginBottom: '16px',
            }}>
              Workflow
            </div>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 800, marginBottom: '16px' }}>
              How It Works
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '1.05rem', maxWidth: '520px', margin: '0 auto' }}>
              From setup to measurable progress — in four simple steps.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '32px' }}>
            {HOW_IT_WORKS.map((step, i) => (
              <div key={i} style={{ textAlign: 'center', position: 'relative' }}>
                <div style={{
                  fontSize: '3.5rem', fontWeight: 900,
                  background: `linear-gradient(135deg, ${step.color}30, ${step.color}10)`,
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: step.color + '40',
                  lineHeight: 1, marginBottom: '12px',
                }}>
                  {step.step}
                </div>
                <div style={{
                  width: '56px', height: '56px', borderRadius: '50%', margin: '0 auto 20px',
                  background: `${step.color}20`, border: `2px solid ${step.color}60`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.4rem', fontWeight: 800, color: step.color,
                }}>
                  {i + 1}
                </div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '10px', color: '#fff' }}>{step.title}</h3>
                <p style={{ color: '#94a3b8', fontSize: '0.88rem', lineHeight: 1.7 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Preview Cards Section ── */}
      <section style={{ padding: '100px 48px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 800, marginBottom: '16px' }}>
            A Glimpse Inside the Platform
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '1.05rem' }}>
            Four core experiences — all seamlessly integrated.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
          {PREVIEW_CARDS.map((card, i) => (
            <div
              key={i}
              className="glass-card"
              style={{
                padding: '32px 28px', textAlign: 'center',
                borderTop: `3px solid ${card.color}`,
                transition: 'transform 0.25s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; }}
            >
              <div style={{ fontSize: '3rem', marginBottom: '16px' }}>{card.icon}</div>
              <div style={{
                display: 'inline-block', fontSize: '0.72rem', fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '1.5px',
                color: card.color, background: `${card.color}18`,
                padding: '4px 12px', borderRadius: '999px', marginBottom: '14px',
              }}>
                {card.badge}
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '10px', color: '#fff' }}>{card.title}</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.88rem', lineHeight: 1.6 }}>{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section style={{ padding: '80px 48px', textAlign: 'center' }}>
        <div style={{
          maxWidth: '700px', margin: '0 auto',
          background: 'linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(236,72,153,0.2) 100%)',
          border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '56px 40px',
        }}>
          <Users size={40} color="#818cf8" style={{ marginBottom: '20px' }} />
          <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 800, marginBottom: '16px' }}>
            Ready to Try the Demo?
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '1rem', marginBottom: '32px', lineHeight: 1.7 }}>
            Explore the full platform — exercise canvas, AI scoring, progress analytics, and therapist tools.
            No setup required.
          </p>
          <button
            className="btn-primary"
            onClick={() => navigate('/login')}
            style={{ padding: '16px 40px', fontSize: '1.05rem', display: 'inline-flex', alignItems: 'center', gap: '10px' }}
          >
            Start Demo <ArrowRight size={20} />
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{
        borderTop: '1px solid rgba(255,255,255,0.06)',
        padding: '28px 48px', textAlign: 'center',
        color: '#475569', fontSize: '0.82rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
          <Activity size={16} color="#6366f1" />
          <span style={{ color: '#64748b', fontWeight: 600 }}>Adaptive Handwriting Rehab</span>
        </div>
        <p>AI-Based Adaptive Handwriting Rehabilitation System — 2D Prototype (VR Pipeline Ready)</p>
      </footer>

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
}
