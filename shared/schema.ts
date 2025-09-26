import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const ecgPatterns = pgTable("ecg_patterns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  rhythmType: text("rhythm_type").notNull(),
  duration: integer("duration").notNull().default(30),
  heartRate: integer("heart_rate").notNull(),
  waveformData: jsonb("waveform_data").notNull(),
  metrics: jsonb("metrics").notNull(),
  noiseLevel: integer("noise_level").notNull().default(2),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const ecgSessions = pgTable("ecg_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  patientId: text("patient_id"),
  currentRhythm: text("current_rhythm").notNull().default("normal"),
  isActive: boolean("is_active").notNull().default(true),
  startTime: timestamp("start_time").defaultNow().notNull(),
  endTime: timestamp("end_time"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertEcgPatternSchema = createInsertSchema(ecgPatterns).omit({
  id: true,
  createdAt: true,
});

export const insertEcgSessionSchema = createInsertSchema(ecgSessions).omit({
  id: true,
  startTime: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type EcgPattern = typeof ecgPatterns.$inferSelect;
export type InsertEcgPattern = z.infer<typeof insertEcgPatternSchema>;
export type EcgSession = typeof ecgSessions.$inferSelect;
export type InsertEcgSession = z.infer<typeof insertEcgSessionSchema>;

export type RhythmType = 'normal' | 'afib' | 'vfib' | 'vtach' | 'brady' | 'tachy' | 'asystole' | 'pea';

export interface ECGMetrics {
  heartRate: number;
  prInterval: number | null;
  qrsDuration: number | null;
  qtInterval: number | null;
  rrInterval: number | null;
}

export interface WaveformPoint {
  x: number;
  y: number;
  timestamp: number;
}

export interface GenerateECGRequest {
  rhythmType: RhythmType;
  duration: number;
  noiseLevel: number;
  patientAge?: number;
  patientGender?: 'M' | 'F';
}

export interface GenerateECGResponse {
  waveformData: WaveformPoint[];
  metrics: ECGMetrics;
  confidence: number;
  rhythmAnalysis: string;
}
