import { useEffect, useState } from 'react';

export default function SentimentGauge({ sentiment }) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    if (!sentiment) return;
    let start = 0;
    const end = sentiment.score;
    const duration = 1000;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setAnimatedScore(end);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [sentiment]);

  if (!sentiment) return null;

  const score = sentiment.score || 50;
  const color = score >= 65 ? '#1D9E75' : score <= 35 ? '#E24B4A' : '#EF9F27';
  const { breakdown } = sentiment;

  const bars = [
    ['BULLISH', breakdown?.positive, '#1D9E75'],
    ['NEUTRAL', breakdown?.neutral, '#EF9F27'],
    ['BEARISH', breakdown?.negative, '#E24B4A'],
  ];

  return (
    <div style={{ background: '#0a0d12', border: '1px solid #1e2a3a', borderRadius: 6, padding: 16 }}>
      <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginBottom: 16 }}>AI SENTIMENT SCORE</div>

      {/* Animated score */}
      <div style={{ textAlign: 'center', marginBottom: 20, padding: '16px 0', borderBottom: '1px solid #1e2a3a' }}>
        <div style={{ fontSize: 56, color, fontFamily: 'monospace', fontWeight: 500, lineHeight: 1, transition: 'color 0.5s ease' }}>
          {animatedScore}
        </div>
        <div style={{ fontSize: 11, color: '#444', letterSpacing: 2, marginTop: 4 }}>OUT OF 100</div>
        <div style={{ fontSize: 13, color, letterSpacing: 3, marginTop: 8, textTransform: 'uppercase' }}>
          ■ {sentiment.overall}
        </div>
      </div>

      {/* Sentiment bars */}
      {bars.map(([label, count, barColor]) => (
        <div key={label} style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 10, color: barColor, letterSpacing: 2 }}>{label}</span>
            <span style={{ fontSize: 10, color: barColor }}>{count} articles</span>
          </div>
          <div style={{ height: 3, background: '#1e2a3a', borderRadius: 2 }}>
            <div style={{
              height: '100%', borderRadius: 2,
              background: barColor,
              width: `${breakdown?.total ? (count / breakdown.total) * 100 : 0}%`,
              transition: 'width 1s ease'
            }} />
          </div>
        </div>
      ))}

      {/* Signal */}
      <div style={{ marginTop: 16, padding: '10px 14px', background: '#0d1117', border: `1px solid ${color}30`, borderRadius: 4, textAlign: 'center' }}>
        <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginBottom: 4 }}>SIGNAL</div>
        <div style={{ fontSize: 13, color, letterSpacing: 2, fontWeight: 500 }}>
          {score >= 65 ? '▲ BUY SIGNAL' : score <= 35 ? '▼ SELL SIGNAL' : '■ HOLD / NEUTRAL'}
        </div>
      </div>
    </div>
  );
}