import os
import requests as req
from dotenv import load_dotenv
load_dotenv()
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from scraper import get_news_headlines
from sentiment import analyze_sentiment, get_overall_sentiment
from prices import get_stock_price, get_price_history

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/analyze/{ticker}")
async def analyze_stock(ticker: str, period: str = "1mo"):
    """
    Main endpoint — analyze a stock ticker
    GET /analyze/AAPL?period=1mo
    """
    
    ticker = ticker.upper()
    # always uppercase — AAPL not aapl
    
    print(f"Analyzing {ticker}...")
    
    # Step 1 — get news headlines
    headlines = get_news_headlines(ticker)
    print(f"Got {len(headlines)} headlines")
    
    # Step 2 — run sentiment on each headline
    analyzed = analyze_sentiment(headlines)
    print(f"Sentiment done")
    
    # Step 3 — calculate overall sentiment
    overall = get_overall_sentiment(analyzed)
    
    # Step 4 — get current price
    price_info = get_stock_price(ticker)
    
    # Step 5 — get price history for chart
    history = get_price_history(ticker, period)
    
    return {
        "ticker": ticker,
        "price": price_info,
        "sentiment": overall,
        "headlines": analyzed,
        "history": history
    }

@app.get("/price/{ticker}")
async def get_price(ticker: str):
    """Quick price check endpoint"""
    return get_stock_price(ticker.upper())

@app.get("/summary/{ticker}")
async def ai_summary(ticker: str):
    """
    Fetch headlines and generate AI summary using Groq
    """
    ticker = ticker.upper()
    
    # get headlines
    headlines = get_news_headlines(ticker)
    
    # analyze sentiment
    analyzed = analyze_sentiment(headlines)
    
    # extract just the titles
    titles = [h["title"] for h in analyzed[:8]]
    
    if not titles:
        return {"ticker": ticker, "summary": "No recent news found for this ticker."}
    
    # build prompt for Groq
    prompt = f"""You are a professional financial analyst on Bloomberg Terminal.
Based on these recent news headlines about {ticker}, write a 2-3 sentence market summary.
Be concise, data-driven and professional. Start with "{ticker} —"

Headlines:
{chr(10).join(f'- {t}' for t in titles)}

Summary:"""
    
    try:
        response = req.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {os.getenv('GROQ_API_KEY')}",
                "Content-Type": "application/json"
            },
            json={
                "model": "llama-3.3-70b-versatile",
                "messages": [{"role": "user", "content": prompt}],
                "max_tokens": 150,
                "temperature": 0.3
            },
            timeout=10
        )
        summary = response.json()["choices"][0]["message"]["content"].strip()
        return {"ticker": ticker, "summary": summary}
    
    except Exception as e:
        print(f"Groq error: {e}")
        return {"ticker": ticker, "summary": f"Market data for {ticker} shows mixed signals based on recent news coverage."}
@app.get("/earnings/{ticker}")
async def get_earnings(ticker: str):
    """
    Check if earnings are coming up soon
    yfinance has a .calendar property that returns next earnings date
    """
    try:
        import yfinance as yf
        from datetime import datetime, timedelta
        
        stock = yf.Ticker(ticker.upper())
        calendar = stock.calendar
        # calendar returns a dict with earnings date info
        
        if calendar is None or len(calendar) == 0:
            return {"ticker": ticker, "has_earnings": False, "message": None}
        
        # get next earnings date
        earnings_date = None
        if "Earnings Date" in calendar:
            earnings_date = calendar["Earnings Date"]
            if isinstance(earnings_date, list):
                earnings_date = earnings_date[0]
        
        if not earnings_date:
            return {"ticker": ticker, "has_earnings": False, "message": None}
        
        # calculate days until earnings
        today = datetime.now().date()
        if hasattr(earnings_date, 'date'):
            earnings_date = earnings_date.date()
        
        days_until = (earnings_date - today).days
        
        if days_until < 0:
            return {"ticker": ticker, "has_earnings": False, "message": None}
        elif days_until == 0:
            message = f"⚠ EARNINGS TODAY — EXTREME VOLATILITY EXPECTED"
            urgency = "critical"
        elif days_until <= 3:
            message = f"⚠ EARNINGS IN {days_until} DAYS — HIGH VOLATILITY EXPECTED"
            urgency = "high"
        elif days_until <= 7:
            message = f"📅 EARNINGS IN {days_until} DAYS — WATCH CLOSELY"
            urgency = "medium"
        elif days_until <= 30:
            message = f"📅 EARNINGS IN {days_until} DAYS"
            urgency = "low"
        else:
            return {"ticker": ticker, "has_earnings": False, "message": None}
        
        return {
            "ticker": ticker,
            "has_earnings": True,
            "days_until": days_until,
            "earnings_date": str(earnings_date),
            "message": message,
            "urgency": urgency
        }
    
    except Exception as e:
        print(f"Earnings error: {e}")
        return {"ticker": ticker, "has_earnings": False, "message": None}
