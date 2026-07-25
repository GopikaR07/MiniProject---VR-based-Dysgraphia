import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ParentSidebar } from '../components/parent/ParentSidebar';
import { getChildren, getExercises } from '../api/client';
import { BookOpen, Search, Play, Heart, Clock, Award, Star } from 'lucide-react';

const CATEGORIES = ['All', 'Shapes', 'Letters', 'Numbers', 'Words', 'Patterns'];
const DIFF_COLORS = { 1: '#10b981', 2: '#818cf8', 3: '#f59e0b', 4: '#ec4899', 5: '#ef4444' };
const ACCURACY_TARGETS = { 1: '60%', 2: '70%', 3: '78%', 4: '85%', 5: '90%+' };
const EST_TIME = { 1: '5 min', 2: '7 min', 3: '10 min', 4: '12 min', 5: '15 min' };

const FAV_KEY = 'rehab_exercise_favorites';
function loadFavs() { try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; } catch { return []; } }
function saveFavs(f) { localStorage.setItem(FAV_KEY, JSON.stringify(f)); }

export default function ExerciseLibrary() {
  const navigate = useNavigate();
  const [exercises, setExercises] = useState([]);
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [favorites, setFavorites] = useState(loadFavs());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getExercises(), getChildren()])
      .then(([exRes, childRes]) => {
        setExercises(exRes.data);
        setChildren(childRes.data);
        if (childRes.data.length > 0) setSelectedChild(childRes.data[0]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const toggleFav = (id) => {
    const updated = favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
    setFavorites(updated);
    saveFavs(updated);
  };

  const filtered = exercises.filter((ex) => {
    const matchSearch = ex.label.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'All' || ex.category?.toLowerCase() === category.toLowerCase();
    return matchSearch && matchCat;
  });

  const handleStart = (ex) => {
    if (!selectedChild) { alert('Please add a child profile first.'); return; }
    navigate('/parent/session', { state: { child: selectedChild, exerciseId: ex.id } });
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <ParentSidebar />
      <main style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>

        {/* Header */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <BookOpen size={24} color="#818cf8" />
            <h1 style={{ fontSize: '1.7rem', fontWeight: 800, color: '#f1f5f9' }}>Exercise Library</h1>
          </div>
          <p style={{ color: '#64748b', fontSize: '0.88rem' }}>Browse and start exercises from the full template collection</p>
        </div>

        {/* Child selector + Search + Category Filter */}
        <div className="glass-card" style={{ padding: '20px 24px', marginBottom: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Child selector */}
          {children.length > 0 && (
            <select
              value={selectedChild?.id || ''}
              onChange={(e) => setSelectedChild(children.find((c) => c.id === parseInt(e.target.value)))}
              style={{ padding: '10px 14px', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', color: '#fff', fontSize: '0.88rem', outline: 'none' }}
            >
              {children.map((c) => <option key={c.id} value={c.id}>📋 {c.name}</option>)}
            </select>
          )}

          {/* Search */}
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exercises..."
              style={{ width: '100%', padding: '10px 14px 10px 38px', background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', color: '#fff', fontSize: '0.88rem', outline: 'none', boxSizing: 'border-box' }}
            />
          </div>

          {/* Category filter */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={category === cat ? 'btn-primary' : 'btn-secondary'}
                style={{ padding: '8px 14px', fontSize: '0.8rem' }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        <p style={{ color: '#64748b', fontSize: '0.82rem', marginBottom: '16px' }}>
          {filtered.length} exercise{filtered.length !== 1 ? 's' : ''} found
          {favorites.length > 0 && <span style={{ color: '#ec4899', marginLeft: '12px' }}>❤️ {favorites.length} favorited</span>}
        </p>

        {loading ? (
          <div className="glass-card" style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>Loading exercises...</div>
        ) : filtered.length === 0 ? (
          <div className="glass-card" style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>
            <BookOpen size={40} style={{ marginBottom: '12px' }} />
            <p>No exercises match your search.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '18px' }}>
            {filtered.map((ex) => {
              const diffColor = DIFF_COLORS[ex.difficulty] || '#818cf8';
              const isFav = favorites.includes(ex.id);
              return (
                <div
                  key={ex.id}
                  className="glass-card"
                  style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '14px', position: 'relative', transition: 'transform 0.2s ease' }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; }}
                >
                  {/* Fav button */}
                  <button
                    onClick={() => toggleFav(ex.id)}
                    style={{ position: 'absolute', top: '14px', right: '14px', background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                    title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Heart size={18} fill={isFav ? '#ec4899' : 'none'} color={isFav ? '#ec4899' : '#64748b'} />
                  </button>

                  {/* Category + Level */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{
                      fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px',
                      color: '#64748b', background: 'rgba(255,255,255,0.06)', padding: '3px 10px', borderRadius: '999px',
                    }}>
                      {ex.category}
                    </span>
                    <span style={{
                      fontSize: '0.7rem', fontWeight: 700, padding: '3px 10px', borderRadius: '999px',
                      background: `${diffColor}18`, border: `1px solid ${diffColor}40`, color: diffColor,
                    }}>
                      Level {ex.difficulty}
                    </span>
                  </div>

                  {/* Preview icon + name */}
                  <div style={{ textAlign: 'center', padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>
                      {ex.category === 'Shapes' ? '⬟' : ex.category === 'Letters' ? '𝔸' : ex.category === 'Numbers' ? '①' : ex.category === 'Words' ? '📝' : '〜'}
                    </div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#f1f5f9' }}>{ex.label}</h3>
                  </div>

                  {/* Meta */}
                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem', color: '#64748b' }}>
                      <Clock size={13} /> {EST_TIME[ex.difficulty] || '8 min'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem', color: '#64748b' }}>
                      <Award size={13} /> Target: {ACCURACY_TARGETS[ex.difficulty] || '75%'}
                    </div>
                  </div>

                  {/* Start button */}
                  <button
                    className="btn-primary"
                    onClick={() => handleStart(ex)}
                    style={{ width: '100%', padding: '10px', fontSize: '0.88rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  >
                    <Play size={15} /> Start Exercise
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
