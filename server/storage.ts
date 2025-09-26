import { 
  type User, 
  type InsertUser, 
  type EcgPattern, 
  type InsertEcgPattern,
  type EcgSession,
  type InsertEcgSession 
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createEcgPattern(pattern: InsertEcgPattern): Promise<EcgPattern>;
  getEcgPattern(id: string): Promise<EcgPattern | undefined>;
  getEcgPatterns(limit?: number): Promise<EcgPattern[]>;
  getEcgPatternsByUser(userId: string): Promise<EcgPattern[]>;
  
  createEcgSession(session: InsertEcgSession): Promise<EcgSession>;
  updateEcgSession(id: string, updates: Partial<EcgSession>): Promise<EcgSession | undefined>;
  getEcgSession(id: string): Promise<EcgSession | undefined>;
  getActiveEcgSessions(): Promise<EcgSession[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private ecgPatterns: Map<string, EcgPattern>;
  private ecgSessions: Map<string, EcgSession>;

  constructor() {
    this.users = new Map();
    this.ecgPatterns = new Map();
    this.ecgSessions = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createEcgPattern(insertPattern: InsertEcgPattern): Promise<EcgPattern> {
    const id = randomUUID();
    const pattern: EcgPattern = {
      ...insertPattern,
      id,
      createdAt: new Date(),
      userId: insertPattern.userId || null,
      duration: insertPattern.duration || 30,
      noiseLevel: insertPattern.noiseLevel || 2,
    };
    this.ecgPatterns.set(id, pattern);
    return pattern;
  }

  async getEcgPattern(id: string): Promise<EcgPattern | undefined> {
    return this.ecgPatterns.get(id);
  }

  async getEcgPatterns(limit: number = 50): Promise<EcgPattern[]> {
    const patterns = Array.from(this.ecgPatterns.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
    return patterns;
  }

  async getEcgPatternsByUser(userId: string): Promise<EcgPattern[]> {
    return Array.from(this.ecgPatterns.values())
      .filter(pattern => pattern.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createEcgSession(insertSession: InsertEcgSession): Promise<EcgSession> {
    const id = randomUUID();
    const session: EcgSession = {
      ...insertSession,
      id,
      startTime: new Date(),
      endTime: null,
      userId: insertSession.userId || null,
      patientId: insertSession.patientId || null,
      currentRhythm: insertSession.currentRhythm || 'normal',
      isActive: insertSession.isActive !== undefined ? insertSession.isActive : true,
    };
    this.ecgSessions.set(id, session);
    return session;
  }

  async updateEcgSession(id: string, updates: Partial<EcgSession>): Promise<EcgSession | undefined> {
    const session = this.ecgSessions.get(id);
    if (!session) return undefined;

    const updatedSession = { ...session, ...updates };
    this.ecgSessions.set(id, updatedSession);
    return updatedSession;
  }

  async getEcgSession(id: string): Promise<EcgSession | undefined> {
    return this.ecgSessions.get(id);
  }

  async getActiveEcgSessions(): Promise<EcgSession[]> {
    return Array.from(this.ecgSessions.values())
      .filter(session => session.isActive);
  }
}

export const storage = new MemStorage();
