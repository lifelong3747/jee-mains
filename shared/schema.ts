
import { pgTable, text, serial, integer, boolean, timestamp, jsonb, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// We'll keep it simple with a single user system for now as per "Access Lock System" with a shared password,
// but we'll structure it to support multiple users if needed later.
// For now, we can just store the user's progress.

export const DAYS_TOTAL = 42;

export const daily_stats = pgTable("daily_stats", {
  id: serial("id").primaryKey(),
  day: integer("day").notNull(), // 1 to 42
  date: date("date").defaultNow(),
  
  // Tasks Checklist
  physicsQuestions: boolean("physics_questions").default(false),
  chemistryQuestions: boolean("chemistry_questions").default(false),
  mathQuestions: boolean("math_questions").default(false),
  dppCompleted: boolean("dpp_completed").default(false),
  revisionDone: boolean("revision_done").default(false),
  notesReviewDone: boolean("notes_review_done").default(false),
  mockTestDone: boolean("mock_test_done").default(false), // Only for 7th day, but column exists for all

  // Metrics
  efficiency: integer("efficiency").default(0), // 0-100%
  
  // Notes/Logs
  notes: text("notes"),
});

// Settings / Global State
export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(), // JSON stringified values
});

// Schemas
export const insertDailyStatSchema = createInsertSchema(daily_stats).omit({ id: true, date: true, efficiency: true });
export const insertSettingSchema = createInsertSchema(settings).omit({ id: true });

// Types
export type DailyStat = typeof daily_stats.$inferSelect;
export type InsertDailyStat = z.infer<typeof insertDailyStatSchema>;
export type Setting = typeof settings.$inferSelect;

// API Types
export type DailyStatResponse = DailyStat;
export type StatsListResponse = DailyStat[];

// For the AI Analysis
export interface AiAnalysisResponse {
  message: string;
  voiceMessage: string; // Shorter version for TTS
  weakTopics: string[];
  suggestions: string[];
}
