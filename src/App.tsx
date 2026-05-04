import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  MessageSquare, 
  ShoppingBag, 
  User, 
  Menu, 
  X, 
  ArrowRight,
  Globe,
  Award,
  History,
  LogOut,
  Upload
} from 'lucide-react';
import { Artist, Artifact } from './types';
import ArtifactDetail from './components/ArtifactDetail';
import AuthModal from './components/AuthModal';
import StudioForm from './components/StudioForm';
import GlobalTreasury from './components/GlobalTreasury';
import ModernTreasury from './components/ModernTreasury';
import { auth, db, handleFirestoreError, OperationType } from './lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, query, orderBy, onSnapshot, doc, getDoc, setDoc, serverTimestamp, updateDoc, increment } from 'firebase/firestore';
import { getExchangeRates, ExchangeRates } from './services/financialService';

const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GHS', symbol: '₵', name: 'Ghana Cedi' },
  { code: 'NGN', symbol: '₦', name: 'Nigeria Naira' },
  { code: 'BTC', symbol: '₿', name: 'Bitcoin' },
];

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('exhibition');
  const [scrolled, setScrolled] = useState(false);
  const [selectedArtifact, setSelectedArtifact] = useState<Artifact | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [isTreasuryOpen, setIsTreasuryOpen] = useState(false);
  const [isTreasuryViewOpen, setIsTreasuryViewOpen] = useState(false);
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Currency State
  const [currency, setCurrency] = useState('USD');
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>({ USD: 1 });

  useEffect(() => {
    const fetchRates = async () => {
      const rates = await getExchangeRates();
      setExchangeRates(rates);
    };
    fetchRates();
  }, []);

  const formatPrice = (priceInUSD: number) => {
    const rate = exchangeRates[currency] || 1;
    const converted = priceInUSD * rate;
    const currencyInfo = CURRENCIES.find(c => c.code === currency);
    
    if (currency === 'BTC') {
      return `₿${converted.toFixed(6)}`;
    }
    
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: currency === 'USD' || currency === 'EUR' ? 2 : 0,
    }).format(converted);
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setCurrentUser(userDoc.data());
          } else {
             // Fallback profile if Firestore creation in AuthModal failed or for legacy users
             const profile = {
                id: user.uid,
                name: user.displayName || 'Anonymous Artisan',
                email: user.email,
                avatarUrl: user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${user.uid}`,
                bio: 'A curator of fine historical artifacts.',
                joinedAt: serverTimestamp(),
             };
             await setDoc(doc(db, 'users', user.uid), profile);
             setCurrentUser(profile);
          }
        } catch (error) {
          console.error("Profile error:", error);
        }
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Artifacts Listener
  useEffect(() => {
    const q = query(collection(db, 'artifacts'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const artList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Artifact[];
      setArtifacts(artList);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'artifacts');
    });
    return () => unsubscribe();
  }, []);

  const handlePostArt = async (newArt: Partial<Artifact>) => {
    if (!currentUser) return;
    
    const artId = Math.random().toString(36).substr(2, 9);
    const artifact: Artifact = {
      ...newArt as Artifact,
      id: artId,
      artistId: currentUser.id,
      likes: 0,
      createdAt: serverTimestamp() as any, // Cast for type compatibility
    };

    try {
      await setDoc(doc(db, 'artifacts', artId), artifact);
      setIsStudioOpen(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `artifacts/${artId}`);
    }
  };

  const handleLike = async (artId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    try {
      await updateDoc(doc(db, 'artifacts', artId), {
        likes: increment(1)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `artifacts/${artId}`);
    }
  };

  const handleSignOut = () => {
    signOut(auth);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center">
        <div className="text-accent animate-pulse font-serif text-2xl">Restoring Legacy...</div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-stone-950 font-sans selection:bg-accent/30 selection:text-white ${selectedArtifact || isStudioOpen || isTreasuryOpen ? 'overflow-hidden' : ''}`}>
      {/* Navigation */}
      <nav 
        className={`fixed top-0 w-full z-50 transition-all duration-500 border-b ${
          scrolled ? 'bg-stone-950/90 backdrop-blur-md py-4 border-stone-800' : 'bg-transparent py-6 border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => {
            setActiveTab('exhibition');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}>
            <History className="text-accent" size={24} />
            <span className="font-serif text-2xl tracking-tight text-bone font-light">
              ANCIENT <span className="italic text-accent">ECHOES</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-10">
            {['Exhibition', 'Artisans', 'Treasury'].map((item) => (
              <button 
                key={item}
                onClick={() => {
                  if (item === 'Treasury') {
                    setIsTreasuryViewOpen(true);
                  } else {
                    setActiveTab(item.toLowerCase());
                    if(item === 'Exhibition') window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className={`text-xs uppercase tracking-[0.2em] font-semibold transition-colors hover:text-accent ${
                  (activeTab === item.toLowerCase() && !isTreasuryViewOpen) ? 'text-accent' : 'text-stone-400'
                }`}
              >
                {item}
              </button>
            ))}
            
            <div className="h-4 w-px bg-stone-800" />

            {/* Currency Selector */}
            <div className="relative group">
              <button className="flex items-center gap-2 text-stone-400 hover:text-bone transition-colors">
                <Globe size={14} />
                <span className="text-[10px] uppercase tracking-widest font-bold">{currency}</span>
              </button>
              <div className="absolute right-0 top-full mt-2 w-48 bg-stone-900 border border-stone-800 rounded-sm p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all shadow-xl z-[100]">
                {CURRENCIES.map((c) => (
                  <button 
                    key={c.code}
                    onClick={() => setCurrency(c.code)}
                    className={`w-full text-left p-3 text-[10px] uppercase tracking-widest transition-all mb-1 rounded-sm ${
                      currency === c.code ? 'bg-accent/10 text-accent' : 'text-stone-400 hover:text-bone hover:bg-stone-800'
                    }`}
                  >
                    {c.symbol} {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-4 w-px bg-stone-800" />
            
            {currentUser ? (
              <div className="flex items-center gap-6">
                <button 
                  onClick={() => setIsStudioOpen(true)}
                  className="flex items-center gap-2 text-accent hover:text-bone transition-colors"
                >
                  <Upload size={18} />
                  <span className="text-xs uppercase tracking-widest font-bold">Post Art</span>
                </button>
                <div className="group relative">
                  <button className="flex items-center gap-3 text-bone border border-stone-800 rounded-full pl-1 pr-4 py-1 hover:bg-stone-900 transition-all">
                    <img src={currentUser.avatarUrl} className="w-8 h-8 rounded-full border border-stone-700" alt="Me" />
                    <span className="text-[10px] uppercase tracking-widest font-bold">{currentUser.name.split(' ')[0]}</span>
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-64 bg-stone-900 border border-stone-800 rounded-sm p-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all shadow-xl z-[100]">
                    <div className="mb-4 pb-4 border-b border-stone-800">
                       <div className="text-bone text-[10px] uppercase tracking-widest font-bold mb-2">My Narrative</div>
                       <p className="text-[10px] text-stone-500 italic leading-relaxed line-clamp-3">{currentUser.bio}</p>
                    </div>
                    <button className="w-full text-left p-3 text-[10px] uppercase tracking-widest text-stone-400 hover:text-bone hover:bg-stone-800 transition-all flex items-center gap-2 mb-1">
                       <User size={14} /> My Profile
                    </button>
                    <button 
                      onClick={handleSignOut}
                      className="w-full text-left p-3 text-[10px] uppercase tracking-widest text-red-500/80 hover:text-red-500 hover:bg-red-500/10 transition-all flex items-center gap-2"
                    >
                       <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button 
                onClick={() => setIsAuthModalOpen(true)}
                className="flex items-center gap-2 text-stone-400 hover:text-bone transition-colors"
              >
                <User size={18} />
                <span className="text-xs uppercase tracking-widest">Sign In</span>
              </button>
            )}
          </div>
          
          <button className="md:hidden text-bone" onClick={() => setIsMenuOpen(true)}>
            <Menu size={24} />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-stone-950/20 via-stone-950/40 to-stone-950 z-10" />
          <motion.img 
            initial={{ scale: 1.1, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.6 }}
            transition={{ duration: 2, ease: "easeOut" }}
            src="https://images.unsplash.com/photo-1554188248-986adbb73be4?auto=format&fit=crop&q=80&w=2000"
            className="w-full h-full object-cover"
            alt="Ancient Craftsmanship"
          />
        </div>

        <div className="relative z-20 text-center max-w-4xl px-6">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
          >
            <span className="inline-block mb-6 text-accent text-xs uppercase tracking-[0.4em] font-semibold">
              The Digital Sanctuary of Curves
            </span>
            <h1 className="text-6xl md:text-8xl font-serif mb-8 leading-[0.9] text-bone">
              Where History Meets <br />
              <span className="italic font-light opacity-80">The Divine Curve.</span>
            </h1>
            <p className="text-stone-400 text-lg max-w-xl mx-auto mb-10 font-light leading-relaxed">
              Explore a curated community of artisans specializing in the preservation 
              of ancient artifacts, historical symbols, and hand-carved legacies.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <button 
                onClick={() => document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-10 py-4 bg-accent text-white font-semibold uppercase tracking-widest text-xs hover:bg-accent/80 transition-all rounded-full flex items-center gap-3 shadow-xl"
              >
                Explore Exhibition <ArrowRight size={16} />
              </button>
              <button 
                onClick={() => !currentUser ? setIsAuthModalOpen(true) : setIsStudioOpen(true)}
                className="px-10 py-4 border border-stone-700 hover:border-bone text-bone font-semibold uppercase tracking-widest text-xs transition-all rounded-full hover:bg-white/5"
              >
                Join our Artisans
              </button>
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-10 left-10 hidden lg:flex items-center gap-4 text-stone-500">
          <Globe size={16} />
          <span className="text-[10px] uppercase tracking-[0.2em]">Global Marketplace & Archives</span>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 border-y border-stone-900 bg-stone-950 luxury-grid overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          {[
            { icon: <History className="mx-auto mb-4 text-accent" />, label: 'Historical Origins', count: '500+ Eras' },
            { icon: <Award className="mx-auto mb-4 text-accent" />, label: 'Master Artisans', count: '120+ Joined' },
            { icon: <Globe className="mx-auto mb-4 text-accent" />, label: 'Treasures Preserved', count: 'World Wide' }
          ].map((stat, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="group"
            >
              <div className="transition-transform duration-500 group-hover:-translate-y-2">
                {stat.icon}
                <div className="text-3xl font-serif text-bone mb-1">{stat.count}</div>
                <div className="text-[10px] uppercase tracking-[0.4em] text-stone-500 font-bold">{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="py-24 max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
          <div>
            <h2 className="text-4xl md:text-6xl mb-4">Latest Archives</h2>
            <div className="flex items-center gap-4">
               <div className="h-px w-12 bg-accent" />
               <p className="text-stone-500 uppercase tracking-widest text-[10px] font-bold">Hand-Carved Curvatures & Tokens</p>
            </div>
          </div>
          <button className="flex items-center gap-3 text-accent uppercase tracking-[0.2em] text-[10px] font-bold hover:gap-5 transition-all">
            Filter Collection <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {artifacts.map((artifact) => (
            <motion.div 
              key={artifact.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="group"
            >
              <div 
                className="relative aspect-[4/5] mb-8 overflow-hidden rounded-sm bg-stone-900 cursor-pointer shadow-xl border border-stone-800/50"
                onClick={() => setSelectedArtifact(artifact)}
              >
                <img 
                  src={artifact.imageUrl} 
                  alt={artifact.title}
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                />
                <div className="absolute top-6 left-6 bg-stone-950/90 backdrop-blur-md px-4 py-2 rounded-full border border-white/5">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-accent">{artifact.category}</span>
                </div>
                <div className="absolute inset-0 bg-stone-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                   <div className="bg-bone text-stone-950 px-8 py-3 font-bold uppercase tracking-widest text-[10px] transform translate-y-4 group-hover:translate-y-0 transition-transform">
                      View Details
                   </div>
                </div>
              </div>
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-2xl text-bone group-hover:text-accent transition-colors font-serif">{artifact.title}</h3>
                <span className="font-serif text-accent text-lg">{formatPrice(artifact.price)}</span>
              </div>
              <div className="flex items-center justify-between text-stone-500">
                <span className="text-xs font-light italic truncate pr-4 opacity-70">{artifact.description}</span>
                <div className="flex items-center gap-4">
                  <div 
                    className="flex items-center gap-1.5 hover:text-pink-500 transition-colors cursor-pointer"
                    onClick={(e) => handleLike(artifact.id, e)}
                  >
                    <Heart size={16} />
                    <span className="text-[10px] font-bold">{artifact.likes}</span>
                  </div>
                  <MessageSquare size={16} className="hover:text-accent cursor-pointer" />
                </div>
              </div>
            </motion.div>
          ))}
          {artifacts.length === 0 && (
            <div className="col-span-full py-32 text-center border border-dashed border-stone-800 rounded-sm">
              <History className="mx-auto mb-4 text-stone-700" size={48} />
              <p className="text-stone-500 uppercase tracking-widest text-xs">The archives are currently empty. Establish a new legacy.</p>
            </div>
          )}
        </div>
      </section>

      {/* Community / Narrative Section */}
      <section className="bg-stone-900/30 py-32 border-y border-stone-900">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-24 items-center">
          <div className="relative group">
            <div className="absolute -inset-4 bg-accent/20 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            <img 
              src="https://images.unsplash.com/photo-1456948927036-ad533e53865c?auto=format&fit=crop&q=80&w=1000" 
              className="relative w-full h-[600px] object-cover rounded-sm border border-stone-800 shadow-2xl transition-all duration-700 group-hover:grayscale-0 grayscale-[0.5]"
              alt="Artisan Story"
            />
            <div className="absolute bottom-10 left-10 p-8 bg-stone-950/80 backdrop-blur-md border-l-4 border-accent max-w-xs shadow-2xl">
               <p className="text-bone italic text-sm mb-4 font-serif">"Every curve tells a story of survival, every symbol a message from our ancestors."</p>
               <span className="text-accent text-[10px] uppercase tracking-widest font-bold">— Elder Kojo, Master Carver</span>
            </div>
          </div>
          <div>
            <h2 className="text-5xl md:text-7xl mb-10 leading-tight font-serif text-bone">
              The Artisan's <br />
              <span className="italic font-light opacity-50">Global Stage.</span>
            </h2>
            <p className="text-stone-400 text-xl mb-12 leading-relaxed font-light">
              Founded on the principle that heritage has no borders, Ancient Echoes 
              empowers carvers and symbolists to share their narratives with a 
              worldwide audience, securing a legacy of craftsmanship via local 
              payments like MoMo and Tigo.
            </p>
            <div className="space-y-8 mb-16">
              {[
                { title: 'Narrative Profiles', desc: 'Tell your journey, establish your legacy as an artisan.' },
                { title: 'Global Treasury', desc: 'Accept worldwide card payments and local Mobile Money (MTN, Tigo).' },
                { title: 'Direct Stewardship', desc: 'Direct order management and likes/comments communication.' }
              ].map((f, i) => (
                <div key={i} className="flex gap-6 group cursor-default">
                  <div className="w-px h-12 bg-stone-800 group-hover:bg-accent transition-colors" />
                  <div>
                    <h4 className="text-bone font-bold text-sm uppercase tracking-widest mb-1">{f.title}</h4>
                    <p className="text-stone-500 text-xs tracking-wide leading-relaxed font-light">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <button 
              onClick={() => !currentUser ? setIsAuthModalOpen(true) : setIsStudioOpen(true)}
              className="w-full md:w-auto px-16 py-6 bg-accent hover:bg-accent/80 text-white font-bold uppercase tracking-[0.3em] text-[10px] transition-all flex items-center justify-center gap-4 shadow-2xl"
            >
              Start Your Legacy <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-24 border-t border-stone-900 bg-stone-950">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-20">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-10">
              <History className="text-accent" size={32} />
              <span className="font-serif text-3xl tracking-tight text-bone">
                ANCIENT <span className="italic text-accent font-light">ECHOES</span>
              </span>
            </div>
            <p className="text-stone-500 max-w-sm mb-12 text-lg font-light leading-relaxed">
              We are a bridge between ancient craftsmanship and the digital world, 
              preserving the soul of historical artifacts for future generations.
            </p>
            <div className="flex gap-8 text-stone-600">
              <Globe size={20} className="hover:text-accent cursor-pointer transition-colors" />
              <ShoppingBag size={20} className="hover:text-accent cursor-pointer transition-colors" />
              <Award size={20} className="hover:text-accent cursor-pointer transition-colors" />
            </div>
          </div>
          <div>
            <h4 className="text-bone font-bold uppercase tracking-[0.3em] text-[10px] mb-10">Navigation</h4>
            <ul className="space-y-6 text-stone-500 text-xs font-semibold tracking-widest">
              <li className="hover:text-accent cursor-pointer transition-colors">Digital Exhibition</li>
              <li className="hover:text-accent cursor-pointer transition-colors">Artisan Directory</li>
              <li className="hover:text-accent cursor-pointer transition-colors">Museum Archives</li>
              <li className="hover:text-accent cursor-pointer transition-colors">The Curator’s Blog</li>
            </ul>
          </div>
          <div>
            <h4 className="text-bone font-bold uppercase tracking-[0.3em] text-[10px] mb-10">Global Commerce</h4>
            <ul className="space-y-6 text-stone-500 text-xs font-semibold tracking-widest">
              <li className="hover:text-accent cursor-pointer transition-colors">Join as Artisan</li>
              <li className="hover:text-accent cursor-pointer transition-colors">Secure Treasury</li>
              <li className="hover:text-accent cursor-pointer transition-colors">MTN MoMo Hub</li>
              <li className="hover:text-accent cursor-pointer transition-colors">Tigo Cash Support</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 pt-20 mt-24 border-t border-stone-900/50 flex flex-col md:flex-row justify-between items-center gap-8 opacity-60">
          <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-stone-700 font-sans">
            &copy; 2026 Ancient Echoes | Curating History Worldwide
          </p>
          <div className="flex gap-10 text-[9px] font-bold uppercase tracking-[0.3em] text-stone-700">
            <span className="border-l border-stone-800 pl-4">Digital Identity Protected</span>
            <span className="border-l border-stone-800 pl-4">Worldwide Delivery</span>
          </div>
        </div>
      </footer>

      {/* Modals & Screens */}
      <AnimatePresence>
        {isAuthModalOpen && (
          <AuthModal 
            isOpen={isAuthModalOpen} 
            onClose={() => setIsAuthModalOpen(false)} 
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isStudioOpen && (
          <StudioForm 
            onClose={() => setIsStudioOpen(false)} 
            onPost={handlePostArt} 
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedArtifact && !isTreasuryOpen && (
          <ArtifactDetail 
            artifact={selectedArtifact} 
            onClose={() => setSelectedArtifact(null)} 
            onBuy={() => setIsTreasuryOpen(true)}
            formattedPrice={formatPrice(selectedArtifact.price)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isTreasuryOpen && selectedArtifact && (
          <GlobalTreasury 
            artifact={selectedArtifact} 
            onClose={() => setIsTreasuryOpen(false)}
            onComplete={() => {
              setIsTreasuryOpen(false);
              setSelectedArtifact(null);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isTreasuryViewOpen && (
          <ModernTreasury 
            onClose={() => setIsTreasuryViewOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-stone-950 flex flex-col items-center justify-center p-10"
          >
            <button className="absolute top-10 right-10 text-bone hover:rotate-90 transition-transform" onClick={() => setIsMenuOpen(false)}>
              <X size={48} />
            </button>
            <div className="flex flex-col gap-10 text-center w-full max-w-sm">
              <div className="flex flex-col gap-8 mb-8">
                {['Exhibition', 'Artisans', 'Treasury'].map((item) => (
                  <button 
                    key={item}
                    onClick={() => {
                      if (item === 'Treasury') {
                        setIsTreasuryViewOpen(true);
                      } else {
                        setActiveTab(item.toLowerCase());
                      }
                      setIsMenuOpen(false);
                    }}
                    className="text-4xl md:text-5xl font-serif text-bone hover:text-accent transition-colors"
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="h-px w-full bg-stone-900" />

              <div className="flex flex-col gap-6 pt-4">
                {currentUser ? (
                  <>
                    <button 
                      onClick={() => {
                        // Profile logic here
                        setIsMenuOpen(false);
                      }}
                      className="flex items-center justify-center gap-4 text-bone hover:text-accent transition-colors py-2"
                    >
                      <User size={24} className="text-accent" />
                      <span className="text-lg uppercase tracking-[0.2em] font-light">My Profile</span>
                    </button>
                    <button 
                      onClick={() => {
                        // Saved items logic here
                        setIsMenuOpen(false);
                      }}
                      className="flex items-center justify-center gap-4 text-bone hover:text-accent transition-colors py-2"
                    >
                      <Heart size={24} className="text-accent" />
                      <span className="text-lg uppercase tracking-[0.2em] font-light">Saved Items</span>
                    </button>
                    <button 
                      onClick={() => {
                        handleSignOut();
                        setIsMenuOpen(false);
                      }}
                      className="flex items-center justify-center gap-4 text-red-500/70 hover:text-red-500 transition-colors py-4 mt-4 border border-red-500/20 rounded-sm"
                    >
                      <LogOut size={20} />
                      <span className="text-sm uppercase tracking-widest font-bold">Sign Out</span>
                    </button>
                  </>
                ) : (
                  <button 
                    onClick={() => {
                      setIsAuthModalOpen(true);
                      setIsMenuOpen(false);
                    }}
                    className="flex items-center justify-center gap-4 text-accent border border-accent/30 py-6 rounded-sm hover:bg-accent hover:text-white transition-all shadow-lg"
                  >
                    <User size={24} />
                    <span className="text-lg uppercase tracking-[0.3em] font-bold">Identity Login</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
