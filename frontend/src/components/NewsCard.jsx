export default function NewsCard({ headline }) {
  const config = {
    positive: { color: '#1D9E75', label: 'BULL', bg: '#1D9E7510', border: '#1D9E7530' },
    negative: { color: '#E24B4A', label: 'BEAR', bg: '#E24B4A10', border: '#E24B4A30' },
    neutral:  { color: '#EF9F27', label: 'NEUT', bg: '#EF9F2710', border: '#EF9F2730' },
  };

  const c = config[headline.sentiment] || config.neutral;

  return (
    <div style={{
      display: 'flex', gap: 12, alignItems: 'flex-start',
      padding: '10px 14px', background: '#0d1117',
      border: '1px solid #1e2a3a', borderRadius: 4,
      transition: 'border-color 0.2s ease, background 0.2s ease',
      cursor: 'default'
    }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = c.color + '50';
        e.currentTarget.style.background = c.bg;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = '#1e2a3a';
        e.currentTarget.style.background = '#0d1117';
      }}>

      <span style={{
        fontSize: 9, color: c.color,
        border: `1px solid ${c.border}`,
        padding: '3px 8px', borderRadius: 3,
        letterSpacing: 1, whiteSpace: 'nowrap',
        fontFamily: 'monospace', marginTop: 1
      }}>
        {c.label}
      </span>

      <span style={{ fontSize: 12, color: '#666', lineHeight: 1.5, flex: 1, fontFamily: 'monospace' }}>
        {headline.title}
      </span>

      <span style={{ fontSize: 11, color: c.color, whiteSpace: 'nowrap', fontFamily: 'monospace', fontWeight: 500 }}>
        {headline.confidence}%
      </span>
    </div>
  );
}