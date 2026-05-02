import { useState } from 'react';

const PERIODS = ['1d', '5d', '1mo', '3mo', '6mo', '1y'];

export default function SearchBar({ onSearch, loading, period, setPeriod }) {
  const [ticker, setTicker] = useState('');

  const handleSubmit = () => {
    if (ticker.trim()) onSearch(ticker.trim().toUpperCase());
  };

  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      <div style={{ position: 'relative', flex: 1 }}>
        <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 12, color: '#378ADD', fontFamily: 'monospace' }}>▶</span>
        <input
          className="search-input"
          value={ticker}
          onChange={(e) => setTicker(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="ENTER TICKER SYMBOL..."
          style={{
            width: '100%', background: '#0a0d12',
            border: '1px solid #1e2a3a', borderRadius: 4,
            color: '#378ADD', fontFamily: 'monospace',
            fontSize: 14, padding: '12px 16px 12px 36px',
            letterSpacing: 3, outline: 'none'
          }}
        />
      </div>
      <div style={{ display: 'flex', gap: 4, background: '#0a0d12', border: '1px solid #1e2a3a', borderRadius: 4, padding: 4 }}>
        {PERIODS.map(p => (
          <button key={p} onClick={() => setPeriod(p)}
            style={{
              background: period === p ? '#1e2a3a' : 'none',
              border: 'none', color: period === p ? '#378ADD' : '#444',
              padding: '6px 12px', borderRadius: 3, cursor: 'pointer',
              fontSize: 11, fontFamily: 'monospace', letterSpacing: 1,
              transition: 'all 0.2s ease'
            }}>
            {p.toUpperCase()}
          </button>
        ))}
      </div>
      <button onClick={handleSubmit} disabled={loading || !ticker.trim()}
        style={{
          background: loading ? '#0a0d12' : '#378ADD',
          border: '1px solid #378ADD',
          color: loading ? '#378ADD' : '#0d1117',
          fontFamily: 'monospace', fontWeight: 700, fontSize: 12,
          padding: '12px 24px', borderRadius: 4,
          cursor: loading ? 'not-allowed' : 'pointer',
          letterSpacing: 2, transition: 'all 0.2s ease'
        }}>
        {loading ? 'LOADING...' : 'ANALYZE ▶'}
      </button>
    </div>
  );
}