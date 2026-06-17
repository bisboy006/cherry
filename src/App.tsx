import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock } from 'lucide-react';
import TextHeart from './components/TextHeart';
import TextHeartSimple from './components/TextHeartSimple';

const Typewriter = ({ text, delay = 50, onComplete }: { text: string, delay?: number, onComplete?: () => void }) => {
  const [currentText, setCurrentText] = useState("");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index < text.length) {
      const timeout = setTimeout(() => {
        setCurrentText(prev => prev + text[index]);
        setIndex(prev => prev + 1);
      }, delay);
      return () => clearTimeout(timeout);
    } else if (onComplete) {
      onComplete();
    }
  }, [index, text, delay, onComplete]);

  return <span className="font-mono">{currentText}</span>;
};

const consoleLines = [
  { prefix: '[boot]',   text: 'cherry.kernel loaded ── v2.0.4 🍒',         delay: 0,    color: 'text-white/40' },
  { prefix: '[scan]',   text: 'locating encrypted payload...',               delay: 800,  color: 'text-yellow-400/70' },
  { prefix: '[found]',  text: '1 package  ──  type: organic_emotion',        delay: 1600, color: 'text-pink-soft/80' },
  { prefix: '[check]',  text: 'integrity: ████████████ 100%',                delay: 2400, color: 'text-green-400/80' },
  { prefix: '[warn]',   text: 'WARNING: contents may cause heart palpitations', delay: 3200, color: 'text-yellow-300/90' },
  { prefix: '[ready]',  text: 'awaiting decryption key…',                    delay: 4000, color: 'text-pink-deep' },
];

