import React, { useRef, useEffect, useState } from 'react';
import { RotateCcw, Send, Sparkles } from 'lucide-react';

export function ExerciseCanvas({ exercise, onSubmit, isSubmitting, errorMsg }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [points, setPoints] = useState([]);
  const lastTimeRef = useRef(0);

  // Redraw canvas whenever points or template change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Draw Faint (~20% opacity) Reference Template Path
    if (exercise && exercise.reference_points && exercise.reference_points.length > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([8, 8]); // dashed faint template

      ctx.beginPath();
      const refPts = exercise.reference_points;
      ctx.moveTo(refPts[0].x, refPts[0].y);
      for (let i = 1; i < refPts.length; i++) {
        ctx.lineTo(refPts[i].x, refPts[i].y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 2. Draw Child's Live Solid Trace
    if (points.length > 1) {
      ctx.save();
      ctx.strokeStyle = '#ec4899'; // Vibrant Pink / Cyan stroke
      ctx.shadowColor = '#f472b6';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.stroke();
      ctx.restore();
    }
  }, [points, exercise]);

  const getCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: Math.round(clientX - rect.left),
      y: Math.round(clientY - rect.top),
      t: performance.now()
    };
  };

  const startDrawing = (e) => {
    setIsDrawing(true);
    const pt = getCanvasCoords(e);
    setPoints([pt]);
    lastTimeRef.current = pt.t;
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const now = performance.now();
    // Throttle events (max ~30 points/sec)
    if (now - lastTimeRef.current < 25) return;
    lastTimeRef.current = now;

    const pt = getCanvasCoords(e);
    setPoints((prev) => [...prev, pt]);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleClear = () => {
    setPoints([]);
  };

  const handleSubmit = () => {
    if (points.length < 10) return;
    onSubmit(points);
  };

  return (
    <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', maxWidth: '500px', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1.2rem', color: '#818cf8', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={20} /> Trace Template: <span style={{ color: '#fff', fontWeight: 800 }}>{exercise?.label || 'Loading...'}</span>
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Use touch or stylus to follow the dashed guide</p>
        </div>
        <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.08)', padding: '4px 12px', borderRadius: '20px' }}>
          Points: {points.length}
        </span>
      </div>

      <div style={{ position: 'relative', width: '320px', height: '320px', background: '#090d16', borderRadius: '20px', border: '2px solid rgba(255,255,255,0.15)', overflow: 'hidden', boxShadow: 'inset 0 0 20px rgba(0,0,0,0.8)' }}>
        <canvas
          ref={canvasRef}
          width={320}
          height={320}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          style={{ touchAction: 'none', cursor: 'crosshair', width: '100%', height: '100%' }}
        />
      </div>

      {errorMsg && (
        <div style={{ color: '#f87171', background: 'rgba(239, 68, 68, 0.15)', padding: '8px 16px', borderRadius: '8px', fontSize: '0.9rem' }}>
          {errorMsg}
        </div>
      )}

      <div style={{ display: 'flex', gap: '16px' }}>
        <button className="btn-secondary" onClick={handleClear} disabled={isSubmitting} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <RotateCcw size={16} /> Clear Canvas
        </button>
        <button
          className="btn-primary"
          onClick={handleSubmit}
          disabled={points.length < 10 || isSubmitting}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: points.length < 10 || isSubmitting ? 0.5 : 1 }}
        >
          <Send size={16} /> {isSubmitting ? 'Analyzing AI...' : 'Submit Handwriting'}
        </button>
      </div>
    </div>
  );
}
