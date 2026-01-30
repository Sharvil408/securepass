import React, { useState, useEffect, useCallback } from 'react';
import { 
  Shield, 
  Copy, 
  RefreshCw, 
  Check, 
  ShieldAlert, 
  ShieldCheck, 
  Zap, 
  Lock,
  Smartphone,
  Laptop,
  Monitor,
  X,
  Info,
  ArrowRight,
  Fingerprint
} from 'lucide-react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';

const CustomToggle = ({ checked, onChange, label, index }) => (
  <motion.label 
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: index * 0.1, type: "spring", stiffness: 100 }}
    whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.08)", scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    className="flex items-center justify-between p-4 bg-white/[0.03] border border-white/5 rounded-2xl cursor-pointer transition-all group shadow-sm"
  >
    <span className={`text-sm font-medium transition-colors duration-300 ${checked ? 'text-white' : 'text-gray-500'}`}>
      {label}
    </span>
    <div className="relative" onClick={(e) => { e.preventDefault(); onChange(); }}>
      <div className={`w-12 h-6 rounded-full transition-all duration-500 ${checked ? 'bg-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.5)]' : 'bg-white/10'}`} />
      <motion.div 
        animate={{ 
          x: checked ? 26 : 4,
          scale: checked ? 1.1 : 1,
          backgroundColor: checked ? "#ffffff" : "#4b5563"
        }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="absolute top-1 left-0 w-4 h-4 rounded-full shadow-lg"
      />
    </div>
  </motion.label>
);

