import { useState, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import PriceCard from './components/PriceCard';
import SentimentGauge from './components/SentimentGauge';
import PriceChart from './components/PriceChart';
import NewsCard from './components/NewsCard';
import FearGreedMeter from './components/FearGreedMeter';
import { analyzeStock, getAISummary, getEarningsAlert, getFearGreed, getTradeThesis, getCompetitors, getSentimentHistory, getSmartMoney, getLivePrices} from './api';
import CompetitorChart from './components/CompetitorChart';
import SentimentPriceChart from './components/SentimentPriceChart';
import SmartMoneyCard from './components/SmartMoneyCard';
export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [period, setPeriod] = useState('1mo');
  const [time, setTime] = useState(new Date());
  const [visible, setVisible] = useState(false);
  const [summary, setSummary] = useState(null);
  const [earnings, setEarnings] = useState(null);
  const [fearGreed, setFearGreed] = useState(null);
  const [thesis, setThesis] = useState(null);
  const [thesisLoading, setThesisLoading] = useState(false);
  const [watchlist, setWatchlist] = useState([]);
  const [competitors, setCompetitors] = useState(null);
  const [sentimentHistory, setSentimentHistory] = useState(null);
  const [smartMoney, setSmartMoney] = useState(null);
  const [liveTickers, setLiveTickers] = useState([]);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (data) {
      setVisible(false);
      setTimeout(() => setVisible(true), 100);
    }
  }, [data]);

  useEffect(() => {
  const fetchLivePrices = async () => {
    try {
      const result = await getLivePrices();
      setLiveTickers(result.prices);
    } catch (err) {
      console.error('Live prices error:', err);
    }
  };
  fetchLivePrices();
  const interval = setInterval(fetchLivePrices, 60000);
  return () => clearInterval(interval);
}, []);

  const handleSearch = async (ticker) => {
  setLoading(true);
  setError(null);
  setVisible(false);
  setSummary(null);
  setEarnings(null);
  setFearGreed(null);
  setThesis(null);
  setCompetitors(null);
  setSentimentHistory(null)
  setSmartMoney(null)

  try {
    const result = await analyzeStock(ticker, period);
    setData(result);
    // fetch AI summary in parallel
    const s = await getAISummary(ticker);
    setSummary(s.summary);

    const e = await getEarningsAlert(ticker);
    setEarnings(e);

    const fg = await getFearGreed(ticker);
    setFearGreed(fg);

    const c = await getCompetitors(ticker);
    setCompetitors(c.competitors);

    const sh = await getSentimentHistory(ticker);
    setSentimentHistory(sh.data);

    const sm = await getSmartMoney(ticker);
    setSmartMoney(sm);
  } catch (err) {
    setError('Could not fetch data. Check the ticker symbol!');
  } finally {
    setLoading(false);
  }
};
const handleThesis = async () => {
  if (!data) return;
  setThesisLoading(true);
  const t = await getTradeThesis(data.ticker);
  setThesis(t.thesis);
  setThesisLoading(false);
};

