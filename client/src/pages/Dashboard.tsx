import { useState, useEffect } from "react";
import { useStats } from "@/hooks/use-stats";
import { LockScreen } from "@/components/LockScreen";
import { JarvisPanel } from "@/components/JarvisPanel";
import { ChecklistModal } from "@/components/ChecklistModal";
import { motion } from "framer-motion";
import { Calendar, User, ShieldCheck, Trophy, AlertTriangle } from "lucide-react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const TOTAL_DAYS = 42;

export default function Dashboard() {
  const [locked, setLocked] = useState(true);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const { data: stats, isLoading } = useStats();
  
  // Calculate aggregate stats
  const completedDays = stats?.filter(s => s.efficiency === 100).length || 0;
  const currentDay = Math.min((stats?.length || 0) + 1, TOTAL_DAYS);
  const averageEfficiency = stats?.length 
    ? Math.round(stats.reduce((acc, curr) => acc + (curr.efficiency || 0), 0) / stats.length) 
    : 0;

  const handleUnlock = () => {
    console.log("handleUnlock called in Dashboard");
    setLocked(false);
  };

  // Simplified greeting logic to prevent issues
  useEffect(() => {
    if (!locked) {
      console.log("System unlocked, starting greeting...");
      const utter = new SpeechSynthesisUtterance("Welcome back, Commander Suji Sir. Systems are online.");
      utter.pitch = 0.9;
      utter.rate = 1.0;
      window.speechSynthesis.speak(utter);
    }
  }, [locked]);

  if (locked) return <LockScreen onUnlock={handleUnlock} />;

  // Generate grid items
  const gridItems = Array.from({ length: TOTAL_DAYS }, (_, i) => {
    const dayNum = i + 1;
    const stat = stats?.find(s => s.day === dayNum);
    return { dayNum, stat };
  });

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col gap-6 relative">
      <div className="scanline" />
      
      {/* HEADER */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-primary/20 pb-4">
        <div>
          <h1 className="text-3xl md:text-5xl font-black text-white neon-text mb-2">
            JEE MAINS <span className="text-primary">MISSION CONTROL</span>
          </h1>
          <div className="flex items-center gap-4 text-muted-foreground font-mono text-sm">
            <span className="flex items-center gap-1"><Calendar size={14}/> {format(new Date(), "EEEE, do MMMM yyyy")}</span>
            <span className="text-primary/50">|</span>
            <span className="flex items-center gap-1 text-primary"><ShieldCheck size={14}/> SYSTEM SECURE</span>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-xs text-muted-foreground font-mono">COMMANDER</p>
            <p className="text-xl font-bold tracking-widest">SUJI SIR</p>
          </div>
          <div className="w-12 h-12 rounded-full border-2 border-primary bg-primary/10 flex items-center justify-center">
            <User className="text-primary" />
          </div>
        </div>
      </header>

      {/* MAIN CONTENT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-0">
        
        {/* LEFT COLUMN: STATS & TRACKER */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Top Metric Cards */}
          <div className="grid grid-cols-3 gap-4 h-32">
            {[
              { label: "MISSION PROGRESS", value: `${completedDays}/${TOTAL_DAYS}`, sub: "DAYS COMPLETE", color: "text-primary" },
              { label: "CURRENT DAY", value: `DAY ${currentDay}`, sub: "ACTIVE PHASE", color: "text-secondary" },
              { label: "AVG EFFICIENCY", value: `${averageEfficiency}%`, sub: "PERFORMANCE", color: "text-accent" }
            ].map((metric, i) => (
              <motion.div 
                key={i}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.1 }}
                className="hud-panel p-4 flex flex-col justify-center items-center hover:bg-white/5 transition-colors"
              >
                <h3 className="text-[10px] md:text-xs font-mono text-muted-foreground mb-1">{metric.label}</h3>
                <p className={cn("text-2xl md:text-4xl font-bold neon-text", metric.color)}>{metric.value}</p>
                <p className="text-[10px] text-primary/40 font-mono mt-1 tracking-widest">{metric.sub}</p>
              </motion.div>
            ))}
          </div>

          {/* Grid Tracker */}
          <div className="hud-panel flex-1 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-primary tracking-widest flex items-center gap-2">
                <Trophy size={20} /> 42-DAY PROTOCOL MAP
              </h2>
              <div className="flex gap-4 text-xs font-mono">
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-primary rounded-sm shadow-[0_0_8px_cyan]" /> COMPLETE</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-muted border border-muted-foreground/30 rounded-sm" /> PENDING</div>
              </div>
            </div>

            {isLoading ? (
              <div className="h-full flex items-center justify-center text-primary animate-pulse">
                INITIALIZING MAP DATA...
              </div>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-7 gap-3 md:gap-4">
                {gridItems.map((item, idx) => {
                  const efficiency = item.stat?.efficiency || 0;
                  const isComplete = efficiency === 100;
                  const isActive = item.dayNum === currentDay;
                  
                  return (
                    <motion.button
                      key={item.dayNum}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: idx * 0.01 }}
                      whileHover={{ scale: 1.05, zIndex: 10 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedDay(item.dayNum)}
                      className={cn(
                        "aspect-square rounded-md relative flex flex-col items-center justify-center border transition-all duration-150 group",
                        isComplete ? "bg-primary/20 border-primary shadow-[0_0_10px_rgba(0,243,255,0.3)]" : 
                        isActive ? "bg-secondary/20 border-secondary shadow-[0_0_15px_rgba(59,130,246,0.4)] animate-pulse-slow" :
                        "bg-black/40 border-primary/10 hover:border-primary/50"
                      )}
                    >
                      <span className={cn(
                        "text-lg md:text-2xl font-bold font-rajdhani",
                        isComplete ? "text-primary neon-text" : isActive ? "text-secondary" : "text-muted-foreground"
                      )}>
                        {item.dayNum}
                      </span>
                      
                      {/* Circular Progress (Mini) */}
                      <div className="absolute bottom-1 w-full px-2">
                         <div className="h-1 w-full bg-black/50 rounded-full overflow-hidden">
                           <div 
                             className={cn("h-full transition-all duration-500", isComplete ? "bg-primary" : "bg-primary/40")} 
                             style={{ width: `${efficiency}%` }} 
                           />
                         </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: JARVIS & TOOLS */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <JarvisPanel />
          
          <div className="hud-panel p-4 flex-1 min-h-[150px] flex flex-col justify-center gap-4">
             <h3 className="text-sm font-orbitron text-primary/70 mb-2">SYSTEM COMMANDS</h3>
             <div className="grid grid-cols-1 gap-2">
                <button 
                  onClick={() => window.print()} 
                  className="w-full py-3 px-4 bg-primary/5 border border-primary/30 rounded text-primary hover:bg-primary/20 active:scale-95 transition-all font-mono text-sm uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  <FileTextIcon /> EXPORT PDF REPORT
                </button>
             </div>
             
             <div className="mt-4 p-3 bg-red-950/20 border border-red-500/30 rounded">
                <h4 className="text-red-400 text-xs font-bold mb-1 flex items-center gap-1">
                  <AlertTriangle size={12}/> WEAK ZONES DETECTED
                </h4>
                <p className="text-xs text-red-300/70 font-mono">
                  Analysis indicates lower efficiency in Thermodynamics & Calculus. Recommendation: Review Day 14 notes.
                </p>
             </div>
          </div>
        </div>
      </div>

      <ChecklistModal 
        day={selectedDay || 1} 
        open={!!selectedDay} 
        onOpenChange={(o) => !o && setSelectedDay(null)}
        data={gridItems.find(i => i.dayNum === selectedDay)?.stat}
      />
    </div>
  );
}

function FileTextIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>
  );
}
