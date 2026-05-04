import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CreditCard, Smartphone, ShieldCheck, CheckCircle2, Globe, ArrowRight } from 'lucide-react';
import { Artifact } from '../types';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, setDoc, doc } from 'firebase/firestore';

interface GlobalTreasuryProps {
  artifact: Artifact;
  onClose: () => void;
  onComplete: () => void;
}

export default function GlobalTreasury({ artifact, onClose, onComplete }: GlobalTreasuryProps) {
  const [method, setMethod] = useState<'card' | 'momo' | 'tigo'>('card');
  const [step, setStep] = useState<'details' | 'processing' | 'success'>('details');

  const handlePayment = async () => {
    if (!auth.currentUser) return;
    
    setStep('processing');
    
    const orderId = `ord_${Math.random().toString(36).substr(2, 9)}`;
    const orderData = {
      id: orderId,
      artifactId: artifact.id,
      buyerId: auth.currentUser.uid,
      buyerEmail: auth.currentUser.email,
      status: 'pending',
      paymentMethod: method,
      amount: artifact.price,
      createdAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'orders', orderId), orderData);
      setStep('success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
      setStep('details');
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-stone-950/95 backdrop-blur-md" onClick={onClose} />
      
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative bg-stone-900 w-full max-w-lg rounded-sm border border-stone-800 overflow-hidden shadow-2xl"
      >
        <div className="p-8 border-b border-stone-800 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-serif text-bone">Global Treasury</h2>
            <p className="text-[10px] uppercase tracking-widest text-stone-500">Secure Acquisition Portal</p>
          </div>
          <button onClick={onClose} className="text-stone-600 hover:text-bone">
            <X size={24} />
          </button>
        </div>

        <AnimatePresence mode="wait">
          {step === 'details' && (
            <motion.div 
              key="details"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-8"
            >
              <div className="flex items-center gap-4 mb-8 p-4 bg-stone-950 rounded-sm border border-stone-800">
                <img src={artifact.imageUrl} className="w-16 h-16 object-cover rounded-sm" alt={artifact.title} />
                <div>
                  <h4 className="text-bone font-serif">{artifact.title}</h4>
                  <span className="text-accent text-lg font-serif">${artifact.price}</span>
                </div>
              </div>

              <div className="space-y-4 mb-8">
                <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-stone-500">Select Payment Method</label>
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { id: 'card', name: 'International Cards', detail: 'Visa, Mastercard, Amex', icon: <CreditCard size={18} /> },
                    { id: 'momo', name: 'MTN Mobile Money', detail: 'Available World Wide', icon: <Smartphone size={18} /> },
                    { id: 'tigo', name: 'Tigo Cash', detail: 'Instant Transfer', icon: <Smartphone size={18} /> }
                  ].map((m) => (
                    <button 
                      key={m.id}
                      onClick={() => setMethod(m.id as any)}
                      className={`flex items-center justify-between p-4 rounded-sm border transition-all ${
                        method === m.id ? 'border-accent bg-accent/5' : 'border-stone-800 bg-stone-950/50 hover:bg-stone-800'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`${method === m.id ? 'text-accent' : 'text-stone-600'}`}>{m.icon}</div>
                        <div className="text-left">
                          <div className="text-xs font-bold text-bone">{m.name}</div>
                          <div className="text-[9px] text-stone-500 uppercase tracking-widest">{m.detail}</div>
                        </div>
                      </div>
                      {method === m.id && <CheckCircle2 size={16} className="text-accent" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-stone-500 text-[10px] uppercase tracking-widest justify-center mb-4">
                  <ShieldCheck size={14} /> End-to-end Encrypted
                </div>
                <button 
                  onClick={handlePayment}
                  className="w-full py-5 bg-accent text-white font-bold uppercase tracking-widest text-xs transition-all hover:bg-accent/80 flex items-center justify-center gap-4"
                >
                  Pay ${artifact.price} via {method.toUpperCase()} <ArrowRight size={14} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 'processing' && (
            <motion.div 
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-20 text-center"
            >
              <div className="w-16 h-16 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-8" />
              <h3 className="text-2xl font-serif text-bone mb-2">Validating Transaction</h3>
              <p className="text-stone-500 text-xs uppercase tracking-widest">Securing historical tokens across the network...</p>
            </motion.div>
          )}

          {step === 'success' && (
            <motion.div 
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-16 text-center"
            >
              <CheckCircle2 className="text-green-500 mx-auto mb-8" size={64} />
              <h3 className="text-3xl font-serif text-bone mb-4">Acquisition Complete</h3>
              <p className="text-stone-500 text-sm mb-10 leading-relaxed">
                The artifact is now part of your digital collection. You will receive a historical 
                certificate and shipping details via your secure archive email.
              </p>
              <div className="flex flex-col gap-4">
                <button 
                  onClick={() => { onComplete(); onClose(); }}
                  className="w-full py-4 bg-stone-800 hover:bg-stone-700 text-bone text-xs font-bold uppercase tracking-widest transition-all"
                >
                  View My Collection
                </button>
                <div className="flex items-center justify-center gap-3 text-stone-600">
                  <Globe size={14} />
                  <span className="text-[8px] uppercase tracking-[0.2em]">World Wide Heritage Preservation</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
