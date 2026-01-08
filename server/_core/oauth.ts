import type { Express } from "express";
import { registerEmailAuthRoutes } from "./emailAuth";

/**
 * Register all authentication routes
 * 
 * Supported authentication methods:
 * - Email/Password: Local registration and login
 * 
 * Note: OAuth providers (GitHub, Google) can be added by implementing
 * similar patterns to tradovate-webhook's githubAuth.ts
 */
export function registerOAuthRoutes(app: Express) {
  // Register email/password auth routes
  // POST /api/auth/register - Register new user
  // POST /api/auth/login - Login with email/password
  // POST /api/auth/logout - Logout
  // GET /api/auth/status - Check auth status
  registerEmailAuthRoutes(app);

  console.log("[Auth] Email auth routes registered");
}
