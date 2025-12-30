import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertJournalEntrySchema, insertExperimentSchema, insertEmailLeadSchema, insertAnalyticsEventSchema } from "@shared/schema";
import { stripeService } from "./stripeService";
import { getStripePublishableKey } from "./stripeClient";
import { sendToolkitRequestNotification } from "./resendClient";
import path from "path";
import { v4 as uuidv4 } from "uuid";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Replit authentication
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Persona routes
  app.post('/api/persona', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { persona } = req.body;
      
      if (!persona || !['Hacker', 'Catalyst', 'Agent'].includes(persona)) {
        return res.status(400).json({ message: "Invalid persona" });
      }

      const user = await storage.updateUserPersona(userId, persona);
      res.json(user);
    } catch (error) {
      console.error("Error updating persona:", error);
      res.status(500).json({ message: "Failed to update persona" });
    }
  });

  // Journal routes
  app.get('/api/journal', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const entries = await storage.getJournalEntries(userId);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching journal entries:", error);
      res.status(500).json({ message: "Failed to fetch journal entries" });
    }
  });

  app.post('/api/journal', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Parse the date string to Date object if provided
      const entryData = {
        ...req.body,
        userId,
        date: req.body.date ? new Date(req.body.date) : new Date(),
      };
      
      const validatedEntry = insertJournalEntrySchema.parse(entryData);
      
      const entry = await storage.createJournalEntry(validatedEntry);
      res.json(entry);
    } catch (error: any) {
      console.error("Error creating journal entry:", error);
      res.status(400).json({ message: "Invalid journal entry data", details: error?.errors || error?.message });
    }
  });

  app.get('/api/journal/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const entry = await storage.getJournalEntry(id);
      
      if (!entry) {
        return res.status(404).json({ message: "Journal entry not found" });
      }

      // Ensure user owns this entry
      const userId = req.user.claims.sub;
      if (entry.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      res.json(entry);
    } catch (error) {
      console.error("Error fetching journal entry:", error);
      res.status(500).json({ message: "Failed to fetch journal entry" });
    }
  });

  // Tracker routes
  app.get('/api/tracker-summary', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const summary = await storage.getTrackerSummary(userId);
      res.json(summary);
    } catch (error) {
      console.error("Error fetching tracker summary:", error);
      res.status(500).json({ message: "Failed to fetch tracker summary" });
    }
  });

  // Experiment routes
  app.get('/api/experiments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const experiments = await storage.getExperiments(userId);
      res.json(experiments);
    } catch (error) {
      console.error("Error fetching experiments:", error);
      res.status(500).json({ message: "Failed to fetch experiments" });
    }
  });

  app.post('/api/experiments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedExperiment = insertExperimentSchema.parse({
        ...req.body,
        userId,
      });
      
      const experiment = await storage.createExperiment(validatedExperiment);
      res.json(experiment);
    } catch (error) {
      console.error("Error creating experiment:", error);
      res.status(400).json({ message: "Invalid experiment data" });
    }
  });

  app.patch('/api/experiments/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const experiment = await storage.getExperiment(id);
      
      if (!experiment) {
        return res.status(404).json({ message: "Experiment not found" });
      }

      // Ensure user owns this experiment
      const userId = req.user.claims.sub;
      if (experiment.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const updated = await storage.updateExperiment(id, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Error updating experiment:", error);
      res.status(500).json({ message: "Failed to update experiment" });
    }
  });

  // Stripe routes - temporarily disabled flag (matches server/index.ts)
  const STRIPE_DISABLED = false;
  
  app.get('/api/stripe/publishable-key', async (req, res) => {
    if (STRIPE_DISABLED) {
      return res.json({ publishableKey: null, disabled: true });
    }
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      console.error("Error getting publishable key:", error);
      res.status(500).json({ message: "Failed to get Stripe configuration" });
    }
  });

  app.get('/api/subscription', isAuthenticated, async (req: any, res) => {
    try {
      // When Stripe is disabled, return inactive subscription gracefully
      if (STRIPE_DISABLED) {
        return res.json({ subscription: null, disabled: true });
      }
      
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Check for local trial first (no Stripe needed for first 14 days)
      if (user?.trialStartDate && !user?.stripeSubscriptionId) {
        const trialStart = new Date(user.trialStartDate);
        const trialEnd = new Date(trialStart);
        trialEnd.setDate(trialEnd.getDate() + 14);
        const now = new Date();
        const daysRemaining = Math.ceil((trialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysRemaining > 0) {
          // Trial is still active
          return res.json({ 
            subscription: { status: 'trialing' },
            trialInfo: {
              isTrialing: true,
              isLocalTrial: true,
              trialEndDate: trialEnd.toISOString(),
              daysRemaining: daysRemaining
            }
          });
        }
        // Trial expired - user needs to subscribe
      }
      
      if (!user?.stripeSubscriptionId) {
        return res.json({ subscription: null });
      }

      const subscription = await storage.getSubscription(user.stripeSubscriptionId);
      
      // Calculate trial info if on Stripe trial
      let trialInfo = null;
      if (subscription?.status === 'trialing' && subscription?.current_period_end) {
        const endTimestamp = Number(subscription.current_period_end);
        const trialEndDate = new Date(endTimestamp * 1000);
        const now = new Date();
        const daysRemaining = Math.ceil((trialEndDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        trialInfo = {
          isTrialing: true,
          trialEndDate: trialEndDate.toISOString(),
          daysRemaining: Math.max(0, daysRemaining)
        };
      }
      
      res.json({ subscription, trialInfo });
    } catch (error) {
      console.error("Error fetching subscription:", error);
      res.status(500).json({ message: "Failed to fetch subscription" });
    }
  });
  
  // Start a local trial (no Stripe required)
  app.post('/api/start-trial', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Check if user already has a trial or subscription
      if (user?.trialStartDate) {
        return res.status(400).json({ message: "Trial already started" });
      }
      if (user?.stripeSubscriptionId) {
        return res.status(400).json({ message: "Already subscribed" });
      }
      
      const updatedUser = await storage.startLocalTrial(userId);
      res.json({ 
        success: true, 
        trialStartDate: updatedUser.trialStartDate,
        message: "Your 14-day free trial has started!"
      });
    } catch (error) {
      console.error("Error starting trial:", error);
      res.status(500).json({ message: "Failed to start trial" });
    }
  });

  app.post('/api/checkout', isAuthenticated, async (req: any, res) => {
    if (STRIPE_DISABLED) {
      return res.status(503).json({ message: "Payments temporarily unavailable", disabled: true });
    }
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const { priceId } = req.body;

      if (!priceId) {
        return res.status(400).json({ message: "Price ID is required" });
      }

      let customerId = user?.stripeCustomerId;
      if (!customerId) {
        const customer = await stripeService.createCustomer(user?.email || '', userId);
        await storage.updateUserStripeInfo(userId, { stripeCustomerId: customer.id });
        customerId = customer.id;
      }

      const session = await stripeService.createCheckoutSession(
        customerId,
        priceId,
        `${req.protocol}://${req.get('host')}/checkout/success`,
        `${req.protocol}://${req.get('host')}/checkout/cancel`
      );

      res.json({ url: session.url });
    } catch (error) {
      console.error("Error creating checkout session:", error);
      res.status(500).json({ message: "Failed to create checkout session" });
    }
  });

  app.post('/api/customer-portal', isAuthenticated, async (req: any, res) => {
    if (STRIPE_DISABLED) {
      return res.status(503).json({ message: "Billing portal temporarily unavailable", disabled: true });
    }
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user?.stripeCustomerId) {
        return res.status(400).json({ message: "No subscription found" });
      }

      const session = await stripeService.createCustomerPortalSession(
        user.stripeCustomerId,
        `${req.protocol}://${req.get('host')}/`
      );

      res.json({ url: session.url });
    } catch (error) {
      console.error("Error creating customer portal session:", error);
      res.status(500).json({ message: "Failed to create customer portal session" });
    }
  });

  // Secure premium content download route
  app.get('/api/download/premium/:filename', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const filename = req.params.filename;

      // Validate filename to prevent directory traversal
      const allowedFiles = [
        'MaturityModel.pdf', 
        'HowCultureReallyWorks.pdf', 
        'Top5CultureProblems.pdf',
        'culture-playbook-101.pdf',
        'playbook-design-template.docx',
        'raci-model-framework.pdf',
        'culture-team-charter-template.docx',
        'maturity-self-assessment.pdf',
        'culture-patterns-self-assessment.pdf'
      ];
      if (!allowedFiles.includes(filename)) {
        return res.status(404).json({ message: "File not found" });
      }

      // Check if user has active subscription OR active trial
      let hasAccess = false;
      
      // Check for local trial (no Stripe needed)
      if (user?.trialStartDate) {
        const trialStart = new Date(user.trialStartDate);
        const trialEnd = new Date(trialStart);
        trialEnd.setDate(trialEnd.getDate() + 14);
        if (new Date() < trialEnd) {
          hasAccess = true;
        }
      }
      
      // Check for Stripe subscription
      if (!hasAccess && user?.stripeSubscriptionId) {
        const subscription = await storage.getSubscription(user.stripeSubscriptionId);
        if (subscription && (subscription.status === 'active' || subscription.status === 'trialing')) {
          hasAccess = true;
        }
      }
      
      if (!hasAccess) {
        return res.status(403).json({ message: "Subscription required" });
      }

      // Serve the file - use process.cwd() for reliable path resolution
      const filePath = path.join(process.cwd(), 'server', 'premium-content', filename);
      res.download(filePath, filename);
    } catch (error) {
      console.error("Error downloading premium content:", error);
      res.status(500).json({ message: "Failed to download file" });
    }
  });

  app.get('/api/products', async (req, res) => {
    try {
      const products = await storage.listProducts();
      res.json({ data: products });
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get('/api/products-with-prices', async (req, res) => {
    try {
      const rows = await storage.listProductsWithPrices();

      const productsMap = new Map();
      for (const row of rows as any[]) {
        if (!productsMap.has(row.product_id)) {
          productsMap.set(row.product_id, {
            id: row.product_id,
            name: row.product_name,
            description: row.product_description,
            active: row.product_active,
            metadata: row.product_metadata,
            prices: []
          });
        }
        if (row.price_id) {
          productsMap.get(row.product_id).prices.push({
            id: row.price_id,
            unit_amount: row.unit_amount,
            currency: row.currency,
            recurring: row.recurring,
            active: row.price_active,
            metadata: row.price_metadata,
          });
        }
      }

      res.json({ data: Array.from(productsMap.values()) });
    } catch (error) {
      console.error("Error fetching products with prices:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get('/api/prices', async (req, res) => {
    try {
      const prices = await storage.listPrices();
      res.json({ data: prices });
    } catch (error) {
      console.error("Error fetching prices:", error);
      res.status(500).json({ message: "Failed to fetch prices" });
    }
  });

  // Content library routes
  app.get('/api/content', async (req, res) => {
    try {
      const { category, search } = req.query;
      
      let content;
      if (search && typeof search === 'string') {
        content = await storage.searchContent(search);
      } else if (category && typeof category === 'string') {
        content = await storage.getContentByCategory(category);
      } else {
        content = await storage.getAllContent();
      }
      
      res.json({ data: content });
    } catch (error) {
      console.error("Error fetching content:", error);
      res.status(500).json({ message: "Failed to fetch content" });
    }
  });

  app.get('/api/content/popular', async (req, res) => {
    try {
      const items = await storage.getPopularContent(10);
      res.json({ data: items });
    } catch (error) {
      console.error("Error fetching popular content:", error);
      res.status(500).json({ message: "Failed to fetch popular content" });
    }
  });

  app.get('/api/content/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const item = await storage.getContentItem(id);
      
      if (!item) {
        return res.status(404).json({ message: "Content not found" });
      }
      
      res.json(item);
    } catch (error) {
      console.error("Error fetching content item:", error);
      res.status(500).json({ message: "Failed to fetch content item" });
    }
  });

  app.get('/api/daily-prompt', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const prompt = await storage.getDailyPrompt(userId);
      
      if (prompt) {
        try {
          await storage.markContentViewed(userId, prompt.id);
        } catch (viewError) {
          // Non-critical: don't fail if tracking view fails
          console.warn("Failed to track content view:", viewError);
        }
      }
      
      res.json(prompt || null);
    } catch (error) {
      console.error("Error fetching daily prompt:", error);
      res.status(500).json({ message: "Failed to fetch daily prompt" });
    }
  });

  // Engagement tracking routes
  app.post('/api/content/:id/view', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.incrementViewCount(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking view:", error);
      res.status(500).json({ message: "Failed to track view" });
    }
  });

  app.post('/api/content/:id/save', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contentId = parseInt(req.params.id);
      
      const alreadySaved = await storage.isContentSaved(userId, contentId);
      if (alreadySaved) {
        return res.status(400).json({ message: "Content already saved" });
      }
      
      await storage.saveContent(userId, contentId);
      res.json({ success: true, saved: true });
    } catch (error) {
      console.error("Error saving content:", error);
      res.status(500).json({ message: "Failed to save content" });
    }
  });

  app.delete('/api/content/:id/save', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contentId = parseInt(req.params.id);
      
      await storage.unsaveContent(userId, contentId);
      res.json({ success: true, saved: false });
    } catch (error) {
      console.error("Error unsaving content:", error);
      res.status(500).json({ message: "Failed to unsave content" });
    }
  });

  app.get('/api/saved-content', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const saved = await storage.getUserSavedContent(userId);
      res.json({ data: saved });
    } catch (error) {
      console.error("Error fetching saved content:", error);
      res.status(500).json({ message: "Failed to fetch saved content" });
    }
  });

  app.get('/api/popular-content', async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const popular = await storage.getPopularContent(limit);
      res.json({ data: popular });
    } catch (error) {
      console.error("Error fetching popular content:", error);
      res.status(500).json({ message: "Failed to fetch popular content" });
    }
  });

  // Toolkit usage tracking
  app.post('/api/toolkit/:slug/track', async (req, res) => {
    try {
      const { slug } = req.params;
      const { action } = req.body;
      
      if (!action || !['view', 'click', 'log'].includes(action)) {
        return res.status(400).json({ message: "Invalid action. Must be 'view', 'click', or 'log'" });
      }
      
      await storage.trackToolkitInteraction(slug, action);
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking toolkit usage:", error);
      res.status(500).json({ message: "Failed to track toolkit usage" });
    }
  });

  app.get('/api/toolkit/usage', async (req, res) => {
    try {
      const usage = await storage.getToolkitUsage();
      res.json({ data: usage });
    } catch (error) {
      console.error("Error fetching toolkit usage:", error);
      res.status(500).json({ message: "Failed to fetch toolkit usage" });
    }
  });

  // Toolkit access request - notify Jamie when user requests templates/diagnostics
  app.post('/api/toolkit/request-access', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const { itemId, itemTitle, itemType } = req.body;
      
      if (!itemId || !itemTitle || !itemType) {
        return res.status(400).json({ message: "Missing required fields" });
      }
      
      const userEmail = user?.email || 'unknown';
      
      // Send email notification to Jamie
      await sendToolkitRequestNotification(userEmail, itemId, itemTitle, itemType);
      
      // Also track this interaction
      await storage.trackToolkitInteraction(itemId, 'click');
      
      res.json({ success: true, message: "Request sent successfully" });
    } catch (error) {
      console.error("Error processing toolkit request:", error);
      res.status(500).json({ message: "Failed to process request" });
    }
  });

  // Analytics event tracking (works for both logged-in and anonymous users)
  app.post('/api/analytics/event', async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || null;
      const { eventType, eventData, page, referrer, userAgent } = req.body;
      
      if (!eventType) {
        return res.status(400).json({ message: "Event type is required" });
      }
      
      // Get or create session ID from cookie
      let sessionId = req.cookies?.analytics_session;
      if (!sessionId) {
        sessionId = uuidv4();
        res.cookie('analytics_session', sessionId, { 
          maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
          httpOnly: true,
          sameSite: 'lax'
        });
      }
      
      await storage.trackAnalyticsEvent({
        userId,
        sessionId,
        eventType,
        page,
        referrer,
        userAgent,
        eventData
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking analytics event:", error);
      res.status(500).json({ message: "Failed to track event" });
    }
  });
  
  // Get analytics summary (admin only for now)
  app.get('/api/analytics/summary', isAuthenticated, async (req: any, res) => {
    try {
      const summary = await storage.getAnalyticsSummary();
      res.json(summary);
    } catch (error) {
      console.error("Error fetching analytics summary:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
