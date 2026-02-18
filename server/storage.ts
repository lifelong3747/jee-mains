
import { db } from "./db";
import { daily_stats, type InsertDailyStat, type DailyStat, settings, type Setting } from "@shared/schema";
import { eq, asc } from "drizzle-orm";

export interface IStorage {
  // Stats
  getDailyStats(): Promise<DailyStat[]>;
  getDailyStat(day: number): Promise<DailyStat | undefined>;
  updateDailyStat(stat: InsertDailyStat): Promise<DailyStat>;
  resetStats(): Promise<void>;

  // Settings
  getSetting(key: string): Promise<string | undefined>;
  setSetting(key: string, value: string): Promise<Setting>;
}

export class DatabaseStorage implements IStorage {
  async getDailyStats(): Promise<DailyStat[]> {
    return await db.select().from(daily_stats).orderBy(asc(daily_stats.day));
  }

  async getDailyStat(day: number): Promise<DailyStat | undefined> {
    const [stat] = await db.select().from(daily_stats).where(eq(daily_stats.day, day));
    return stat;
  }

  async updateDailyStat(stat: InsertDailyStat): Promise<DailyStat> {
    const [existing] = await db.select().from(daily_stats).where(eq(daily_stats.day, stat.day));
    
    if (existing) {
      const [updated] = await db.update(daily_stats)
        .set(stat)
        .where(eq(daily_stats.day, stat.day))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(daily_stats).values(stat).returning();
      return created;
    }
  }

  async resetStats(): Promise<void> {
    await db.delete(daily_stats);
  }

  async getSetting(key: string): Promise<string | undefined> {
    const [setting] = await db.select().from(settings).where(eq(settings.key, key));
    return setting?.value;
  }

  async setSetting(key: string, value: string): Promise<Setting> {
    const [existing] = await db.select().from(settings).where(eq(settings.key, key));
    if (existing) {
      const [updated] = await db.update(settings)
        .set({ value })
        .where(eq(settings.key, key))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(settings).values({ key, value }).returning();
      return created;
    }
  }
}

export const storage = new DatabaseStorage();
