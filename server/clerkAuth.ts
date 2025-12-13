import { clerkMiddleware, getAuth, requireAuth } from "@clerk/express";
import type { Express, RequestHandler } from "express";
import { storage } from "./storage";

export function setupClerkAuth(app: Express) {
  app.use(clerkMiddleware());
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const auth = getAuth(req);
  
  if (!auth.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  (req as any).auth = auth;
  next();
};

export async function syncUserToDatabase(userId: string, email?: string, firstName?: string, lastName?: string, profileImageUrl?: string) {
  await storage.upsertUser({
    id: userId,
    email: email || null,
    firstName: firstName || null,
    lastName: lastName || null,
    profileImageUrl: profileImageUrl || null,
  });
}
