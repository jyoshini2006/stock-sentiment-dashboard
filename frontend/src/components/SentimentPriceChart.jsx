import { ComposedChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function SentimentPriceChart({ data, ticker }) {
  if (!data || data.length === 0) return null;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: '#0d1117', border: '1px solid #1e2a3a', borderRadius: 4, padding: '10px 14px' }}>
          <div style={{ fontSize: 10, color: '#444', marginBottom: 6, letterSpacing: 1 }}>{label}</div>
          {payload.map((p, i) => (
            <div key={i} style={{ fontSize: 12, color: p.color, fontFamily: 'monospace', marginBottom: 2 }}>
              {p.name}: {p.name === 'PRICE' ? '$' : ''}{p.value?.toFixed(1)}{p.name === 'SENTIMENT' ? '/100' : ''}
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ background: '#0a0d12', border: '1px solid #1e2a3a', borderRadius: 6, padding: 16, marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ fontSize: 10, color: '#444', letterSpacing: 2 }}>
          ■ SENTIMENT VS PRICE CORRELATION
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <span style={{ fontSize: 11, color: '#378ADD' }}>● SENTIMENT SCORE</span>
          <span style={{ fontSize: 11, color: '#1D9E75' }}>● PRICE</span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="2 4" stroke="#1e2a3a" />
          <XAxis dataKey="date" stroke="#1e2a3a"
            tick={{ fontSize: 10, fill: '#444', fontFamily: 'monospace' }}
            tickFormatter={(v) => v.slice(5)} />
          <YAxis yAxisId="price" orientation="right" stroke="#1e2a3a"
            tick={{ fontSize: 10, fill: '#1D9E75', fontFamily: 'monospace' }}
            tickFormatter={(v) => `$${v.toFixed(0)}`} />
          <YAxis yAxisId="sentiment" orientation="left" domain={[0, 100]} stroke="#1e2a3a"
            tick={{ fontSize: 10, fill: '#378ADD', fontFamily: 'monospace' }}
            tickFormatter={(v) => `${v}`} />
          <Tooltip content={<CustomTooltip />} />
          <Line yAxisId="sentiment" type="monotone" dataKey="sentiment"
            name="SENTIMENT" stroke="#378ADD" strokeWidth={1.5}
            dot={false} animationDuration={1500} />
          <Line yAxisId="price" type="monotone" dataKey="price"
            name="PRICE" stroke="#1D9E75" strokeWidth={1.5}
            dot={false} animationDuration={1500} />
        </ComposedChart>
      </ResponsiveContainer>

      <div style={{ marginTop: 12, padding: '10px 14px', background: '#0d1117', border: '1px solid #1e2a3a', borderRadius: 4, fontSize: 12, color: '#555', fontFamily: 'monospace' }}>
        ■ When sentiment leads price — early signal detected. Watch for divergence between the two lines.
      </div>
    </div>
  );
}