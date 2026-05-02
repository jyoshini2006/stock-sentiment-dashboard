export default function SmartMoneyCard({ data }) {
  if (!data) return null;

  const { smart_money, retail, divergence, signal, signal_color } = data;

  const Bar = ({ score, color, label }) => (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 10, color: '#444', letterSpacing: 2 }}>{label}</span>
        <span style={{ fontSize: 12, color, fontFamily: 'monospace' }}>{score}/100</span>
      </div>
      <div style={{ height: 8, background: '#1e2a3a', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${score}%`, background: color, borderRadius: 4, transition: 'width 1.2s ease' }} />
      </div>
    </div>
  );

  return (
    <div style={{ background: '#0a0d12', border: '1px solid #1e2a3a', borderRadius: 6, padding: 16, marginBottom: 16 }}>
      <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginBottom: 16 }}>■ SMART MONEY VS RETAIL SENTIMENT</div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 16 }}>
        {/* Smart Money */}
        <div style={{ padding: '14px', background: '#0d1117', border: '1px solid #1e2a3a', borderRadius: 6 }}>
          <div style={{ fontSize: 10, color: '#378ADD', letterSpacing: 2, marginBottom: 12 }}>◈ SMART MONEY</div>
          <Bar score={smart_money.score}
            color={smart_money.score >= 65 ? '#1D9E75' : smart_money.score <= 35 ? '#E24B4A' : '#EF9F27'}
            label="INSTITUTIONAL SENTIMENT" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 10, color: '#333', letterSpacing: 1 }}>INST. HOLDING</span>
              <span style={{ fontSize: 11, color: '#c9d1d9', fontFamily: 'monospace' }}>{smart_money.institutional_holding}%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 10, color: '#333', letterSpacing: 1 }}>INSIDER HOLDING</span>
              <span style={{ fontSize: 11, color: '#c9d1d9', fontFamily: 'monospace' }}>{smart_money.insider_holding}%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 10, color: '#333', letterSpacing: 1 }}>SHORT RATIO</span>
              <span style={{ fontSize: 11, color: smart_money.short_ratio > 5 ? '#E24B4A' : '#1D9E75', fontFamily: 'monospace' }}>{smart_money.short_ratio}x</span>
            </div>
          </div>
          <div style={{ marginTop: 12, fontSize: 11, color: smart_money.score >= 65 ? '#1D9E75' : smart_money.score <= 35 ? '#E24B4A' : '#EF9F27', letterSpacing: 2, textAlign: 'center', padding: '6px', border: `1px solid ${smart_money.score >= 65 ? '#1D9E7540' : smart_money.score <= 35 ? '#E24B4A40' : '#EF9F2740'}`, borderRadius: 3 }}>
            {smart_money.label}
          </div>
        </div>

        {/* Retail */}
        <div style={{ padding: '14px', background: '#0d1117', border: '1px solid #1e2a3a', borderRadius: 6 }}>
          <div style={{ fontSize: 10, color: '#EF9F27', letterSpacing: 2, marginBottom: 12 }}>◈ RETAIL SENTIMENT</div>
          <Bar score={retail.score}
            color={retail.score >= 65 ? '#1D9E75' : retail.score <= 35 ? '#E24B4A' : '#EF9F27'}
            label="NEWS & SOCIAL SENTIMENT" />
          <div style={{ marginTop: 60, fontSize: 11, color: retail.score >= 65 ? '#1D9E75' : retail.score <= 35 ? '#E24B4A' : '#EF9F27', letterSpacing: 2, textAlign: 'center', padding: '6px', border: `1px solid ${retail.score >= 65 ? '#1D9E7540' : retail.score <= 35 ? '#E24B4A40' : '#EF9F2740'}`, borderRadius: 3 }}>
            {retail.label}
          </div>
        </div>
      </div>

      {/* Divergence Signal */}
      <div style={{ padding: '12px 16px', background: '#0d1117', border: `1px solid ${signal_color}40`, borderLeft: `3px solid ${signal_color}`, borderRadius: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 12, color: signal_color, fontFamily: 'monospace', letterSpacing: 1 }}>{signal}</span>
        <span style={{ fontSize: 11, color: '#444', fontFamily: 'monospace' }}>DIVERGENCE: {divergence}pts</span>
      </div>
    </div>
  );
}