from transformers import pipeline
import torch

# Load FinBERT — a BERT model fine-tuned specifically on financial text
# This runs ONCE when server starts, then stays in memory
# "ProsusAI/finbert" is the model name on HuggingFace

print("Loading FinBERT model... (this takes 30-60 seconds first time)")

sentiment_pipeline = pipeline(
    "sentiment-analysis",
    model="ProsusAI/finbert",
    # use GPU if available, otherwise CPU
    device=0 if torch.cuda.is_available() else -1
    # device=0 means first GPU, device=-1 means CPU
)

print("FinBERT loaded successfully!")

def analyze_sentiment(headlines: list) -> list:
    """
    Run sentiment analysis on each headline
    Returns positive, negative, or neutral with confidence score
    """
    
    results = []
    
    for headline in headlines:
        title = headline["title"]
        
        try:
            # pipeline() takes text and returns label + score
            output = sentiment_pipeline(
                title[:512],
                # FinBERT max input is 512 tokens
                # slice to avoid error on very long headlines
            )
            
            label = output[0]["label"].lower()
            # FinBERT returns "positive", "negative", "neutral"
            
            score = round(output[0]["score"] * 100, 1)
            # score is 0-1, multiply by 100 for percentage
            
            results.append({
                "title": title,
                "source": headline.get("source", "Unknown"),
                "sentiment": label,
                "confidence": score
                # e.g. { sentiment: "positive", confidence: 87.3 }
            })
        
        except Exception as e:
            print(f"Sentiment error for headline: {e}")
            # if one headline fails, add neutral and continue
            results.append({
                "title": title,
                "source": headline.get("source", "Unknown"),
                "sentiment": "neutral",
                "confidence": 50.0
            })
    
    return results

def get_overall_sentiment(analyzed: list) -> dict:
    """
    Calculate overall sentiment score from all headlines
    Returns aggregate sentiment for the stock
    """
    
    if not analyzed:
        return {"overall": "neutral", "score": 50, "breakdown": {}}
    
    positive = sum(1 for a in analyzed if a["sentiment"] == "positive")
    negative = sum(1 for a in analyzed if a["sentiment"] == "negative")
    neutral = sum(1 for a in analyzed if a["sentiment"] == "neutral")
    total = len(analyzed)
    
    # weighted score: positive=100, neutral=50, negative=0
    score = ((positive * 100) + (neutral * 50) + (negative * 0)) / total
    score = round(score, 1)
    
    # determine overall label
    if score >= 65:
        overall = "positive"
    elif score <= 35:
        overall = "negative"
    else:
        overall = "neutral"
    
    return {
        "overall": overall,
        "score": score,
        "breakdown": {
            "positive": positive,
            "negative": negative,
            "neutral": neutral,
            "total": total
        }
    }