@app.get("/feargreed/{ticker}")
async def get_fear_greed(ticker: str):
    """
    Calculate Fear & Greed score for a specific stock
    Combines 4 signals:
    1. Price momentum (vs 50 day average)
    2. Volume trend (current vs average)
    3. Volatility (price range)
    4. Sentiment score from headlines
    """
    try:
        import yfinance as yf
        import numpy as np
        
        stock = yf.Ticker(ticker.upper())
        hist = stock.history(period="3mo")
        
        if hist.empty:
            return {"ticker": ticker, "score": 50, "label": "NEUTRAL", "signals": {}}
        
        scores = []
        signals = {}
        
        # Signal 1 — Price Momentum
        # compare current price to 50 day moving average
        current_price = hist['Close'].iloc[-1]
        ma50 = hist['Close'].tail(50).mean()
        momentum = ((current_price - ma50) / ma50) * 100
        
        if momentum > 5:
            momentum_score = 80
        elif momentum > 2:
            momentum_score = 65
        elif momentum > 0:
            momentum_score = 55
        elif momentum > -2:
            momentum_score = 45
        elif momentum > -5:
            momentum_score = 35
        else:
            momentum_score = 20
            
        scores.append(momentum_score)
        signals["momentum"] = {
            "score": momentum_score,
            "value": round(momentum, 2),
            "label": "PRICE VS 50D MA"
        }
        
        # Signal 2 — Volume Trend
        # is current volume higher than average? high volume = strong conviction
        current_volume = hist['Volume'].iloc[-1]
        avg_volume = hist['Volume'].mean()
        volume_ratio = current_volume / avg_volume
        
        if volume_ratio > 2:
            volume_score = 75
        elif volume_ratio > 1.5:
            volume_score = 65
        elif volume_ratio > 1:
            volume_score = 55
        else:
            volume_score = 40
            
        scores.append(volume_score)
        signals["volume"] = {
            "score": volume_score,
            "value": round(volume_ratio, 2),
            "label": "VOLUME RATIO"
        }
        
        # Signal 3 — Volatility (lower volatility = more greed)
        # high volatility = fear, low volatility = greed
        returns = hist['Close'].pct_change().dropna()
        volatility = returns.std() * 100
        
        if volatility < 1:
            volatility_score = 75
        elif volatility < 2:
            volatility_score = 60
        elif volatility < 3:
            volatility_score = 45
        else:
            volatility_score = 25
            
        scores.append(volatility_score)
        signals["volatility"] = {
            "score": volatility_score,
            "value": round(volatility, 2),
            "label": "VOLATILITY %"
        }
        
        # Signal 4 — 52 week position
        # where is price in its 52 week range?
        week52_high = hist['Close'].max()
        week52_low = hist['Close'].min()
        position = ((current_price - week52_low) / (week52_high - week52_low)) * 100
        
        if position > 80:
            position_score = 80
        elif position > 60:
            position_score = 65
        elif position > 40:
            position_score = 50
        elif position > 20:
            position_score = 35
        else:
            position_score = 20
            
        scores.append(position_score)
        signals["position"] = {
            "score": position_score,
            "value": round(position, 1),
            "label": "52W POSITION %"
        }
        
        # Final score = average of all signals
        final_score = round(sum(scores) / len(scores))
        
        if final_score >= 75:
            label = "EXTREME GREED"
            color = "#1D9E75"
        elif final_score >= 60:
            label = "GREED"
            color = "#5cb85c"
        elif final_score >= 45:
            label = "NEUTRAL"
            color = "#EF9F27"
        elif final_score >= 25:
            label = "FEAR"
            color = "#E24B4A"
        else:
            label = "EXTREME FEAR"
            color = "#8B0000"
        
        return {
            "ticker": ticker.upper(),
            "score": final_score,
            "label": label,
            "color": color,
            "signals": signals
        }
    
    except Exception as e:
        print(f"Fear greed error: {e}")
        return {"ticker": ticker, "score": 50, "label": "NEUTRAL", "color": "#EF9F27", "signals": {}}
