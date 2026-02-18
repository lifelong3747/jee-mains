import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Mic, MicOff, Activity, BarChart3, BrainCircuit } from "lucide-react";
import { useStats, useAiAnalysis } from "@/hooks/use-stats";
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from "recharts";

export function JarvisPanel() {
  const [isListening, setIsListening] = useState(false);
  const [message, setMessage] = useState("System Online. Waiting for input...");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const { data: stats } = useStats();
  const analyze = useAiAnalysis();
  
  // Audio Ring Animation Ref
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let angle = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radius = 50;

      // Outer ring
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(0, 243, 255, 0.1)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Rotating arc
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, angle, angle + Math.PI / 1.5);
      ctx.strokeStyle = isSpeaking ? "#00f3ff" : "rgba(0, 243, 255, 0.3)";
      ctx.lineWidth = 4;
      ctx.shadowBlur = isSpeaking ? 15 : 0;
      ctx.shadowColor = "#00f3ff";
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Inner pulsating circle
      if (isSpeaking) {
        const pulse = Math.sin(Date.now() / 100) * 5 + 10;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 30 + pulse, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 243, 255, 0.1)";
        ctx.fill();
      }

      angle += isSpeaking ? 0.15 : 0.02;
      animationId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animationId);
  }, [isSpeaking]);

  const speak = (text: string) => {
    if (!window.speechSynthesis) return;
    setIsSpeaking(true);
    setMessage(text); // Update log

    const utterance = new SpeechSynthesisUtterance(text);
    // Try to pick a futuristic/robotic voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.name.includes("Google US English") || v.name.includes("Samantha"));
    if (preferredVoice) utterance.voice = preferredVoice;
    
    utterance.pitch = 0.9;
    utterance.rate = 1.1;
    
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const handleMicClick = () => {
    if (!window.webkitSpeechRecognition) {
      setMessage("Voice input not supported in this browser.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new window.webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      setIsListening(true);
      setMessage("Listening...");
    };

    recognition.onresult = (event: any) => {
      const command = event.results[0][0].transcript.toLowerCase();
      setMessage(`Command received: "${command}"`);
      processCommand(command);
    };

    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const processCommand = (cmd: string) => {
    if (cmd.includes("status") || cmd.includes("report")) {
      speak("Systems operational. Efficiency at optimal levels.");
    } else if (cmd.includes("analyze") || cmd.includes("analysis")) {
      handleAnalyze();
    } else if (cmd.includes("hello") || cmd.includes("jarvis")) {
      speak("At your service, Sir.");
    } else {
      speak("Command not recognized.");
    }
  };

  const handleAnalyze = async () => {
    try {
      setMessage("Running diagnostic scan...");
      const result = await analyze.mutateAsync();
      speak(result.voiceMessage);
    } catch (err) {
      setMessage("Analysis failed.");
    }
  };

  // Prepare chart data
  const chartData = stats?.map(s => ({
    day: `D${s.day}`,
    eff: s.efficiency
  })) || [];

  return (
    <div className="h-full flex flex-col gap-4">
      {/* Visualizer Card */}
      <div className="hud-panel p-6 flex flex-col items-center justify-center min-h-[250px] relative bg-gradient-to-b from-black/60 to-black/30">
        <div className="absolute top-2 left-2 text-xs font-mono text-primary/50 flex items-center gap-1">
          <BrainCircuit size={14} /> AI CORE
        </div>
        
        <canvas ref={canvasRef} width={160} height={160} className="mb-4" />
        
        <motion.div 
          key={message}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center w-full"
        >
          <p className="text-primary font-mono text-sm leading-relaxed typing-effect">
            {`> ${message}`}
          </p>
        </motion.div>

        <button
          onClick={handleMicClick}
          className={cn(
            "mt-6 p-4 rounded-full border border-primary/30 transition-all duration-300 hover:scale-105 hover:bg-primary/10 hover:border-primary hover:shadow-[0_0_15px_rgba(0,243,255,0.4)]",
            isListening && "bg-primary/20 border-primary animate-pulse shadow-[0_0_20px_rgba(0,243,255,0.6)]"
          )}
        >
          {isListening ? <Mic className="text-primary" /> : <MicOff className="text-primary/50" />}
        </button>
      </div>

      {/* Analytics Card */}
      <div className="hud-panel flex-1 p-4 flex flex-col min-h-[200px]">
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs font-mono text-primary/50 flex items-center gap-1">
            <Activity size={14} /> EFFICIENCY TREND
          </div>
          <button 
            onClick={handleAnalyze}
            disabled={analyze.isPending}
            className="text-[10px] px-2 py-1 border border-primary/30 rounded text-primary hover:bg-primary/10 transition-colors uppercase tracking-wider"
          >
            {analyze.isPending ? "SCANNING..." : "RUN DIAGNOSTICS"}
          </button>
        </div>
        
        <div className="flex-1 w-full min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorEff" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f3ff" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00f3ff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Tooltip 
                contentStyle={{ backgroundColor: '#000', border: '1px solid #00f3ff', borderRadius: '4px' }}
                itemStyle={{ color: '#00f3ff' }}
                cursor={{ stroke: '#00f3ff', strokeDasharray: '3 3' }}
              />
              <Area 
                type="monotone" 
                dataKey="eff" 
                stroke="#00f3ff" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorEff)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
