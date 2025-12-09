import {
  users,
  journalEntries,
  experiments,
  type User,
  type UpsertUser,
  type JournalEntry,
  type InsertJournalEntry,
  type Experiment,
  type InsertExperiment,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserPersona(userId: string, persona: string): Promise<User>;

  // Journal operations
  getJournalEntries(userId: string): Promise<JournalEntry[]>;
  createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  getJournalEntry(id: number): Promise<JournalEntry | undefined>;

  // Experiment operations
  getExperiments(userId: string): Promise<Experiment[]>;
  createExperiment(experiment: InsertExperiment): Promise<Experiment>;
  updateExperiment(id: number, updates: Partial<InsertExperiment>): Promise<Experiment>;
  getExperiment(id: number): Promise<Experiment | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserPersona(userId: string, persona: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ persona, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Journal operations
  async getJournalEntries(userId: string): Promise<JournalEntry[]> {
    return await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.userId, userId))
      .orderBy(desc(journalEntries.date));
  }

  async createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry> {
    const [journalEntry] = await db
      .insert(journalEntries)
      .values(entry)
      .returning();
    return journalEntry;
  }

  async getJournalEntry(id: number): Promise<JournalEntry | undefined> {
    const [entry] = await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.id, id));
    return entry;
  }

  // Experiment operations
  async getExperiments(userId: string): Promise<Experiment[]> {
    return await db
      .select()
      .from(experiments)
      .where(eq(experiments.userId, userId))
      .orderBy(desc(experiments.startDate));
  }

  async createExperiment(experiment: InsertExperiment): Promise<Experiment> {
    const [exp] = await db
      .insert(experiments)
      .values(experiment)
      .returning();
    return exp;
  }

  async updateExperiment(id: number, updates: Partial<InsertExperiment>): Promise<Experiment> {
    const [exp] = await db
      .update(experiments)
      .set(updates)
      .where(eq(experiments.id, id))
      .returning();
    return exp;
  }

  async getExperiment(id: number): Promise<Experiment | undefined> {
    const [exp] = await db
      .select()
      .from(experiments)
      .where(eq(experiments.id, id));
    return exp;
  }
}

export const storage = new DatabaseStorage();
