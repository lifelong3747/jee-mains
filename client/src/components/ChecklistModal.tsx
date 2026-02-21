import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useUpdateDailyStat } from "@/hooks/use-stats";
import { motion } from "framer-motion";
import { Beaker, Calculator, BookOpen, PenTool, Brain, FileCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DailyStat } from "@shared/routes";

interface ChecklistModalProps {
  day: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: DailyStat | undefined;
}

export function ChecklistModal({ day, open, onOpenChange, data }: ChecklistModalProps) {
  const updateStat = useUpdateDailyStat();

  const handleToggle = (key: keyof DailyStat) => {
    // Optimistic toggle not strictly necessary with fast mutation, but good practice
    // Here we just fire the mutation
    updateStat.mutate({
      day,
      [key]: !data?.[key]
    });
  };

  const tasks = [
    { key: "physicsQuestions", label: "Physics (20+ Qs)", icon: Beaker },
    { key: "chemistryQuestions", label: "Chemistry (20+ Qs)", icon: Beaker },
    { key: "mathQuestions", label: "Math (20+ Qs)", icon: Calculator },
    { key: "dppCompleted", label: "Daily Practice Problem", icon: PenTool },
    { key: "revisionDone", label: "Revision Session", icon: BookOpen },
    { key: "notesReviewDone", label: "Review Notes", icon: FileCheck },
  ] as const;

  // Mock test only on 7th days
  const isMockTestDay = day % 7 === 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-black/90 border border-primary/50 text-foreground backdrop-blur-xl max-w-lg shadow-[0_0_50px_rgba(0,243,255,0.1)]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-orbitron tracking-widest text-primary flex items-center justify-between">
            <span>DAY {day} PROTOCOL</span>
            <span className="text-sm font-mono text-muted-foreground border px-2 py-1 rounded border-primary/20">
              {Math.round(data?.efficiency || 0)}% COMPLETE
            </span>
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {tasks.map((task, idx) => (
            <motion.div
              key={task.key}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ x: 5, backgroundColor: "rgba(0, 243, 255, 0.1)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleToggle(task.key as keyof DailyStat)}
              className={cn(
                "flex items-center space-x-4 p-4 rounded-lg border transition-all duration-150 cursor-pointer",
                data?.[task.key] 
                  ? "bg-primary/10 border-primary shadow-[0_0_15px_rgba(0,243,255,0.15)]" 
                  : "bg-black/40 border-primary/20 hover:border-primary/50"
              )}
            >
              <Checkbox 
                id={task.key} 
                checked={!!data?.[task.key]}
                onCheckedChange={() => {}} /* Handled by parent div click for better hit area */
                className="data-[state=checked]:bg-primary data-[state=checked]:text-black border-primary pointer-events-none"
              />
              <Label 
                htmlFor={task.key} 
                className="flex-1 cursor-pointer flex items-center gap-3 text-lg font-rajdhani"
              >
                <task.icon size={20} className={cn(data?.[task.key] ? "text-primary" : "text-muted-foreground")} />
                <span className={data?.[task.key] ? "text-primary neon-text" : "text-muted-foreground"}>
                  {task.label}
                </span>
              </Label>
            </motion.div>
          ))}

          {isMockTestDay && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              whileHover={{ x: 5, backgroundColor: "rgba(255, 0, 255, 0.1)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleToggle('mockTestDone')}
              className={cn(
                "flex items-center space-x-4 p-4 rounded-lg border border-accent/50 transition-all duration-150 cursor-pointer",
                data?.mockTestDone 
                  ? "bg-accent/10 border-accent shadow-[0_0_15px_rgba(255,0,255,0.2)]" 
                  : "bg-black/40 hover:border-accent"
              )}
            >
               <Checkbox 
                id="mockTestDone" 
                checked={!!data?.mockTestDone}
                onCheckedChange={() => {}}
                className="data-[state=checked]:bg-accent data-[state=checked]:text-white border-accent pointer-events-none"
              />
              <Label htmlFor="mockTestDone" className="flex-1 cursor-pointer flex items-center gap-3 text-lg font-rajdhani font-bold">
                <Brain size={20} className="text-accent" />
                <span className="text-accent tracking-wider">FULL MOCK TEST</span>
              </Label>
            </motion.div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Fallback icon since Lucide imports can vary slightly between versions
function FlaskConical(props: any) {
  return <Beaker {...props} />;
}
