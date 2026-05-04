import { useState } from 'react';
import { motion } from 'motion/react';
import { Camera, Image as ImageIcon, Send, ArrowLeft, History, CurvyLine, Info } from 'lucide-react';
import { Artifact } from '../types';

interface StudioFormProps {
  onClose: () => void;
  onPost: (artifact: Partial<Artifact>) => void;
}

export default function StudioForm({ onClose, onPost }: StudioFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Wood',
    price: '',
    imageUrl: '',
    tags: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onPost({
      title: formData.title,
      description: formData.description,
      category: formData.category as any,
      price: Number(formData.price),
      imageUrl: formData.imageUrl || 'https://images.unsplash.com/photo-1594122230689-45899d9e6f69?auto=format&fit=crop&q=80&w=800',
      tags: formData.tags.split(',').map(t => t.trim()).filter(t => t !== ''),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[110] bg-stone-950 flex flex-col md:flex-row overflow-hidden">
      {/* Design Side */}
      <div className="hidden lg:flex w-1/3 p-20 bg-stone-900 border-r border-stone-800 flex-col justify-between">
        <div>
          <History className="text-accent mb-12" size={48} />
          <h2 className="text-5xl font-serif text-bone leading-tight mb-8">
            Studio of <br />
            <span className="italic font-light opacity-60">Curvature.</span>
          </h2>
          <p className="text-stone-500 font-light leading-loose text-lg">
            Share your masterpiece with the global exhibition. Describe the historical significance, 
            the materials used, and the story behind every carved symbol.
          </p>
        </div>
        
        <div className="p-8 border border-stone-800 bg-stone-950/30 rounded-sm">
           <div className="flex items-center gap-3 mb-4 text-accent">
              <Info size={16} />
              <span className="text-[10px] uppercase tracking-widest font-bold">Curator Tip</span>
           </div>
           <p className="text-stone-500 text-xs italic">
             "Pieces with detailed historical context and high-quality photography are 4x more likely to be acquired by serious collectors."
           </p>
        </div>
      </div>

      {/* Form Side */}
      <div className="flex-1 overflow-y-auto p-8 md:p-20 bg-stone-950 luxury-grid">
        <button onClick={onClose} className="mb-12 flex items-center gap-4 text-stone-500 hover:text-bone transition-all group">
          <ArrowLeft size={18} className="group-hover:-translate-x-2 transition-transform" />
          <span className="text-[10px] uppercase tracking-widest font-bold">Back to Archives</span>
        </button>

        <form onSubmit={handleSubmit} className="max-w-2xl space-y-12">
          <div className="grid md:grid-cols-2 gap-10">
            <div className="space-y-4">
              <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-accent">Artifact Title</label>
              <input 
                required
                type="text" 
                placeholder="The Obsidian Flow" 
                className="w-full bg-transparent border-b border-stone-800 pb-4 text-2xl font-serif focus:border-accent outline-none transition-colors"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div className="space-y-4">
              <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-accent">Classification</label>
              <select 
                className="w-full bg-transparent border-b border-stone-800 pb-4 text-xl focus:border-accent outline-none appearance-none"
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
              >
                {['Wood', 'Stone', 'Ceramic', 'Metal', 'Textile'].map(c => (
                  <option key={c} value={c} className="bg-stone-900">{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-accent">Historical Narrative</label>
            <textarea 
              required
              placeholder="Describe the historical artifacts, symbols and craftsmanship details..." 
              className="w-full bg-stone-900/50 border border-stone-800 p-8 text-lg font-light focus:border-accent outline-none transition-colors h-64 shadow-inner"
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-10">
            <div className="space-y-4">
              <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-accent">Price (USD)</label>
              <input 
                required
                type="number" 
                placeholder="1200" 
                className="w-full bg-transparent border-b border-stone-800 pb-4 text-2xl font-serif focus:border-accent outline-none transition-colors"
                value={formData.price}
                onChange={e => setFormData({ ...formData, price: e.target.value })}
              />
            </div>
            <div className="space-y-4">
              <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-accent">Tags (comma separated)</label>
              <input 
                type="text" 
                placeholder="ancient, curve, symbols" 
                className="w-full bg-transparent border-b border-stone-800 pb-4 text-lg focus:border-accent outline-none transition-colors"
                value={formData.tags}
                onChange={e => setFormData({ ...formData, tags: e.target.value })}
              />
            </div>
          </div>

          <div className="p-16 border-2 border-dashed border-stone-800 text-center rounded-sm hover:border-accent transition-all cursor-pointer bg-stone-900/10">
            <div className="flex flex-col items-center gap-6">
              <div className="p-6 bg-stone-900 rounded-full text-accent shadow-xl">
                 <Camera size={32} />
              </div>
              <div>
                <h4 className="text-bone font-serif text-xl mb-1">Visual Documentation</h4>
                <p className="text-stone-500 text-[10px] uppercase tracking-widest">JPG, PNG up to 10MB - Preferred Museum Qualilty</p>
              </div>
            </div>
          </div>

          <button className="w-full py-6 bg-accent hover:bg-accent/80 text-white font-bold uppercase tracking-widest text-[11px] shadow-2xl flex items-center justify-center gap-4 transition-all">
            Expose Artifact to World <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