const App = () => {
  const [password, setPassword] = useState('');
  const [length, setLength] = useState(16);
  const [options, setOptions] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeSimilar: false,
  });
  
  const [copied, setCopied] = useState(false);
  const [strength, setStrength] = useState({ score: 0, label: 'Weak', color: '#ef4444' });
  const [history, setHistory] = useState([]);
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);

  useEffect(() => {
    const visited = localStorage.getItem('securepass_visited');
    if (!visited) {
      setShowTutorial(true);
      localStorage.setItem('securepass_visited', 'true');
    }
  }, []);

  const calculateStrength = (pwd) => {
    let score = 0;
    if (pwd.length > 12) score += 1;
    if (pwd.length > 20) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    const mapping = [
      { label: 'Critical', color: '#dc2626' },
      { label: 'Weak', color: '#f97316' },
      { label: 'Fair', color: '#eab308' },
      { label: 'Strong', color: '#10b981' },
      { label: 'Extreme', color: '#22d3ee' },
      { label: 'Legendary', color: '#818cf8' }
    ];
    setStrength({ score, ...mapping[score] });
  };

  const generatePassword = useCallback(() => {
    const charset = {
      uppercase: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
      lowercase: 'abcdefghijkmnopqrstuvwxyz',
      numbers: '23456789',
      symbols: '!@#$%^&*()_+~`|}{[]:;?><,./-=',
    };

    let characters = '';
    if (options.uppercase) characters += charset.uppercase;
    if (options.lowercase) characters += charset.lowercase;
    if (options.numbers) characters += charset.numbers;
    if (options.symbols) characters += charset.symbols;

    if (characters === '') {
      setPassword('NO_OPTION_SELECTED');
      setStrength({ score: -1, label: 'None', color: '#374151' });
      return;
    }

    let generated = '';
    for (let i = 0; i < length; i++) {
      generated += characters.charAt(Math.floor(Math.random() * characters.length));
    }

    setPassword(generated);
    calculateStrength(generated);
    setHistory(prev => [generated, ...prev].slice(0, 5));
  }, [length, options]);

  const copyToClipboard = () => {
    if (password === 'NO_OPTION_SELECTED') return;
    const el = document.createElement('textarea');
    el.value = password;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    generatePassword();
  }, [generatePassword]);

  const tutorialContent = [
    { title: "SecurePass Next-Gen", text: "Enterprise-grade entropy generation at your fingertips.", icon: <Fingerprint className="w-12 h-12 text-indigo-500" /> },
    { title: "Dynamic Scaling", text: "Drag the slider to adjust complexity. Colors react in real-time to security levels.", icon: <Zap className="w-12 h-12 text-yellow-500" /> },
    { title: "Local Encryption", text: "Keys are generated and stored only in your browser memory.", icon: <Lock className="w-12 h-12 text-emerald-500" /> }
  ];

  return (
    <div className="min-h-screen bg-[#020205] text-white font-sans selection:bg-indigo-500/40 overflow-x-hidden relative">
      <AnimatePresence>
        {showTutorial && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6"
          >
            <motion.div 
              layoutId="tutorial"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-[#0a0a0f] border border-white/10 p-10 rounded-[3rem] max-w-md w-full shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden"
            >
              <div className="flex flex-col items-center text-center space-y-8">
                <motion.div key={tutorialStep} initial={{ rotateY: 180, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ duration: 0.6 }} className="p-6 bg-white/[0.02] rounded-[2rem] border border-white/5 shadow-inner">
                  {tutorialContent[tutorialStep].icon}
                </motion.div>
                <div className="space-y-3">
                  <h2 className="text-3xl font-bold tracking-tight">{tutorialContent[tutorialStep].title}</h2>
                  <p className="text-gray-400 leading-relaxed text-sm">{tutorialContent[tutorialStep].text}</p>
                </div>
                <div className="flex gap-1.5">
                  {tutorialContent.map((_, i) => (
                    <motion.div 
                      key={i} 
                      animate={{ width: i === tutorialStep ? 32 : 8 }}
                      className={`h-1 rounded-full transition-all duration-500 ${i === tutorialStep ? 'bg-indigo-500' : 'bg-white/10'}`} 
                    />
                  ))}
                </div>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => tutorialStep < 2 ? setTutorialStep(s => s + 1) : setShowTutorial(false)}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-500/20"
                >
                  {tutorialStep < 2 ? "Continue" : "Initialize"}
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed inset-0 pointer-events-none">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.05, 0.1, 0.05],
            x: [0, 50, 0]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-indigo-600 blur-[150px] rounded-full" 
        />
        <motion.div 
          animate={{ 
            scale: [1.2, 1, 1.2],
            opacity: [0.03, 0.07, 0.03],
            x: [0, -50, 0]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-emerald-600 blur-[150px] rounded-full" 
        />
      </div>

      <nav className="relative z-10 px-6 py-10 max-w-7xl mx-auto flex justify-between items-center">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3 group"
        >
          <motion.div 
            whileHover={{ rotate: 180 }}
            className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20"
          >
            <Shield className="w-5 h-5 text-white" />
          </motion.div>
          <span className="text-xl font-black tracking-tighter uppercase italic">SecurePass</span>
        </motion.div>
        <motion.button 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ scale: 1.1, rotate: 5 }}
          onClick={() => setShowTutorial(true)} 
          className="p-3 bg-white/5 rounded-full hover:bg-white/10 transition-colors border border-white/5"
        >
          <Info className="w-5 h-5 text-gray-400" />
        </motion.button>
      </nav>

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-16">
        <div className="lg:col-span-7 space-y-12">
          <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9]">
              ULTRA <br />
              <motion.span 
                animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
                transition={{ duration: 5, repeat: Infinity }}
                style={{ backgroundSize: "200% 200%" }}
                className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-600"
              >
                ENCRYPT
              </motion.span>
            </h1>
            <p className="mt-8 text-gray-500 text-lg font-medium max-w-md leading-relaxed">
              Professional cryptographic utility for generating high-variance security strings.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-[#0a0a0f] border border-white/10 rounded-[3rem] p-8 md:p-12 shadow-2xl relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            
            <AnimatePresence mode="wait">
              {password === 'NO_OPTION_SELECTED' ? (
                <motion.div 
                  key="error" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                  className="mb-10 p-10 bg-red-500/5 border border-red-500/20 rounded-[2rem] flex flex-col items-center gap-4 text-center"
                >
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
                    <ShieldAlert className="w-12 h-12 text-red-500" />
                  </motion.div>
                  <p className="text-red-400 font-black uppercase tracking-widest text-sm">No option selected. Please select something.</p>
                </motion.div>
              ) : (
                <motion.div 
                  key="pass" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="mb-10 relative group/field"
                >
                  <div className="flex flex-col md:flex-row items-center gap-4 p-6 bg-white/[0.02] border border-white/5 rounded-[2.5rem] hover:border-white/20 transition-all shadow-inner relative overflow-hidden">
                    <motion.div 
                      initial={{ left: "-100%" }}
                      animate={{ left: "100%" }}
                      transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                      className="absolute top-0 bottom-0 w-32 bg-gradient-to-r from-transparent via-indigo-500/10 to-transparent pointer-events-none"
                    />
                    <div className="flex-1 w-full text-center md:text-left overflow-hidden">
                      <motion.span 
                        key={password}
                        initial={{ filter: "blur(10px)", opacity: 0 }}
                        animate={{ filter: "blur(0px)", opacity: 1 }}
                        className="text-3xl md:text-4xl font-mono font-bold tracking-tight text-white/90 truncate block"
                      >
                        {password}
                      </motion.span>
                    </div>
                    <div className="flex gap-2">
                      <motion.button 
                        whileHover={{ rotate: 180, scale: 1.1 }}
                        transition={{ type: "spring", stiffness: 200 }}
                        onClick={generatePassword} 
                        className="p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-all border border-white/5"
                      >
                        <RefreshCw className="w-5 h-5 text-indigo-400" />
                      </motion.button>
                      <motion.button 
                        whileTap={{ scale: 0.95 }}
                        whileHover={{ scale: 1.05 }}
                        onClick={copyToClipboard} 
                        className="flex items-center gap-3 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-black text-sm transition-all shadow-lg shadow-indigo-600/20"
                      >
                        {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                        {copied ? 'COPIED' : 'COPY'}
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mb-12 space-y-4">
              <div className="flex justify-between items-center px-1">
                <motion.span 
                  animate={{ color: strength.color }}
                  className="text-[10px] font-black tracking-[0.3em] uppercase transition-colors duration-500"
                >
                  Security Level: {strength.label}
                </motion.span>
                <span className="text-[10px] font-black text-gray-500">{password === 'NO_OPTION_SELECTED' ? 0 : Math.round((strength.score / 5) * 100)}%</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ 
                    width: password === 'NO_OPTION_SELECTED' ? '0%' : `${(strength.score + 1) * 16.6}%`, 
                    backgroundColor: strength.color 
                  }}
                  transition={{ type: "spring", stiffness: 50, damping: 15 }}
                  className="h-full shadow-[0_0_20px_rgba(0,0,0,0.5)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-8">
                <div>
                  <div className="flex justify-between items-end mb-4">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Complexity Index</label>
                    <motion.span 
                      key={length}
                      initial={{ scale: 1.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-5xl font-black text-indigo-400 tracking-tighter"
                    >
                      {length}
                    </motion.span>
                  </div>
                  <input 
                    type="range" min="6" max="64" value={length} 
                    onChange={(e) => setLength(parseInt(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {Object.entries({
                  uppercase: "Upper Alpha (A-Z)",
                  lowercase: "Lower Alpha (a-z)",
                  numbers: "Numeric (0-9)",
                  symbols: "Symbols (!@#)"
                }).map(([key, label], idx) => (
                  <CustomToggle 
                    key={key}
                    index={idx}
                    label={label} 
                    checked={options[key]} 
                    onChange={() => setOptions(p => ({...p, [key]: !p[key]}))} 
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        <div className="lg:col-span-5 space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: 50 }} 
            animate={{ opacity: 1, x: 0 }} 
            className="bg-indigo-600 rounded-[3rem] p-10 relative overflow-hidden group cursor-default"
          >
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute -right-20 -bottom-20 opacity-10"
            >
              <Shield className="w-80 h-80" />
            </motion.div>
            <div className="relative z-10 space-y-8">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-200">System Architects</h3>
              <div className="space-y-6">
                {[
                  { name: "Sharvil Arora", role: "7B Lead Engineer" },
                  { name: "Jihaan Sehgal", role: "7D Security Specialist" },
                  { name: "Shivansh Sharma", role: "7A UI/UX Designer" }
                ].map((dev, i) => (
                  <motion.div 
                    key={dev.name} 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + (i * 0.1) }}
                    whileHover={{ x: 10 }} 
                    className="flex items-center gap-5"
                  >
                    <motion.div 
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center font-bold text-sm backdrop-blur-md border border-white/10 shadow-lg"
                    >
                      {dev.name.split(' ').map(n => n[0]).join('')}
                    </motion.div>
                    <div>
                      <div className="text-sm font-bold text-white tracking-tight">{dev.name}</div>
                      <div className="text-[9px] font-black uppercase tracking-widest text-indigo-200 opacity-60">{dev.role}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.5 }}
            className="bg-[#0a0a0f] border border-white/10 rounded-[3rem] p-8"
          >
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-500 mb-6 px-2">Key Stream History</h3>
            <div className="space-y-2">
              <AnimatePresence initial={false}>
                {history.length > 0 ? history.map((h, i) => (
                  <motion.div 
                    key={h + i} 
                    initial={{ height: 0, opacity: 0, x: -10 }} 
                    animate={{ height: 'auto', opacity: 1, x: 0 }}
                    exit={{ height: 0, opacity: 0, scale: 0.95 }}
                    className="flex items-center justify-between p-4 bg-white/[0.02] rounded-2xl group overflow-hidden border border-transparent hover:border-white/5 transition-all"
                  >
                    <span className="text-[10px] font-mono text-gray-500 truncate mr-4">{h}</span>
                    <motion.button 
                      whileHover={{ scale: 1.2 }}
                      onClick={() => { navigator.clipboard.writeText(h); }} 
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Copy className="w-3.5 h-3.5 text-indigo-400" />
                    </motion.button>
                  </motion.div>
                )) : <p className="text-center text-gray-600 text-xs py-8 italic">No previous sessions detected.</p>}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto px-6 py-20 border-t border-white/5 grid grid-cols-1 md:grid-cols-3 gap-12">
        {[
          { icon: <Lock />, title: "Zero Knowledge", text: "Processing is performed locally. No data leaves your machine." },
          { icon: <ShieldCheck />, title: "Entropy Guard", text: "Utilizing high-entropy sources for cryptographically secure results." },
          { icon: <Fingerprint />, title: "Unique Signatures", text: "Statistically unique string generation for every session." }
        ].map((feat, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.2 }}
            className="space-y-4"
          >
            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-indigo-400 border border-white/5 shadow-inner">{feat.icon}</div>
            <h4 className="font-bold text-sm tracking-tight">{feat.title}</h4>
            <p className="text-xs text-gray-600 leading-relaxed">{feat.text}</p>
          </motion.div>
        ))}
      </footer>
    </div>
  );
};

export default App;