export default function App() {
  const [stage, setStage] = useState<'console' | 'glitch' | 'reveal' | 'simple'>('console');
  const [visibleLines, setVisibleLines] = useState<number[]>([]);
  const [consoleFinished, setConsoleFinished] = useState(false);
  const [glitchText, setGlitchText] = useState('');

  // Stagger console lines
  useEffect(() => {
    if (stage !== 'console') return;
    consoleLines.forEach((line, i) => {
      setTimeout(() => {
        setVisibleLines(prev => [...prev, i]);
        if (i === consoleLines.length - 1) {
          setTimeout(() => setConsoleFinished(true), 600);
        }
      }, line.delay);
    });
  }, [stage]);

  // Glitch transition → simple
  const triggerDecrypt = useCallback(() => {
    if (!consoleFinished) return;
    setStage('simple');
  }, [consoleFinished]);

  return (
    <div
      onClick={stage === 'console' && consoleFinished ? triggerDecrypt : undefined}
      className={`relative min-h-screen w-full flex items-center justify-center bg-[#050505] selection:bg-pink-deep/30 ${stage === 'console' && consoleFinished ? 'cursor-pointer' : ''}`}
    >
      <div className="scanline" />

      <AnimatePresence mode="wait">
        {stage === 'console' && (
          <motion.div
            key="console"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: 'blur(4px)', scale: 1.02 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-2xl p-8 font-mono text-sm md:text-base"
          >
            {/* Terminal header */}
            <div className="flex items-center gap-2 mb-6 pb-3 border-b border-white/5">
              <div className="w-3 h-3 rounded-full bg-red-500/60" />
              <div className="w-3 h-3 rounded-full bg-yellow-400/60" />
              <div className="w-3 h-3 rounded-full bg-green-500/60" />
              <span className="ml-3 text-white/20 text-xs tracking-widest uppercase">cherry.terminal</span>
            </div>

            <div className="space-y-1.5">
              {consoleLines.map((line, i) => (
                visibleLines.includes(i) && (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex gap-3"
                  >
                    <span className="text-white/20 w-16 shrink-0">{line.prefix}</span>
                    <span className={line.color}>{line.text}</span>
                  </motion.div>
                )
              ))}
            </div>

            {consoleFinished && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-8 flex flex-col items-start gap-4"
              >
                <button
                  onClick={(e) => { e.stopPropagation(); triggerDecrypt(); }}
                  className="group flex items-center gap-3 px-6 py-3 border border-pink-deep/40 bg-pink-deep/5 hover:bg-pink-deep/15 text-pink-soft transition-all duration-300"
                >
                  <Lock size={15} className="group-hover:rotate-12 transition-transform duration-300" />
                  <span className="font-mono tracking-widest uppercase text-xs">Decrypt Message</span>
                  <span className="terminal-cursor" />
                </button>
                <p className="text-[10px] text-white/20 animate-pulse tracking-widest">── or click anywhere ──</p>
              </motion.div>
            )}

            {/* Simple mode button — bottom right */}
            {consoleFinished && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setStage('glitch');
                  const chars = '!<>-_\\/[]{}—=+*^?#🍒♥';
                  let frame = 0;
                  const interval = setInterval(() => {
                    setGlitchText(Array.from({ length: 18 }, () => chars[Math.floor(Math.random() * chars.length)]).join(''));
                    frame++;
                    if (frame > 18) { clearInterval(interval); setStage('reveal'); }
                  }, 50);
                }}
                title="simple mode"
                className="fixed bottom-8 right-8 w-8 h-8 rounded-full border border-white/10 bg-white/5 hover:bg-pink-deep/20 hover:border-pink-deep/40 transition-all duration-300 flex items-center justify-center"
              >
                <span className="text-white/30 hover:text-pink-soft text-xs">🍒</span>
              </motion.button>
            )}
          </motion.div>
        )}

        {stage === 'glitch' && (
          <motion.div
            key="glitch"
            className="font-mono text-pink-deep text-2xl tracking-widest glitch-text"
          >
            {glitchText}
          </motion.div>
        )}

        {stage === 'simple' && (
          <motion.div
            key="simple"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="relative w-full h-screen flex items-center justify-center overflow-hidden"
          >
            <TextHeartSimple />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
              className="z-20"
            >
              <motion.button
                onClick={(e) => {
                  e.stopPropagation();
                  setStage('console');
                  setVisibleLines([]);
                  setConsoleFinished(false);
                }}
                className="text-white/20 hover:text-white/60 transition-colors uppercase text-[10px] tracking-widest font-mono"
              >
                Re-encrypt
              </motion.button>
            </motion.div>
          </motion.div>
        )}

        {stage === 'reveal' && (
          <motion.div
            key="reveal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="relative w-full h-screen flex items-center justify-center overflow-hidden"
          >
            <TextHeart />

            {/* Cherry rain */}
            <div className="cherry-rain pointer-events-none absolute inset-0 overflow-hidden">
              {Array.from({ length: 12 }).map((_, i) => (
                <span
                  key={i}
                  className="cherry-drop absolute text-lg select-none"
                  style={{
                    left: `${(i * 8.3) + Math.random() * 5}%`,
                    animationDelay: `${i * 0.3 + Math.random()}s`,
                    animationDuration: `${3 + Math.random() * 3}s`,
                  }}
                >🍒</span>
              ))}
            </div>

            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 2.5, duration: 1.2 }}
              className="z-20 text-center"
            >
              <div className="mb-8" />
              <motion.button
                onClick={(e) => {
                  e.stopPropagation();
                  setStage('console');
                  setVisibleLines([]);
                  setConsoleFinished(false);
                }}
                className="text-white/20 hover:text-white/60 transition-colors uppercase text-[10px] tracking-widest font-mono"
              >
                Re-encrypt
              </motion.button>
            </motion.div>

            {/* Corner labels */}
            <div className="absolute top-8 left-8 text-[10px] font-mono text-white/10 uppercase tracking-widest space-y-1">
              <div>ln: 420</div>
              <div>id: 0xCHERRY</div>
              <div>type: organic_emotion</div>
            </div>
            <div className="absolute bottom-8 right-8 text-[10px] font-mono text-white/10 uppercase tracking-widest">
              heart_reveal // success 🍒
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}