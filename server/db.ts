import { eq, desc, asc, sql, gte, lte, inArray, ne, or, and, gt } from "drizzle-orm";
import { calculateTier, getTierConfig, TierName } from "../shared/tiers";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, products, Product, InsertProduct, orders, Order, InsertOrder, orderItems, InsertOrderItem, userPurchases, InsertUserPurchase, coupons, Coupon, InsertCoupon, reviews, Review, InsertReview, bundles, Bundle, InsertBundle, bundleProducts, BundleProduct, InsertBundleProduct, userBundlePurchases, InsertUserBundlePurchase, referrals, Referral, InsertReferral, referralUsage, ReferralUsage, InsertReferralUsage, referralRewards, ReferralReward, InsertReferralReward, wishlists, Wishlist, InsertWishlist, subscriptionPlans, SubscriptionPlan, InsertSubscriptionPlan, userSubscriptions, UserSubscription, InsertUserSubscription, indicators, Indicator, InsertIndicator, userIndicatorPurchases, InsertUserIndicatorPurchase, indicatorReviews, InsertIndicatorReview, indicatorWishlists, InsertIndicatorWishlist, tradingViewSubmissions, TradingViewSubmission, InsertTradingViewSubmission, troubleshootingFeedback, TroubleshootingFeedback, InsertTroubleshootingFeedback, partnerInquiries, PartnerInquiry, InsertPartnerInquiry } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "stripeCustomerId"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Product queries
export async function getAllProducts(): Promise<Product[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(products).where(eq(products.isActive, true)).orderBy(products.name);
}

export async function getProductsByTradingStyle(tradingStyle: string): Promise<Product[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(products)
    .where(and(eq(products.isActive, true), eq(products.tradingStyle, tradingStyle as any)))
    .orderBy(desc(products.profitFactor));
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return result[0];
}

export async function getProductById(id: number): Promise<Product | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result[0];
}

export async function createProduct(product: InsertProduct): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(products).values(product);
  return Number(result[0].insertId);
}

export async function updateProduct(id: number, updates: Partial<InsertProduct>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(products).set(updates).where(eq(products.id, id));
}

// Order queries
export async function createOrder(order: InsertOrder): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(orders).values(order);
  return Number(result[0].insertId);
}

export async function getOrderById(id: number): Promise<Order | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return result[0];
}

export async function getOrderByCheckoutSession(sessionId: string): Promise<Order | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(orders).where(eq(orders.stripeCheckoutSessionId, sessionId)).limit(1);
  return result[0];
}

export async function updateOrderStatus(id: number, status: "pending" | "completed" | "failed" | "refunded", paymentIntentId?: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updates: any = { status };
  if (paymentIntentId) {
    updates.stripePaymentIntentId = paymentIntentId;
  }
  
  await db.update(orders).set(updates).where(eq(orders.id, id));
}

export async function getUserOrders(userId: number): Promise<Order[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
}

// Order items queries
export async function createOrderItem(item: InsertOrderItem): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(orderItems).values(item);
}

export async function getOrderItems(orderId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
}

// User purchases queries
export async function createUserPurchase(purchase: InsertUserPurchase): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(userPurchases).values(purchase);
}

export async function getUserPurchases(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(userPurchases).where(eq(userPurchases.userId, userId));
}

export async function hasUserPurchasedProduct(userId: number, productId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  const result = await db.select().from(userPurchases)
    .where(and(eq(userPurchases.userId, userId), eq(userPurchases.productId, productId)))
    .limit(1);
  
  return result.length > 0;
}

export async function updateUserStripeCustomerId(userId: number, stripeCustomerId: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(users).set({ stripeCustomerId }).where(eq(users.id, userId));
}

// Coupon queries
export async function getCouponByCode(code: string): Promise<Coupon | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(coupons).where(eq(coupons.code, code.toUpperCase())).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllCoupons(): Promise<Coupon[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(coupons).orderBy(desc(coupons.createdAt));
}

export async function createCoupon(coupon: InsertCoupon): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(coupons).values(coupon);
  return Number(result[0].insertId);
}

export async function updateCoupon(id: number, updates: Partial<InsertCoupon>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(coupons).set(updates).where(eq(coupons.id, id));
}

export async function incrementCouponUsage(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.execute(sql`UPDATE coupons SET usedCount = usedCount + 1 WHERE id = ${id}`);
}

// Review queries
export async function createReview(review: InsertReview): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(reviews).values(review);
  return Number(result[0].insertId);
}

export async function getProductReviews(productId: number): Promise<Review[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(reviews).where(eq(reviews.productId, productId)).orderBy(desc(reviews.createdAt));
}

