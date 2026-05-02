import yfinance as yf
import pandas as pd
from datetime import datetime, timedelta

def get_stock_price(ticker: str) -> dict:
    """
    Fetch current stock price and basic info
    yfinance pulls data from Yahoo Finance for free
    """
    
    try:
        stock = yf.Ticker(ticker)
        # yf.Ticker creates a stock object for that ticker
        
        info = stock.info
        # .info returns a dict with 100+ fields about the stock
        
        return {
            "ticker": ticker.upper(),
            "company": info.get("longName", ticker),
            "price": info.get("currentPrice", info.get("regularMarketPrice", 0)),
            "change": info.get("regularMarketChange", 0),
            "change_percent": round(info.get("regularMarketChangePercent", 0), 2),
            "volume": info.get("regularMarketVolume", 0),
            "market_cap": info.get("marketCap", 0),
            "high_52w": info.get("fiftyTwoWeekHigh", 0),
            "low_52w": info.get("fiftyTwoWeekLow", 0),
        }
    
    except Exception as e:
        print(f"Price fetch error: {e}")
        return {"ticker": ticker, "error": str(e)}

def get_price_history(ticker: str, period: str = "1mo") -> list:
    """
    Fetch historical price data for chart
    period options: 1d, 5d, 1mo, 3mo, 6mo, 1y
    """
    
    try:
        stock = yf.Ticker(ticker)
        
        # download() returns a pandas DataFrame
        hist = stock.history(period=period)
        # DataFrame has columns: Open, High, Low, Close, Volume
        
        prices = []
        for date, row in hist.iterrows():
            # iterrows() loops through each row
            # date is the index (datetime), row has the price data
            prices.append({
                "date": date.strftime("%Y-%m-%d"),
                # strftime formats datetime to string
                "open": round(row["Open"], 2),
                "high": round(row["High"], 2),
                "low": round(row["Low"], 2),
                "close": round(row["Close"], 2),
                "volume": int(row["Volume"])
            })
        
        return prices
    
    except Exception as e:
        print(f"History fetch error: {e}")
        return []