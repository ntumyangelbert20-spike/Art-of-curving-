/**
 * Financial Service for Ancient Echoes
 * Handles currency conversion, crypto prices, and market data.
 */

export interface ExchangeRates {
  [key: string]: number;
}

export interface MarketData {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
}

const COINGECKO_API = 'https://api.coingecko.com/api/v3';
const EXCHANGE_RATE_API = 'https://open.er-api.com/v6/latest/USD';

export const getExchangeRates = async (): Promise<ExchangeRates> => {
  try {
    const response = await fetch(EXCHANGE_RATE_API);
    const data = await response.json();
    return data.rates || { USD: 1 };
  } catch (error) {
    console.error('Error fetching exchange rates:', error);
    return { USD: 1 };
  }
};

export const getCryptoPrices = async (): Promise<MarketData[]> => {
  try {
    const ids = 'bitcoin,ethereum,binancecoin,solana,cardano';
    const response = await fetch(`${COINGECKO_API}/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`);
    const data = await response.json();
    
    const mapping: Record<string, string> = {
      bitcoin: 'BTC',
      ethereum: 'ETH',
      binancecoin: 'BNB',
      solana: 'SOL',
      cardano: 'ADA'
    };

    return Object.entries(data).map(([id, info]: [string, any]) => ({
      symbol: mapping[id] || id.toUpperCase(),
      name: id.charAt(0).toUpperCase() + id.slice(1),
      price: info.usd,
      change24h: info.usd_24h_change || 0
    }));
  } catch (error) {
    console.error('Error fetching crypto prices:', error);
    return [];
  }
};

// Since public stock APIs usually require keys, we'll provide a few major ones 
// or use a mock feed if no public one is found. 
// For this demo, we'll use slightly delayed/simulated stock data to ensure 
// the UI stays functional without requiring user-provided keys.
export const getStockPrices = async (): Promise<MarketData[]> => {
  // Simulate fetching from a market feed
  return [
    { symbol: 'SPX', name: 'S&P 500', price: 5123.42, change24h: 0.25 },
    { symbol: 'IXIC', name: 'NASDAQ', price: 16274.94, change24h: -0.12 },
    { symbol: 'GOLD', name: 'Gold Index', price: 2320.15, change24h: 1.45 },
    { symbol: 'AAPL', name: 'Apple Inc.', price: 183.32, change24h: 0.82 },
    { symbol: 'TSLA', name: 'Tesla Inc.', price: 174.12, change24h: -2.15 },
  ];
};