export async function getUserReview(userId: number, productId: number): Promise<Review | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(reviews).where(
    and(eq(reviews.userId, userId), eq(reviews.productId, productId))
  ).limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function updateProductRating(productId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Calculate average rating and count
  const productReviews = await getProductReviews(productId);
  const reviewCount = productReviews.length;
  const averageRating = reviewCount > 0
    ? (productReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(2)
    : "0";

  await db.update(products)
    .set({ averageRating, reviewCount })
    .where(eq(products.id, productId));
}

// Bundle queries
export async function getAllBundles(): Promise<Bundle[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(bundles).where(eq(bundles.isActive, true));
}

export async function getBundleById(id: number): Promise<Bundle | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(bundles).where(eq(bundles.id, id)).limit(1);
  return result[0];
}

export async function getBundleBySlug(slug: string): Promise<Bundle | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(bundles).where(eq(bundles.slug, slug)).limit(1);
  return result[0];
}

export async function createBundle(bundle: InsertBundle): Promise<Bundle> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(bundles).values(bundle);
  return getBundleById(Number(result[0].insertId)) as Promise<Bundle>;
}

export async function updateBundle(id: number, bundle: Partial<InsertBundle>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Filter out undefined values
  const updateData: any = {};
  for (const [key, value] of Object.entries(bundle)) {
    if (value !== undefined) {
      updateData[key] = value;
    }
  }
  
  // Only update if there are values to update
  if (Object.keys(updateData).length > 0) {
    await db.update(bundles).set(updateData).where(eq(bundles.id, id));
  }
}

export async function deleteBundle(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(bundles).set({ isActive: false }).where(eq(bundles.id, id));
}

export async function getBundleProducts(bundleId: number): Promise<Product[]> {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select({ product: products })
    .from(bundleProducts)
    .innerJoin(products, eq(bundleProducts.productId, products.id))
    .where(eq(bundleProducts.bundleId, bundleId));
  
  return result.map(r => r.product);
}

export async function addProductToBundle(bundleId: number, productId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(bundleProducts).values({ bundleId, productId });
}

export async function removeProductFromBundle(bundleId: number, productId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(bundleProducts)
    .where(and(eq(bundleProducts.bundleId, bundleId), eq(bundleProducts.productId, productId)));
}

export async function checkBundleOwnership(userId: number, bundleId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  const result = await db
    .select()
    .from(userBundlePurchases)
    .where(and(eq(userBundlePurchases.userId, userId), eq(userBundlePurchases.bundleId, bundleId)))
    .limit(1);
  return result.length > 0;
}

export async function recordBundlePurchase(userId: number, bundleId: number, orderId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(userBundlePurchases).values({ userId, bundleId, orderId });
}

export async function getUserBundlePurchases(userId: number): Promise<number[]> {
  const db = await getDb();
  if (!db) return [];
  const result = await db
    .select({ bundleId: userBundlePurchases.bundleId })
    .from(userBundlePurchases)
    .where(eq(userBundlePurchases.userId, userId));
  return result.map(r => r.bundleId);
}


// ==================== Referral Helpers ====================

function generateReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed confusing chars like 0, O, 1, I
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function getUserReferral(userId: number): Promise<Referral | null> {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(referrals).where(eq(referrals.userId, userId)).limit(1);
  return result[0] || null;
}

export async function getReferralByCode(code: string): Promise<Referral | null> {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(referrals)
    .where(and(eq(referrals.code, code.toUpperCase()), eq(referrals.isActive, true)))
    .limit(1);
  return result[0] || null;
}

export async function createReferral(userId: number): Promise<Referral> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if user already has a referral code
  const existing = await getUserReferral(userId);
  if (existing) return existing;
  
  // Generate unique code
  let code = generateReferralCode();
  let attempts = 0;
  while (attempts < 10) {
    const existingCode = await getReferralByCode(code);
    if (!existingCode) break;
    code = generateReferralCode();
    attempts++;
  }
  
  // New users start at bronze tier
  const tierConfig = getTierConfig("bronze");
  
  await db.insert(referrals).values({
    userId,
    code,
    tier: "bronze",
    referrerDiscount: tierConfig.referrerDiscount,
    refereeDiscount: tierConfig.refereeDiscount,
  });
  
  return (await getUserReferral(userId))!;
}

export async function recordReferralUsage(
  referralId: number,
  referrerId: number,
  refereeId: number,
  discountApplied: number,
  rewardEarned: number
): Promise<ReferralUsage> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(referralUsage).values({
    referralId,
    referrerId,
    refereeId,
    discountApplied: discountApplied.toFixed(2),
    rewardEarned: rewardEarned.toFixed(2),
    status: 'pending',
  });
  
  const usageId = (result as any)[0].insertId;
  const usage = await db.select().from(referralUsage).where(eq(referralUsage.id, usageId)).limit(1);
  return usage[0];
}

