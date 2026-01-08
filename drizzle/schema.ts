import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  passwordHash: text("passwordHash"),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
  tradingViewUsername: varchar("tradingViewUsername", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Products table - Pine Script algorithms for sale
 */
export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description").notNull(),
  longDescription: text("longDescription"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  stripePriceId: varchar("stripePriceId", { length: 255 }),
  stripeProductId: varchar("stripeProductId", { length: 255 }),
  fileKey: varchar("fileKey", { length: 512 }).notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }),
  complexity: mysqlEnum("complexity", ["low", "medium", "high"]).default("medium"),
  subscriptionTier: mysqlEnum("subscriptionTier", ["tier1", "tier2", "tier3", "tier4"]).default("tier1"),
  imageUrl: varchar("imageUrl", { length: 512 }),
  // Performance metrics
  winRate: decimal("winRate", { precision: 5, scale: 2 }), // e.g., 65.50
  profitFactor: decimal("profitFactor", { precision: 5, scale: 2 }), // e.g., 2.30
  maxDrawdown: decimal("maxDrawdown", { precision: 5, scale: 2 }), // e.g., 15.20
  avgTrade: decimal("avgTrade", { precision: 10, scale: 2 }), // e.g., 125.50
  totalTrades: int("totalTrades"), // e.g., 450
  // Ratings
  averageRating: decimal("averageRating", { precision: 3, scale: 2 }).default("0"), // e.g., 4.50
  reviewCount: int("reviewCount").default(0).notNull(),
  isFeatured: boolean("isFeatured").default(false).notNull(),
  tradingStyle: mysqlEnum("tradingStyle", ["scalping", "swing-trading", "trend-following", "mean-reversion", "breakout", "pattern-recognition"]),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

/**
 * Orders table - tracks purchase transactions
 */
