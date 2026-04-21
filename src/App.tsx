/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Chrome, 
  Youtube, 
  MessageCircle, 
  Image as ImageIcon, 
  StickyNote, 
  Sparkles, 
  Settings as SettingsIcon,
  Phone,
  Search,
  Wifi,
  Battery,
  ChevronLeft,
  ChevronUp,
  X,
  Send,
  Play,
  Share2,
  Lock,
  Unlock,
  Moon,
  Sun,
  LayoutGrid,
  User,
  Mic,
  MicOff,
  Volume2,
  Fingerprint,
  Bell,
  Trash2,
  Clock,
  XCircle,
  Scan,
  CreditCard,
  Wallet,
  CheckCircle2 as CheckCircle,
  Delete,
  ShieldCheck,
  Library,
  Compass,
  PlusSquare,
  Users
} from 'lucide-react';
import { APPS, WindowState } from './types';
import { GoogleGenAI } from "@google/genai";

// --- Components ---

const NotificationCenter = ({ 
  isOpen, 
  notifications, 
  onClose,
  onClear 
}: { 
  isOpen: boolean, 
  notifications: any[], 
  onClose: () => void,
  onClear: () => void
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ y: '-100%' }}
          animate={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          className="absolute inset-0 z-[12000] bg-black/40 backdrop-blur-3xl flex flex-col pt-16 px-6"
        >
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-3xl font-bold text-white">Notification Center</h2>
            <button onClick={onClear} className="text-white/40 active:scale-95"><Trash2 size={20} /></button>
          </div>
          <div className="flex-1 overflow-y-auto space-y-4 pb-12">
            {notifications.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-20 gap-2">
                <Bell size={48} />
                <span className="text-sm font-bold uppercase tracking-widest">No Notifications</span>
              </div>
            ) : (
              notifications.map((n) => (
                <div key={n.id} className="glass-panel p-4 rounded-[24px] border-white/5 flex gap-4 animate-in fade-in slide-in-from-top-4">
                  <div className={`w-10 h-10 rounded-xl ${APPS[n.appId]?.color || 'bg-gray-500'} flex items-center justify-center shrink-0`}>
                    <Bell size={20} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-0.5">
                      <span className="text-[10px] font-black uppercase text-white/40 tracking-widest">{APPS[n.appId]?.name || 'System'}</span>
                      <span className="text-[10px] text-white/20">Just now</span>
                    </div>
                    <div className="text-sm font-bold text-white mb-0.5 truncate">{n.title}</div>
                    <div className="text-xs text-white/60 line-clamp-2 leading-relaxed">{n.body}</div>
                  </div>
                </div>
              ))
            )}
          </div>
          {/* Bottom pull handle */}
          <div 
            onClick={onClose}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 w-12 h-1 bg-white/20 rounded-full cursor-pointer hover:bg-white/40 transition-colors" 
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const SecurityAuthOverlay = ({ 
  type,
  onAuth,
  onCancel 
}: { 
  type: 'faceid' | 'touchid' | 'passcode',
  onAuth: (success: boolean) => void,
  onCancel: () => void
}) => {
  const [passcode, setPasscode] = useState('');
  const [touchProgress, setTouchProgress] = useState(0);
  const [authStatus, setAuthStatus] = useState<'idle' | 'scanning' | 'fail' | 'success'>('idle');

  useEffect(() => {
    if (type === 'faceid') {
      setAuthStatus('scanning');
      const timer = setTimeout(() => {
        setAuthStatus('success');
        setTimeout(() => onAuth(true), 1200);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [type]);

  const handleTouchStart = () => {
    setAuthStatus('scanning');
    let progress = 0;
    const interval = setInterval(() => {
      progress += 2;
      setTouchProgress(v => {
        if (v >= 100) {
          clearInterval(interval);
          setAuthStatus('success');
          setTimeout(() => onAuth(true), 800);
          return 100;
        }
        return v + 2;
      });
    }, 30);
    return interval;
  };

  const handleTouchEnd = () => {
    if (authStatus !== 'success') {
      setTouchProgress(0);
      setAuthStatus('idle');
    }
  };

  const triggerFailure = () => {
    setAuthStatus('fail');
    setTimeout(() => {
      setAuthStatus('idle');
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[20000] bg-black/90 backdrop-blur-3xl flex flex-col items-center justify-center p-8">
      {type === 'passcode' && (
        <div className="w-full max-w-xs flex flex-col items-center gap-12">
          <div className="text-center space-y-2">
            <Lock size={32} className="mx-auto text-white/40 animate-pulse" />
            <h2 className="text-xl font-bold text-white tracking-widest uppercase">Enter Passcode</h2>
          </div>
          <div className="flex gap-4 justify-center">
            {[...Array(6)].map((_, i) => (
              <div 
                key={i} 
                className={`w-4 h-4 rounded-full border-2 border-white/20 transition-all ${passcode.length > i ? 'bg-white scale-110 shadow-[0_0_15px_white]' : ''}`} 
              />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-6 w-full px-4">
            {[1,2,3,4,5,6,7,8,9, 'Clear', 0, 'X'].map((val) => (
              <button
                key={val}
                onClick={() => {
                  if (val === 'Clear') setPasscode('');
                  else if (val === 'X') onCancel();
                  else if (passcode.length < 6) {
                    const newPass = passcode + val;
                    setPasscode(newPass);
                    if (newPass === '123456') {
                      setTimeout(() => onAuth(true), 200);
                    } else if (newPass.length === 6) {
                      setTimeout(() => {
                        setPasscode('');
                      }, 400);
                    }
                  }
                }}
                className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-2xl font-light hover:bg-white/10 active:scale-90 transition-all"
              >
                {val === 'X' ? <X size={20} /> : val === 'Clear' ? <Clock size={20} /> : val}
              </button>
            ))}
          </div>
        </div>
      )}

      {type === 'faceid' && (
        <div className="flex flex-col items-center gap-16">
          <div className="relative w-48 h-48 border-2 border-white/10 rounded-[60px] flex items-center justify-center overflow-hidden bg-white/5">
             {authStatus === 'scanning' && (
                <motion.div 
                  className="absolute inset-x-0 h-[2px] bg-green-500 shadow-[0_0_20px_#22c55e] z-10"
                  animate={{ top: ['0%', '100%', '0%'] }}
                  transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                />
             )}
             
             <AnimatePresence mode="wait">
               {authStatus === 'success' ? (
                  <motion.div key="success" initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-green-500">
                    <CheckCircle size={120} strokeWidth={1} />
                  </motion.div>
               ) : authStatus === 'fail' ? (
                  <motion.div key="fail" initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-red-500">
                    <XCircle size={120} strokeWidth={1} />
                  </motion.div>
               ) : (
                  <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <Scan size={120} className={authStatus === 'scanning' ? "text-green-500/60" : "text-white/20"} strokeWidth={0.5} />
                  </motion.div>
               )}
             </AnimatePresence>
          </div>
          <div className="text-center space-y-4">
             <h2 className="text-2xl font-light text-white tracking-[0.2em] uppercase">
               {authStatus === 'scanning' ? 'Scanning...' : authStatus === 'fail' ? 'Unauthorized' : 'Face ID'}
             </h2>
             {authStatus === 'scanning' && (
                <button onClick={triggerFailure} className="text-white/20 text-[10px] uppercase tracking-widest hover:text-white/40">Simulate Alternate Face</button>
             )}
          </div>
          <button onClick={onCancel} className="text-white/40 hover:text-white uppercase tracking-widest font-black text-[10px] bg-white/5 px-8 py-3 rounded-full border border-white/10 mt-12 transition-all active:scale-95">Cancel</button>
        </div>
      )}

      {type === 'touchid' && (
        <div className="flex flex-col items-center gap-12">
          <div className="text-center space-y-4">
             <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle
                    cx="80"
                    cy="80"
                    r="76"
                    fill="none"
                    stroke="rgba(255,255,255,0.05)"
                    strokeWidth="4"
                  />
                  <motion.circle
                    cx="80"
                    cy="80"
                    r="76"
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="4"
                    strokeDasharray="477"
                    strokeDashoffset={477 - (477 * touchProgress) / 100}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="relative">
                  <motion.div
                    animate={authStatus === 'scanning' ? { scale: [1, 1.1, 1] } : {}}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className={`w-32 h-32 rounded-full bg-white/5 flex items-center justify-center border border-white/10 active:scale-95 transition-all shadow-[0_0_50px_rgba(34,197,94,0.1)]`}
                  >
                    <AnimatePresence mode="wait">
                      {authStatus === 'success' ? (
                        <motion.div key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-green-500">
                          <CheckCircle size={72} strokeWidth={2} />
                        </motion.div>
                      ) : (
                        <motion.div key="fp" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                          <Fingerprint 
                            size={80} 
                            className={authStatus === 'scanning' ? "text-green-500 animate-pulse" : "text-white/20"} 
                            onMouseDown={(e) => { e.preventDefault(); handleTouchStart(); }}
                            onTouchStart={(e) => { e.preventDefault(); handleTouchStart(); }}
                            onMouseUp={handleTouchEnd}
                            onTouchEnd={handleTouchEnd}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </div>
             </div>
             <div>
               <h2 className="text-xl font-bold text-white tracking-[0.25em] uppercase">Touch ID</h2>
               <p className="text-white/40 text-xs mt-2 uppercase tracking-widest leading-relaxed">Hold finger on sensor</p>
             </div>
          </div>
          <button onClick={onCancel} className="text-white/40 hover:text-white uppercase tracking-widest font-black text-[10px] mt-12 bg-white/5 px-8 py-3 rounded-full border border-white/10 transition-all active:scale-95">Use Passcode</button>
        </div>
      )}
    </div>
  );
};

const DynamicIsland = ({ 
  mode, 
  setMode, 
  notification,
  volume
}: { 
  mode: string, 
  setMode: (m: string) => void,
  notification?: any,
  volume?: number
}) => {
  const [faceStep, setFaceStep] = useState<'icon' | 'scanning' | 'success' | 'fail'>('icon');
  const [touchStep, setTouchStep] = useState<'scanning' | 'success'>('scanning');

  useEffect(() => {
    if (mode === 'faceid') {
      setFaceStep('icon');
      const t1 = setTimeout(() => setFaceStep('scanning'), 800);
      return () => clearTimeout(t1);
    }
    if (mode === 'touchid') {
      setTouchStep('scanning');
    }
  }, [mode]);

  return (
    <motion.div
      id="dynamic-island"
      className="absolute top-3 left-1/2 -translate-x-1/2 bg-black z-[25000] overflow-hidden flex items-center justify-center border border-white/5 shadow-2xl"
      initial={false}
      animate={{
        width: notification ? 340 : (mode === 'apple_intelligence' ? 340 : mode === 'volume' ? 180 : mode === 'faceid' || mode === 'unlocked' || mode === 'touchid' ? 160 : mode === 'blank' ? 120 : mode === 'minimal' ? 160 : mode === 'expanded' || mode === 'applepay' ? 340 : 120),
        height: notification ? 84 : (mode === 'apple_intelligence' ? 84 : mode === 'volume' ? 36 : mode === 'faceid' || mode === 'unlocked' || mode === 'touchid' ? 160 : mode === 'blank' ? 36 : mode === 'minimal' ? 44 : mode === 'expanded' || mode === 'applepay' ? 84 : 36),
        borderRadius: (notification || mode === 'apple_intelligence' || mode === 'expanded' || mode === 'faceid' || mode === 'unlocked' || mode === 'touchid' || mode === 'applepay') ? '2.5rem' : '1.5rem',
      }}
      transition={{ type: 'spring', stiffness: 180, damping: 22 }}
    >
      <div className="w-full h-full flex items-center justify-center text-white relative">
        <AnimatePresence mode="wait">
          {mode === 'apple_intelligence' && (
            <motion.div 
               key="apple-intelligence-view"
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               className="w-full flex items-center gap-4 px-5"
            >
               <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 relative overflow-hidden bg-white/5">
                 <motion.div 
                   animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 180, 270, 360] }}
                   transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                   className="absolute inset-0 bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 opacity-40 blur-xl"
                 />
                 <Mic size={24} className="text-white relative z-10" />
               </div>
               <div className="flex-1 min-w-0">
                 <div className="text-[10px] text-white/40 uppercase tracking-widest font-black leading-tight">Apple Intelligence</div>
                 <div className="text-sm font-semibold truncate leading-none mt-1">Ready to assist...</div>
               </div>
            </motion.div>
          )}

          {mode === 'applepay' && notification ? (
            <motion.div 
              key="applepay-view"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="w-full flex items-center gap-4 px-5"
            >
               <div className="w-12 h-12 bg-gray-900 rounded-2xl flex items-center justify-center shrink-0">
                 <Wallet className="text-white" size={24} />
               </div>
               <div className="flex-1 min-w-0">
                 <div className="text-[10px] text-white/40 uppercase tracking-widest font-bold leading-tight">Apple Pay</div>
                 <div className="text-lg font-black tracking-tight leading-none">
                    {notification.body.includes('$') ? notification.body : 'Transaction Processing'}
                 </div>
               </div>
            </motion.div>
          ) : notification ? (
            <motion.div 
              key="notification-island"
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full flex items-center gap-4 px-5"
            >
               <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${APPS[notification.appId]?.color || 'bg-blue-500'}`}>
                 <Bell size={24} className="text-white" />
               </div>
               <div className="flex-1 min-w-0">
                 <div className="text-[10px] text-white/40 uppercase tracking-widest font-bold">{APPS[notification.appId]?.name || 'Nexus'}</div>
                 <div className="text-xs font-semibold truncate leading-none">{notification.title}</div>
                 <div className="mt-1 text-[10px] text-white/60 line-clamp-1">{notification.body}</div>
               </div>
            </motion.div>
          ) : null}

          {!notification && mode === 'blank' && (
            <motion.div 
              key="blank" 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="w-2 h-2 bg-white/10 rounded-full"
            />
          )}

          {mode === 'faceid' && (
            <motion.div 
              key="faceid"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex flex-col items-center justify-center gap-1 relative"
            >
              <div className="relative w-28 h-28 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {faceStep === 'icon' && (
                    <motion.div
                      key="step-icon"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 1.1, opacity: 0 }}
                    >
                      <User size={64} className="text-green-500" strokeWidth={1} />
                    </motion.div>
                  )}

                  {faceStep === 'scanning' && (
                    <motion.div
                      key="step-scanning"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0 }}
                      className="relative w-24 h-24 flex items-center justify-center"
                    >
                      {/* Scanning Circle with Jitter/Sway */}
                      <motion.div 
                        className="absolute inset-0 border-[3.5px] border-green-500 rounded-full shadow-[0_0_20px_rgba(34,197,94,0.4)]"
                        animate={{ 
                          x: [0, 4, -4, 2, -2, 0],
                          y: [0, -3, 3, -1, 1, 0],
                          scale: [1, 1.02, 0.98, 1]
                        }}
                        transition={{ 
                          repeat: Infinity, 
                          duration: 2.5,
                          ease: "easeInOut"
                        }}
                      />
                      
                      {/* Inner Scanning Rings */}
                      <motion.div 
                        className="absolute inset-4 border border-green-500/30 rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                      />
                      <motion.div 
                        className="absolute inset-0 border-t-[3.5px] border-green-400 rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                      />
                      
                      <Scan size={48} className="text-green-500/40" strokeWidth={1} />
                    </motion.div>
                  )}
                  
                  {faceStep === 'fail' && (
                    <motion.div key="step-fail" initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-red-500">
                      <XCircle size={64} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <span className="text-[9px] uppercase tracking-[0.3em] font-black text-green-500 drop-shadow-[0_0_10px_rgba(34,197,94,0.8)]">
                {faceStep === 'icon' ? 'Initializing...' : faceStep === 'fail' ? 'Unauthorized' : 'Scanning...'}
              </span>
            </motion.div>
          )}

          {mode === 'unlocked' && (
            <motion.div 
              key="unlocked"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="flex flex-col items-center gap-2"
            >
              <motion.div
                initial={{ scale: 0.5, rotate: -20, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                className="w-24 h-24 bg-green-500/5 rounded-full flex items-center justify-center border-[6px] border-green-500 shadow-[0_0_40px_rgba(34,197,94,0.4)]"
              >
                <div className="flex items-center justify-center">
                  <CheckCircle size={72} className="text-green-500" strokeWidth={3} />
                </div>
              </motion.div>
              <span className="text-[10px] uppercase tracking-[0.4em] font-black text-green-500 bg-black/60 px-4 py-1.5 rounded-full border border-green-500/30">Success</span>
            </motion.div>
          )}

          {mode === 'touchid' && (
            <motion.div 
              key="touchid"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center gap-2"
            >
              <div className="relative w-24 h-24 flex items-center justify-center">
                <motion.div 
                  className="absolute inset-0 border-2 border-white/20 rounded-full"
                  animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.4, 0.2] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                />
                <Fingerprint size={64} className="text-white/80 animate-pulse" />
              </div>
              <span className="text-[9px] uppercase tracking-[0.3em] font-black text-white/40">Hold Fingerprint</span>
            </motion.div>
          )}
          
          {mode === 'volume' && (
            <motion.div 
              key="volume"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="w-full flex items-center justify-between px-4 gap-3"
            >
              <Volume2 size={14} className="text-white/80" />
              <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${volume}%` }}
                  className="h-full bg-white rounded-full"
                />
              </div>
            </motion.div>
          )}

          {mode === 'minimal' && (
            <motion.div 
              key="minimal"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="w-full flex items-center justify-between px-4"
            >
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                  <Sparkles size={10} />
                </div>
                <span className="text-[10px] font-bold">Nexus</span>
              </div>
              <div className="flex gap-1">
                {[1,2,3].map(i => <div key={i} className="w-1 h-3 bg-blue-400/80 rounded-full animate-pulse" />)}
              </div>
            </motion.div>
          )}

          {mode === 'expanded' && (
            <motion.div 
              key="expanded"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="w-full flex items-center gap-4 px-5"
            >
               <div className="w-12 h-12 glass-panel rounded-2xl flex items-center justify-center shrink-0">
                 <Sparkles className="text-blue-400" size={24} />
               </div>
               <div className="flex-1 min-w-0">
                 <div className="text-[10px] text-white/40 uppercase tracking-widest font-bold">System Status</div>
                 <div className="text-xs font-semibold truncate leading-none">Neural Link Synchronized</div>
                 <div className="mt-2 flex gap-1">
                    <div className="h-1 flex-1 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full w-3/4 bg-blue-500 shadow-[0_0_8px_blue]" />
                    </div>
                 </div>
               </div>
               <SettingsIcon size={16} className="text-white/20" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

const ChromeApp = () => (
  <div className="h-full flex flex-col bg-[#1a1a1a]">
    <div className="p-4 flex gap-2">
      <div className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2 flex items-center gap-2 text-xs text-white/50">
        <Search size={14} />
        <input className="bg-transparent border-none outline-none flex-1" defaultValue="google.com" />
      </div>
    </div>
    <div className="flex-1 p-8 text-center space-y-6">
      <div className="text-6xl font-bold bg-gradient-to-r from-blue-500 via-red-500 to-yellow-500 bg-clip-text text-transparent">Google</div>
      <div className="flex flex-wrap justify-center gap-4">
        {['Gmail', 'Images', 'News', 'Maps'].map(i => (
          <div key={i} className="px-4 py-2 glass-panel rounded-xl text-xs">{i}</div>
        ))}
      </div>
      <div className="pt-12 grid grid-cols-2 gap-4">
        {[1,2,3,4].map(i => (
          <div key={i} className="aspect-video glass-panel rounded-xl flex items-end p-3 text-left">
            <div className="text-[10px] opacity-40">Article {i} highlights...</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const YoutubeApp = ({ volume }: { volume: number }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'home' | 'shorts' | 'subscriptions' | 'library'>('home');
  const [videos] = useState([
    { id: 'dQw4w9WgXcQ', title: 'Rick Astley - Never Gonna Give You Up (Official Video)', author: 'Rick Astley', views: '1.4B views', time: '14 years ago', thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/0.jpg', duration: '3:32', avatar: 'bg-rose-500' },
    { id: 'jNQXAC9IVRw', title: 'Me at the zoo', author: 'jawed', views: '300M views', time: '19 years ago', thumbnail: 'https://img.youtube.com/vi/jNQXAC9IVRw/0.jpg', duration: '0:18', avatar: 'bg-blue-500' },
    { id: '9bZkp7q19f0', title: 'PSY - GANGNAM STYLE(강남스타일) M/V', author: 'officialpsy', views: '5.1B views', time: '11 years ago', thumbnail: 'https://img.youtube.com/vi/9bZkp7q19f0/0.jpg', duration: '4:12', avatar: 'bg-black' },
    { id: 'y6120QOlsfU', title: 'Darude - Sandstorm', author: 'Darude', views: '200M views', time: '15 years ago', thumbnail: 'https://img.youtube.com/vi/y6120QOlsfU/0.jpg', duration: '3:45', avatar: 'bg-indigo-600' },
    { id: 'fRh_vgS2dFE', title: 'Justin Bieber - Sorry', author: 'Justin Bieber', views: '3.7B views', time: '8 years ago', thumbnail: 'https://img.youtube.com/vi/fRh_vgS2dFE/0.jpg', duration: '3:20', avatar: 'bg-purple-500' },
    { id: 'JGwWNGJdvx8', title: 'Ed Sheeran - Shape of You [Official Video]', author: 'Ed Sheeran', views: '6.2B views', time: '7 years ago', thumbnail: 'https://img.youtube.com/vi/JGwWNGJdvx8/0.jpg', duration: '4:23', avatar: 'bg-blue-400' }
  ]);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const filteredVideos = useMemo(() => {
    if (!searchTerm) return videos;
    return videos.filter(v => v.title.toLowerCase().includes(searchTerm.toLowerCase()) || v.author.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [searchTerm, videos]);

  const activeVideoData = useMemo(() => videos.find(v => v.id === activeVideo), [activeVideo, videos]);

  return (
    <div className="h-full flex flex-col bg-[#0f0f0f] text-white overflow-hidden text-left">
      {!activeVideo ? (
        <>
          {/* Header */}
          <div className="h-14 flex items-center px-4 justify-between bg-[#0f0f0f]/95 backdrop-blur-md sticky top-0 z-50">
            <div className="flex items-center gap-1">
              <div className="bg-[#FF0000] rounded-lg p-1">
                <Play className="text-white fill-white" size={16} />
              </div>
              <span className="font-bold tracking-tighter text-white text-xl">YouTube</span>
            </div>
            <div className="flex items-center gap-5">
              <Sparkles size={20} className="text-white/80" />
              <Bell size={20} className="text-white/80" />
              <button onClick={() => setIsSearching(true)}>
                <Search size={22} className="text-white/80" />
              </button>
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-400 to-rose-600 border border-white/10" />
            </div>
          </div>

          {/* Categories */}
          <div className="flex gap-2.5 p-3 overflow-x-auto no-scrollbar bg-[#0f0f0f]">
            {['All', 'Music', 'Gaming', 'Mixes', 'Live', 'Nexus AI', 'Coding', 'Podcasts', 'News'].map(tag => (
              <button key={tag} className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap active:scale-95 transition-all ${tag === 'All' ? 'bg-white text-black' : 'bg-white/10 text-white'}`}>
                {tag}
              </button>
            ))}
          </div>

          {/* Search Overlay */}
          <AnimatePresence>
            {isSearching && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="absolute inset-0 z-[100] bg-[#0f0f0f] flex flex-col"
              >
                <div className="h-14 flex items-center px-4 gap-4 bg-[#0f0f0f]">
                  <button onClick={() => setIsSearching(false)}>
                    <ChevronLeft size={24} />
                  </button>
                  <div className="flex-1 relative">
                    <input 
                      autoFocus
                      type="text"
                      placeholder="Search YouTube"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-white/10 rounded-full pl-4 pr-10 py-2 text-sm outline-none focus:bg-white/20 transition-all text-white border-0"
                    />
                    {searchTerm && (
                      <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40">
                        <X size={16} />
                      </button>
                    )}
                  </div>
                  <Mic size={22} className="text-white/80" />
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                   <div className="text-xs text-white/40 uppercase tracking-widest font-black">Recent Searches</div>
                   {['how to use face id', 'nexus ai features', 'rick astley secret video', 'javascript dynamic island'].map(s => (
                     <div key={s} className="flex items-center gap-4 py-2 text-sm font-medium opacity-80 cursor-pointer" onClick={() => { setSearchTerm(s); setIsSearching(false); }}>
                       <Clock size={16} className="text-white/30" />
                       <span>{s}</span>
                     </div>
                   ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Video List */}
          <div className="flex-1 overflow-y-auto space-y-2 pb-24 no-scrollbar">
            {filteredVideos.map(v => (
              <motion.div 
                key={v.id} 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={() => setActiveVideo(v.id)}
                className="cursor-pointer group"
              >
                <div className="relative aspect-video bg-white/5 overflow-hidden group-active:scale-[0.99] transition-transform">
                  <img src={v.thumbnail} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-md px-1 py-0.5 rounded text-[11px] text-white font-bold tracking-tight">
                    {v.duration}
                  </div>
                  <div className="absolute inset-0 bg-black/5 group-hover:bg-black/20 transition-colors" />
                </div>
                <div className="p-3 flex gap-3 text-left">
                  <div className={`w-9 h-9 rounded-full ${v.avatar} shrink-0 border border-white/5 shadow-inner`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-medium text-white line-clamp-2 leading-[1.3] group-hover:text-blue-400 transition-colors">{v.title}</div>
                    <div className="text-[11px] text-white/40 mt-1 flex items-center gap-1 font-bold whitespace-nowrap overflow-hidden">
                      <span className="truncate">{v.author}</span>
                      <span>•</span>
                      <span>{v.views}</span>
                      <span>•</span>
                      <span>{v.time}</span>
                    </div>
                  </div>
                  <button className="text-white/40 self-start p-1"><Users size={16} /></button>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Bottom Nav */}
          <div className="h-20 border-t border-white/10 flex items-center justify-around bg-[#0f0f0f]/95 backdrop-blur-xl absolute bottom-0 left-0 right-0 z-50 px-2 shadow-2xl">
            {[
              { id: 'home', icon: LayoutGrid, label: 'Home' },
              { id: 'shorts', icon: Sparkles, label: 'Shorts' },
              { id: 'subscriptions', icon: Users, label: 'Subs' },
              { id: 'library', icon: Library, label: 'Library' }
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex flex-col items-center gap-1 flex-1 transition-all ${activeTab === tab.id ? 'text-white' : 'text-white/40 hover:text-white/60'}`}
              >
                <tab.icon size={22} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
                <span className="text-[9px] font-bold uppercase tracking-widest">{tab.label}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="h-full flex flex-col pt-0 bg-black">
          {/* Video Player */}
          <div className="aspect-video w-full relative z-[100] bg-black group">
             <iframe
               className="w-full h-full shadow-2xl"
               src={`https://www.youtube.com/embed/${activeVideo}?autoplay=1&modestbranding=1&rel=0`}
               title="YouTube video player"
               frameBorder="0"
               allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
               allowFullScreen
             ></iframe>
             <button 
                onClick={() => setActiveVideo(null)} 
                className="absolute top-4 left-4 w-9 h-9 rounded-full bg-black/40 backdrop-blur-lg flex items-center justify-center text-white active:scale-90 transition-all border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity"
             >
               <ChevronLeft size={20} />
             </button>

             {/* System Volume Sync Indicator */}
             <div className="absolute right-4 top-4 h-32 w-1.5 bg-white/10 rounded-full overflow-hidden backdrop-blur-md border border-white/5 opacity-0 group-hover:opacity-100 transition-opacity">
                <motion.div 
                   className="absolute bottom-0 w-full bg-blue-500 shadow-[0_0_10px_#3b82f6]"
                   animate={{ height: `${volume}%` }}
                />
             </div>
          </div>

          <div className="flex-1 bg-[#0f0f0f] overflow-y-auto no-scrollbar">
            {/* Info Section */}
            <div className="p-4 space-y-3 text-left">
              <h1 className="text-[17px] font-bold text-white leading-[1.3] line-clamp-2">
                {activeVideoData?.title}
              </h1>
              <div className="flex items-center gap-2 text-[12px] text-white/40 font-medium tracking-tight">
                <span>{activeVideoData?.views}</span>
                <span>•</span>
                <span>{activeVideoData?.time}</span>
                <span className="bg-white/10 px-1.5 rounded-sm ml-1 text-blue-400 font-bold tracking-widest">#TRENDING</span>
              </div>
              
              {/* Actions Bar */}
              <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                 {[
                   { label: '342K', icon: '👍' },
                   { label: 'Share', icon: Share2 },
                   { label: 'Remix', icon: Sparkles },
                   { label: 'Download', icon: Clock },
                   { label: 'Save', icon: Library }
                 ].map(btn => (
                   <button key={btn.label} className="px-4 py-2 bg-white/10 rounded-full text-white text-[12px] font-bold whitespace-nowrap active:scale-95 transition-all flex items-center gap-2 border border-white/5">
                     {typeof btn.icon === 'string' ? <span>{btn.icon}</span> : <btn.icon size={14} />}
                     {btn.label}
                   </button>
                 ))}
              </div>

              {/* Channel Section */}
              <div className="flex items-center gap-3 py-3 border-y border-white/5">
                 <div className={`w-10 h-10 rounded-full ${activeVideoData?.avatar} border border-white/10 shadow-lg`} />
                 <div className="flex-1 min-w-0">
                    <div className="text-[15px] font-bold text-white truncate">{activeVideoData?.author}</div>
                    <div className="text-[11px] text-white/40 font-bold uppercase tracking-tight">12.5M Subscribers</div>
                 </div>
                 <button className="bg-white text-black px-4 py-2 rounded-full text-[13px] font-bold active:scale-95 transition-all">Subscribe</button>
              </div>

              {/* Up Next / Recommendations */}
              <div className="pt-4 space-y-4 pb-20">
                 <div className="flex items-center justify-between">
                   <h3 className="text-sm font-bold uppercase tracking-widest text-white/40">Up Next</h3>
                   <button className="text-blue-400 text-[10px] font-black uppercase tracking-widest">Autoplay On</button>
                 </div>
                 {videos.filter(v => v.id !== activeVideo).map(rv => (
                   <div key={rv.id} className="flex gap-3 active:bg-white/5 transition-colors p-1 rounded-xl cursor-pointer" onClick={() => setActiveVideo(rv.id)}>
                     <div className="relative w-36 aspect-video bg-white/5 rounded-lg overflow-hidden shrink-0">
                        <img src={rv.thumbnail} className="w-full h-full object-cover" />
                        <div className="absolute bottom-1 right-1 bg-black/80 px-1 rounded text-[10px] text-white font-bold">{rv.duration}</div>
                     </div>
                     <div className="flex-1 flex flex-col justify-center min-w-0">
                        <div className="text-sm font-medium text-white line-clamp-2 leading-tight mb-1">{rv.title}</div>
                        <div className="text-[11px] text-white/40 font-bold uppercase tracking-tighter truncate">{rv.author} • {rv.views}</div>
                     </div>
                   </div>
                 ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const PasscodeSetupOverlay = ({ 
  onComplete, 
  onCancel 
}: { 
  onComplete: (code: string) => void, 
  onCancel: () => void 
}) => {
  const [step, setStep] = useState<'create' | 'confirm'>('create');
  const [tempCode, setTempCode] = useState('');
  const [currentInput, setCurrentInput] = useState('');
  const [error, setError] = useState(false);

  const handleKey = (num: string) => {
    if (currentInput.length >= 6) return;
    const nextInput = currentInput + num;
    setCurrentInput(nextInput);

    if (nextInput.length === 6) {
      setTimeout(() => {
        if (step === 'create') {
          setTempCode(nextInput);
          setStep('confirm');
          setCurrentInput('');
        } else {
          if (nextInput === tempCode) {
            onComplete(nextInput);
          } else {
            setError(true);
            setTimeout(() => {
              setError(false);
              setCurrentInput('');
            }, 500);
          }
        }
      }, 300);
    }
  };

  const handleBackspace = () => {
    setCurrentInput(prev => prev.slice(0, -1));
  };

  return (
    <motion.div 
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="absolute inset-0 z-[30000] bg-black/90 backdrop-blur-2xl flex flex-col items-center py-20 px-8"
    >
      <div className="text-center mb-12">
        <h2 className="text-2xl font-bold text-white mb-2">
          {step === 'create' ? 'Create a Passcode' : 'Confirm your Passcode'}
        </h2>
        <p className="text-white/40 text-sm">
          {step === 'create' ? 'Enter a 6-digit passcode' : 'Re-enter your passcode to confirm'}
        </p>
      </div>

      <div className={`flex gap-6 mb-16 ${error ? 'animate-shake' : ''}`}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div 
            key={i}
            className={`w-3.5 h-3.5 rounded-full border border-white/30 transition-all duration-300 ${
              currentInput.length > i ? 'bg-white scale-110 shadow-[0_0_10px_white]' : 'bg-transparent'
            }`}
          />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6 w-full max-w-[280px]">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <button
            key={num}
            onClick={() => handleKey(num.toString())}
            className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-2xl text-white font-medium active:bg-white/30 transition-colors"
          >
            {num}
          </button>
        ))}
        <div />
        <button
          onClick={() => handleKey('0')}
          className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-2xl text-white font-medium active:bg-white/30 transition-colors"
        >
          0
        </button>
        <button
          onClick={handleBackspace}
          className="w-16 h-16 rounded-full flex items-center justify-center text-white/40 active:text-white"
        >
          <Delete size={24} />
        </button>
      </div>

      <button 
        onClick={onCancel}
        className="mt-auto text-white/60 font-bold uppercase tracking-widest text-[10px] hover:text-white transition-colors"
      >
        Cancel
      </button>
    </motion.div>
  );
};

interface AppleIntelligenceSetupOverlayProps {
  onComplete: () => void;
  onCancel: () => void;
}

const AppleIntelligenceSetupOverlay = ({ onComplete, onCancel }: AppleIntelligenceSetupOverlayProps) => {
  const [step, setStep] = useState<'intro' | 'neural' | 'ready'>('intro');

  return (
    <motion.div 
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="absolute inset-0 z-[40000] bg-black flex flex-col items-center p-8 text-center font-sans"
    >
      <div className="flex-1 flex flex-col items-center justify-center space-y-8">
        {step === 'intro' && (
          <>
            <motion.div 
              animate={{ 
                scale: [1, 1.1, 1],
                rotate: [0, 10, -10, 0],
                opacity: [0.8, 1, 0.8]
              }}
              transition={{ repeat: Infinity, duration: 4 }}
              className="w-32 h-32 rounded-[40px] bg-gradient-to-tr from-blue-500 via-purple-600 to-pink-500 flex items-center justify-center shadow-[0_0_50px_rgba(59,130,246,0.5)]"
            >
              <Sparkles size={64} className="text-white" />
            </motion.div>
            <div className="space-y-4">
              <h2 className="text-4xl font-black text-white tracking-tight">Intelligence</h2>
              <p className="text-white/60 text-base leading-relaxed font-medium">
                Unlock the power of the Nexus Neural Core. Personalized, private, and powerful intelligence at your fingertips.
              </p>
            </div>
          </>
        )}

        {step === 'neural' && (
          <div className="space-y-12 w-full">
            <div className="flex justify-center gap-2 h-20 items-end">
              {[1,2,3,4,5,6,7].map(i => (
                <motion.div 
                   key={i}
                   animate={{ height: [20, 60, 30, 70, 20] }}
                   transition={{ repeat: Infinity, duration: 1, delay: i * 0.1 }}
                   className="w-2 bg-gradient-to-t from-blue-500 to-purple-600 rounded-full shadow-[0_0_15px_rgba(147,51,234,0.5)]"
                />
              ))}
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white">Neural Mapping</h3>
              <p className="text-white/40 text-sm">Syncing with local device patterns...</p>
            </div>
          </div>
        )}

        {step === 'ready' && (
          <>
            <div className="w-24 h-24 rounded-full bg-green-500 flex items-center justify-center shadow-[0_0_30px_rgba(34,197,94,0.5)]">
              <CheckCircle size={48} className="text-white" strokeWidth={3} />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-white">System Ready</h2>
              <p className="text-white/60 text-sm">Apple Intelligence is now active on your iPhone.</p>
            </div>
          </>
        )}
      </div>

      <div className="w-full space-y-4 pb-8">
        {step === 'intro' && (
          <button 
            onClick={() => setStep('neural')}
            className="w-full bg-white text-black h-16 rounded-2xl font-black text-sm uppercase tracking-[0.2em] active:scale-95 transition-transform"
          >
            Continue
          </button>
        )}
        {step === 'neural' && (
           <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             className="w-full"
           >
             <button 
              onClick={() => setStep('ready')}
              className="w-full bg-blue-600 text-white h-16 rounded-2xl font-black text-sm uppercase tracking-[0.2em] active:scale-95 transition-transform"
            >
              Analyze Complete
            </button>
           </motion.div>
        )}
        {step === 'ready' && (
          <button 
            onClick={onComplete}
            className="w-full bg-white text-black h-16 rounded-2xl font-black text-sm uppercase tracking-[0.2em] active:scale-95 transition-transform"
          >
            Start Using
          </button>
        )}
      </div>
    </motion.div>
  );
};

interface FaceIDSetupOverlayProps {
  onComplete: () => void;
  onCancel: () => void;
}

const FaceIDSetupOverlay = ({ onComplete, onCancel }: FaceIDSetupOverlayProps) => {
  const [step, setStep] = useState<'intro' | 'scanning' | 'complete'>('intro');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (step === 'scanning') {
      const interval = setInterval(() => {
        setProgress(p => {
          if (p >= 100) {
            clearInterval(interval);
            setStep('complete');
            return 100;
          }
          return p + 2;
        });
      }, 50);
      return () => clearInterval(interval);
    }
  }, [step]);

  return (
    <motion.div 
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="absolute inset-0 z-[40000] bg-black flex flex-col items-center p-8 text-center font-sans"
    >
      <div className="flex-1 flex flex-col items-center justify-center space-y-8 w-full max-w-sm">
        {step === 'intro' && (
          <>
            <div className="w-24 h-24 rounded-[32px] bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600 flex items-center justify-center shadow-2xl">
              <Scan size={60} className="text-white" />
            </div>
            <div className="space-y-4">
              <h2 className="text-3xl font-black text-white tracking-tight">Face ID</h2>
              <p className="text-white/60 text-sm leading-relaxed font-medium">
                Nexus Face ID uses neural mapping to securely unlock your device and authorize payments with just a glance.
              </p>
            </div>
          </>
        )}

        {step === 'scanning' && (
          <>
            <div className="relative w-64 h-64 flex items-center justify-center">
               <svg className="absolute inset-0 w-full h-full -rotate-90">
                 <circle 
                   cx="128" cy="128" r="120" 
                   fill="none" 
                   stroke="currentColor" 
                   strokeWidth="8" 
                   className="text-white/10"
                 />
                 <motion.circle 
                   cx="128" cy="128" r="120" 
                   fill="none" 
                   stroke="currentColor" 
                   strokeWidth="8" 
                   strokeDasharray="754"
                   strokeDashoffset={754 - (754 * progress / 100)}
                   className="text-blue-500"
                   strokeLinecap="round"
                 />
               </svg>
               <motion.div 
                 animate={{ scale: [1, 1.05, 1], rotate: [0, 5, -5, 0] }}
                 transition={{ repeat: Infinity, duration: 2 }}
                 className="text-blue-500"
               >
                 <Scan size={80} strokeWidth={1} />
               </motion.div>
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white">Position your face</h3>
              <p className="text-white/40 text-sm">{progress}% Analyzed</p>
            </div>
          </>
        )}

        {step === 'complete' && (
          <>
            <motion.div 
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-24 h-24 rounded-full bg-green-500 flex items-center justify-center shadow-[0_0_40px_rgba(34,197,94,0.4)]"
            >
              <CheckCircle size={60} className="text-white" />
            </motion.div>
            <div className="space-y-4">
              <h2 className="text-3xl font-black text-white tracking-tight">Setup Complete</h2>
              <p className="text-white/60 text-sm">Nexus Face ID is now configured and ready to use.</p>
            </div>
          </>
        )}
      </div>

      <div className="w-full space-y-4 pb-8">
        {step === 'intro' && (
          <button 
            onClick={() => setStep('scanning')}
            className="w-full bg-white text-black h-16 rounded-2xl font-black text-sm uppercase tracking-widest active:scale-95 transition-transform"
          >
            Get Started
          </button>
        )}
        {step === 'complete' && (
          <button 
            onClick={onComplete}
            className="w-full bg-blue-600 text-white h-16 rounded-2xl font-black text-sm uppercase tracking-widest active:scale-95 transition-transform shadow-xl"
          >
            Done
          </button>
        )}
        <button onClick={onCancel} className="text-white/40 text-[10px] font-bold uppercase tracking-widest active:scale-95 transition-transform">
          Not Now
        </button>
      </div>
    </motion.div>
  );
};

const ApplePayOverlay = ({ 
  state, 
  amount, 
  setAmount, 
  onClose, 
  cards,
  onAuthComplete
}: { 
  state: string, 
  amount: string, 
  setAmount: (a: string) => void, 
  onClose: () => void,
  cards: any[],
  onAuthComplete: () => void
}) => {
  if (state === 'off') return null;

  const selectedCard = cards[0] || { type: 'visa', last4: '8899', color: 'bg-black' };

  return (
    <motion.div 
      initial={{ y: 852 }}
      animate={{ y: 0 }}
      exit={{ y: 852 }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="absolute inset-0 z-[15000] bg-black/40 backdrop-blur-3xl flex flex-col items-center justify-end"
    >
      <div className="w-full bg-white rounded-t-[40px] p-8 pb-12 flex flex-col items-center gap-8 shadow-[0_-20px_40px_rgba(0,0,0,0.4)]">
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mb-2" />
        
        <div className="flex items-center gap-2 text-black mb-4">
          <Wallet className="w-6 h-6" />
          <span className="font-bold text-xl">Apple Pay</span>
        </div>

        <div className={`w-full aspect-[1.6/1] ${selectedCard.color} rounded-2xl p-6 flex flex-col justify-between text-white shadow-xl relative overflow-hidden`}>
           <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-16" />
           <div className="flex justify-between items-start">
             <div className="p-2 bg-white/10 rounded-lg"><CreditCard size={24} /></div>
             <span className="text-[10px] uppercase tracking-widest font-bold opacity-60">Nexus Titanium</span>
           </div>
           <div className="flex justify-between items-end">
              <div className="text-xl font-mono">•••• •••• •••• {selectedCard.last4}</div>
              <div className="text-sm font-bold uppercase">{selectedCard.type}</div>
           </div>
        </div>

        <div className="w-full space-y-6">
          {state === 'active' && (
            <div className="text-center space-y-3">
              <div className="flex flex-col items-center gap-1">
                <p className="text-gray-400 text-[10px] uppercase tracking-widest font-black">Transaction Amount</p>
                <div className="text-3xl font-black text-black tracking-tighter opacity-20">Enter after scan</div>
              </div>
              <div className="bg-gray-100 p-4 rounded-3xl flex flex-col items-center gap-2">
                <p className="text-gray-400 text-[10px] uppercase tracking-[0.3em] font-black">Authentication Required</p>
                <div className="text-black font-extrabold text-sm uppercase tracking-tight">Confirm with Biometrics</div>
              </div>
            </div>
          )}

          {state === 'input_amount' && (
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-gray-400 text-[10px] uppercase tracking-widest font-black mb-1">Set Transaction Amount</p>
                <div className="flex items-center justify-center gap-1 text-4xl font-bold text-black">
                  <span>$</span>
                  <input 
                    autoFocus
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-32 bg-transparent outline-none text-center"
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div className="bg-blue-50 p-4 rounded-2xl text-blue-600 text-center text-xs font-bold animate-pulse">
                Click Power Button Once to Confirm Payment
              </div>
            </div>
          )}

          {state === 'paying' && (
            <div className="text-center space-y-4">
               <div className="flex justify-center text-blue-500 animate-spin">
                 <div className="w-12 h-12 border-4 border-current border-t-transparent rounded-full" />
               </div>
               <p className="text-black font-bold text-xl">Processing Transaction...</p>
               <p className="text-gray-400 text-xs">Hold Near Reader</p>
            </div>
          )}

          {state === 'completed' && (
            <div className="text-center space-y-4 py-4">
               <motion.div 
                 initial={{ scale: 0 }} 
                 animate={{ scale: 1 }} 
                 className="flex justify-center text-green-500"
               >
                 <CheckCircle size={80} strokeWidth={1} />
               </motion.div>
               <div>
                  <p className="text-black font-black text-2xl">Payment Successful</p>
                  <p className="text-gray-400 text-sm">Successfully paid ${amount}</p>
               </div>
            </div>
          )}
        </div>

        <button 
          onClick={onClose}
          className="text-gray-400 text-xs font-bold uppercase tracking-widest border border-gray-200 px-6 py-2 rounded-full hover:bg-gray-50 active:scale-95 transition-all"
        >
          Cancel
        </button>
      </div>
    </motion.div>
  );
};

const NexusAI = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }), []);

  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userMessage,
        config: { systemInstruction: "You are Nexus, the AI core of iPhone 17 Pro Max Simulation. You are intelligent, futuristic, and concise." }
      });
      setMessages(prev => [...prev, { role: 'assistant', content: response.text || "Interface error." }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Kernel link failure." }]);
    } finally { setIsLoading(false); }
  };

  return (
    <div className="h-full flex flex-col bg-black/40 backdrop-blur-3xl">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
            <div className="w-20 h-20 glass-panel rounded-full flex items-center justify-center border-blue-500/20">
              <Sparkles size={40} className="text-blue-400 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xl font-light tracking-widest uppercase">Nexus Synthetic Core</h3>
              <p className="text-[10px] opacity-60">Ready for neural synchronization</p>
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-xl ${
              m.role === 'user' ? 'bg-blue-600/40 border border-blue-400/30 text-white' : 'glass-panel text-white/90'
            }`}>
              {m.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="glass-panel rounded-full px-4 py-2 flex gap-1">
              {[1,2,3].map(i => <div key={i} className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: `${i*0.2}s` }} />)}
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>
      <div className="p-4 pb-12 bg-white/5 border-t border-white/10">
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            className="flex-1 bg-white/5 border border-white/10 rounded-full px-5 py-3 text-sm outline-none focus:ring-1 focus:ring-blue-500/50 transition-all text-white" 
            placeholder="Awaiting command..." 
          />
          <button type="submit" disabled={isLoading} className="bg-blue-600/60 w-12 h-12 rounded-full flex items-center justify-center active:scale-95 disabled:opacity-50">
            <Send size={18} className="text-white" />
          </button>
        </form>
      </div>
    </div>
  );
};

// --- Main Application ---

export default function App() {
  const [openAppId, setOpenAppId] = useState<string | null>(null);
  const [time, setTime] = useState(new Date());
  const [diMode, setDiMode] = useState('blank');
  const [isLocked, setIsLocked] = useState(true);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isOff, setIsOff] = useState(false);
  const [protectedApps, setProtectedApps] = useState<Set<string>>(new Set());
  const [isFaceIdSetupOpen, setIsFaceIdSetupOpen] = useState(false);
  const [wallpaperUrl, setWallpaperUrl] = useState('https://images.unsplash.com/photo-1548682138-0402e646279f?auto=format&fit=crop&q=80&w=800&h=1600');
  const [isWallpaperPickerOpen, setIsWallpaperPickerOpen] = useState(false);
  const lastPowerClickTime = React.useRef<number>(0);
  const volTimer = React.useRef<NodeJS.Timeout | null>(null);

  // Core System States
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isNotifCenterOpen, setIsNotifCenterOpen] = useState(false);
  const [securityConfig, setSecurityConfig] = useState({
    passcodeEnabled: false,
    passcode: '123456',
    faceIdEnabled: false,
    touchIdEnabled: false,
    applePayEnabled: false,
    actionButtonMode: 'volume' as 'volume' | 'apple_pay' | 'apple_intelligence' | 'none',
    cards: [] as any[],
    appleIntelligenceEnabled: false,
    appleIntelligenceSetupComplete: false,
    faceIdSetupComplete: false
  });
  const [authOverlayType, setAuthOverlayType] = useState<'faceid' | 'touchid' | 'passcode' | null>(null);
  const [activeNotification, setActiveNotification] = useState<any>(null);
  const [applePayState, setApplePayState] = useState<'off' | 'active' | 'authenticating' | 'authenticated' | 'input_amount' | 'paying' | 'completed'>('off');
  const [applePayAmount, setApplePayAmount] = useState('');
  const [volume, setVolume] = useState(50);
  const [isVolumeActive, setIsVolumeActive] = useState(false);
  const [isSetupPasscodeOpen, setIsSetupPasscodeOpen] = useState(false);
  const [isAppleIntelligenceActive, setIsAppleIntelligenceActive] = useState(false);
  const [isAppleIntelligenceListening, setIsAppleIntelligenceListening] = useState(false);
  const [appleIntelligenceQuery, setAppleIntelligenceQuery] = useState('');
  const [appleIntelligenceResponse, setAppleIntelligenceResponse] = useState('');
  const [isAppleIntelligenceSetupOpen, setIsAppleIntelligenceSetupOpen] = useState(false);
  const longPressTimer = React.useRef<NodeJS.Timeout | null>(null);

  const adjustVolume = (delta: number) => {
    setVolume(prev => {
      const next = Math.max(0, Math.min(100, prev + delta));
      return next;
    });
    setDiMode('volume');
    if (volTimer.current) clearTimeout(volTimer.current);
    volTimer.current = setTimeout(() => {
      setDiMode('blank');
    }, 2000);
  };

  const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }), []);

  // Sync with Python API
  useEffect(() => {
    const initSync = async () => {
      try {
        const secRes = await fetch('/api/security');
        if (secRes.ok) {
          const data = await secRes.json();
          setSecurityConfig(prev => ({ ...prev, ...data }));
        }
        const notifRes = await fetch('/api/notifications');
        if (notifRes.ok) {
           const data = await notifRes.json();
           setNotifications(data);
        }
      } catch (e) { console.error("Sync error", e); }
    };
    initSync();
  }, []);

  const saveSecurity = async (config: any) => {
     try {
       await fetch('/api/security', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify(config)
       });
     } catch (e) { console.error("Save error", e); }
  };

  const addNotification = async (appId: string, title: string, body: string) => {
    const newNotif = { id: Math.random().toString(36).substr(2, 9), appId, title, body, timestamp: Date.now() };
    setNotifications(prev => [newNotif, ...prev]);
    setActiveNotification(newNotif);
    setDiMode('minimal'); // Show in island
    
    try {
      await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newNotif)
      });
    } catch (e) {}

    setTimeout(() => {
      setActiveNotification(null);
      setDiMode('blank');
    }, 5000);
  };

  // Trigger system notification on boot
  // Auto-notification removed per user request

  // Authentication Trigger
  const startAuthentication = () => {
    if (!securityConfig.passcodeEnabled) {
      setIsUnlocked(true);
      setTimeout(() => setIsLocked(false), 500);
      return;
    }

    if (securityConfig.faceIdEnabled) {
      setDiMode('faceid');
      // Full screen overlay is now handled inside DynamicIsland or selectively
    } else if (securityConfig.touchIdEnabled) {
      setDiMode('touchid');
    } else {
      setAuthOverlayType('passcode');
    }
  };

  const startAppleIntelligence = () => {
    if (!securityConfig.appleIntelligenceSetupComplete) {
       setIsAppleIntelligenceSetupOpen(true);
       return;
    }
    setDiMode('apple_intelligence');
    setIsAppleIntelligenceActive(true);
    setIsAppleIntelligenceListening(true);
    setAppleIntelligenceQuery('');
    setAppleIntelligenceResponse('Awaiting neural input...');
  };

  const processAppleIntelligence = async (query: string) => {
    setAppleIntelligenceQuery(query);
    setIsAppleIntelligenceListening(false);
    setAppleIntelligenceResponse('Thinking...');

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: query,
        config: { 
          systemInstruction: "You are Apple Intelligence. Assist the user with their request. Be concise, smart, and helpful. Use a futuristic tone." 
        }
      });
      const text = response.text;
      setAppleIntelligenceResponse(text);
      
      // AI Speech
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.1;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      setAppleIntelligenceResponse("Error connecting to neural core.");
    }

    setTimeout(() => {
      setIsAppleIntelligenceActive(false);
      setDiMode('blank');
    }, 4000);
  };

  const handleAuthSuccess = () => {
    setAuthOverlayType(null);
    if (applePayState === 'active') {
      setApplePayState('input_amount');
      setDiMode('blank');
      return;
    }
    setDiMode('unlocked');
    setIsUnlocked(true);
    setTimeout(() => {
      setIsLocked(false);
      setDiMode('blank');
    }, 1200);
  };

  const triggerApplePay = () => {
    if (securityConfig.applePayEnabled && applePayState === 'off' && !isOff) {
      setApplePayState('active');
      if (securityConfig.faceIdEnabled) {
        setAuthOverlayType('faceid');
        setDiMode('faceid');
      } else if (securityConfig.touchIdEnabled) {
        setAuthOverlayType('touchid');
        setDiMode('touchid');
      } else {
        setApplePayState('input_amount');
      }
      return true;
    }
    return false;
  };

  const togglePower = () => {
    const now = Date.now();
    const diff = now - lastPowerClickTime.current;
    lastPowerClickTime.current = now;

    // Detection for Apple Pay (Double Click)
    if (diff < 400 && diff > 10) {
      if (triggerApplePay()) return;
    }

    // Confirmation for Payment (Single Click)
    if (applePayState === 'input_amount') {
      const val = parseFloat(applePayAmount);
      if (val > 0) {
        setApplePayState('paying');
        const payNotif = { appId: 'phone', title: 'Apple Pay', body: `$${val.toFixed(2)} Pay` };
        setActiveNotification(payNotif);
        setDiMode('applepay');
        
        setTimeout(() => {
          setApplePayState('completed');
          addNotification('phone', 'Payed', `$${val.toFixed(2)} Pay`);
          setTimeout(() => {
             setApplePayState('off');
             setDiMode('blank');
             setActiveNotification(null);
          }, 3000);
        }, 2000);
      }
      return;
    }

    if (!isOff) {
      setIsOff(true);
      setOpenAppId(null);
      setDiMode('blank');
      setIsUnlocked(false);
      setAuthOverlayType(null);
      setApplePayState('off');
    } else {
      setIsOff(false);
      setIsLocked(true);
      setIsUnlocked(false);
      setDiMode('blank');
    }
  };

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const triggerFaceID = (callback?: () => void) => {
    setDiMode('faceid');
    setTimeout(() => {
      setDiMode('unlocked');
      setTimeout(() => {
        setDiMode('blank');
        if (callback) callback();
      }, 1000);
    }, 2000);
  };

  const handleOpenApp = (id: string) => {
    if (protectedApps.has(id)) {
      triggerFaceID(() => setOpenAppId(id));
    } else {
      setOpenAppId(id);
    }
    if (id === 'gemini') setDiMode('minimal');
  };

  const toggleProtection = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setDiMode('faceid');
    setTimeout(() => {
      setDiMode('unlocked');
      setTimeout(() => {
        setDiMode('blank');
        setProtectedApps(prev => {
          const next = new Set(prev);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return next;
        });
      }, 1000);
    }, 2000);
  };

  const getAppIcon = (id: string, size = 32) => {
    switch (id) {
      case 'chrome': return <Chrome size={size} />;
      case 'youtube': return <Youtube size={size} />;
      case 'messages': return <MessageCircle size={size} />;
      case 'photos': return <ImageIcon size={size} />;
      case 'notes': return <StickyNote size={size} />;
      case 'gemini': return <Sparkles size={size} />;
      case 'settings': return <SettingsIcon size={size} />;
      case 'phone': return <Phone size={size} />;
      default: return <LayoutGrid size={size} />;
    }
  };

  return (
    <div className="h-screen w-screen relative immersive-bg flex items-center justify-center overflow-hidden font-sans">
      
      {/* iPhone 17 Pro Max Frame - Scaled Up for better visibility */}
      <div className="relative w-[393px] h-[852px] bg-[#f5f5f7] rounded-[55px] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.8)] p-2 box-content border-[8px] border-gray-800 scale-[0.9] origin-center translate-y-10">
        
        {/* Physical Buttons */}
        <button 
          onClick={() => {
            if (securityConfig.actionButtonMode === 'volume') {
              adjustVolume(5);
            } else if (securityConfig.actionButtonMode === 'apple_pay') {
              setApplePayState('active');
              if (isOff) setIsOff(false);
            } else if (securityConfig.actionButtonMode === 'apple_intelligence') {
              startAppleIntelligence();
            }
          }}
          className="absolute -left-[14px] top-28 w-[6px] h-8 bg-gray-700 rounded-l-lg border-l border-white/10 cursor-pointer active:translate-x-[1px] transition-transform z-[100]"
          aria-label="Action Button"
        />
        <button 
          onClick={() => adjustVolume(5)}
          className="absolute -left-[14px] top-40 w-[6px] h-14 bg-gray-700 rounded-l-lg border-l border-white/10 cursor-pointer active:translate-x-[1px] transition-transform z-[100]" 
        /> {/* Vol Up */}
        <button 
          onClick={() => adjustVolume(-5)}
          className="absolute -left-[14px] top-60 w-[6px] h-14 bg-gray-700 rounded-l-lg border-l border-white/10 cursor-pointer active:translate-x-[1px] transition-transform z-[100]" 
        /> {/* Vol Down */}
        
        <button 
          onMouseDown={() => {
            longPressTimer.current = setTimeout(startAppleIntelligence, 800);
          }}
          onMouseUp={() => {
            if (longPressTimer.current) {
              clearTimeout(longPressTimer.current);
              longPressTimer.current = null;
              togglePower();
            }
          }}
          onMouseLeave={() => {
            if (longPressTimer.current) {
               clearTimeout(longPressTimer.current);
               longPressTimer.current = null;
            }
          }}
          className="absolute -right-[14px] top-52 w-[6px] h-24 bg-gray-800 rounded-r-lg border-r border-white/10 cursor-pointer active:translate-x-[-1px] transition-transform z-[100]"
          aria-label="Power Button"
        />

        {/* Screen Content */}
        <div className="relative w-full h-full bg-black rounded-[48px] overflow-hidden select-none">
          
          {/* Apple Intelligence Desktop Glow */}
          <AnimatePresence>
            {isAppleIntelligenceActive && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-x-0 bottom-0 top-0 pointer-events-none z-[2100] flex items-end justify-center pb-20 overflow-hidden"
              >
                 <motion.div 
                   animate={{ 
                     scale: [1, 1.2, 0.9, 1.1, 1],
                     opacity: [0.3, 0.6, 0.4, 0.5, 0.3]
                   }}
                   transition={{ repeat: Infinity, duration: 4 }}
                   className="w-[600px] h-[300px] bg-gradient-to-t from-blue-500 via-purple-600 to-transparent blur-[100px] opacity-30 rounded-full translate-y-1/2"
                 />
                 
                 {/* Neural Visualizer Orb */}
                 <motion.div 
                   initial={{ y: 100, opacity: 0 }}
                   animate={{ y: 0, opacity: 1 }}
                   exit={{ y: 100, opacity: 0 }}
                   className="absolute bottom-10 w-[85%] bg-white/5 backdrop-blur-3xl rounded-[32px] border border-white/10 flex flex-col p-4 shadow-2xl pointer-events-auto"
                 >
                    <div className="flex items-center gap-4 px-2">
                      <div className="flex gap-1 items-end h-6">
                         {[1,2,3,4,5].map(i => (
                           <motion.div 
                             key={i}
                             animate={{ height: isAppleIntelligenceListening ? [8, 24, 6, 18, 8] : 8 }}
                             transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.1 }}
                             className="w-1 bg-gradient-to-t from-blue-400 via-indigo-500 to-purple-400 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                           />
                         ))}
                      </div>
                      
                      {isAppleIntelligenceListening ? (
                        <div className="flex-1">
                          <input 
                            autoFocus
                            placeholder="Type to Nexus Intelligence..."
                            className="bg-transparent border-0 text-white text-sm outline-none w-full placeholder:text-white/20"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                processAppleIntelligence(e.currentTarget.value);
                                e.currentTarget.value = '';
                              }
                            }}
                          />
                        </div>
                      ) : (
                        <div className="flex-1 text-sm font-medium text-white/90">
                           {appleIntelligenceResponse && (
                             <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}>
                               {appleIntelligenceResponse}
                             </motion.div>
                           )}
                        </div>
                      )}

                      <button 
                         onClick={() => {
                           setIsAppleIntelligenceActive(false);
                           setDiMode('blank');
                         }}
                         className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                      >
                         <X size={14} className="text-white/40" />
                      </button>
                    </div>
                 </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Wallpapers Background */}
          <div className="absolute inset-0 bg-cover bg-center transition-transform duration-1000" style={{ backgroundImage: `url("${wallpaperUrl}")` }}>
            <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/60" />
          </div>

          {/* Status Bar */}
          <div 
            onMouseDown={() => setIsNotifCenterOpen(true)}
            className={`absolute top-0 w-full h-11 flex items-center justify-between px-8 z-[500] text-[13px] font-semibold cursor-ns-resize transition-all duration-300 ${openAppId ? 'bg-white text-black' : 'text-white'}`}
          >
            <div className="flex-1">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
            
            <div className="flex-1 flex justify-center">
              <AnimatePresence>
                {isLocked && !isUnlocked && (
                  <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ y: -20, opacity: 0 }}>
                    <Lock size={14} className={openAppId ? 'text-black/80' : 'text-white/80'} />
                  </motion.div>
                )}
                {isLocked && isUnlocked && (
                  <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1.2, opacity: 1 }}>
                    <Unlock size={14} className="text-green-400" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex-1 flex justify-end gap-1.5 items-center">
              <Wifi size={14} />
              <Battery size={20} className="rotate-0" />
            </div>
          </div>

          {/* Dynamic Island */}
          <DynamicIsland mode={diMode} setMode={setDiMode} notification={activeNotification} volume={volume} />

          {/* Notification Center */}
          <NotificationCenter 
            isOpen={isNotifCenterOpen} 
            notifications={notifications}
            onClose={() => setIsNotifCenterOpen(false)}
            onClear={() => setNotifications([])}
          />
          
          {/* Auth Overlays */}
          {authOverlayType && (
            <SecurityAuthOverlay 
              type={authOverlayType}
              onAuth={(success) => success ? handleAuthSuccess() : setAuthOverlayType('passcode')}
              onCancel={() => setAuthOverlayType(null)}
            />
          )}

          {/* Lock Screen Layer */}
          <AnimatePresence>
            {isLocked && (
              <motion.div
                initial={{ opacity: 1 }}
                exit={{ y: -852, transition: { duration: 0.7, ease: [0.32, 0.72, 0, 1] } }}
                drag="y"
                dragConstraints={{ top: -852, bottom: 0 }}
                dragElastic={0.2}
                onDragEnd={(_, info) => {
                  if (info.offset.y < -80 || info.velocity.y < -400) {
                    startAuthentication();
                  }
                }}
                className="absolute inset-0 z-[5000] bg-black flex flex-col items-center touch-none overflow-hidden active:cursor-grabbing"
              >
                {/* Lock Screen Wallpaper */}
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700" 
                  style={{ backgroundImage: `url("${wallpaperUrl}")` }}
                >
                  <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />
                </div>

                <div className="relative z-10 w-full h-full flex flex-col items-center py-2">
                  <div className="mt-0 text-[10px] text-white/60 flex items-center gap-1 font-bold">
                     <Lock size={10} /> Nexus Face ID
                  </div>

                  <div className="mt-20 text-center space-y-4">
                    <motion.h1 
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="text-7xl font-light tracking-tight text-white mb-2"
                    >
                      {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                    </motion.h1>
                    <motion.p 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.2 }}
                      className="text-lg font-medium text-white/90"
                    >
                      {time.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
                    </motion.p>
                  </div>

                {/* Authentication Helper Prompt */}
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ repeat: Infinity, duration: 3 }}
                  className="absolute bottom-12 flex flex-col items-center gap-4 text-white/60"
                >
                  <ChevronUp size={24} className="mb-[-10px]" />
                  <span className="text-[10px] uppercase font-black tracking-[0.3em]">Swipe up to open</span>
                  <div className="w-32 h-1.5 bg-white/20 rounded-full mt-4" />
                </motion.div>

                {/* Apple Card during authenticate */}
                <AnimatePresence>
                  {diMode === 'faceid' && (
                    <motion.div 
                      key="apple-card"
                      initial={{ scale: 0.6, opacity: 0, y: 100 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      exit={{ scale: 0.6, opacity: 0, y: 100 }}
                      className="absolute top-44 w-[320px] h-48 rounded-2xl p-6 shadow-2xl flex flex-col justify-between overflow-hidden"
                      style={{ background: 'linear-gradient(135deg, #fceabb 0%, #f8b500 50%, #fceabb 100%)' }}
                    >
                      <div className="flex justify-between items-start">
                        <User size={32} className="text-black/60" />
                        <div className="w-10 h-10 rounded-full border-2 border-black/10" />
                      </div>
                      <div className="text-black font-medium tracking-widest text-lg">Apple Card</div>
                      <div className="flex justify-between items-end">
                        <div className="text-black/40 text-[10px]">PREMIUM SELECT</div>
                        <div className="w-12 h-12 rounded-full border-2 border-black/20" />
                      </div>
                      <div className="absolute top-0 left-0 w-full h-full bg-white/10 pointer-events-none" />
                    </motion.div>
                  )}
                </AnimatePresence>


                <div className="mt-auto mb-16 flex flex-col items-center gap-2">
                   <motion.div 
                     animate={{ y: [0, -10, 0] }}
                     transition={{ repeat: Infinity, duration: 2 }}
                     className="text-white/40"
                   >
                     <ChevronLeft className="rotate-90" size={24} />
                   </motion.div>
                   <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/60">Swipe up to unlock</span>
                </div>
              </div>
            </motion.div>
          )}
          </AnimatePresence>

          {/* Apple Pay Overlay */}
          <AnimatePresence>
            {applePayState !== 'off' && (
              <ApplePayOverlay 
                state={applePayState}
                amount={applePayAmount}
                setAmount={setApplePayAmount}
                onClose={() => setApplePayState('off')}
                cards={securityConfig.cards}
                onAuthComplete={handleAuthSuccess}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {isAppleIntelligenceSetupOpen && (
              <AppleIntelligenceSetupOverlay 
                onComplete={() => {
                  const next = { ...securityConfig, appleIntelligenceSetupComplete: true, appleIntelligenceEnabled: true };
                  setSecurityConfig(next);
                  saveSecurity(next);
                  setIsAppleIntelligenceSetupOpen(false);
                }}
                onCancel={() => setIsAppleIntelligenceSetupOpen(false)}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {isFaceIdSetupOpen && (
              <FaceIDSetupOverlay 
                onComplete={() => {
                  const next = { ...securityConfig, faceIdSetupComplete: true, faceIdEnabled: true };
                  setSecurityConfig(next);
                  saveSecurity(next);
                  setIsFaceIdSetupOpen(false);
                }}
                onCancel={() => setIsFaceIdSetupOpen(false)}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {isWallpaperPickerOpen && (
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                className="absolute inset-0 z-[30000] bg-[#f2f2f7] flex flex-col pt-16 text-black"
              >
                <div className="px-6 flex items-center justify-between mb-8">
                  <button onClick={() => setIsWallpaperPickerOpen(false)} className="flex items-center gap-1 text-blue-600 font-medium">
                    <ChevronLeft size={20} />
                    <span>Settings</span>
                  </button>
                  <h2 className="text-lg font-bold">Wallpaper</h2>
                  <div className="w-10" />
                </div>

                <div className="flex-1 overflow-y-auto px-6 pb-20">
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { name: 'Lake Tahoe', url: 'https://images.unsplash.com/photo-1548682138-0402e646279f?auto=format&fit=crop&q=80&w=800&h=1600' },
                      { name: 'Earth', url: 'https://images.unsplash.com/photo-1614730321146-b6fa6a46bac4?auto=format&fit=crop&q=80&w=800&h=1600' },
                      { name: 'Mountain Mist', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=800&h=1600' },
                      { name: 'Floral Red', url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=800&h=1600' },
                      { name: 'Aurora', url: 'https://images.unsplash.com/photo-1531306728370-e2ebd9d7bb99?auto=format&fit=crop&q=80&w=800&h=1600' },
                      { name: 'Abstract Blue', url: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=800&h=1600' }
                    ].map((wp) => (
                      <button 
                        key={wp.url}
                        onClick={() => {
                          setWallpaperUrl(wp.url);
                          setIsWallpaperPickerOpen(false);
                        }}
                        className={`group relative flex flex-col gap-2 transition-all active:scale-95`}
                      >
                        <div className={`aspect-[9/16] w-full rounded-2xl bg-cover bg-center shadow-lg border-2 ${wallpaperUrl === wp.url ? 'border-blue-500 scale-[1.02]' : 'border-black/5 hover:border-black/20'}`} style={{ backgroundImage: `url(${wp.url})` }}>
                           {wallpaperUrl === wp.url && (
                             <div className="absolute top-2 right-2 bg-blue-500 rounded-full p-1 text-white shadow-xl">
                               <CheckCircle size={14} />
                             </div>
                           )}
                        </div>
                        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-tighter text-center">{wp.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Home Screen */}
          <div className="absolute inset-0 pt-28 pb-24 px-6 flex flex-col">
            <div className="grid grid-cols-4 gap-y-7 gap-x-5">
              {Object.values(APPS).map((app) => (
                <button 
                  key={app.id} 
                  onClick={() => handleOpenApp(app.id)}
                  onContextMenu={(e) => toggleProtection(e, app.id)}
                  className="flex flex-col items-center gap-1.5 group active:scale-90 transition-transform"
                >
                  <div className={`w-[68px] h-[68px] rounded-[18px] ${app.color} flex items-center justify-center shadow-lg relative`}>
                    <div className="text-white/90">{getAppIcon(app.id)}</div>
                    {protectedApps.has(app.id) && (
                      <div className="absolute -top-1 -left-1 bg-blue-500 rounded-full p-1 border-2 border-black">
                        <Lock size={10} className="text-white" />
                      </div>
                    )}
                    {app.badge && (
                      <div className="absolute -top-1 -right-1 bg-red-500 border-2 border-black rounded-full px-1.5 py-0.5 text-[10px] font-bold text-white min-w-[20px]">
                        {app.badge}
                      </div>
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-white/90 drop-shadow-md">{app.name}</span>
                </button>
              ))}
            </div>

            {/* Pagination Dots */}
            <div className="mt-auto mb-4 flex justify-center gap-2">
              <div className="w-1.5 h-1.5 bg-white rounded-full shadow-sm" />
              <div className="w-1.5 h-1.5 bg-white/30 rounded-full" />
            </div>
          </div>

          {/* Bottom Dock */}
          <div className="absolute bottom-5 left-6 right-6 h-24 glass-panel bg-white/10 rounded-[35px] border-white/5 flex items-center justify-around px-4 shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
            {['phone', 'messages', 'chrome', 'photos'].map(id => (
              <button 
                key={id} 
                onClick={() => handleOpenApp(id)}
                className="w-14 h-14 rounded-[16px] flex items-center justify-center transition-transform active:scale-90"
              >
                {APPS[id] && (
                  <div className={`w-full h-full rounded-[16px] ${APPS[id].color} flex items-center justify-center text-white/90 shadow-sm`}>
                    {getAppIcon(id, 28)}
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* App Overlays */}
          <AnimatePresence>
            {openAppId && (
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 300, mass: 0.8 }}
                drag="y"
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={0.1}
                onDragEnd={(_, info) => {
                  if (info.offset.y < -150 || info.velocity.y < -500) {
                    setOpenAppId(null);
                  }
                }}
                className="absolute inset-0 z-[2000] bg-white rounded-[48px] overflow-hidden touch-none"
              >
                {/* App Header / Handle (Kept for accessibility) */}
                <div className="absolute top-0 w-full h-11 flex items-center px-6 z-[100] text-blue-500">
                  <button onClick={() => setOpenAppId(null)} className="flex items-center gap-1 opacity-20 hover:opacity-100 transition-opacity">
                    <ChevronLeft size={20} strokeWidth={3} />
                    <span className="font-semibold">Home</span>
                  </button>
                </div>

                <div className="w-full h-full pt-11 relative">
                  {openAppId === 'chrome' && <ChromeApp />}
                  {openAppId === 'youtube' && <YoutubeApp volume={volume} />}
                  {openAppId === 'gemini' && <NexusAI />}
                  {openAppId === 'settings' && (
                    <div className="h-full bg-[#f2f2f7] flex flex-col text-black">
                      <div className="p-8 pb-4">
                        <h2 className="text-3xl font-bold">Settings</h2>
                      </div>
                      
                      <div className="flex-1 overflow-y-auto px-6 space-y-6 pb-12">
                         {/* Wallpaper Section */}
                         <section className="bg-white rounded-2xl overflow-hidden border border-black/5 shadow-sm">
                            <div className="p-4 border-b border-black/5 flex items-center justify-between">
                               <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white"><ImageIcon size={18} /></div>
                                 <span className="font-medium">Wallpaper</span>
                               </div>
                            </div>
                            <button 
                              onClick={() => setIsWallpaperPickerOpen(true)}
                              className="w-full p-4 flex items-center justify-between hover:bg-gray-50 active:bg-gray-100 transition-colors"
                            >
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-16 rounded-lg bg-cover bg-center border border-black/5 flex-shrink-0" style={{ backgroundImage: `url(${wallpaperUrl})` }} />
                                <div className="text-left">
                                  <p className="text-sm font-semibold">Change Wallpaper</p>
                                  <p className="text-xs text-gray-400">Lake Tahoe, Earth, & more</p>
                                </div>
                              </div>
                              <ChevronLeft className="rotate-180 opacity-20" size={16} />
                            </button>
                         </section>

                         {/* Apple Intelligence Section */}
                         <section className="bg-white rounded-2xl overflow-hidden border border-black/5 shadow-sm">
                            <div className="p-4 border-b border-black/5 flex items-center justify-between">
                               <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white"><Sparkles size={18} /></div>
                                 <span className="font-medium">Apple Intelligence</span>
                               </div>
                            </div>

                            {!securityConfig.appleIntelligenceSetupComplete ? (
                              <button 
                                onClick={() => setIsAppleIntelligenceSetupOpen(true)}
                                className="w-full p-4 flex items-center justify-between hover:bg-gray-50 active:bg-gray-100 transition-colors"
                              >
                                <span className="text-sm font-bold text-blue-600">Set Up Apple Intelligence</span>
                                <ChevronLeft className="rotate-180 opacity-20" size={16} />
                              </button>
                            ) : (
                              <div className="p-4 flex items-center justify-between">
                                <span className="text-sm font-medium">Apple Intelligence Enabled</span>
                                <button 
                                  onClick={() => {
                                    const next = { ...securityConfig, appleIntelligenceEnabled: !securityConfig.appleIntelligenceEnabled };
                                    setSecurityConfig(next);
                                    saveSecurity(next);
                                  }}
                                  className={`w-12 h-6 rounded-full transition-colors relative ${securityConfig.appleIntelligenceEnabled ? 'bg-green-500' : 'bg-gray-200'}`}
                                >
                                  <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${securityConfig.appleIntelligenceEnabled ? 'translate-x-6' : ''}`} />
                                </button>
                              </div>
                            )}
                         </section>

                         {/* Biometrics & Security Section */}
                         <section className="bg-white rounded-2xl overflow-hidden border border-black/5 shadow-sm">
                            <div className="p-4 border-b border-black/5 flex items-center justify-between">
                               <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white"><Lock size={18} /></div>
                                 <span className="font-medium">Face ID & Passcode</span>
                               </div>
                            </div>

                            <div className="p-4 flex items-center justify-between border-b border-black/5">
                               <span className="text-sm font-medium">Turn Passcode On</span>
                               <button 
                                 onClick={() => {
                                   if (!securityConfig.passcodeEnabled) {
                                     setIsSetupPasscodeOpen(true);
                                   } else {
                                     const next = { ...securityConfig, passcodeEnabled: false };
                                     setSecurityConfig(next);
                                     saveSecurity(next);
                                   }
                                 }}
                                 className={`w-12 h-6 rounded-full transition-colors relative ${securityConfig.passcodeEnabled ? 'bg-green-500' : 'bg-gray-200'}`}
                               >
                                 <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${securityConfig.passcodeEnabled ? 'translate-x-6' : ''}`} />
                               </button>
                            </div>

                            {securityConfig.passcodeEnabled && (
                              <>
                                <div className="p-4 flex items-center justify-between border-b border-black/5">
                                   <div className="flex flex-col">
                                     <span className="text-sm font-medium">Face ID</span>
                                     {!securityConfig.faceIdSetupComplete && (
                                       <span className="text-[10px] text-blue-500 font-bold">Setup Required</span>
                                     )}
                                   </div>
                                   <div className="flex items-center gap-2">
                                     {!securityConfig.faceIdSetupComplete ? (
                                       <button 
                                         onClick={() => setIsFaceIdSetupOpen(true)}
                                         className="text-[10px] bg-blue-500 text-white px-3 py-1 rounded-full font-bold active:scale-95 transition-transform"
                                       >
                                         Set Up
                                       </button>
                                     ) : (
                                       <button 
                                         onClick={() => {
                                           const next = { ...securityConfig, faceIdEnabled: !securityConfig.faceIdEnabled, touchIdEnabled: false };
                                           setSecurityConfig(next);
                                           saveSecurity(next);
                                         }}
                                         className={`w-12 h-6 rounded-full transition-colors relative ${securityConfig.faceIdEnabled ? 'bg-green-500' : 'bg-gray-200'}`}
                                       >
                                         <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${securityConfig.faceIdEnabled ? 'translate-x-6' : ''}`} />
                                       </button>
                                     )}
                                   </div>
                                </div>

                                <div className="p-4 flex items-center justify-between">
                                   <span className="text-sm font-medium">Touch ID</span>
                                   <button 
                                     onClick={() => {
                                       const next = { ...securityConfig, touchIdEnabled: !securityConfig.touchIdEnabled, faceIdEnabled: false };
                                       setSecurityConfig(next);
                                       saveSecurity(next);
                                     }}
                                     className={`w-12 h-6 rounded-full transition-colors relative ${securityConfig.touchIdEnabled ? 'bg-green-500' : 'bg-gray-200'}`}
                                   >
                                     <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${securityConfig.touchIdEnabled ? 'translate-x-6' : ''}`} />
                                   </button>
                                </div>
                              </>
                            )}
                         </section>

                          <p className="px-2 text-[10px] text-gray-400 uppercase tracking-widest font-bold">
                            {securityConfig.passcodeEnabled ? "Neural synchronization active" : "Enable passcode to set biometric keys"}
                          </p>

                          <section className="bg-white rounded-2xl overflow-hidden border border-black/5 shadow-sm">
                             <div className="p-4 border-b border-black/5 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-gray-600 flex items-center justify-center text-white"><SettingsIcon size={18} /></div>
                                  <span className="font-medium">Action Button</span>
                                </div>
                             </div>

                             {(['volume', 'apple_pay', 'apple_intelligence', 'none'] as const).map((mode) => (
                               <button 
                                 key={mode}
                                 onClick={() => {
                                   const next = { ...securityConfig, actionButtonMode: mode };
                                   setSecurityConfig(next);
                                   saveSecurity(next);
                                 }}
                                 className="w-full p-4 flex items-center justify-between border-b border-black/5 last:border-0 hover:bg-gray-50 transition-colors"
                               >
                                  <span className="text-sm font-medium capitalize">
                                    {mode === 'apple_pay' ? 'Apple Pay' : mode === 'apple_intelligence' ? 'Intelligence' : mode === 'none' ? 'No Action' : mode}
                                  </span>
                                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${securityConfig.actionButtonMode === mode ? 'border-blue-500' : 'border-gray-200'}`}>
                                    {securityConfig.actionButtonMode === mode && <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />}
                                  </div>
                               </button>
                             ))}
                          </section>

                          <section className="bg-white rounded-2xl overflow-hidden border border-black/5 shadow-sm">
                             <div className="p-4 border-b border-black/5 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center text-white"><Wallet size={18} /></div>
                                  <span className="font-medium">Wallet & Apple Pay</span>
                                </div>
                             </div>

                             <div className="p-4 flex items-center justify-between border-b border-black/5">
                                <span className="text-sm font-medium">Apple Pay</span>
                                <button 
                                  onClick={() => {
                                    const next = { ...securityConfig, applePayEnabled: !securityConfig.applePayEnabled };
                                    setSecurityConfig(next);
                                    saveSecurity(next);
                                  }}
                                  className={`w-12 h-6 rounded-full transition-colors relative ${securityConfig.applePayEnabled ? 'bg-green-500' : 'bg-gray-200'}`}
                                >
                                  <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${securityConfig.applePayEnabled ? 'translate-x-6' : ''}`} />
                                </button>
                             </div>

                             {securityConfig.applePayEnabled && (
                               <div className="p-4 space-y-4">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[11px] text-gray-400 font-bold uppercase">Stored Cards</span>
                                    <button 
                                      onClick={() => {
                                        const el = document.getElementById('add-card-form');
                                        if (el) el.classList.toggle('hidden');
                                      }}
                                      className="text-blue-500 text-[10px] font-bold uppercase transition-all active:scale-95"
                                    >
                                      + Add Card
                                    </button>
                                  </div>

                                  <div id="add-card-form" className="hidden p-4 bg-gray-50 rounded-2xl border border-black/5 space-y-3">
                                     <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Card Setup</h3>
                                     <input id="card-holder" placeholder="Cardholder Name" className="w-full bg-white border border-black/5 rounded-xl px-4 py-2 text-xs outline-none" />
                                     <input id="card-number" placeholder="Card Number (16 digits)" className="w-full bg-white border border-black/5 rounded-xl px-4 py-2 text-xs outline-none" />
                                     <div className="flex gap-2">
                                       <input id="card-expiry" placeholder="MM/YY" className="flex-1 bg-white border border-black/5 rounded-xl px-4 py-2 text-xs outline-none" />
                                       <input id="card-cvv" placeholder="CVV" className="flex-1 bg-white border border-black/5 rounded-xl px-4 py-2 text-xs outline-none" />
                                     </div>
                                     <button 
                                       onClick={() => {
                                         const holder = (document.getElementById('card-holder') as HTMLInputElement).value;
                                         const number = (document.getElementById('card-number') as HTMLInputElement).value;
                                         if (!number || number.length < 16) return;
                                         const type = number.startsWith('4') ? 'visa' : 'mastercard';
                                         const color = type === 'visa' ? 'bg-blue-600' : 'bg-black';
                                         const next = { ...securityConfig, cards: [...securityConfig.cards, { id: Math.random().toString(), type, last4: number.slice(-4), color, holder }] };
                                         setSecurityConfig(next);
                                         saveSecurity(next);
                                         document.getElementById('add-card-form')?.classList.add('hidden');
                                       }}
                                       className="w-full bg-blue-600 text-white py-2 rounded-xl text-xs font-bold"
                                     >
                                       Add Card
                                     </button>
                                  </div>
                                  <div className="space-y-2">
                                    {securityConfig.cards.map((card: any) => (
                                      <div key={card.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border border-black/5">
                                        <div className="flex items-center gap-3">
                                          <div className={`w-10 h-6 rounded ${card.color} flex items-center justify-center text-[8px] text-white font-bold`}>{card.type}</div>
                                          <span className="text-xs font-mono">•••• {card.last4}</span>
                                        </div>
                                        <button 
                                          onClick={() => {
                                            const next = { ...securityConfig, cards: securityConfig.cards.filter((c: any) => c.id !== card.id) };
                                            setSecurityConfig(next);
                                            saveSecurity(next);
                                          }}
                                          className="text-red-500"
                                        >
                                          <Trash2 size={14} />
                                        </button>
                                      </div>
                                    ))}
                                    {securityConfig.cards.length === 0 && <p className="text-[10px] text-gray-400 italic text-center py-2">No cards active</p>}
                                  </div>
                               </div>
                             )}
                          </section>

                        <section className="bg-white rounded-2xl overflow-hidden border border-black/5 shadow-sm">
                           <div className="p-4 flex items-center justify-between border-b border-black/5">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center text-white"><Wifi size={18} /></div>
                                <span className="font-medium">Wi-Fi</span>
                              </div>
                              <span className="text-sm text-gray-400">Home-Network ›</span>
                           </div>
                           <div className="p-4 flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-blue-400 flex items-center justify-center text-white"><Search size={18} /></div>
                                <span className="font-medium">Bluetooth</span>
                              </div>
                              <span className="text-sm text-gray-400">On ›</span>
                           </div>
                        </section>
                      </div>
                    </div>
                  )}
                  {!['chrome', 'youtube', 'gemini', 'settings'].includes(openAppId) && (
                    <div className="h-full flex flex-col items-center justify-center text-white/30 gap-4 bg-gray-900/50 backdrop-blur-3xl">
                       <div className="w-24 h-24 mask-image">{getAppIcon(openAppId, 96)}</div>
                       <span className="text-lg font-light tracking-widest uppercase">{APPS[openAppId].name} Interface Awaited</span>
                       <button onClick={() => setOpenAppId(null)} className="mt-8 px-6 py-2 glass-panel rounded-full text-blue-400 font-bold border-blue-500/20 active:scale-95 transition-all">CLOSE MODULE</button>
                    </div>
                  )}

                  {/* App-level Swipe Indicator */}
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[140px] h-[5px] bg-white/20 rounded-full z-[100]" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Home Indicator - With Long Press for Intelligence */}
          <div 
            className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[140px] h-[5px] bg-white/40 rounded-full z-[3000] cursor-pointer"
            onMouseDown={() => {
              longPressTimer.current = setTimeout(startAppleIntelligence, 600);
            }}
            onMouseUp={() => {
              if (longPressTimer.current) {
                clearTimeout(longPressTimer.current);
                longPressTimer.current = null;
              }
            }}
            onMouseLeave={() => {
              if (longPressTimer.current) {
                clearTimeout(longPressTimer.current);
                longPressTimer.current = null;
              }
            }}
          />

          {/* Passcode Setup Overlay */}
          <AnimatePresence>
            {isSetupPasscodeOpen && (
              <PasscodeSetupOverlay 
                onCancel={() => setIsSetupPasscodeOpen(false)}
                onComplete={(code) => {
                  const next = { ...securityConfig, passcodeEnabled: true, passcode: code };
                  setSecurityConfig(next);
                  saveSecurity(next);
                  setIsSetupPasscodeOpen(false);
                }}
              />
            )}
          </AnimatePresence>

          {/* Screen Off Overlay */}
          <AnimatePresence>
            {isOff && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-[20000] bg-black cursor-pointer"
                onClick={togglePower}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Background Decor */}
      <div className="fixed -top-24 -left-24 w-96 h-96 bg-blue-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="fixed -bottom-24 -right-24 w-96 h-96 bg-purple-500/10 blur-[120px] rounded-full pointer-events-none" />
    </div>
  );
}