export async function completeReferralUsage(usageId: number, orderId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Get the usage record
  const usage = await db.select().from(referralUsage).where(eq(referralUsage.id, usageId)).limit(1);
  if (!usage[0]) throw new Error("Referral usage not found");
  
  // Update usage status
  await db.update(referralUsage)
    .set({ status: 'completed', orderId })
    .where(eq(referralUsage.id, usageId));
  
  // Create reward for referrer
  await db.insert(referralRewards).values({
    userId: usage[0].referrerId,
    amount: usage[0].rewardEarned,
    source: 'referral',
    referralUsageId: usageId,
  });
  
  // Update referral stats and recalculate tier
  const referral = await db.select().from(referrals).where(eq(referrals.id, usage[0].referralId)).limit(1);
  if (referral[0]) {
    const newTotalReferrals = referral[0].totalReferrals + 1;
    const newTotalEarnings = parseFloat(referral[0].totalEarnings) + parseFloat(usage[0].rewardEarned);
    
    // Calculate new tier based on total referrals
    const newTier = calculateTier(newTotalReferrals);
    const tierConfig = getTierConfig(newTier);
    
    await db.update(referrals).set({
      totalReferrals: newTotalReferrals,
      totalEarnings: newTotalEarnings.toFixed(2),
      tier: newTier,
      referrerDiscount: tierConfig.referrerDiscount,
      refereeDiscount: tierConfig.refereeDiscount,
    }).where(eq(referrals.id, referral[0].id));
  }
}

export async function getUserReferralStats(userId: number): Promise<{
  referral: Referral | null;
  totalReferrals: number;
  totalEarnings: number;
  availableCredit: number;
  recentReferrals: ReferralUsage[];
}> {
  const db = await getDb();
  if (!db) return { referral: null, totalReferrals: 0, totalEarnings: 0, availableCredit: 0, recentReferrals: [] };
  
  const referral = await getUserReferral(userId);
  if (!referral) {
    return { referral: null, totalReferrals: 0, totalEarnings: 0, availableCredit: 0, recentReferrals: [] };
  }
  
  // Get available credit (unused rewards)
  const rewards = await db.select().from(referralRewards)
    .where(and(eq(referralRewards.userId, userId), eq(referralRewards.isUsed, false)));
  const availableCredit = rewards.reduce((sum, r) => sum + parseFloat(r.amount), 0);
  
  // Get recent referrals
  const recentReferrals = await db.select().from(referralUsage)
    .where(eq(referralUsage.referrerId, userId))
    .orderBy(desc(referralUsage.createdAt))
    .limit(10);
  
  return {
    referral,
    totalReferrals: referral.totalReferrals,
    totalEarnings: parseFloat(referral.totalEarnings),
    availableCredit,
    recentReferrals,
  };
}

export async function getUserAvailableCredit(userId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  const rewards = await db.select().from(referralRewards)
    .where(and(eq(referralRewards.userId, userId), eq(referralRewards.isUsed, false)));
  
  return rewards.reduce((sum, r) => sum + parseFloat(r.amount), 0);
}

export async function useReferralCredit(userId: number, amount: number, orderId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Get unused rewards
  const rewards = await db.select().from(referralRewards)
    .where(and(eq(referralRewards.userId, userId), eq(referralRewards.isUsed, false)))
    .orderBy(referralRewards.createdAt);
  
  let remaining = amount;
  for (const reward of rewards) {
    if (remaining <= 0) break;
    
    const rewardAmount = parseFloat(reward.amount);
    if (rewardAmount <= remaining) {
      // Use entire reward
      await db.update(referralRewards).set({
        isUsed: true,
        usedInOrderId: orderId,
      }).where(eq(referralRewards.id, reward.id));
      remaining -= rewardAmount;
    } else {
      // Partial use - mark as used and create new reward for remainder
      await db.update(referralRewards).set({
        isUsed: true,
        usedInOrderId: orderId,
        amount: remaining.toFixed(2),
      }).where(eq(referralRewards.id, reward.id));
      
      // Create new reward for the remainder
      await db.insert(referralRewards).values({
        userId,
        amount: (rewardAmount - remaining).toFixed(2),
        source: 'adjustment',
      });
      remaining = 0;
    }
  }
}

// ============ Wishlist Helpers ============

