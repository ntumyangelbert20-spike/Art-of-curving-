import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  ArrowLeft, 
  RefreshCw, 
  Globe, 
  CreditCard,
  DollarSign,
  Bitcoin
} from 'lucide-react';
import { getCryptoPrices, getStockPrices, MarketData } from '../services/financialService';

interface ModernTreasuryProps {
  onClose: () => void;
}

export default function ModernTreasury({ onClose }: ModernTreasuryProps) {
  const [stocks, setStocks] = useState<MarketData[]>([]);
  const [crypto, setCrypto] = useState<MarketData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    const [s, c] = await Promise.all([getStockPrices(), getCryptoPrices()]);
    setStocks(s);
    setCrypto(c);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-stone-950 overflow-y-auto"
    >
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex justify-between items-center mb-16">
          <button 
            onClick={onClose}
            className="flex items-center gap-3 text-stone-500 hover:text-accent transition-colors uppercase tracking-[0.2em] text-[10px] font-bold"
          >
            <ArrowLeft size={16} /> Back to Exhibition
          </button>
          <div className="flex items-center gap-6">
            <button 
              onClick={fetchData}
              className="p-3 border border-stone-800 rounded-full text-stone-500 hover:text-accent hover:border-accent transition-all"
            >
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            </button>
            <span className="text-[10px] uppercase tracking-[0.4em] text-stone-600 font-bold">Treasury Insights</span>
          </div>
        </div>

        <div className="mb-20 text-center">
            <h1 className="text-5xl md:text-7xl font-serif text-bone mb-6">Financial <span className="italic font-light opacity-50 underline decoration-accent decoration-1 underline-offset-8">Sanctuary</span></h1>
            <p className="text-stone-500 max-w-2xl mx-auto text-lg font-light leading-relaxed">
              Tracking the modern value of legacy assets. Observe the pulse of global 
              markets and digital currencies alongside your historical collection.
            </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Market Overview */}
          <section className="bg-stone-900/30 border border-stone-800 p-8 rounded-sm">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                <TrendingUp className="text-accent" size={20} />
              </div>
              <h2 className="text-2xl font-serif text-bone">Market Indexes</h2>
            </div>
            
            <div className="space-y-6">
              {stocks.map((item) => (
                <div key={item.symbol} className="flex justify-between items-center p-4 border border-stone-800/50 hover:bg-stone-900/50 transition-colors">
                  <div>
                    <div className="text-bone font-bold text-sm tracking-widest">{item.symbol}</div>
                    <div className="text-[10px] text-stone-500 uppercase tracking-widest">{item.name}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-bone font-serif text-lg">${item.price.toLocaleString()}</div>
                    <div className={`text-[10px] font-bold flex items-center justify-end gap-1 ${item.change24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {item.change24h >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                      {Math.abs(item.change24h).toFixed(2)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Crypto Overview */}
          <section className="bg-stone-900/30 border border-stone-800 p-8 rounded-sm">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-10 h-10 rounded-full bg-brand-gold/10 flex items-center justify-center">
                <Bitcoin className="text-bone opacity-60" size={20} />
              </div>
              <h2 className="text-2xl font-serif text-bone">Digital Assets</h2>
            </div>

            <div className="space-y-6">
              {crypto.map((item) => (
                <div key={item.symbol} className="flex justify-between items-center p-4 border border-stone-800/50 hover:bg-stone-900/50 transition-colors">
                  <div>
                    <div className="text-bone font-bold text-sm tracking-widest">{item.symbol}</div>
                    <div className="text-[10px] text-stone-500 uppercase tracking-widest">{item.name}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-bone font-serif text-lg">${item.price.toLocaleString()}</div>
                    <div className={`text-[10px] font-bold flex items-center justify-end gap-1 ${item.change24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {item.change24h >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                      {Math.abs(item.change24h).toFixed(2)}%
                    </div>
                  </div>
                </div>
              ))}
              {crypto.length === 0 && !loading && (
                <div className="text-center py-10 text-stone-500 text-xs uppercase tracking-widest">
                  Assets Currently Offline
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Currency Utility Section */}
        <section className="mt-24 pt-24 border-t border-stone-900">
           <div className="grid md:grid-cols-3 gap-12">
             <div className="p-8 bg-stone-900/20 border border-stone-800 flex flex-col items-center text-center">
                <Globe className="text-accent mb-6" size={32} />
                <h3 className="text-bone font-semibold uppercase tracking-widest text-xs mb-3">Universal Exchange</h3>
                <p className="text-[10px] text-stone-500 tracking-wider leading-relaxed">
                  Real-time conversion rates across 160+ world currencies, preserving value across borders.
                </p>
             </div>
             <div className="p-8 bg-stone-900/20 border border-stone-800 flex flex-col items-center text-center">
                <DollarSign className="text-accent mb-6" size={32} />
                <h3 className="text-bone font-semibold uppercase tracking-widest text-xs mb-3">Automated Valuation</h3>
                <p className="text-[10px] text-stone-500 tracking-wider leading-relaxed">
                  Artifact prices dynamically adjust to local identifiers like MoMo (GHS) and Tigo (TZS).
                </p>
             </div>
             <div className="p-8 bg-stone-900/20 border border-stone-800 flex flex-col items-center text-center">
                <CreditCard className="text-accent mb-6" size={32} />
                <h3 className="text-bone font-semibold uppercase tracking-widest text-xs mb-3">Secure Settlement</h3>
                <p className="text-[10px] text-stone-500 tracking-wider leading-relaxed">
                  The Global Treasury simplifies cross-border payments through a unified clearing house.
                </p>
             </div>
           </div>
        </section>
      </div>
    </motion.div>
  );
}
