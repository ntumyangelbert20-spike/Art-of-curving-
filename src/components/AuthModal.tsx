import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, User, Mail, History, Sparkles, ArrowRight } from 'lucide-react';
import { auth, googleProvider, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { signInWithPopup } from 'firebase/auth';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      // Check if user exists in Firestore
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        // Create basic profile
        await setDoc(userRef, {
          id: user.uid,
          name: user.displayName || 'Anonymous Artisan',
          email: user.email,
          bio: 'A curator of fine historical artifacts.',
          avatarUrl: user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${user.displayName || 'AA'}`,
          joinedAt: serverTimestamp(),
        });
      }
      onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'users');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-6"
        >
          <div className="absolute inset-0 bg-stone-950/90 backdrop-blur-md" onClick={onClose} />
          
          <motion.div 
            initial={{ y: 20, scale: 0.95 }}
            animate={{ y: 0, scale: 1 }}
            className="relative bg-stone-900 w-full max-w-md overflow-hidden rounded-sm border border-stone-800 p-8 shadow-2xl"
          >
            <button onClick={onClose} className="absolute top-6 right-6 text-stone-500 hover:text-bone disabled:opacity-50" disabled={loading}>
              <X size={20} />
            </button>

            <div className="text-center mb-10">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-accent/30 mb-6">
                <User className="text-accent" size={24} />
              </div>
              <h2 className="text-3xl font-serif text-bone mb-2">
                Join the Legacy
              </h2>
              <p className="text-stone-500 text-[10px] uppercase tracking-widest font-semibold">
                An artisan's sanctuary for curation
              </p>
            </div>

            <div className="space-y-6">
              <button 
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full py-4 bg-white text-stone-950 font-bold uppercase tracking-widest text-xs transition-all hover:bg-bone flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {loading ? 'Authenticating...' : 'Sign in with Google'} <ArrowRight size={14} />
              </button>
              
              <p className="text-center text-[10px] text-stone-500 uppercase tracking-widest leading-relaxed">
                By entering, you establish your identity within the global archives.
              </p>
            </div>
            
            <div className="mt-10 flex items-center justify-center gap-4 text-stone-700">
               <History size={16} />
               <span className="text-[8px] uppercase tracking-[0.4em]">Decades of Craftsmanship Preserved</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