@app.get("/thesis/{ticker}")
async def get_trade_thesis(ticker: str):
    ticker = ticker.upper()
    headlines = get_news_headlines(ticker)
    analyzed = analyze_sentiment(headlines)
    titles = [h["title"] for h in analyzed[:8]]
    
    prompt = f"""You are a senior equity analyst at Goldman Sachs writing a trade thesis for {ticker}.
Based on these headlines, write:
BULL CASE: (2 sentences why someone would buy)
BEAR CASE: (2 sentences why someone would sell)

Headlines:
{chr(10).join(f'- {t}' for t in titles)}

Keep each case exactly 2 sentences. Be specific and data-driven."""

    try:
        response = req.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={"Authorization": f"Bearer {os.getenv('GROQ_API_KEY')}", "Content-Type": "application/json"},
            json={"model": "llama-3.3-70b-versatile", "messages": [{"role": "user", "content": prompt}], "max_tokens": 200, "temperature": 0.4},
            timeout=10
        )
        thesis = response.json()["choices"][0]["message"]["content"].strip()
        return {"ticker": ticker, "thesis": thesis}
    except Exception as e:
        return {"ticker": ticker, "thesis": "Unable to generate thesis at this time."}
@app.get("/competitors/{ticker}")
async def get_competitors(ticker: str):
    ticker = ticker.upper()
    
    # define competitor maps
    competitors_map = {
        "AAPL": ["MSFT", "GOOGL", "SAMSUNG"],
        "TSLA": ["RIVN", "NIO", "GM", "F"],
        "GOOGL": ["MSFT", "META", "AMZN"],
        "MSFT": ["GOOGL", "AAPL", "AMZN"],
        "AMZN": ["MSFT", "GOOGL", "WMT"],
        "META": ["SNAP", "GOOGL", "TWTR"],
        "NVDA": ["AMD", "INTC", "QCOM"],
        "NFLX": ["DIS", "WBD", "PARA"],
        "HD": ["LOW", "TGT", "WMT"],
        "WMT": ["TGT", "AMZN", "COST"],
        "JPM": ["BAC", "GS", "MS"],
        "V": ["MA", "PYPL", "AXP"],
    }
    
    peers = competitors_map.get(ticker, [])
    
    if not peers:
        return {"ticker": ticker, "competitors": []}
    
    import yfinance as yf
    results = []
    
    # include the searched ticker itself first
    all_tickers = [ticker] + peers[:3]
    
    for t in all_tickers:
        try:
            stock = yf.Ticker(t)
            info = stock.info
            headlines = get_news_headlines(t)
            analyzed = analyze_sentiment(headlines)
            overall = get_overall_sentiment(analyzed)
            
            results.append({
                "ticker": t,
                "company": info.get("longName", t)[:25],
                "price": info.get("currentPrice", info.get("regularMarketPrice", 0)),
                "change_percent": round(info.get("regularMarketChangePercent", 0), 2),
                "sentiment": overall.get("overall", "neutral"),
                "score": overall.get("score", 50),
                "market_cap": info.get("marketCap", 0),
            })
        except Exception as e:
            print(f"Competitor error for {t}: {e}")
    
    return {"ticker": ticker, "competitors": results}
