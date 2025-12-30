import {
  users,
  journalEntries,
  experiments,
  contentItems,
  userContentHistory,
  userContentSaves,
  emailLeads,
  toolkitUsage,
  analyticsEvents,
  type User,
  type UpsertUser,
  type JournalEntry,
  type InsertJournalEntry,
  type Experiment,
  type InsertExperiment,
  type ContentItem,
  type ContentCategory,
  type InsertEmailLead,
  type EmailLead,
  type ToolkitUsage,
  type InsertAnalyticsEvent,
  type AnalyticsEvent,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, notInArray, inArray } from "drizzle-orm";

export interface TrackerSummary {
  shiftScore: number;
  hacksLogged: number;
  currentStreak: number;
  peopleReached: number;
  recentEntries: JournalEntry[];
  weeklyActivity: { day: string; entries: number; avgImpact: number }[];
  consistencyData: { week: string; entries: number }[];
}

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserPersona(userId: string, persona: string): Promise<User>;
  updateUserStripeInfo(userId: string, stripeInfo: { stripeCustomerId?: string; stripeSubscriptionId?: string }): Promise<User>;
  startLocalTrial(userId: string): Promise<User>;

  // Journal operations
  getJournalEntries(userId: string): Promise<JournalEntry[]>;
  createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  getJournalEntry(id: number): Promise<JournalEntry | undefined>;
  
  // Tracker operations
  getTrackerSummary(userId: string): Promise<TrackerSummary>;

  // Experiment operations
  getExperiments(userId: string): Promise<Experiment[]>;
  createExperiment(experiment: InsertExperiment): Promise<Experiment>;
  updateExperiment(id: number, updates: Partial<InsertExperiment>): Promise<Experiment>;
  getExperiment(id: number): Promise<Experiment | undefined>;

  // Stripe operations (query from stripe schema)
  getProduct(productId: string): Promise<any>;
  listProducts(active?: boolean, limit?: number, offset?: number): Promise<any[]>;
  listProductsWithPrices(active?: boolean, limit?: number, offset?: number): Promise<any[]>;
  getPrice(priceId: string): Promise<any>;
  listPrices(active?: boolean, limit?: number, offset?: number): Promise<any[]>;
  getPricesForProduct(productId: string): Promise<any[]>;
  getSubscription(subscriptionId: string): Promise<any>;

  // Content library operations
  getAllContent(): Promise<ContentItem[]>;
  getContentByCategory(category: string): Promise<ContentItem[]>;
  getContentItem(id: number): Promise<ContentItem | undefined>;
  getDailyPrompt(userId: string): Promise<ContentItem | undefined>;
  markContentViewed(userId: string, contentItemId: number): Promise<void>;
  searchContent(query: string): Promise<ContentItem[]>;
  
  // Engagement tracking
  incrementViewCount(contentItemId: number): Promise<void>;
  saveContent(userId: string, contentItemId: number): Promise<void>;
  unsaveContent(userId: string, contentItemId: number): Promise<void>;
  getUserSavedContent(userId: string): Promise<ContentItem[]>;
  isContentSaved(userId: string, contentItemId: number): Promise<boolean>;
  getPopularContent(limit?: number): Promise<ContentItem[]>;
  
  // Email leads
  createEmailLead(lead: InsertEmailLead): Promise<EmailLead>;
  
  // Toolkit usage tracking
  trackToolkitInteraction(itemSlug: string, action: 'view' | 'click' | 'log'): Promise<void>;
  getToolkitUsage(): Promise<ToolkitUsage[]>;
  
  // Analytics tracking
  trackAnalyticsEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent>;
  getAnalyticsSummary(): Promise<{
    totalPageViews: number;
    uniqueSessions: number;
    topPages: { page: string; count: number }[];
    recentEvents: AnalyticsEvent[];
  }>;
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

  async updateUserStripeInfo(userId: string, stripeInfo: { stripeCustomerId?: string; stripeSubscriptionId?: string }): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...stripeInfo, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async startLocalTrial(userId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ trialStartDate: new Date(), updatedAt: new Date() })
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

  // Tracker operations
  async getTrackerSummary(userId: string): Promise<TrackerSummary> {
    const entries = await this.getJournalEntries(userId);
    
    // Calculate shift score (average impact rating weighted by consistency)
    const entriesWithImpact = entries.filter(e => e.impactRating !== null);
    const avgImpact = entriesWithImpact.length > 0 
      ? entriesWithImpact.reduce((sum, e) => sum + (e.impactRating || 0), 0) / entriesWithImpact.length 
      : 0;
    const shiftScore = Math.round(avgImpact * 20); // Scale 0-100
    
    // Count hacks logged (entries with impact rating >= 3 or with experiments)
    const hacksLogged = entries.filter(e => 
      (e.impactRating && e.impactRating >= 3) || e.experimentId !== null
    ).length;
    
    // Calculate current streak (consecutive days with entries)
    let currentStreak = 0;
    if (entries.length > 0) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const dateSet = new Set(entries.map(e => {
        const d = new Date(e.date);
        d.setHours(0, 0, 0, 0);
        return d.getTime();
      }));
      const sortedDates = Array.from(dateSet).sort((a, b) => b - a);
      
      let checkDate = today.getTime();
      for (const dateTime of sortedDates) {
        if (dateTime === checkDate || dateTime === checkDate - 86400000) {
          currentStreak++;
          checkDate = dateTime - 86400000;
        } else if (dateTime < checkDate - 86400000) {
          break;
        }
      }
    }
    
    // Sum people affected
    const peopleReached = entries.reduce((sum, e) => sum + (e.peopleAffected || 0), 0);
    
    // Weekly activity (last 7 days)
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyActivity: TrackerSummary['weeklyActivity'] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const dayEntries = entries.filter(e => {
        const entryDate = new Date(e.date);
        entryDate.setHours(0, 0, 0, 0);
        return entryDate.getTime() === d.getTime();
      });
      const avgDayImpact = dayEntries.length > 0 
        ? dayEntries.reduce((s, e) => s + (e.impactRating || 0), 0) / dayEntries.length 
        : 0;
      weeklyActivity.push({
        day: days[d.getDay()],
        entries: dayEntries.length,
        avgImpact: Math.round(avgDayImpact * 10) / 10
      });
    }
    
    // Consistency data (last 4 weeks)
    const consistencyData: TrackerSummary['consistencyData'] = [];
    for (let w = 3; w >= 0; w--) {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - (w * 7 + 6));
      weekStart.setHours(0, 0, 0, 0);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      
      const weekEntries = entries.filter(e => {
        const d = new Date(e.date);
        return d >= weekStart && d <= weekEnd;
      });
      
      consistencyData.push({
        week: `Week ${4 - w}`,
        entries: weekEntries.length
      });
    }
    
    return {
      shiftScore,
      hacksLogged,
      currentStreak,
      peopleReached,
      recentEntries: entries.slice(0, 10),
      weeklyActivity,
      consistencyData
    };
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

  // Stripe operations - query from stripe schema managed by stripe-replit-sync
  async getProduct(productId: string) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.products WHERE id = ${productId}`
    );
    return result.rows[0] || null;
  }

  async listProducts(active = true, limit = 20, offset = 0) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.products WHERE active = ${active} LIMIT ${limit} OFFSET ${offset}`
    );
    return result.rows;
  }

  async listProductsWithPrices(active = true, limit = 20, offset = 0) {
    const result = await db.execute(
      sql`
        WITH paginated_products AS (
          SELECT id, name, description, metadata, active
          FROM stripe.products
          WHERE active = ${active}
          ORDER BY id
          LIMIT ${limit} OFFSET ${offset}
        )
        SELECT 
          p.id as product_id,
          p.name as product_name,
          p.description as product_description,
          p.active as product_active,
          p.metadata as product_metadata,
          pr.id as price_id,
          pr.unit_amount,
          pr.currency,
          pr.recurring,
          pr.active as price_active,
          pr.metadata as price_metadata
        FROM paginated_products p
        LEFT JOIN stripe.prices pr ON pr.product = p.id AND pr.active = true
        ORDER BY p.id, pr.unit_amount
      `
    );
    return result.rows;
  }

  async getPrice(priceId: string) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.prices WHERE id = ${priceId}`
    );
    return result.rows[0] || null;
  }

  async listPrices(active = true, limit = 20, offset = 0) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.prices WHERE active = ${active} LIMIT ${limit} OFFSET ${offset}`
    );
    return result.rows;
  }

  async getPricesForProduct(productId: string) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.prices WHERE product = ${productId} AND active = true`
    );
    return result.rows;
  }

  async getSubscription(subscriptionId: string) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.subscriptions WHERE id = ${subscriptionId}`
    );
    return result.rows[0] || null;
  }

  // Content library operations
  async getAllContent(): Promise<ContentItem[]> {
    return await db
      .select()
      .from(contentItems)
      .where(sql`${contentItems.isActive} = 'true' OR ${contentItems.isActive} IS NULL`)
      .orderBy(contentItems.category, contentItems.title);
  }

  async getContentByCategory(category: string): Promise<ContentItem[]> {
    return await db
      .select()
      .from(contentItems)
      .where(and(
        eq(contentItems.category, category),
        sql`(${contentItems.isActive} = 'true' OR ${contentItems.isActive} IS NULL)`
      ))
      .orderBy(contentItems.title);
  }

  async getContentItem(id: number): Promise<ContentItem | undefined> {
    const [item] = await db
      .select()
      .from(contentItems)
      .where(eq(contentItems.id, id));
    return item;
  }

  async getDailyPrompt(userId: string): Promise<ContentItem | undefined> {
    const categories = [
      "pattern_spotting",
      "experimentation_prompt", 
      "mindset_shift",
      "reflection_question",
      "micro_strategy"
    ];
    
    // Get categories user has seen today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const viewedToday = await db
      .select({ contentItemId: userContentHistory.contentItemId })
      .from(userContentHistory)
      .where(and(
        eq(userContentHistory.userId, userId),
        sql`${userContentHistory.viewedAt} >= ${today}`
      ));
    
    const viewedIds = viewedToday.map(v => v.contentItemId).filter((id): id is number => id !== null);
    
    // Get categories of viewed items to find which categories haven't been shown
    let unseenCategories = [...categories];
    if (viewedIds.length > 0) {
      const viewedItems = await db
        .select({ category: contentItems.category })
        .from(contentItems)
        .where(inArray(contentItems.id, viewedIds));
      
      const viewedCategories = new Set(viewedItems.map(i => i.category));
      unseenCategories = categories.filter(c => !viewedCategories.has(c));
    }
    
    // If all categories have been shown today, reset to all categories
    if (unseenCategories.length === 0) {
      unseenCategories = [...categories];
    }
    
    // Pick a random unseen category, then a random unseen item from that category
    const targetCategory = unseenCategories[Math.floor(Math.random() * unseenCategories.length)];
    
    let items: ContentItem[];
    if (viewedIds.length > 0) {
      items = await db
        .select()
        .from(contentItems)
        .where(and(
          eq(contentItems.category, targetCategory),
          sql`(${contentItems.isActive} = 'true' OR ${contentItems.isActive} IS NULL)`,
          notInArray(contentItems.id, viewedIds)
        ))
        .orderBy(sql`RANDOM()`)
        .limit(1);
      
      // If all items in this category viewed, get any item from this category
      if (items.length === 0) {
        items = await db
          .select()
          .from(contentItems)
          .where(and(
            eq(contentItems.category, targetCategory),
            sql`(${contentItems.isActive} = 'true' OR ${contentItems.isActive} IS NULL)`
          ))
          .orderBy(sql`RANDOM()`)
          .limit(1);
      }
    } else {
      items = await db
        .select()
        .from(contentItems)
        .where(and(
          eq(contentItems.category, targetCategory),
          sql`(${contentItems.isActive} = 'true' OR ${contentItems.isActive} IS NULL)`
        ))
        .orderBy(sql`RANDOM()`)
        .limit(1);
    }
    
    return items[0];
  }

  async markContentViewed(userId: string, contentItemId: number): Promise<void> {
    await db.insert(userContentHistory).values({
      userId,
      contentItemId,
    });
  }

  async searchContent(query: string): Promise<ContentItem[]> {
    const trimmedQuery = query.trim();
    
    if (!trimmedQuery) {
      return await db
        .select()
        .from(contentItems)
        .where(sql`(${contentItems.isActive} = 'true' OR ${contentItems.isActive} IS NULL)`)
        .orderBy(desc(contentItems.viewCount))
        .limit(10);
    }

    const { expandSearchTerms } = await import("@shared/keyword-lexicon");
    const searchTerms = expandSearchTerms(trimmedQuery);
    
    if (searchTerms.length === 0) {
      return await db
        .select()
        .from(contentItems)
        .where(sql`(${contentItems.isActive} = 'true' OR ${contentItems.isActive} IS NULL)`)
        .orderBy(desc(contentItems.viewCount))
        .limit(10);
    }

    const conditions = searchTerms.map(term => {
      const likeTerm = `%${term}%`;
      return sql`(
        LOWER(${contentItems.title}) LIKE ${likeTerm} OR 
        LOWER(${contentItems.content}) LIKE ${likeTerm} OR 
        LOWER(COALESCE(${contentItems.example}, '')) LIKE ${likeTerm} OR
        EXISTS (SELECT 1 FROM unnest(${contentItems.tags}) AS t WHERE LOWER(t) LIKE ${likeTerm})
      )`;
    });

    const results = await db
      .select()
      .from(contentItems)
      .where(and(
        sql`(${contentItems.isActive} = 'true' OR ${contentItems.isActive} IS NULL)`,
        sql`(${sql.join(conditions, sql` OR `)})`
      ))
      .orderBy(contentItems.category, contentItems.title);

    if (results.length === 0) {
      return await db
        .select()
        .from(contentItems)
        .where(sql`(${contentItems.isActive} = 'true' OR ${contentItems.isActive} IS NULL)`)
        .orderBy(desc(contentItems.viewCount))
        .limit(5);
    }

    return results;
  }

  // Engagement tracking
  async incrementViewCount(contentItemId: number): Promise<void> {
    await db.execute(
      sql`UPDATE content_items SET view_count = COALESCE(view_count, 0) + 1 WHERE id = ${contentItemId}`
    );
  }

  async saveContent(userId: string, contentItemId: number): Promise<void> {
    await db.insert(userContentSaves).values({ userId, contentItemId });
    await db.execute(
      sql`UPDATE content_items SET save_count = COALESCE(save_count, 0) + 1 WHERE id = ${contentItemId}`
    );
  }

  async unsaveContent(userId: string, contentItemId: number): Promise<void> {
    await db.delete(userContentSaves).where(
      and(
        eq(userContentSaves.userId, userId),
        eq(userContentSaves.contentItemId, contentItemId)
      )
    );
    await db.execute(
      sql`UPDATE content_items SET save_count = GREATEST(COALESCE(save_count, 0) - 1, 0) WHERE id = ${contentItemId}`
    );
  }

  async getUserSavedContent(userId: string): Promise<ContentItem[]> {
    const result = await db
      .select({ content: contentItems })
      .from(userContentSaves)
      .innerJoin(contentItems, eq(userContentSaves.contentItemId, contentItems.id))
      .where(eq(userContentSaves.userId, userId))
      .orderBy(desc(userContentSaves.savedAt));
    
    return result.map(r => r.content);
  }

  async isContentSaved(userId: string, contentItemId: number): Promise<boolean> {
    const [result] = await db
      .select()
      .from(userContentSaves)
      .where(
        and(
          eq(userContentSaves.userId, userId),
          eq(userContentSaves.contentItemId, contentItemId)
        )
      )
      .limit(1);
    
    return !!result;
  }

  async getPopularContent(limit = 10): Promise<ContentItem[]> {
    return await db
      .select()
      .from(contentItems)
      .where(sql`(${contentItems.isActive} = 'true' OR ${contentItems.isActive} IS NULL)`)
      .orderBy(desc(contentItems.viewCount), desc(contentItems.saveCount))
      .limit(limit);
  }

  async createEmailLead(lead: InsertEmailLead): Promise<EmailLead> {
    const [emailLead] = await db
      .insert(emailLeads)
      .values(lead)
      .returning();
    return emailLead;
  }

  // Toolkit usage tracking
  async trackToolkitInteraction(itemSlug: string, action: 'view' | 'click' | 'log'): Promise<void> {
    const columnMap = {
      view: 'view_count',
      click: 'click_count',
      log: 'log_count'
    };
    const column = columnMap[action];
    
    await db.execute(sql`
      INSERT INTO toolkit_usage (item_slug, ${sql.raw(column)}, last_interacted_at)
      VALUES (${itemSlug}, 1, NOW())
      ON CONFLICT (item_slug)
      DO UPDATE SET 
        ${sql.raw(column)} = toolkit_usage.${sql.raw(column)} + 1,
        last_interacted_at = NOW()
    `);
  }

  async getToolkitUsage(): Promise<ToolkitUsage[]> {
    return await db.select().from(toolkitUsage).orderBy(desc(toolkitUsage.clickCount));
  }
  
  // Analytics tracking
  async trackAnalyticsEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent> {
    const [analyticsEvent] = await db
      .insert(analyticsEvents)
      .values(event)
      .returning();
    return analyticsEvent;
  }
  
  async getAnalyticsSummary(): Promise<{
    totalPageViews: number;
    uniqueSessions: number;
    topPages: { page: string; count: number }[];
    recentEvents: AnalyticsEvent[];
  }> {
    // Get total page views
    const [pageViewResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(analyticsEvents)
      .where(eq(analyticsEvents.eventType, 'page_view'));
    
    // Get unique sessions
    const [sessionResult] = await db
      .select({ count: sql<number>`count(distinct ${analyticsEvents.sessionId})` })
      .from(analyticsEvents);
    
    // Get top pages
    const topPagesResult = await db
      .select({
        page: analyticsEvents.page,
        count: sql<number>`count(*)`
      })
      .from(analyticsEvents)
      .where(eq(analyticsEvents.eventType, 'page_view'))
      .groupBy(analyticsEvents.page)
      .orderBy(sql`count(*) desc`)
      .limit(10);
    
    // Get recent events
    const recentEvents = await db
      .select()
      .from(analyticsEvents)
      .orderBy(desc(analyticsEvents.createdAt))
      .limit(50);
    
    return {
      totalPageViews: Number(pageViewResult?.count || 0),
      uniqueSessions: Number(sessionResult?.count || 0),
      topPages: topPagesResult.map(p => ({ page: p.page || 'unknown', count: Number(p.count) })),
      recentEvents
    };
  }
}

export const storage = new DatabaseStorage();
