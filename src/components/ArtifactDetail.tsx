import { motion } from 'motion/react';
import { X, Heart, MessageSquare, ShoppingBag, Share2, ShieldCheck, Truck } from 'lucide-react';
import { Artifact, Comment } from '../types';

interface ArtifactDetailProps {
  artifact: Artifact;
  onClose: () => void;
  onBuy: () => void;
  formattedPrice: string;
}

export default function ArtifactDetail({ artifact, onClose, onBuy, formattedPrice }: ArtifactDetailProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-10"
    >
      <div className="absolute inset-0 bg-stone-950/95 backdrop-blur-sm" onClick={onClose} />
      
      <motion.div 
        initial={{ y: 50, scale: 0.95 }}
        animate={{ y: 0, scale: 1 }}
        className="relative bg-stone-900 w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row rounded-sm border border-stone-800"
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 z-10 p-2 bg-stone-950/50 hover:bg-stone-800 text-bone rounded-full transition-colors"
        >
          <X size={20} />
        </button>

        {/* Visual Showcase */}
        <div className="md:w-3/5 bg-black flex items-center justify-center p-6 lg:p-12">
          <img 
            src={artifact.imageUrl} 
            alt={artifact.title}
            className="max-w-full max-h-[60vh] object-contain shadow-2xl"
          />
        </div>

        {/* Information & Actions */}
        <div className="md:w-2/5 p-8 lg:p-12 overflow-y-auto bg-stone-900 border-l border-stone-800 scrollbar-hide">
          <div className="mb-8">
            <span className="text-accent text-[10px] uppercase tracking-[0.3em] font-bold mb-2 block">
              Historical {artifact.category}
            </span>
            <h2 className="text-4xl font-serif text-bone mb-4">{artifact.title}</h2>
            <p className="text-stone-400 font-light leading-relaxed mb-6">
              {artifact.description}
            </p>
            <div className="flex items-center gap-4 text-xs">
              <span className="px-3 py-1 bg-stone-800 rounded-full text-stone-300">#{artifact.tags[0]}</span>
              <span className="px-3 py-1 bg-stone-800 rounded-full text-stone-300">#{artifact.tags[1]}</span>
            </div>
          </div>

          <div className="flex items-center justify-between py-6 border-y border-stone-800 mb-8">
            <div>
              <span className="text-stone-500 text-[10px] uppercase tracking-widest block mb-1">Acquisition Price</span>
              <span className="text-3xl font-serif text-accent">{formattedPrice}</span>
            </div>
            <div className="flex gap-4">
               <button className="p-3 bg-stone-800 hover:bg-stone-700 text-bone transition-colors group">
                  <Heart size={20} className="group-hover:text-pink-500 transition-colors" />
               </button>
               <button className="p-3 bg-stone-800 hover:bg-stone-700 text-bone transition-colors">
                  <Share2 size={20} />
               </button>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            <button 
              onClick={onBuy}
              className="w-full py-5 bg-accent hover:bg-accent/80 text-white font-bold uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-4"
            >
              Secure Checkout <ShoppingBag size={16} />
            </button>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-stone-950/50 rounded-sm border border-stone-800/50 flex items-center gap-3">
                <Truck size={16} className="text-stone-500" />
                <span className="text-[10px] uppercase tracking-widest text-stone-400">Global Shipping</span>
              </div>
              <div className="p-4 bg-stone-950/50 rounded-sm border border-stone-800/50 flex items-center gap-3">
                <ShieldCheck size={16} className="text-stone-500" />
                <span className="text-[10px] uppercase tracking-widest text-stone-400">Authentic Token</span>
              </div>
            </div>
          </div>

          {/* Social Proof Placeholder */}
          <div className="pt-10 border-t border-stone-800">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-bone font-serif text-lg">Curator Notes</h4>
              <button className="text-accent text-[10px] uppercase tracking-widest font-bold flex items-center gap-2">
                <MessageSquare size={14} /> View All Comments
              </button>
            </div>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-stone-800 overflow-hidden">
                  <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-semibold text-bone">Julian V.</span>
                    <span className="text-[9px] text-stone-600 uppercase">2 days ago</span>
                  </div>
                  <p className="text-xs text-stone-500 leading-relaxed font-light">
                    The curvature on this piece is unlike anything I've seen in modern replicas. Truly a masterwork of symbols.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