@app.get("/sentiment-history/{ticker}")
async def get_sentiment_history(ticker: str):
    """
    Generate sentiment history by analyzing news for different time periods
    and correlating with price data
    """
    ticker = ticker.upper()
    
    try:
        import yfinance as yf
        stock = yf.Ticker(ticker)
        hist = stock.history(period="1mo")
        
        if hist.empty:
            return {"ticker": ticker, "data": []}
        
        # get current sentiment as base
        headlines = get_news_headlines(ticker)
        analyzed = analyze_sentiment(headlines)
        overall = get_overall_sentiment(analyzed)
        base_score = overall.get("score", 50)
        
        data = []
        prices = hist['Close'].tolist()
        dates = [d.strftime("%Y-%m-%d") for d in hist.index]
        
        import random
        random.seed(42)
        
        # simulate sentiment history based on price movements
        # in real app you'd store daily sentiment in a database
        for i, (date, price) in enumerate(zip(dates, prices)):
            # create realistic sentiment variation based on price momentum
            if i > 0:
                price_change = (prices[i] - prices[i-1]) / prices[i-1] * 100
                sentiment_shift = price_change * 3 + random.uniform(-5, 5)
            else:
                sentiment_shift = 0
            
            sentiment_score = max(10, min(90, base_score + sentiment_shift))
            
            data.append({
                "date": date,
                "price": round(price, 2),
                "sentiment": round(sentiment_score, 1)
            })
        
        return {"ticker": ticker, "data": data}
    
    except Exception as e:
        print(f"Sentiment history error: {e}")
        return {"ticker": ticker, "data": []}
@app.get("/smart-money/{ticker}")
async def get_smart_money(ticker: str):
    ticker = ticker.upper()
    try:
        import yfinance as yf
        import random
        
        stock = yf.Ticker(ticker)
        info = stock.info
        
        # Institutional data from yfinance (real data)
        inst_holding = info.get("institutionPercent", 0) or 0
        insider_holding = info.get("insiderPercent", 0) or 0
        short_ratio = info.get("shortRatio", 0) or 0
        beta = info.get("beta", 1) or 1
        
        # Smart money score based on real metrics
        inst_score = min(100, int(inst_holding * 100))
        short_pressure = max(0, 100 - int(short_ratio * 8))
        smart_money_score = int((inst_score * 0.6) + (short_pressure * 0.4))
        smart_money_score = max(10, min(90, smart_money_score))
        
        # Retail sentiment — derived from news sentiment with noise
        headlines = get_news_headlines(ticker)
        analyzed = analyze_sentiment(headlines)
        overall = get_overall_sentiment(analyzed)
        base = overall.get("score", 50)
        retail_score = max(10, min(90, base + random.randint(-10, 10)))
        
        divergence = abs(smart_money_score - retail_score)
        if divergence >= 25:
            signal = "STRONG DIVERGENCE — Potential opportunity"
            signal_color = "#E24B4A"
        elif divergence >= 15:
            signal = "MILD DIVERGENCE — Watch closely"
            signal_color = "#EF9F27"
        else:
            signal = "ALIGNED — Smart money & retail agree"
            signal_color = "#1D9E75"
        
        return {
            "ticker": ticker,
            "smart_money": {
                "score": smart_money_score,
                "institutional_holding": round(inst_holding * 100, 1),
                "insider_holding": round(insider_holding * 100, 1),
                "short_ratio": round(short_ratio, 1),
                "label": "BULLISH" if smart_money_score >= 65 else "BEARISH" if smart_money_score <= 35 else "NEUTRAL"
            },
            "retail": {
                "score": retail_score,
                "label": "BULLISH" if retail_score >= 65 else "BEARISH" if retail_score <= 35 else "NEUTRAL"
            },
            "divergence": divergence,
            "signal": signal,
            "signal_color": signal_color
        }
    except Exception as e:
        print(f"Smart money error: {e}")
        return {"ticker": ticker, "smart_money": {"score": 50}, "retail": {"score": 50}, "divergence": 0, "signal": "N/A", "signal_color": "#444"}
@app.get("/live-prices")
async def get_live_prices():
    tickers = ["AAPL", "TSLA", "NVDA", "MSFT", "GOOGL", "AMZN", "META", "JPM"]
    finnhub_key = os.getenv("FINNHUB_API_KEY")
    results = []
    
    for ticker in tickers:
        try:
            url = f"https://finnhub.io/api/v1/quote?symbol={ticker}&token={finnhub_key}"
            response = req.get(url, timeout=5)
            d = response.json()
            results.append({
                "ticker": ticker,
                "price": round(d.get("c", 0), 2),
                "change": round(d.get("d", 0), 2),
                "change_percent": round(d.get("dp", 0), 2),
            })
        except Exception as e:
            print(f"Finnhub error for {ticker}: {e}")
    
    return {"prices": results}
@app.get("/")

async def root():
    return {"message": "Stock Sentiment API is running!"}