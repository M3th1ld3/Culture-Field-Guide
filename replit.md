# Culture Field Guide

## Overview
A daily journal and toolkit app for employees who want to change their workplace culture from the inside - without formal management buy-in. Built on Jamie Notter's research-based culture change methodologies.

**Target User:** Individual employees who want to effect bottom-up culture change
**Business Model:** SaaS subscription ($19/mo or $199/yr via Stripe)
**Creator:** Jamie Notter (jamienotter.com) - culture consultant and author

## Current State
- Full-stack React + Express app with PostgreSQL database
- Replit Auth for user accounts (OIDC-based authentication)
- Persona-based UI customization (Hacker, Catalyst, Agent archetypes)
- Core pages: Dashboard, Field Notes (journal), Deep Dive (frameworks), Tracker, Resources

## Key Features
1. **Personality Quiz** - 6-question assessment that segments users into archetypes
2. **Daily Field Notes** - WATS-based prompts (Words, Actions, Thoughts, Stuff)
3. **Experiment Tracker** - Log and track culture "tweaks"
4. **Deep Dive** - Jamie's frameworks (Maturity Model, Culture Patterns)
5. **Resources** - Playbook templates and tools

## Architecture
- **Frontend:** React + Vite, TailwindCSS, shadcn/ui components, Wouter routing
- **Backend:** Express.js with Replit Auth (passport OIDC)
- **Database:** PostgreSQL with Drizzle ORM
- **Email:** Resend for transactional emails (toolkit access requests)
- **Key Tables:** users, sessions, journal_entries, experiments, toolkit_usage
- **Auth:** Replit Auth (OIDC-based, session cookies)

## User Preferences
- "Corporate Brutalist" aesthetic with softer, approachable language
- Default persona: Catalyst (not Hacker) for new users
- Field notes concept central to branding

## Primary Content Source
- **"Culture Change Made Easy" by Jamie Notter & Maddie Grant** - Most recent book and best source for app content
- PDF located at: attached_assets/source_docs/@appfiles/CCMEPrintReview copy.pdf
- Contains the 8 Culture Patterns (Appendix A), Maturity Model, Playbook Model, and core frameworks
- The 8 Culture Patterns: Heavy Agility, Awkward Collaboration, Intangible Growth, Micro Inclusion, Incomplete Innovation, Shallow Solutions, Incrementally Digital, Lagging Transparency

## Recent Changes
- December 2024: Renamed from "Culture Hacker" to "Culture Field Guide"
- December 2024: Added Replit Auth and PostgreSQL backend
- December 2024: Implemented persona-based UI customization
- December 2024: Added Impact Tracker with live data from journal entries
  - Journal entries now include impact rating (red/yellow/green), people affected, time invested
  - Impact rating is required before saving entries
  - Tracker metrics (Shift Score, Hacks Logged, Current Streak, People Reached) are live
  - Metric cards are expandable to show contributing entries
  - Charts include explanatory text
- December 2024: Reordered navigation: Field Notes → Impact Tracker → Deep Dive → Content Library
- December 2024: Added "Try These Next" section to Deep Dive pulling from content library
- December 2024: Content Library expanded to 200 items with search, bookmarking, and social sharing
- December 2024: Premium content paywall implemented
  - Maturity Model white paper changed from email-gate to subscription-only access
  - Secure download API route (/api/download/premium/:filename) with subscription verification
  - Premium PDFs moved to server/premium-content/ directory (protected from public access)
  - Blocking middleware added to prevent bypass through static file serving
- December 2024: Toolkit page redesigned with strategic tiers
  - Free Experiments: Safe Space Protocol, Feedback Fast, Decision Audit, Values Reality Check
  - Premium Templates: Playbook Template, Meeting Guide, WATS Deep Dive, Culture Playbook
  - Premium Diagnostics: Maturity Assessment, Hidden Patterns, Network Analysis
  - Outcome-focused messaging on each card
  - "Log to Field Notes" buttons prefill journal entries from toolkit items
  - Tabs for filtering: All, Experiments, Templates, Diagnostics, Free Only
  - Subscribe CTA at bottom for non-subscribers
- December 2024: Toolkit usage tracking infrastructure added
  - New toolkit_usage table tracks views, clicks, and logs per item (by slug)
  - API endpoints: POST /api/toolkit/:slug/track, GET /api/toolkit/usage
  - Frontend tracks clicks on "Access" and "Log to Field Notes" buttons
  - Data collecting in background; popularity badges can be added later
- December 2024: Migrated from Replit Auth to Clerk authentication
  - Supports social login (Google, GitHub, etc.) via Clerk
  - Frontend uses ClerkProvider, SignInButton, SignOutButton, UserButton
  - Backend uses @clerk/express middleware for route protection
  - Configure social providers in Clerk Dashboard
- December 2024: Changed from freemium to 14-day free trial model
  - All content now requires subscription (active or trialing status)
  - Removed "free" tier from Toolkit and "free pattern of the day" from Deep Dive
  - Subscription API returns trialInfo with daysRemaining for trial users
  - Local trial system: no credit card required for first 14 days
    - Users table has trialStartDate field for local trials
    - POST /api/start-trial endpoint starts a no-card trial
    - Stripe checkout only needed when trial ends or user wants to subscribe early
  - Single trial popup on login (no banners cluttering the UI)
- December 2024: Migrated from Clerk back to Replit Auth
  - Simpler authentication flow with OIDC
  - Login/logout via /api/login and /api/logout routes
  - Session-based auth with secure cookies
- December 2024: Fixed Stripe subscription button with proper error handling
- December 2024: Toolkit page improvements
  - Experiments redirect to Field Notes with structured prompts
  - Templates/Diagnostics show "Request Access" for non-subscribers
  - Clicking Request Access sends email notification to jamie@jamienotter.com via Resend
  - Single CTA at bottom instead of trial buttons on every card
- December 2024: Fixed persona persistence
  - Persona now saves to database when set via quiz
  - Loads from user profile on page refresh
  - All three paths (Hacker, Catalyst, Agent) persist correctly

## Phase 2 Roadmap
- Push notifications for daily prompts (browser + mobile PWA)
- Interactive diagnostic assessments
- PDF downloads for templates (once content is ready)
- Email-based daily prompt delivery