export async function getUserWishlist(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const wishlistItems = await db
    .select({
      id: wishlists.id,
      productId: wishlists.productId,
      createdAt: wishlists.createdAt,
      product: {
        id: products.id,
        name: products.name,
        slug: products.slug,
        description: products.description,
        price: products.price,
        complexity: products.complexity,
        winRate: products.winRate,
        profitFactor: products.profitFactor,
        averageRating: products.averageRating,
        reviewCount: products.reviewCount,
      }
    })
    .from(wishlists)
    .innerJoin(products, eq(wishlists.productId, products.id))
    .where(eq(wishlists.userId, userId))
    .orderBy(desc(wishlists.createdAt));
  
  return wishlistItems;
}

export async function addToWishlist(userId: number, productId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if already in wishlist
  const existing = await db
    .select()
    .from(wishlists)
    .where(and(eq(wishlists.userId, userId), eq(wishlists.productId, productId)))
    .limit(1);
  
  if (existing.length > 0) {
    return { success: true, message: "Already in wishlist" };
  }
  
  await db.insert(wishlists).values({ userId, productId });
  return { success: true, message: "Added to wishlist" };
}

export async function removeFromWishlist(userId: number, productId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .delete(wishlists)
    .where(and(eq(wishlists.userId, userId), eq(wishlists.productId, productId)));
  
  return { success: true };
}

export async function isInWishlist(userId: number, productId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  const result = await db
    .select({ id: wishlists.id })
    .from(wishlists)
    .where(and(eq(wishlists.userId, userId), eq(wishlists.productId, productId)))
    .limit(1);
  
  return result.length > 0;
}

export async function getWishlistProductIds(userId: number): Promise<number[]> {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select({ productId: wishlists.productId })
    .from(wishlists)
    .where(eq(wishlists.userId, userId));
  
  return result.map(r => r.productId);
}


// ============ Referral Leaderboard ============

export async function getReferralLeaderboard(limit: number = 10) {
  const db = await getDb();
  if (!db) return [];
  
  const leaderboard = await db
    .select({
      id: referrals.id,
      userId: referrals.userId,
      code: referrals.code,
      totalReferrals: referrals.totalReferrals,
      tier: referrals.tier,
      totalEarnings: referrals.totalEarnings,
      userName: users.name,
    })
    .from(referrals)
    .innerJoin(users, eq(referrals.userId, users.id))
    .where(gt(referrals.totalReferrals, 0))
    .orderBy(desc(referrals.totalReferrals), desc(referrals.totalEarnings))
    .limit(limit);
  
  return leaderboard.map((entry, index) => ({
    rank: index + 1,
    userName: entry.userName || 'Anonymous',
    totalReferrals: entry.totalReferrals,
    tier: entry.tier || 'bronze',
    totalEarnings: parseFloat(entry.totalEarnings || '0'),
  }));
}


// ============ Subscription Helpers ============

export async function getSubscriptionPlans() {
  const db = await getDb();
  if (!db) return [];
  
  const plans = await db
    .select()
    .from(subscriptionPlans)
    .where(eq(subscriptionPlans.isActive, true))
    .orderBy(subscriptionPlans.monthlyPrice);
  
  return plans;
}

export async function getSubscriptionPlanByTier(tier: string) {
  const db = await getDb();
  if (!db) return null;
  
  const plans = await db
    .select()
    .from(subscriptionPlans)
    .where(eq(subscriptionPlans.tier, tier as any))
    .limit(1);
  
  return plans[0] || null;
}

export async function getUserSubscription(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const subscriptions = await db
    .select({
      id: userSubscriptions.id,
      userId: userSubscriptions.userId,
      planId: userSubscriptions.planId,
      tier: userSubscriptions.tier,
      billingCycle: userSubscriptions.billingCycle,
      stripeSubscriptionId: userSubscriptions.stripeSubscriptionId,
      stripeCustomerId: userSubscriptions.stripeCustomerId,
      status: userSubscriptions.status,
      currentPeriodStart: userSubscriptions.currentPeriodStart,
      currentPeriodEnd: userSubscriptions.currentPeriodEnd,
      cancelAtPeriodEnd: userSubscriptions.cancelAtPeriodEnd,
      createdAt: userSubscriptions.createdAt,
      plan: {
        name: subscriptionPlans.name,
        tier: subscriptionPlans.tier,
        monthlyPrice: subscriptionPlans.monthlyPrice,
        yearlyPrice: subscriptionPlans.yearlyPrice,
        features: subscriptionPlans.features,
      }
    })
    .from(userSubscriptions)
    .innerJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id))
    .where(and(
      eq(userSubscriptions.userId, userId),
      eq(userSubscriptions.status, 'active')
    ))
    .orderBy(desc(userSubscriptions.createdAt))
    .limit(1);
  
  return subscriptions[0] || null;
}

