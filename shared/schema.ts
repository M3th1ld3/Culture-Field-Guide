import { sql } from "drizzle-orm";
import { relations } from "drizzle-orm";
import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  varchar,
  serial,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  persona: varchar("persona", { length: 20 }), // Hacker, Catalyst, or Agent
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  trialStartDate: timestamp("trial_start_date"), // Local trial start (no Stripe needed)
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Journal entry types and categories
export const journalEntryTypeEnum = ["prompted", "open"] as const;
export type JournalEntryType = typeof journalEntryTypeEnum[number];

export const journalCategoryEnum = [
  "meeting_dynamics",
  "communication_patterns",
  "decision_making",
  "leadership_behaviors",
  "team_interactions",
  "process_friction",
  "values_alignment",
  "change_resistance",
  "innovation_blockers",
  "other"
] as const;
export type JournalCategory = typeof journalCategoryEnum[number];

// Journal entries table
export const journalEntries = pgTable("journal_entries", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: timestamp("date").notNull().defaultNow(),
  entryType: varchar("entry_type", { length: 20 }).default("prompted"), // prompted or open
  category: varchar("category", { length: 50 }), // e.g., "meeting_dynamics"
  tags: text("tags").array(), // Custom user tags
  promptText: text("prompt_text"), // The prompt that was shown (for prompted entries)
  words: text("words"), // What they SAY
  actions: text("actions"), // What they DO
  thoughts: text("thoughts"), // What they THINK
  stuff: text("stuff"), // What physical things reveal
  patternType: varchar("pattern_type", { length: 50 }), // e.g., "Meeting After the Meeting"
  notes: text("notes"), // General observations
  // Impact tracking fields
  impactRating: integer("impact_rating"), // 1-5 scale of perceived impact
  peopleAffected: integer("people_affected"), // Estimated number of people affected
  effortMinutes: integer("effort_minutes"), // Time spent on this intervention
  experimentId: integer("experiment_id").references(() => experiments.id), // Link to an active experiment
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({
  id: true,
  createdAt: true,
});

export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;
export type JournalEntry = typeof journalEntries.$inferSelect;

// Experiments/Tweaks table
export const experiments = pgTable("experiments", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: varchar("status", { length: 20 }).notNull().default("running"), // running, complete, cancelled
  startDate: timestamp("start_date").notNull().defaultNow(),
  endDate: timestamp("end_date"),
  outcome: text("outcome"), // What happened
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertExperimentSchema = createInsertSchema(experiments).omit({
  id: true,
  createdAt: true,
});

export type InsertExperiment = z.infer<typeof insertExperimentSchema>;
export type Experiment = typeof experiments.$inferSelect;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  journalEntries: many(journalEntries),
  experiments: many(experiments),
}));

export const journalEntriesRelations = relations(journalEntries, ({ one }) => ({
  user: one(users, {
    fields: [journalEntries.userId],
    references: [users.id],
  }),
}));

export const experimentsRelations = relations(experiments, ({ one }) => ({
  user: one(users, {
    fields: [experiments.userId],
    references: [users.id],
  }),
}));

// Content categories for the library
export const contentCategoryEnum = [
  "pattern_spotting",
  "experimentation_prompt", 
  "mindset_shift",
  "reflection_question",
  "micro_strategy"
] as const;

export type ContentCategory = typeof contentCategoryEnum[number];

// Content tiers for freemium model
export const contentTierEnum = ["free", "premium"] as const;
export type ContentTier = typeof contentTierEnum[number];

// Content library table
export const contentItems = pgTable("content_items", {
  id: serial("id").primaryKey(),
  category: varchar("category", { length: 50 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  example: text("example"),
  source: varchar("source", { length: 255 }),
  tags: text("tags").array(),
  tier: varchar("tier", { length: 20 }).default("free").notNull(),
  upsellLink: varchar("upsell_link", { length: 255 }),
  upsellText: varchar("upsell_text", { length: 100 }),
  viewCount: integer("view_count").default(0),
  saveCount: integer("save_count").default(0),
  isActive: varchar("is_active", { length: 10 }).default("true"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Track user saves/bookmarks for engagement analytics
export const userContentSaves = pgTable("user_content_saves", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  contentItemId: integer("content_item_id").notNull().references(() => contentItems.id),
  savedAt: timestamp("saved_at").defaultNow(),
});

export const insertContentItemSchema = createInsertSchema(contentItems).omit({
  id: true,
  createdAt: true,
});

export type InsertContentItem = z.infer<typeof insertContentItemSchema>;
export type ContentItem = typeof contentItems.$inferSelect;

// Email leads for white paper downloads
export const emailLeads = pgTable("email_leads", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull(),
  firstName: varchar("first_name", { length: 100 }),
  resource: varchar("resource", { length: 100 }).notNull(), // e.g., "maturity_model"
  source: varchar("source", { length: 100 }), // where they came from
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertEmailLeadSchema = createInsertSchema(emailLeads).omit({
  id: true,
  createdAt: true,
});

export type InsertEmailLead = z.infer<typeof insertEmailLeadSchema>;
export type EmailLead = typeof emailLeads.$inferSelect;

// Track which content user has seen (for daily prompts)
export const userContentHistory = pgTable("user_content_history", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  contentItemId: integer("content_item_id").notNull().references(() => contentItems.id),
  viewedAt: timestamp("viewed_at").defaultNow(),
});

export const userContentHistoryRelations = relations(userContentHistory, ({ one }) => ({
  user: one(users, {
    fields: [userContentHistory.userId],
    references: [users.id],
  }),
  contentItem: one(contentItems, {
    fields: [userContentHistory.contentItemId],
    references: [contentItems.id],
  }),
}));

// Toolkit usage tracking
export const toolkitUsage = pgTable("toolkit_usage", {
  id: serial("id").primaryKey(),
  itemSlug: varchar("item_slug", { length: 100 }).notNull().unique(),
  viewCount: integer("view_count").default(0).notNull(),
  clickCount: integer("click_count").default(0).notNull(),
  logCount: integer("log_count").default(0).notNull(), // Times logged to Field Notes
  lastInteractedAt: timestamp("last_interacted_at").defaultNow(),
});

export type ToolkitUsage = typeof toolkitUsage.$inferSelect;

// Analytics events tracking (for both logged-in and anonymous users)
export const analyticsEvents = pgTable("analytics_events", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id), // null for anonymous
  sessionId: varchar("session_id", { length: 100 }), // browser session identifier
  eventType: varchar("event_type", { length: 50 }).notNull(), // page_view, click, signup, etc.
  page: varchar("page", { length: 255 }),
  referrer: varchar("referrer", { length: 500 }),
  userAgent: varchar("user_agent", { length: 500 }),
  eventData: jsonb("event_data"), // additional event-specific data
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAnalyticsEventSchema = createInsertSchema(analyticsEvents).omit({
  id: true,
  createdAt: true,
});

export type InsertAnalyticsEvent = z.infer<typeof insertAnalyticsEventSchema>;
export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
