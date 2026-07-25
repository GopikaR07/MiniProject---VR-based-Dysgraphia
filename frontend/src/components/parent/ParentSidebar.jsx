import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, CalendarCheck, BookOpen, User, BarChart2,
  Settings, LogOut, Activity,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/parent', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/parent/therapy', icon: CalendarCheck, label: "Today's Therapy" },
  { to: '/parent/library', icon: BookOpen, label: 'Exercise Library' },
  { to: '/parent/session', icon: Activity, label: 'Exercise Canvas' },
];

export function ParentSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside style={{
      width: '240px', minHeight: '100vh', flexShrink: 0,
      background: 'rgba(15,23,42,0.9)', backdropFilter: 'blur(20px)',
      borderRight: '1px solid rgba(255,255,255,0.08)',
      display: 'flex', flexDirection: 'column', padding: '24px 0',
      position: 'sticky', top: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: '0 20px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Activity size={22} color="#818cf8" />
          <span style={{
            fontSize: '0.95rem', fontWeight: 800,
            background: 'linear-gradient(90deg, #818cf8, #ec4899)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            Handwriting Rehab
          </span>
        </div>
        <p style={{ fontSize: '0.7rem', color: '#475569', marginTop: '2px', paddingLeft: '30px' }}>Parent Portal</p>
      </div>

      {/* User avatar */}
      <div style={{
        margin: '0 16px 24px', padding: '14px', borderRadius: '12px',
        background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)',
        display: 'flex', alignItems: 'center', gap: '10px',
      }}>
        <img
          src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=6366f1&color=fff&size=40`}
          alt="avatar"
          style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
        />
        <div style={{ overflow: 'hidden' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.name}
          </div>
          <div style={{ fontSize: '0.7rem', color: '#818cf8', textTransform: 'capitalize' }}>{user?.role}</div>
        </div>
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1, padding: '0 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {NAV_ITEMS.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '11px 14px', borderRadius: '10px',
              textDecoration: 'none', fontWeight: 600, fontSize: '0.88rem',
              transition: 'all 0.2s ease',
              background: isActive ? 'rgba(99,102,241,0.2)' : 'transparent',
              color: isActive ? '#818cf8' : '#64748b',
              border: isActive ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent',
            })}
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom actions */}
      <div style={{ padding: '12px 12px 0', borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <NavLink
          to="/parent/settings"
          style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 14px', borderRadius: '10px', textDecoration: 'none', fontWeight: 600, fontSize: '0.88rem', color: '#64748b' }}
        >
          <Settings size={17} /> Settings
        </NavLink>
        <button
          onClick={handleLogout}
          style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '11px 14px', borderRadius: '10px',
            background: 'none', border: 'none',
            fontWeight: 600, fontSize: '0.88rem', color: '#ef4444',
            textAlign: 'left', cursor: 'pointer',
          }}
        >
          <LogOut size={17} /> Sign Out
        </button>
      </div>
    </aside>
  );
}
