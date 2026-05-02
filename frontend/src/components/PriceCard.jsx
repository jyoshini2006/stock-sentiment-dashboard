export default function PriceCard({ price }) {
  if (!price) return null;

  const stats = [
    ['52W HIGH', `$${price.high_52w?.toFixed(2)}`],
    ['52W LOW', `$${price.low_52w?.toFixed(2)}`],
    ['VOLUME', `${(price.volume / 1000000).toFixed(2)}M`],
    ['MKT CAP', `$${(price.market_cap / 1000000000).toFixed(2)}B`],
  ];

  return (
    <div style={{ background: '#0a0d12', border: '1px solid #1e2a3a', borderRadius: 6, padding: 16 }}>
      <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginBottom: 16 }}>MARKET DATA</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {stats.map(([label, value]) => (
          <div key={label} className="stat-card"
            style={{ padding: '12px 14px', background: '#0d1117', border: '1px solid #1e2a3a', borderRadius: 4 }}>
            <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: 16, color: '#c9d1d9', fontFamily: 'monospace', fontWeight: 500 }}>{value}</div>
          </div>
        ))}
      </div>

      {/* 52W range bar */}
      <div style={{ marginTop: 16, padding: '12px 14px', background: '#0d1117', border: '1px solid #1e2a3a', borderRadius: 4 }}>
        <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginBottom: 10 }}>52W RANGE</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontSize: 11, color: '#E24B4A' }}>${price.low_52w?.toFixed(2)}</span>
          <span style={{ fontSize: 11, color: '#c9d1d9' }}>${price.price?.toFixed(2)}</span>
          <span style={{ fontSize: 11, color: '#1D9E75' }}>${price.high_52w?.toFixed(2)}</span>
        </div>
        <div style={{ height: 4, background: '#1e2a3a', borderRadius: 2, position: 'relative' }}>
          <div style={{
            position: 'absolute', left: 0, top: 0, height: '100%',
            width: `${((price.price - price.low_52w) / (price.high_52w - price.low_52w)) * 100}%`,
            background: 'linear-gradient(90deg, #E24B4A, #EF9F27, #1D9E75)',
            borderRadius: 2, transition: 'width 1s ease'
          }} />
          <div style={{
            position: 'absolute',
            left: `${((price.price - price.low_52w) / (price.high_52w - price.low_52w)) * 100}%`,
            top: -3, width: 10, height: 10,
            background: '#378ADD', borderRadius: '50%',
            transform: 'translateX(-50%)',
            transition: 'left 1s ease'
          }} />
        </div>
      </div>
    </div>
  );
}