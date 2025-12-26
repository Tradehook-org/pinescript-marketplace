import { eq, and, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, products, Product, InsertProduct, orders, Order, InsertOrder, orderItems, InsertOrderItem, userPurchases, InsertUserPurchase, coupons, Coupon, InsertCoupon, reviews, Review, InsertReview, bundles, Bundle, InsertBundle, bundleProducts, BundleProduct, InsertBundleProduct, userBundlePurchases, InsertUserBundlePurchase } from "../drizzle/schema";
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

// Product queries
export async function getAllProducts(): Promise<Product[]> {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(products).where(eq(products.isActive, true)).orderBy(products.name);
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