export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }),
  stripeCheckoutSessionId: varchar("stripeCheckoutSessionId", { length: 255 }),
  totalAmount: decimal("totalAmount", { precision: 10, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

/**
 * Order items - individual products in an order
 */
export const orderItems = mysqlTable("orderItems", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull(),
  productId: int("productId").notNull(),
  productName: varchar("productName", { length: 255 }).notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;

/**
 * User purchases - tracks which products a user owns
 */
export const userPurchases = mysqlTable("userPurchases", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  productId: int("productId").notNull(),
  orderId: int("orderId").notNull(),
  purchasedAt: timestamp("purchasedAt").defaultNow().notNull(),
});

export type UserPurchase = typeof userPurchases.$inferSelect;
export type InsertUserPurchase = typeof userPurchases.$inferInsert;

/**
 * Coupons table - discount codes for checkout
 */
export const coupons = mysqlTable("coupons", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  discountType: mysqlEnum("discountType", ["percentage", "fixed"]).notNull(),
  discountValue: decimal("discountValue", { precision: 10, scale: 2 }).notNull(),
  stripeCouponId: varchar("stripeCouponId", { length: 255 }),
  maxUses: int("maxUses"),
  usedCount: int("usedCount").default(0).notNull(),
  expiresAt: timestamp("expiresAt"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Coupon = typeof coupons.$inferSelect;
export type InsertCoupon = typeof coupons.$inferInsert;

/**
 * Reviews table - user ratings and feedback for products
 */
export const reviews = mysqlTable("reviews", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  productId: int("productId").notNull(),
  rating: int("rating").notNull(), // 1-5 stars
  title: varchar("title", { length: 200 }),
  comment: text("comment"),
  isVerifiedPurchase: boolean("isVerifiedPurchase").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

/**
 * Bundles table for grouped product packages with discounts
 */
export const bundles = mysqlTable("bundles", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description").notNull(),
  longDescription: text("longDescription"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  originalPrice: decimal("originalPrice", { precision: 10, scale: 2 }).notNull(),
  discountPercentage: int("discountPercentage").notNull(),
  stripePriceId: varchar("stripePriceId", { length: 255 }),
  stripeProductId: varchar("stripeProductId", { length: 255 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Bundle = typeof bundles.$inferSelect;
export type InsertBundle = typeof bundles.$inferInsert;

/**
 * Junction table linking bundles to products
 */
export const bundleProducts = mysqlTable("bundle_products", {
  id: int("id").autoincrement().primaryKey(),
  bundleId: int("bundleId").notNull(),
  productId: int("productId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BundleProduct = typeof bundleProducts.$inferSelect;
export type InsertBundleProduct = typeof bundleProducts.$inferInsert;

/**
 * User bundle purchases - tracks which bundles a user owns
 */
export const userBundlePurchases = mysqlTable("user_bundle_purchases", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  bundleId: int("bundleId").notNull(),
  orderId: int("orderId").notNull(),
  purchasedAt: timestamp("purchasedAt").defaultNow().notNull(),
});

export type UserBundlePurchase = typeof userBundlePurchases.$inferSelect;
export type InsertUserBundlePurchase = typeof userBundlePurchases.$inferInsert;

/**
 * Referrals table - tracks user referral codes and their usage
 */
export const referrals = mysqlTable("referrals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // The user who owns this referral code
  code: varchar("code", { length: 20 }).notNull().unique(), // Unique referral code
  totalReferrals: int("totalReferrals").default(0).notNull(), // Number of successful referrals
  totalEarnings: decimal("totalEarnings", { precision: 10, scale: 2 }).default("0").notNull(), // Total earnings from referrals
  // Tiered rewards - tier determines discount percentages
  tier: mysqlEnum("tier", ["bronze", "silver", "gold", "platinum"]).default("bronze").notNull(),
  // Dynamic discounts based on tier (updated when tier changes)
  referrerDiscount: int("referrerDiscount").default(10).notNull(), // % credit for referrer
  refereeDiscount: int("refereeDiscount").default(15).notNull(), // % discount for new customer
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = typeof referrals.$inferInsert;

/**
 * Referral usage - tracks when a referral code is used
 */
export const referralUsage = mysqlTable("referral_usage", {
  id: int("id").autoincrement().primaryKey(),
  referralId: int("referralId").notNull(), // The referral code used
  referrerId: int("referrerId").notNull(), // The user who referred (code owner)
  refereeId: int("refereeId").notNull(), // The new customer who used the code
  orderId: int("orderId"), // The order where the referral was applied
  discountApplied: decimal("discountApplied", { precision: 10, scale: 2 }).notNull(), // Amount saved by referee
  rewardEarned: decimal("rewardEarned", { precision: 10, scale: 2 }).notNull(), // Credit earned by referrer
  status: mysqlEnum("status", ["pending", "completed", "cancelled"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ReferralUsage = typeof referralUsage.$inferSelect;
export type InsertReferralUsage = typeof referralUsage.$inferInsert;

/**
 * Referral rewards - store credit earned from referrals
 */
export const referralRewards = mysqlTable("referral_rewards", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // User who earned the reward
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(), // Credit amount
  source: mysqlEnum("source", ["referral", "bonus", "adjustment"]).default("referral").notNull(),
  referralUsageId: int("referralUsageId"), // Link to the referral that generated this reward
  isUsed: boolean("isUsed").default(false).notNull(),
  usedInOrderId: int("usedInOrderId"), // Order where this credit was applied
  expiresAt: timestamp("expiresAt"), // Optional expiration
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ReferralReward = typeof referralRewards.$inferSelect;
export type InsertReferralReward = typeof referralRewards.$inferInsert;

/**
 * Wishlist table - User's saved products for later
 */
export const wishlists = mysqlTable("wishlists", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  productId: int("productId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Wishlist = typeof wishlists.$inferSelect;
export type InsertWishlist = typeof wishlists.$inferInsert;


/**
 * Subscription plans - defines the 4 tiers
 */
export const subscriptionPlans = mysqlTable("subscription_plans", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  tier: mysqlEnum("tier", ["free", "tier1", "tier2", "tier3", "tier4"]).notNull().unique(),
  description: text("description"),
  monthlyPrice: decimal("monthlyPrice", { precision: 10, scale: 2 }).notNull(),
  yearlyPrice: decimal("yearlyPrice", { precision: 10, scale: 2 }).notNull(),
  stripeMonthlyPriceId: varchar("stripeMonthlyPriceId", { length: 255 }),
  stripeYearlyPriceId: varchar("stripeYearlyPriceId", { length: 255 }),
  stripeProductId: varchar("stripeProductId", { length: 255 }),
  features: text("features"), // JSON array of feature strings
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type InsertSubscriptionPlan = typeof subscriptionPlans.$inferInsert;

/**
 * User subscriptions - tracks active subscriptions
 */
export const userSubscriptions = mysqlTable("user_subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  planId: int("planId").notNull(),
  tier: mysqlEnum("tier", ["free", "tier1", "tier2", "tier3", "tier4"]).notNull(),
  billingCycle: mysqlEnum("billingCycle", ["monthly", "yearly"]).default("monthly").notNull(),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
  status: mysqlEnum("status", ["active", "cancelled", "past_due", "paused", "trialing"]).default("active").notNull(),
  currentPeriodStart: timestamp("currentPeriodStart"),
  currentPeriodEnd: timestamp("currentPeriodEnd"),
  cancelAtPeriodEnd: boolean("cancelAtPeriodEnd").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserSubscription = typeof userSubscriptions.$inferSelect;
export type InsertUserSubscription = typeof userSubscriptions.$inferInsert;


/**
 * Indicators table - Pine Script indicators for sale (separate from algorithms)
 */
export const indicators = mysqlTable("indicators", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description").notNull(),
  longDescription: text("longDescription"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  stripePriceId: varchar("stripePriceId", { length: 255 }),
  stripeProductId: varchar("stripeProductId", { length: 255 }),
  fileKey: varchar("fileKey", { length: 512 }),
  fileName: varchar("fileName", { length: 255 }),
  category: varchar("category", { length: 100 }),
  complexity: mysqlEnum("complexity", ["low", "medium", "high"]).default("medium"),
  tier: varchar("tier", { length: 100 }).default("technical-indicator"),
  imageUrl: varchar("imageUrl", { length: 512 }),
  // Features list (JSON array of feature strings)
  features: text("features"),
  // Ratings
  averageRating: decimal("averageRating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: int("reviewCount").default(0).notNull(),
  isFeatured: boolean("isFeatured").default(false).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Indicator = typeof indicators.$inferSelect;
export type InsertIndicator = typeof indicators.$inferInsert;

/**
 * User indicator purchases - tracks which indicators a user owns
 */
export const userIndicatorPurchases = mysqlTable("user_indicator_purchases", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  indicatorId: int("indicatorId").notNull(),
  orderId: int("orderId").notNull(),
  purchasedAt: timestamp("purchasedAt").defaultNow().notNull(),
});

export type UserIndicatorPurchase = typeof userIndicatorPurchases.$inferSelect;
export type InsertUserIndicatorPurchase = typeof userIndicatorPurchases.$inferInsert;

/**
 * Indicator reviews - user ratings and feedback for indicators
 */
export const indicatorReviews = mysqlTable("indicator_reviews", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  indicatorId: int("indicatorId").notNull(),
  rating: int("rating").notNull(), // 1-5 stars
  title: varchar("title", { length: 200 }),
  comment: text("comment"),
  isVerifiedPurchase: boolean("isVerifiedPurchase").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type IndicatorReview = typeof indicatorReviews.$inferSelect;
export type InsertIndicatorReview = typeof indicatorReviews.$inferInsert;

/**
 * Indicator wishlist - User's saved indicators for later
 */
export const indicatorWishlists = mysqlTable("indicator_wishlists", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  indicatorId: int("indicatorId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type IndicatorWishlist = typeof indicatorWishlists.$inferSelect;
export type InsertIndicatorWishlist = typeof indicatorWishlists.$inferInsert;


/**
 * TradingView username submissions - Collect usernames from subscribers
 */
export const tradingViewSubmissions = mysqlTable("trading_view_submissions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  tradingViewUsername: varchar("tradingViewUsername", { length: 100 }).notNull(),
  subscriptionId: int("subscriptionId").notNull().references(() => userSubscriptions.id),
  email: varchar("email", { length: 320 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TradingViewSubmission = typeof tradingViewSubmissions.$inferSelect;
export type InsertTradingViewSubmission = typeof tradingViewSubmissions.$inferInsert;


/**
 * Troubleshooting feedback - Track user feedback on help articles
 */
export const troubleshootingFeedback = mysqlTable("troubleshooting_feedback", {
  id: int("id").autoincrement().primaryKey(),
  issueId: varchar("issueId", { length: 100 }).notNull(), // e.g., "indicator-not-showing"
  userId: int("userId").references(() => users.id), // nullable for anonymous feedback
  helpful: boolean("helpful").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  userAgent: text("userAgent"), // optional browser info for debugging
  ipHash: varchar("ipHash", { length: 64 }), // hashed IP for rate limiting
});

export type TroubleshootingFeedback = typeof troubleshootingFeedback.$inferSelect;
export type InsertTroubleshootingFeedback = typeof troubleshootingFeedback.$inferInsert;


/**
 * Partner inquiries - Companies interested in partnering with TradeHook
 */
export const partnerInquiries = mysqlTable("partner_inquiries", {
  id: int("id").autoincrement().primaryKey(),
  companyName: varchar("companyName", { length: 200 }).notNull(),
  contactName: varchar("contactName", { length: 200 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  website: varchar("website", { length: 500 }),
  companySize: varchar("companySize", { length: 50 }),
  partnershipType: varchar("partnershipType", { length: 100 }).notNull(),
  message: text("message").notNull(),
  status: mysqlEnum("status", ["pending", "contacted", "in_progress", "approved", "rejected"]).default("pending").notNull(),
  userId: int("userId").references(() => users.id), // nullable for anonymous submissions
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type PartnerInquiry = typeof partnerInquiries.$inferSelect;
export type InsertPartnerInquiry = typeof partnerInquiries.$inferInsert;
