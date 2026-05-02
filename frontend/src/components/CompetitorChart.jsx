export default function CompetitorChart({ data }) {
  if (!data || data.length === 0) return null;

  const maxScore = 100;

  return (
    <div style={{ background: '#0a0d12', border: '1px solid #1e2a3a', borderRadius: 6, padding: 16, marginBottom: 16 }}>
      <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginBottom: 16 }}>
        ■ COMPETITOR SENTIMENT COMPARISON
      </div>

      {/* Header row */}
      <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr 80px 80px 100px', gap: 8, marginBottom: 10, padding: '0 8px' }}>
        {['TICKER', 'SENTIMENT SCORE', 'PRICE', 'CHG%', 'SIGNAL'].map(h => (
          <div key={h} style={{ fontSize: 9, color: '#333', letterSpacing: 2 }}>{h}</div>
        ))}
      </div>

      {data.map((c, i) => {
        const color = c.score >= 65 ? '#1D9E75' : c.score <= 35 ? '#E24B4A' : '#EF9F27';
        const isMain = i === 0;

        return (
          <div key={c.ticker} style={{
            display: 'grid', gridTemplateColumns: '100px 1fr 80px 80px 100px',
            gap: 8, padding: '10px 8px', marginBottom: 6,
            background: isMain ? '#111827' : '#0d1117',
            border: `1px solid ${isMain ? '#378ADD30' : '#1e2a3a'}`,
            borderLeft: isMain ? '3px solid #378ADD' : '1px solid #1e2a3a',
            borderRadius: 4, alignItems: 'center'
          }}>

            {/* Ticker */}
            <div>
              <div style={{ fontSize: 13, color: isMain ? '#378ADD' : '#c9d1d9', fontWeight: 500, letterSpacing: 2 }}>
                {c.ticker}
              </div>
              <div style={{ fontSize: 10, color: '#444', marginTop: 2 }}>
                {isMain ? 'SELECTED' : 'PEER'}
              </div>
            </div>

            {/* Score bar */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ flex: 1, height: 6, background: '#1e2a3a', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: 3,
                    width: `${c.score}%`,
                    background: color,
                    transition: 'width 1s ease'
                  }} />
                </div>
                <span style={{ fontSize: 12, color, fontFamily: 'monospace', minWidth: 28 }}>{c.score}</span>
              </div>
            </div>

            {/* Price */}
            <div style={{ fontSize: 12, color: '#c9d1d9', fontFamily: 'monospace' }}>
              ${c.price?.toFixed(2)}
            </div>

            {/* Change */}
            <div style={{ fontSize: 12, color: c.change_percent >= 0 ? '#1D9E75' : '#E24B4A', fontFamily: 'monospace' }}>
              {c.change_percent >= 0 ? '▲' : '▼'} {Math.abs(c.change_percent)}%
            </div>

            {/* Signal */}
            <div style={{ fontSize: 10, color, letterSpacing: 1, textTransform: 'uppercase' }}>
              {c.score >= 65 ? '▲ BULLISH' : c.score <= 35 ? '▼ BEARISH' : '■ NEUTRAL'}
            </div>
          </div>
        );
      })}
    </div>
  );
}