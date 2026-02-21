import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, ShieldAlert, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";

interface LockScreenProps {
  onUnlock: () => void;
}

export function LockScreen({ onUnlock }: LockScreenProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toUpperCase();
    setCode(val);
    setError(false);
    
    console.log("Current input:", val);

    if (val === "JARVIS") {
      console.log("Passcode correct, triggering onUnlock");
      onUnlock();
      return;
    } 
    
    if (val.length >= 6) {
      console.log("Passcode incorrect, triggering error");
      setError(true);
      setTimeout(() => setCode(""), 500);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden">
      {/* Background Tech Elements */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 border border-primary rounded-full animate-spin-slow opacity-30" />
        <div className="absolute top-1/4 left-1/4 w-[22rem] h-[22rem] border border-dashed border-secondary rounded-full animate-reverse-spin opacity-30" />
        <div className="absolute bottom-10 right-10 flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="w-1 h-8 bg-primary animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
          ))}
        </div>
      </div>

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative z-10 flex flex-col items-center gap-8 max-w-md w-full p-8"
      >
        <motion.div
          animate={error ? { x: [-10, 10, -10, 10, 0] } : {}}
          transition={{ duration: 0.4 }}
          className="relative"
        >
          <div className="absolute -inset-4 bg-primary/10 blur-xl rounded-full" />
          <div className={cn(
            "w-32 h-32 rounded-full border-4 flex items-center justify-center backdrop-blur-md bg-black/50 transition-colors duration-300",
            error ? "border-destructive text-destructive shadow-[0_0_30px_rgba(255,0,0,0.5)]" : "border-primary text-primary shadow-[0_0_30px_rgba(0,243,255,0.5)]"
          )}>
            {error ? <ShieldAlert size={64} /> : <Lock size={64} />}
          </div>
        </motion.div>

        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-primary tracking-[0.2em] neon-text">
            SYSTEM LOCKED
          </h1>
          <p className="text-muted-foreground text-sm font-mono tracking-widest">
            ENTER PASSCODE PROTOCOL
          </p>
        </div>

        <div className="relative w-full">
          <input
            ref={inputRef}
            type="text"
            value={code}
            onChange={handleInput}
            autoFocus
            className="w-full bg-transparent border-b-2 border-primary/30 focus:border-primary outline-none text-center text-4xl font-mono tracking-[0.5em] text-white py-2 uppercase placeholder:text-primary/10 transition-all cursor-none"
            placeholder="______"
            maxLength={6}
          />
          <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
        </div>

        {error && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-destructive font-mono text-sm tracking-widest uppercase"
          >
            Access Denied: Invalid Credentials
          </motion.p>
        )}

        <div className="absolute bottom-[-100px] left-1/2 -translate-x-1/2 flex items-center gap-2 text-primary/40 text-xs font-mono">
          <Cpu size={14} />
          <span>SECURE CONNECTION ESTABLISHED</span>
        </div>
      </motion.div>
    </div>
  );
}
