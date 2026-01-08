export const ENV = {
  // App identification
  appId: process.env.VITE_APP_ID ?? "pinemart",
  appUrl: process.env.APP_URL ?? "https://pinemart.tradehook.org",
  
  // Authentication secrets
  cookieSecret: process.env.JWT_SECRET ?? "",
  jwtSecret: process.env.JWT_SECRET ?? "default-jwt-secret-for-development",
  
  // Database
  databaseUrl: process.env.DATABASE_URL ?? "",
  
  // GitHub OAuth (optional)
  githubClientId: process.env.GITHUB_CLIENT_ID ?? "",
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
  
  // Google OAuth (optional)
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
  
  // Admin/Owner
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  
  // Environment
  isProduction: process.env.NODE_ENV === "production",
  
  // External APIs
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
  
  // Stripe
  stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? "",
  stripePublishableKey: process.env.VITE_STRIPE_PUBLISHABLE_KEY ?? "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
};