export async function createUserSubscription(data: {
  userId: number;
  planId: number;
  tier: string;
  billingCycle: 'monthly' | 'yearly';
  stripeSubscriptionId?: string | null;
  stripeCustomerId?: string | null;
  status?: 'active' | 'cancelled' | 'past_due' | 'paused' | 'trialing';
  currentPeriodStart: Date;
  currentPeriodEnd?: Date | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(userSubscriptions).values({
    userId: data.userId,
    planId: data.planId,
    tier: data.tier as any,
    billingCycle: data.billingCycle,
    stripeSubscriptionId: data.stripeSubscriptionId || null,
    stripeCustomerId: data.stripeCustomerId || null,
    status: data.status || 'active',
    currentPeriodStart: data.currentPeriodStart,
    currentPeriodEnd: data.currentPeriodEnd || null,
  });
  
  const subscriptionId = (result as any)[0].insertId;
  return subscriptionId;
}

export async function updateUserSubscription(
  subscriptionId: number,
  updates: Partial<{
    status: 'active' | 'cancelled' | 'past_due' | 'paused' | 'trialing';
    currentPeriodStart: Date;
    currentPeriodEnd: Date;
    cancelAtPeriodEnd: boolean;
    tier: string;
    planId: number;
    billingCycle: 'monthly' | 'yearly';
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(userSubscriptions)
    .set(updates as any)
    .where(eq(userSubscriptions.id, subscriptionId));
}

export async function cancelUserSubscription(subscriptionId: number, cancelImmediately: boolean = false) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  if (cancelImmediately) {
    await db.update(userSubscriptions)
      .set({ status: 'cancelled' })
      .where(eq(userSubscriptions.id, subscriptionId));
  } else {
    await db.update(userSubscriptions)
      .set({ cancelAtPeriodEnd: true })
      .where(eq(userSubscriptions.id, subscriptionId));
  }
}

export async function getUserSubscriptionByStripeId(stripeSubscriptionId: string) {
  const db = await getDb();
  if (!db) return null;
  
  const subscriptions = await db
    .select()
    .from(userSubscriptions)
    .where(eq(userSubscriptions.stripeSubscriptionId, stripeSubscriptionId))
    .limit(1);
  
  return subscriptions[0] || null;
}

export async function canUserAccessAlgorithm(userId: number, productId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  // Get user's active subscription
  const subscription = await getUserSubscription(userId);
  if (!subscription) return false;
  
  // Get the product's tier
  const product = await db
    .select({ subscriptionTier: products.subscriptionTier })
    .from(products)
    .where(eq(products.id, productId))
    .limit(1);
  
  if (!product[0]) return false;
  
  // Check if user's tier is >= product's tier
  const userTierNum = parseInt(subscription.tier.replace('tier', ''));
  const productTierNum = parseInt((product[0].subscriptionTier || 'tier1').replace('tier', ''));
  
  return userTierNum >= productTierNum;
}

export async function getAccessibleProductsForUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const subscription = await getUserSubscription(userId);
  if (!subscription) return [];
  
  const userTierNum = parseInt(subscription.tier.replace('tier', ''));
  
  // Get all products where tier <= user's tier
  const accessibleProducts = await db
    .select()
    .from(products)
    .where(eq(products.isActive, true));
  
  return accessibleProducts.filter(p => {
    const productTierNum = parseInt((p.subscriptionTier || 'tier1').replace('tier', ''));
    return productTierNum <= userTierNum;
  });
}


// TradingView username management
export async function updateTradingViewUsername(userId: number, tradingViewUsername: string) {
  const db = await getDb();
  if (!db) return;
  
  await db.update(users)
    .set({ tradingViewUsername })
    .where(eq(users.id, userId));
}

export async function getUserTradingViewUsername(userId: number): Promise<string | null> {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db
    .select({ tradingViewUsername: users.tradingViewUsername })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  
  return result[0]?.tradingViewUsername || null;
}

