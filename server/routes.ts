
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { DAYS_TOTAL } from "@shared/schema";
import OpenAI from "openai";

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Get all stats
  app.get(api.stats.list.path, async (req, res) => {
    const stats = await storage.getDailyStats();
    res.json(stats);
  });

  // Update a daily stat (or create if not exists)
  app.post(api.stats.update.path, async (req, res) => {
    try {
      const dayParam = parseInt(req.params.day);
      const input = api.stats.update.input.parse(req.body);
      
      // Calculate efficiency
      let completedTasks = 0;
      let totalTasks = 5; // Physics, Chem, Math, DPP, Revision
      
      if (input.physicsQuestions) completedTasks++;
      if (input.chemistryQuestions) completedTasks++;
      if (input.mathQuestions) completedTasks++;
      if (input.dppCompleted) completedTasks++;
      if (input.revisionDone) completedTasks++;
      
      // Mock test is extra or only counts on 7th day? Let's just make it a bonus for now or handle in frontend logic
      // For simplicity, let's stick to the 5 main daily tasks for efficiency calculation
      const efficiency = Math.round((completedTasks / totalTasks) * 100);

      const stat = await storage.updateDailyStat({
        ...input,
        day: dayParam,
        efficiency,
      });
      
      res.json(stat);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  // Reset all stats
  app.post(api.stats.reset.path, async (req, res) => {
    await storage.resetStats();
    await seedDatabase();
    res.json({ message: "Stats reset successfully" });
  });

  // AI Analysis Endpoint
  app.post(api.ai.analyze.path, async (req, res) => {
    try {
      const stats = await storage.getDailyStats();
      const lastFewDays = stats.slice(-7); // Analyze last 7 days of data
      
      const prompt = `
        You are JARVIS, a futuristic AI assistant for a JEE Mains student.
        Analyze the student's recent performance data:
        ${JSON.stringify(lastFewDays)}
        
        Identify:
        1. Overall efficiency trend.
        2. Weak subjects (where checkboxes are often unchecked).
        3. A motivational but strict futuristic message.
        
        Return JSON format:
        {
          "message": "Full detailed analysis text...",
          "voiceMessage": "Short, punchy spoken version for TTS (max 2 sentences).",
          "weakTopics": ["Physics", "Chemistry"],
          "suggestions": ["Actionable suggestion 1", "Actionable suggestion 2"]
        }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: "You are JARVIS. Speak like a high-tech AI." },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" },
      });

      const content = JSON.parse(response.choices[0].message.content || "{}");
      res.json(content);

    } catch (error) {
      console.error("AI Analysis failed:", error);
      res.status(500).json({ message: "Failed to generate AI analysis" });
    }
  });

  // Seed data on startup
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existing = await storage.getDailyStats();
  if (existing.length === 0) {
    // Create initial 42 days structure
    for (let i = 1; i <= DAYS_TOTAL; i++) {
      await storage.updateDailyStat({
        day: i,
        physicsQuestions: false,
        chemistryQuestions: false,
        mathQuestions: false,
        dppCompleted: false,
        revisionDone: false,
        notesReviewDone: false,
        mockTestDone: false,
        efficiency: 0,
        notes: "",
      });
    }
    console.log("Database seeded with 42 days.");
  }
}
