import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { useState } from 'react';

export default function PriceChart({ history, ticker }) {
  const [hoveredPrice, setHoveredPrice] = useState(null);

  if (!history || history.length === 0) return null;

  const minPrice = Math.min(...history.map(h => h.close));
  const maxPrice = Math.max(...history.map(h => h.close));
  const firstPrice = history[0]?.close;
  const lastPrice = history[history.length - 1]?.close;
  const isPositive = lastPrice >= firstPrice;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: '#0d1117', border: '1px solid #378ADD', borderRadius: 4, padding: '8px 12px' }}>
          <div style={{ fontSize: 10, color: '#444', letterSpacing: 1, marginBottom: 4 }}>{label}</div>
          <div style={{ fontSize: 14, color: '#378ADD', fontFamily: 'monospace' }}>
            ${payload[0].value?.toFixed(2)}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ background: '#0a0d12', border: '1px solid #1e2a3a', borderRadius: 6, padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ fontSize: 10, color: '#444', letterSpacing: 2 }}>{ticker} PRICE HISTORY</div>
        <div style={{ display: 'flex', gap: 16 }}>
          <span style={{ fontSize: 11, color: '#444' }}>LO: <span style={{ color: '#E24B4A' }}>${minPrice.toFixed(2)}</span></span>
          <span style={{ fontSize: 11, color: '#444' }}>HI: <span style={{ color: '#1D9E75' }}>${maxPrice.toFixed(2)}</span></span>
          <span style={{ fontSize: 11, color: '#444' }}>
            CHG: <span style={{ color: isPositive ? '#1D9E75' : '#E24B4A' }}>
              {isPositive ? '+' : ''}{((lastPrice - firstPrice) / firstPrice * 100).toFixed(2)}%
            </span>
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={650}>
        <LineChart data={history} onMouseMove={(e) => e.activePayload && setHoveredPrice(e.activePayload[0]?.value)}>
          <CartesianGrid strokeDasharray="2 4" stroke="#1e2a3a" />
          <XAxis dataKey="date" stroke="#1e2a3a" tick={{ fontSize: 10, fill: '#444', fontFamily: 'monospace' }} tickFormatter={(v) => v.slice(5)} />
          <YAxis stroke="#1e2a3a" tick={{ fontSize: 10, fill: '#444', fontFamily: 'monospace' }} domain={['auto', 'auto']} tickFormatter={(v) => `$${v.toFixed(0)}`} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={firstPrice} stroke="#333" strokeDasharray="4 4" />
          <Line type="monotone" dataKey="close" stroke={isPositive ? '#1D9E75' : '#E24B4A'} strokeWidth={1.5} dot={false} animationDuration={1500} animationEasing="ease-out" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}