// Admin subscription management
export async function getAllSubscribersWithDetails() {
  const db = await getDb();
  if (!db) return [];
  
  const subscribers = await db
    .select({
      subscriptionId: userSubscriptions.id,
      userId: userSubscriptions.userId,
      tier: userSubscriptions.tier,
      billingCycle: userSubscriptions.billingCycle,
      status: userSubscriptions.status,
      currentPeriodStart: userSubscriptions.currentPeriodStart,
      currentPeriodEnd: userSubscriptions.currentPeriodEnd,
      cancelAtPeriodEnd: userSubscriptions.cancelAtPeriodEnd,
      subscriptionCreatedAt: userSubscriptions.createdAt,
      userName: users.name,
      userEmail: users.email,
      tradingViewUsername: users.tradingViewUsername,
      planName: subscriptionPlans.name,
      monthlyPrice: subscriptionPlans.monthlyPrice,
      yearlyPrice: subscriptionPlans.yearlyPrice,
    })
    .from(userSubscriptions)
    .innerJoin(users, eq(userSubscriptions.userId, users.id))
    .innerJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id))
    .orderBy(userSubscriptions.status, userSubscriptions.currentPeriodEnd);
  
  return subscribers;
}

export async function getActiveSubscribers() {
  const db = await getDb();
  if (!db) return [];
  
  const subscribers = await db
    .select({
      subscriptionId: userSubscriptions.id,
      userId: userSubscriptions.userId,
      tier: userSubscriptions.tier,
      status: userSubscriptions.status,
      currentPeriodEnd: userSubscriptions.currentPeriodEnd,
      userName: users.name,
      userEmail: users.email,
      tradingViewUsername: users.tradingViewUsername,
      planName: subscriptionPlans.name,
    })
    .from(userSubscriptions)
    .innerJoin(users, eq(userSubscriptions.userId, users.id))
    .innerJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id))
    .where(eq(userSubscriptions.status, 'active'))
    .orderBy(userSubscriptions.currentPeriodEnd);
  
  return subscribers;
}

export async function getExpiredOrCancelledSubscribers() {
  const db = await getDb();
  if (!db) return [];
  
  const subscribers = await db
    .select({
      subscriptionId: userSubscriptions.id,
      userId: userSubscriptions.userId,
      tier: userSubscriptions.tier,
      status: userSubscriptions.status,
      currentPeriodEnd: userSubscriptions.currentPeriodEnd,
      cancelAtPeriodEnd: userSubscriptions.cancelAtPeriodEnd,
      userName: users.name,
      userEmail: users.email,
      tradingViewUsername: users.tradingViewUsername,
      planName: subscriptionPlans.name,
    })
    .from(userSubscriptions)
    .innerJoin(users, eq(userSubscriptions.userId, users.id))
    .innerJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id))
    .where(
      or(
        eq(userSubscriptions.status, 'cancelled'),
        eq(userSubscriptions.status, 'past_due'),
        and(
          eq(userSubscriptions.status, 'active'),
          eq(userSubscriptions.cancelAtPeriodEnd, true)
        )
      )
    )
    .orderBy(userSubscriptions.currentPeriodEnd);
  
  return subscribers;
}

export async function getSubscriptionStats() {
  const db = await getDb();
  if (!db) return { total: 0, active: 0, cancelled: 0, pastDue: 0, pendingCancellation: 0 };
  
  const allSubs = await db.select().from(userSubscriptions);
  
  const stats = {
    total: allSubs.length,
    active: allSubs.filter(s => s.status === 'active' && !s.cancelAtPeriodEnd).length,
    cancelled: allSubs.filter(s => s.status === 'cancelled').length,
    pastDue: allSubs.filter(s => s.status === 'past_due').length,
    pendingCancellation: allSubs.filter(s => s.status === 'active' && s.cancelAtPeriodEnd).length,
  };
  
  return stats;
}


// Get subscriptions that need renewal reminders (3-7 days before renewal)
export async function getSubscriptionsDueForRenewalReminder(daysBeforeRenewal: number) {
  const db = await getDb();
  if (!db) return [];
  
  const now = new Date();
  const targetDate = new Date(now);
  targetDate.setDate(targetDate.getDate() + daysBeforeRenewal);
  
  // Get subscriptions that renew on the target date (within the same day)
  const startOfDay = new Date(targetDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(targetDate);
  endOfDay.setHours(23, 59, 59, 999);
  
  const subscribers = await db
    .select({
      subscriptionId: userSubscriptions.id,
      userId: userSubscriptions.userId,
      tier: userSubscriptions.tier,
      billingCycle: userSubscriptions.billingCycle,
      currentPeriodEnd: userSubscriptions.currentPeriodEnd,
      userName: users.name,
      userEmail: users.email,
    })
    .from(userSubscriptions)
    .innerJoin(users, eq(userSubscriptions.userId, users.id))
    .where(
      and(
        eq(userSubscriptions.status, 'active'),
        eq(userSubscriptions.cancelAtPeriodEnd, false),
        gt(userSubscriptions.currentPeriodEnd, startOfDay),
        sql`${userSubscriptions.currentPeriodEnd} <= ${endOfDay}`
      )
    );
  
  return subscribers;
}

// Mark that a renewal reminder was sent (to avoid duplicates)
export async function markRenewalReminderSent(subscriptionId: number, daysBeforeRenewal: number) {
  // For now, we'll just log this. In production, you might want to track this in a separate table
  console.log(`[Renewal Reminder] Marked reminder sent for subscription ${subscriptionId} (${daysBeforeRenewal} days before)`);
}


// Get user order history with items
export async function getUserOrderHistory(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const userOrders = await db.select().from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt));
  
  // Get items for each order
  const ordersWithItems = await Promise.all(
    userOrders.map(async (order) => {
      const items = await db.select().from(orderItems)
        .where(eq(orderItems.orderId, order.id));
      return {
        ...order,
        items,
      };
    })
  );
  
  return ordersWithItems;
}