const addToWatchlist = () => {
  if (!data || watchlist.find(w => w.ticker === data.ticker)) return;
  setWatchlist(prev => [...prev, {
    ticker: data.ticker,
    price: data.price?.price,
    change_percent: data.price?.change_percent,
    sentiment: data.sentiment?.overall,
    score: data.sentiment?.score,
    change: data.price?.change
  }]);
};

  const marketTickers = ['AAPL $189.23 +1.2%', 'GOOGL $141.5 -0.4%', 'MSFT $378.9 +0.8%', 'AMZN $185.2 +2.1%', 'NVDA $721.3 +3.4%', 'META $503.1 +1.7%'];

  return (
    <div style={{ minHeight: '100vh', background: '#0d1117', color: '#c9d1d9', fontFamily: '"Courier New", Courier, monospace', width: '100%' }}>
      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
        @keyframes slideIn { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: translateX(0); } }
        .news-item { animation: slideIn 0.4s ease forwards; opacity: 0; }
        .news-item:nth-child(1) { animation-delay: 0.1s; }
        .news-item:nth-child(2) { animation-delay: 0.2s; }
        .news-item:nth-child(3) { animation-delay: 0.3s; }
        .news-item:nth-child(4) { animation-delay: 0.4s; }
        .news-item:nth-child(5) { animation-delay: 0.5s; }
        .ticker-scroll { display: flex; gap: 32px; animation: tickerMove 20s linear infinite; white-space: nowrap; }
        @keyframes tickerMove { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .stat-card:hover { border-color: #378ADD !important; transition: border-color 0.2s ease; }
        .search-input:focus { border-color: #378ADD !important; outline: none; }
      `}</style>

      {/* Header */}
      <div style={{ background: '#0d1117', borderBottom: '1px solid #1e2a3a', padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#378ADD', animation: 'pulse 2s infinite' }} />
          <span style={{ fontSize: 13, color: '#378ADD', fontWeight: 500, letterSpacing: 3 }}>STOCKSENSE</span>
          <span style={{ fontSize: 13, color: '#333', letterSpacing: 3 }}>TERMINAL</span>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 20, alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: '#1D9E75', letterSpacing: 2, animation: 'blink 1.5s infinite' }}>● LIVE</span>
          <span style={{ fontSize: 11, color: '#555', letterSpacing: 1, fontFamily: 'monospace' }}>
            {time.toLocaleTimeString('en-US', { hour12: false })} EST
          </span>
        </div>
      </div>

      {/* Ticker tape — Live Finnhub prices */}
<div style={{ background: '#0a0d12', borderBottom: '1px solid #1e2a3a', padding: '6px 24px', overflow: 'hidden' }}>
  <div className="ticker-scroll">
    {liveTickers.length > 0
      ? [...liveTickers, ...liveTickers].map((t, i) => (
          <span key={i} style={{ fontSize: 11, color: t.change >= 0 ? '#1D9E75' : '#E24B4A', letterSpacing: 1, whiteSpace: 'nowrap' }}>
            {t.ticker} ${t.price} {t.change >= 0 ? '▲' : '▼'} {Math.abs(t.change_percent)}%
            &nbsp;&nbsp;&nbsp;
          </span>
        ))
      : [...marketTickers, ...marketTickers].map((t, i) => (
          <span key={i} style={{ fontSize: 11, color: t.includes('-') ? '#E24B4A' : '#1D9E75', letterSpacing: 1 }}>
            {t}
          </span>
        ))
    }
  </div>
</div>

      {/* Search */}
      <div style={{ padding: '20px 24px', borderBottom: '1px solid #1e2a3a' }}>
        <SearchBar onSearch={handleSearch} loading={loading} period={period} setPeriod={setPeriod} />
      </div>

      {/* Error */}
      {error && (
        <div style={{ margin: '16px 24px', background: '#E24B4A15', border: '1px solid #E24B4A40', borderRadius: 6, padding: '10px 16px', color: '#E24B4A', fontSize: 13, letterSpacing: 1 }}>
          ⚠ {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <div style={{ fontSize: 13, color: '#378ADD', letterSpacing: 3, animation: 'blink 1s infinite' }}>■ FETCHING MARKET DATA...</div>
          <div style={{ fontSize: 11, color: '#333', marginTop: 8, letterSpacing: 2 }}>RUNNING FINBERT SENTIMENT ANALYSIS</div>
        </div>
      )}

      {/* Empty State */}
      {!data && !loading && (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <div style={{ fontSize: 32, color: '#1e2a3a', marginBottom: 16, letterSpacing: 4 }}>▣</div>
          <div style={{ fontSize: 13, color: '#333', letterSpacing: 3 }}>ENTER TICKER SYMBOL TO BEGIN</div>
          <div style={{ fontSize: 11, color: '#222', marginTop: 8, letterSpacing: 2 }}>AAPL · TSLA · GOOGL · MSFT · AMZN · NVDA</div>
        </div>
      )}

      {/* Results */}
      {data && !loading && (
        <div style={{ padding: '24px', opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(12px)', transition: 'opacity 0.5s ease, transform 0.5s ease' }}>

          {/* Stock header bar */}
          <div style={{ display: 'flex', gap: 32, alignItems: 'center', marginBottom: 20, padding: '12px 16px', background: '#0a0d12', border: '1px solid #1e2a3a', borderRadius: 6 }}>
            <div>
              <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginBottom: 2 }}>SYMBOL</div>
              <div style={{ fontSize: 22, color: '#e8e8f0', fontWeight: 500, letterSpacing: 3 }}>{data.ticker}</div>
            </div>
            <div style={{ width: 1, height: 40, background: '#1e2a3a' }} />
            <div>
              <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginBottom: 2 }}>LAST</div>
              <div style={{ fontSize: 22, color: '#e8e8f0', fontWeight: 500 }}>${data.price?.price?.toFixed(2)}</div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginBottom: 2 }}>CHG%</div>
              <div style={{ fontSize: 22, color: data.price?.change >= 0 ? '#1D9E75' : '#E24B4A', fontWeight: 500 }}>
                {data.price?.change >= 0 ? '▲' : '▼'} {Math.abs(data.price?.change_percent)}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginBottom: 2 }}>SENTIMENT</div>
              <div style={{ fontSize: 22, color: data.sentiment?.score >= 65 ? '#1D9E75' : data.sentiment?.score <= 35 ? '#E24B4A' : '#EF9F27', fontWeight: 500, textTransform: 'uppercase' }}>
                {data.sentiment?.overall} {data.sentiment?.score}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginBottom: 2 }}>VOLUME</div>
              <div style={{ fontSize: 22, color: '#e8e8f0', fontWeight: 500 }}>{(data.price?.volume / 1000000).toFixed(1)}M</div>
            </div>
            <div style={{ marginLeft: 'auto', fontSize: 11, color: '#333', letterSpacing: 1 }}>{data.price?.company}</div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 16 }}>
  <span style={{ fontSize: 11, color: '#333', letterSpacing: 1 }}>{data.price?.company}</span>
  <button onClick={addToWatchlist}
    disabled={watchlist.find(w => w.ticker === data.ticker)}
    style={{ background: 'none', border: '1px solid #1e2a3a', color: watchlist.find(w => w.ticker === data.ticker) ? '#333' : '#378ADD', fontFamily: 'monospace', fontSize: 10, padding: '4px 12px', borderRadius: 3, cursor: 'pointer', letterSpacing: 1 }}>
    {watchlist.find(w => w.ticker === data.ticker) ? '✓ WATCHING' : '+ WATCHLIST'}
  </button>
</div>

          {/* Earnings Alert */}
          {earnings?.has_earnings && (
            <div style={{
              marginBottom: 16,
              padding: '12px 20px',
              background: earnings.urgency === 'critical' ? '#E24B4A15' :
              earnings.urgency === 'high' ? '#E24B4A10' :
              earnings.urgency === 'medium' ? '#EF9F2710' : '#1D9E7510',
              border: `1px solid ${
                earnings.urgency === 'critical' ? '#E24B4A60' :
                earnings.urgency === 'high' ? '#E24B4A40' :
                earnings.urgency === 'medium' ? '#EF9F2740' : '#1D9E7540'
              }`,
              borderLeft: `3px solid ${
                earnings.urgency === 'critical' ? '#E24B4A' :
                earnings.urgency === 'high' ? '#E24B4A' :
                earnings.urgency === 'medium' ? '#EF9F27' : '#1D9E75'
              }`,
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              animation: 'slideIn 0.4s ease forwards'
              }}>
                <div style={{
                  fontSize: 13,
                  color: earnings.urgency === 'critical' ? '#E24B4A' :earnings.urgency === 'high' ? '#E24B4A' :
                  earnings.urgency === 'medium' ? '#EF9F27' : '#1D9E75',
                  fontFamily: 'monospace',
                  letterSpacing: 1
                  }}>
                    {earnings.message}
                    </div>
                  <div style={{ fontSize: 11, color: '#444', letterSpacing: 1 }}>
                    {earnings.earnings_date}
                    </div>
                    </div>
                  )}

          
          {/* AI Summary Box */}
          {summary && (
            <div style={{
            marginBottom: 16, padding: '14px 20px',
            background: '#0a0d12',
            border: '1px solid #378ADD30',
            borderLeft: '3px solid #378ADD',
            borderRadius: 6,
            animation: 'slideIn 0.5s ease forwards'
          }}>
    <div style={{ fontSize: 10, color: '#378ADD', letterSpacing: 2, marginBottom: 8 }}>
      ■ AI MARKET SUMMARY — POWERED BY LLAMA 3.3
    </div>
    <div style={{ fontSize: 13, color: '#c9d1d9', lineHeight: 1.8, fontFamily: 'monospace' }}>
      {summary}
    </div>
  </div>
)}
{/* Trade Thesis */}
<div style={{ marginBottom: 16, background: '#0a0d12', border: '1px solid #1e2a3a', borderRadius: 6, padding: '14px 20px' }}>
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: thesis ? 12 : 0 }}>
    <div style={{ fontSize: 10, color: '#444', letterSpacing: 2 }}>■ AI TRADE THESIS</div>
    <button onClick={handleThesis} disabled={thesisLoading}
      style={{ background: thesisLoading ? '#1e2a3a' : '#378ADD', border: 'none', color: thesisLoading ? '#444' : '#0d1117', fontFamily: 'monospace', fontSize: 11, padding: '6px 16px', borderRadius: 3, cursor: thesisLoading ? 'not-allowed' : 'pointer', letterSpacing: 1 }}>
      {thesisLoading ? 'GENERATING...' : 'GENERATE ▶'}
    </button>
  </div>
  {thesis && (
    <div style={{ fontSize: 13, color: '#c9d1d9', lineHeight: 1.8, fontFamily: 'monospace', whiteSpace: 'pre-line' }}>
      {thesis}
    </div>
  )}
</div>
          
          {/* Main grid */}
<div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16, marginBottom: 16 }}>
  <PriceChart history={data.history} ticker={data.ticker} />
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <SentimentGauge sentiment={data.sentiment} />
    <FearGreedMeter data={fearGreed} />
  </div>
</div>

{/* Sentiment vs Price — full width below main grid */}
{sentimentHistory && sentimentHistory.length > 0 && (
  <SentimentPriceChart data={sentimentHistory} ticker={data.ticker} />
)}
{/* Smart Money vs Retail */}
{smartMoney && <SmartMoneyCard data={smartMoney} />}



          {/* Bottom grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <PriceCard price={data.price} />
            <div>
              <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginBottom: 12 }}>HEADLINES — AI SENTIMENT</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.headlines?.map((h, i) => (
                  <div key={i} className="news-item">
                    <NewsCard headline={h} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        
      )}
      {/* Watchlist */}
{watchlist.length > 0 && (
  <div style={{ marginTop: 16, background: '#0a0d12', border: '1px solid #1e2a3a', borderRadius: 6, padding: 16 }}>
    <div style={{ fontSize: 10, color: '#444', letterSpacing: 2, marginBottom: 12 }}>■ PORTFOLIO WATCHLIST</div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
      {watchlist.map((w, i) => (
        <div key={i} onClick={() => handleSearch(w.ticker)}
          style={{ padding: '12px 14px', background: '#0d1117', border: '1px solid #1e2a3a', borderRadius: 4, cursor: 'pointer' }}
          onMouseEnter={e => e.currentTarget.style.borderColor = '#378ADD'}
          onMouseLeave={e => e.currentTarget.style.borderColor = '#1e2a3a'}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 13, color: '#e8e8f0', fontWeight: 500, letterSpacing: 2 }}>{w.ticker}</span>
            <button onClick={(e) => { e.stopPropagation(); setWatchlist(prev => prev.filter(x => x.ticker !== w.ticker)); }}
              style={{ background: 'none', border: 'none', color: '#333', cursor: 'pointer', fontSize: 12 }}>✕</button>
          </div>
          <div style={{ fontSize: 16, color: '#c9d1d9', fontFamily: 'monospace', marginBottom: 4 }}>${w.price?.toFixed(2)}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 11, color: w.change >= 0 ? '#1D9E75' : '#E24B4A' }}>
              {w.change >= 0 ? '▲' : '▼'} {Math.abs(w.change_percent)}%
            </span>
            <span style={{ fontSize: 10, color: w.score >= 65 ? '#1D9E75' : w.score <= 35 ? '#E24B4A' : '#EF9F27', letterSpacing: 1 }}>
              {w.sentiment?.toUpperCase()}
            </span>
          </div>
        </div>
      ))}
    </div>
  </div>
)}
{/* Competitor Comparison */}
{competitors && competitors.length > 0 && (
  <CompetitorChart data={competitors} />
)}
    </div>
    
  );
}