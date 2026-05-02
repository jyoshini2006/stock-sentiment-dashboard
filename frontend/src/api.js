import axios from 'axios';

const BASE_URL = 'http://localhost:8000';

export const analyzeStock = async (ticker, period = '1mo') => {
  const response = await axios.get(`${BASE_URL}/analyze/${ticker}?period=${period}`);
  return response.data;
};

export const getAISummary = async (ticker) => {
  const response = await axios.get(`${BASE_URL}/summary/${ticker}`);
  return response.data;
};

export const getEarningsAlert = async (ticker) => {
  const response = await axios.get(`${BASE_URL}/earnings/${ticker}`);
  return response.data;
};

export const getFearGreed = async (ticker) => {
  const response = await axios.get(`${BASE_URL}/feargreed/${ticker}`);
  return response.data;
};

export const getTradeThesis = async (ticker) => {
  const response = await axios.get(`${BASE_URL}/thesis/${ticker}`);
  return response.data;
};

export const getCompetitors = async (ticker) => {
  const response = await axios.get(`${BASE_URL}/competitors/${ticker}`);
  return response.data;
};

export const getSentimentHistory = async (ticker) => {
  const response = await axios.get(`${BASE_URL}/sentiment-history/${ticker}`);
  return response.data;
};

export const getSmartMoney = async (ticker) => {
  const response = await axios.get(`${BASE_URL}/smart-money/${ticker}`);
  return response.data;
};

export const getLivePrices = async () => {
  const response = await axios.get(`${BASE_URL}/live-prices`);
  return response.data;
};