// ============================================
// INDICATOR HELPERS
// ============================================

export async function getAllIndicators() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get indicators: database not available");
    return [];
  }

  const result = await db.select().from(indicators)
    .where(eq(indicators.isActive, true))
    .orderBy(desc(indicators.isFeatured), desc(indicators.createdAt));
  return result;
}

export async function getIndicatorBySlug(slug: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get indicator: database not available");
    return undefined;
  }

  const result = await db.select().from(indicators)
    .where(eq(indicators.slug, slug))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getIndicatorById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get indicator: database not available");
    return undefined;
  }

  const result = await db.select().from(indicators)
    .where(eq(indicators.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createIndicator(indicator: InsertIndicator) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db.insert(indicators).values(indicator);
  return result;
}

export async function updateIndicator(id: number, updates: Partial<InsertIndicator>) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.update(indicators)
    .set(updates)
    .where(eq(indicators.id, id));
}

export async function deleteIndicator(id: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Soft delete by setting isActive to false
  await db.update(indicators)
    .set({ isActive: false })
    .where(eq(indicators.id, id));
}

export async function getUserIndicatorPurchases(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user indicator purchases: database not available");
    return [];
  }

  const result = await db.select({
    indicatorId: userIndicatorPurchases.indicatorId,
    purchasedAt: userIndicatorPurchases.purchasedAt,
  })
    .from(userIndicatorPurchases)
    .where(eq(userIndicatorPurchases.userId, userId));
  return result;
}

export async function hasUserPurchasedIndicator(userId: number, indicatorId: number) {
  const db = await getDb();
  if (!db) {
    return false;
  }

  const result = await db.select()
    .from(userIndicatorPurchases)
    .where(and(
      eq(userIndicatorPurchases.userId, userId),
      eq(userIndicatorPurchases.indicatorId, indicatorId)
    ))
    .limit(1);
  return result.length > 0;
}

export async function createIndicatorPurchase(purchase: InsertUserIndicatorPurchase) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.insert(userIndicatorPurchases).values(purchase);
}

// Indicator wishlist helpers
export async function getUserIndicatorWishlist(userId: number) {
  const db = await getDb();
  if (!db) {
    return [];
  }

  const result = await db.select({
    indicatorId: indicatorWishlists.indicatorId,
  })
    .from(indicatorWishlists)
    .where(eq(indicatorWishlists.userId, userId));
  return result.map(w => w.indicatorId);
}

export async function addIndicatorToWishlist(userId: number, indicatorId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Check if already in wishlist
  const existing = await db.select()
    .from(indicatorWishlists)
    .where(and(
      eq(indicatorWishlists.userId, userId),
      eq(indicatorWishlists.indicatorId, indicatorId)
    ))
    .limit(1);

  if (existing.length === 0) {
    await db.insert(indicatorWishlists).values({ userId, indicatorId });
  }
}

export async function removeIndicatorFromWishlist(userId: number, indicatorId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.delete(indicatorWishlists)
    .where(and(
      eq(indicatorWishlists.userId, userId),
      eq(indicatorWishlists.indicatorId, indicatorId)
    ));
}


// ==================== Email/Password Authentication ====================

// In-memory password hash storage (will be migrated to DB column later)
const passwordHashes = new Map<string, string>();

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user by email: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function setUserPasswordHash(openId: string, passwordHash: string): Promise<void> {
  // Store password hash in memory for now
  // In production, this should be stored in a database column
  passwordHashes.set(openId, passwordHash);
  
  // Also try to store in database if passwordHash column exists
  const db = await getDb();
  if (db) {
    try {
      // Try to update the passwordHash column if it exists
      await db.execute(
        sql`UPDATE users SET passwordHash = ${passwordHash} WHERE openId = ${openId}`
      );
    } catch (error) {
      // Column might not exist yet, that's okay - we have in-memory fallback
      console.log("[Database] passwordHash column not available, using in-memory storage");
    }
  }
}

