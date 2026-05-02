import { useEffect, useState } from 'react';

export default function FearGreedMeter({ data }) {
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    if (!data) return;
    let start = 0;
    const end = data.score;
    const timer = setInterval(() => {
      start += 2;
      if (start >= end) { setAnimated(end); clearInterval(timer); }
      else setAnimated(start);
    }, 16);
    return () => clearInterval(timer);
  }, [data]);

  if (!data) return null;

  const color = data.color || '#EF9F27';
  const cx = 80, cy = 80, radius = 60;
  const angle = -180 + (animated / 100) * 180;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const needleX = cx + radius * Math.cos(toRad(angle));
  const needleY = cy + radius * Math.sin(toRad(angle));
  const signals = Object.values(data.signals || {});

  return (
    <div style={{ background: '#0a0d12', border: '1px solid #1e2a3a', borderRadius: 6, padding: 16 }}>
      <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginBottom: 12 }}>FEAR & GREED INDEX</div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 16 }}>
        <svg width="160" height="90" viewBox="0 0 160 90">
          {[
            { color: '#8B0000', d: 'M 20,80 A 60,60 0 0,1 44,27' },
            { color: '#E24B4A', d: 'M 44,27 A 60,60 0 0,1 80,20' },
            { color: '#EF9F27', d: 'M 80,20 A 60,60 0 0,1 116,27' },
            { color: '#5cb85c', d: 'M 116,27 A 60,60 0 0,1 140,80' },
          ].map((seg, i) => (
            <path key={i} d={seg.d} fill="none" stroke={seg.color} strokeWidth="12" opacity="0.3" />
          ))}
          <path d={`M 20,80 A 60,60 0 0,1 ${needleX},${needleY}`}
            fill="none" stroke={color} strokeWidth="12" opacity="0.8" />
          <line x1={cx} y1={cy} x2={needleX} y2={needleY} stroke={color} strokeWidth="2" />
          <circle cx={cx} cy={cy} r="4" fill={color} />
          <text x="14" y="88" fill="#555" fontSize="8" fontFamily="monospace">FEAR</text>
          <text x="118" y="88" fill="#555" fontSize="8" fontFamily="monospace">GREED</text>
        </svg>

        <div>
          <div style={{ fontSize: 44, fontWeight: 500, color, fontFamily: 'monospace', lineHeight: 1 }}>{animated}</div>
          <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginTop: 4 }}>OUT OF 100</div>
          <div style={{ fontSize: 12, color, letterSpacing: 2, marginTop: 6, fontWeight: 500 }}>{data.label}</div>
        </div>
      </div>

      {/* Signal breakdown */}
      {signals.length > 0 && (
        <div style={{ borderTop: '1px solid #1e2a3a', paddingTop: 12 }}>
          <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginBottom: 10 }}>SIGNALS</div>
          {signals.map((sig, i) => (
            <div key={i} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 10, color: '#555', letterSpacing: 1 }}>{sig.label}</span>
                <span style={{ fontSize: 10, color: sig.score >= 60 ? '#1D9E75' : sig.score <= 40 ? '#E24B4A' : '#EF9F27' }}>
                  {sig.score}
                </span>
              </div>
              <div style={{ height: 3, background: '#1e2a3a', borderRadius: 2 }}>
                <div style={{
                  height: '100%', borderRadius: 2,
                  width: `${sig.score}%`,
                  background: sig.score >= 60 ? '#1D9E75' : sig.score <= 40 ? '#E24B4A' : '#EF9F27',
                  transition: 'width 1s ease'
                }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}