export async function getUserPasswordHash(openId: string): Promise<string | null> {
  // First check in-memory storage
  const inMemoryHash = passwordHashes.get(openId);
  if (inMemoryHash) {
    return inMemoryHash;
  }

  // Try to get from database
  const db = await getDb();
  if (db) {
    try {
      const result = await db.execute(
        sql`SELECT passwordHash FROM users WHERE openId = ${openId} LIMIT 1`
      );
      const rows = result[0] as unknown as any[];
      if (rows.length > 0 && rows[0].passwordHash) {
        return rows[0].passwordHash;
      }
    } catch (error) {
      // Column might not exist
      console.log("[Database] Could not retrieve passwordHash from database");
    }
  }

  return null;
}


// ============================================
// TROUBLESHOOTING FEEDBACK HELPERS
// ============================================

export async function createTroubleshootingFeedback(data: {
  issueId: string;
  helpful: boolean;
  userId?: number | null;
}) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create troubleshooting feedback: database not available");
    return null;
  }

  const result = await db.insert(troubleshootingFeedback).values({
    issueId: data.issueId,
    helpful: data.helpful,
    userId: data.userId || null,
  });

  return result;
}

export async function getTroubleshootingFeedbackStats() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get troubleshooting feedback stats: database not available");
    return [];
  }

  const stats = await db
    .select({
      issueId: troubleshootingFeedback.issueId,
      helpfulCount: sql<number>`SUM(CASE WHEN ${troubleshootingFeedback.helpful} = true THEN 1 ELSE 0 END)`,
      notHelpfulCount: sql<number>`SUM(CASE WHEN ${troubleshootingFeedback.helpful} = false THEN 1 ELSE 0 END)`,
      totalCount: sql<number>`COUNT(*)`,
    })
    .from(troubleshootingFeedback)
    .groupBy(troubleshootingFeedback.issueId)
    .orderBy(desc(sql`COUNT(*)`));

  return stats.map(s => ({
    issueId: s.issueId,
    helpfulCount: Number(s.helpfulCount) || 0,
    notHelpfulCount: Number(s.notHelpfulCount) || 0,
    totalCount: Number(s.totalCount) || 0,
    helpfulPercentage: s.totalCount > 0 
      ? Math.round((Number(s.helpfulCount) / Number(s.totalCount)) * 100) 
      : 0,
  }));
}


// ============================================
// PARTNER INQUIRY HELPERS
// ============================================

export async function createPartnerInquiry(data: {
  companyName: string;
  contactName: string;
  email: string;
  phone?: string | null;
  website?: string | null;
  companySize?: string | null;
  partnershipType: string;
  message: string;
  userId?: number | null;
}) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create partner inquiry: database not available");
    return null;
  }
  
  const result = await db.insert(partnerInquiries).values({
    companyName: data.companyName,
    contactName: data.contactName,
    email: data.email,
    phone: data.phone || null,
    website: data.website || null,
    companySize: data.companySize || null,
    partnershipType: data.partnershipType,
    message: data.message,
    userId: data.userId || null,
  });
  
  return result;
}

export async function getAllPartnerInquiries() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get partner inquiries: database not available");
    return [];
  }
  
  return db
    .select()
    .from(partnerInquiries)
    .orderBy(desc(partnerInquiries.createdAt));
}

export async function getPartnerInquiryById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get partner inquiry: database not available");
    return null;
  }
  
  const results = await db
    .select()
    .from(partnerInquiries)
    .where(eq(partnerInquiries.id, id))
    .limit(1);
  
  return results[0] || null;
}

export async function updatePartnerInquiryStatus(id: number, status: 'pending' | 'contacted' | 'in_progress' | 'approved' | 'rejected') {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update partner inquiry status: database not available");
    return null;
  }
  
  return db
    .update(partnerInquiries)
    .set({ status })
    .where(eq(partnerInquiries.id, id));
}

// ==================== Password Hash Operations ====================

export async function setUserPasswordHash(openId: string, passwordHash: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot set password hash: database not available");
    return;
  }

  try {
    await db
      .update(users)
      .set({ passwordHash })
      .where(eq(users.openId, openId));
  } catch (error) {
    console.error("[Database] Failed to set password hash:", error);
    throw error;
  }
}

export async function getUserPasswordHash(openId: string): Promise<string | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const results = await db
      .select({ passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.openId, openId))
      .limit(1);
    
    return results[0]?.passwordHash || null;
  } catch (error) {
    console.error("[Database] Failed to get password hash:", error);
    return null;
  }
}
