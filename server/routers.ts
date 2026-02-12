import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import { storageGet } from "./storage";
import { createCheckoutSession, stripe } from "./stripe";
import { users as usersTable } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { calculateTier, getTierConfig, getNextTier, getReferralsToNextTier, getTierProgress, getAllTierBenefits, TierName } from "../shared/tiers";
import { createSubscriptionCheckoutSession, createCustomerPortalSession, cancelSubscription, updateSubscriptionTier, previewSubscriptionChange } from "./subscriptionStripe";
import { SUBSCRIPTION_TIERS } from "../shared/subscriptionTiers";
import { sendEmailNotification, getTradingViewAccessGrantedEmail } from "./emailNotification";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  products: router({
    list: publicProcedure.query(async () => {
      return db.getAllProducts();
    }),
    
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const product = await db.getProductBySlug(input.slug);
        if (!product) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Product not found' });
        }
        return product;
      }),

    getByTradingStyle: publicProcedure
      .input(z.object({ tradingStyle: z.string() }))
      .query(async ({ input }) => {
        return db.getProductsByTradingStyle(input.tradingStyle);
      }),

    checkOwnership: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.hasUserPurchasedProduct(ctx.user.id, input.productId);
      }),

    // Admin endpoints
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        longDescription: z.string().optional(),
        price: z.string().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        await db.updateProduct(id, updates);
        return { success: true };
      }),
  }),

  orders: router({
    myOrders: protectedProcedure.query(async ({ ctx }) => {
      const orders = await db.getUserOrders(ctx.user.id);
      
      // Get order items for each order
      const ordersWithItems = await Promise.all(
        orders.map(async (order) => {
          const items = await db.getOrderItems(order.id);
          return { ...order, items };
        })
      );
      
      return ordersWithItems;
    }),

    myPurchases: protectedProcedure.query(async ({ ctx }) => {
      const purchases = await db.getUserPurchases(ctx.user.id);
      
      // Get product details for each purchase
      const purchasesWithProducts = await Promise.all(
        purchases.map(async (purchase) => {
          const product = await db.getProductById(purchase.productId);
          return { ...purchase, product };
        })
      );
      
      return purchasesWithProducts;
    }),
  }),

  checkout: router({
    createSession: protectedProcedure
      .input(z.object({
        items: z.array(z.object({
          type: z.enum(['product', 'bundle']),
          id: z.number(),
        })),
        couponCode: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user.email) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Email is required' });
        }

        const origin = ctx.req.headers.origin || `${ctx.req.protocol}://${ctx.req.get('host')}`;
        
        const checkoutUrl = await createCheckoutSession(
          ctx.user.id,
          ctx.user.email,
          ctx.user.name || 'Customer',
          input.items,
          origin,
          input.couponCode
        );

        return { checkoutUrl };
      }),
    
    // Get billing portal URL for managing payment methods
    getBillingPortal: protectedProcedure
      .mutation(async ({ ctx }) => {
        if (!ctx.user.stripeCustomerId) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'No payment history found. Complete a purchase first.' });
        }
        
        const origin = ctx.req.headers.origin || `${ctx.req.protocol}://${ctx.req.get('host')}`;
        const portalUrl = await createCustomerPortalSession(ctx.user.stripeCustomerId, `${origin}/profile`);
        
        return { portalUrl };
      }),
  }),

  coupons: router({
    // Admin: List all coupons
    list: adminProcedure.query(async () => {
      return db.getAllCoupons();
    }),

    // Admin: Create coupon
    create: adminProcedure
      .input(z.object({
        code: z.string().min(3).max(50),
        discountType: z.enum(['percentage', 'fixed']),
        discountValue: z.string(),
        maxUses: z.number().optional(),
        expiresAt: z.date().optional(),
      }))
      .mutation(async ({ input }) => {
        // Create Stripe coupon
        const stripeCoupon = await stripe.coupons.create({
          name: input.code.toUpperCase(),
          ...(input.discountType === 'percentage' 
            ? { percent_off: parseFloat(input.discountValue) }
            : { amount_off: Math.round(parseFloat(input.discountValue) * 100), currency: 'usd' }
          ),
          ...(input.expiresAt && { redeem_by: Math.floor(input.expiresAt.getTime() / 1000) }),
          ...(input.maxUses && { max_redemptions: input.maxUses }),
        });

        // Save to database
        const couponId = await db.createCoupon({
          code: input.code.toUpperCase(),
          discountType: input.discountType,
          discountValue: input.discountValue,
          stripeCouponId: stripeCoupon.id,
          maxUses: input.maxUses,
          expiresAt: input.expiresAt,
          isActive: true,
        });

        return { success: true, couponId };
      }),

    // Admin: Toggle coupon active status
    toggleActive: adminProcedure
      .input(z.object({
        id: z.number(),
        isActive: z.boolean(),
      }))
      .mutation(async ({ input }) => {
        await db.updateCoupon(input.id, { isActive: input.isActive });
        return { success: true };
      }),

    // Public: Validate coupon code
    validate: publicProcedure
      .input(z.object({
        code: z.string(),
      }))
      .query(async ({ input }) => {
        const coupon = await db.getCouponByCode(input.code);

        if (!coupon) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Invalid coupon code' });
        }

        if (!coupon.isActive) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Coupon is no longer active' });
        }

        if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Coupon has expired' });
        }

        if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Coupon usage limit reached' });
        }

        return {
          valid: true,
          code: coupon.code,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
        };
      }),
  }),

  reviews: router({
    // Get reviews for a product
    list: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        const productReviews = await db.getProductReviews(input.productId);
        const database = await db.getDb();
        
        if (!database) {
          return productReviews.map(review => ({
            ...review,
            userName: "Anonymous",
          }));
        }
        
        // Get user info for each review
        const reviewsWithUsers = await Promise.all(
          productReviews.map(async (review) => {
            const userResult = await database.select().from(usersTable).where(eq(usersTable.id, review.userId)).limit(1);
            const user = userResult[0];
            return {
              ...review,
              userName: user?.name || "Anonymous",
            };
          })
        );
        
        return reviewsWithUsers;
      }),

    // Create a review (must have purchased the product)
    create: protectedProcedure
      .input(z.object({
        productId: z.number(),
        rating: z.number().min(1).max(5),
        title: z.string().optional(),
        comment: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Check if user has purchased the product
        const hasPurchased = await db.hasUserPurchasedProduct(ctx.user.id, input.productId);
        if (!hasPurchased) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'You must purchase this product before reviewing it' });
        }

        // Check if user already reviewed this product
        const existingReview = await db.getUserReview(ctx.user.id, input.productId);
        if (existingReview) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'You have already reviewed this product' });
        }

        // Create review
        const reviewId = await db.createReview({
          userId: ctx.user.id,
          productId: input.productId,
          rating: input.rating,
          title: input.title,
          comment: input.comment,
          isVerifiedPurchase: true,
        });

        // Update product rating
        await db.updateProductRating(input.productId);

        return { success: true, reviewId };
      }),

    // Check if user can review a product
    canReview: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ ctx, input }) => {
        const hasPurchased = await db.hasUserPurchasedProduct(ctx.user.id, input.productId);
        const hasReviewed = await db.getUserReview(ctx.user.id, input.productId);
        
        return {
          canReview: hasPurchased && !hasReviewed,
          hasPurchased,
          hasReviewed: !!hasReviewed,
        };
      }),
  }),

  bundles: router({
    // List all active bundles
    list: publicProcedure.query(async () => {
      const bundlesList = await db.getAllBundles();
      // Fetch products for each bundle
      const bundlesWithProducts = await Promise.all(
        bundlesList.map(async (bundle) => {
          const products = await db.getBundleProducts(bundle.id);
          return { ...bundle, products };
        })
      );
      return bundlesWithProducts;
    }),

    // Get bundle by slug
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const bundle = await db.getBundleBySlug(input.slug);
        if (!bundle) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Bundle not found' });
        }
        const products = await db.getBundleProducts(bundle.id);
        return { ...bundle, products };
      }),

    // Check bundle ownership
    checkOwnership: protectedProcedure
      .input(z.object({ bundleId: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.checkBundleOwnership(ctx.user.id, input.bundleId);
      }),

    // Admin: Create bundle
    create: adminProcedure
      .input(z.object({
        name: z.string(),
        slug: z.string(),
        description: z.string(),
        longDescription: z.string().optional(),
        price: z.number(),
        originalPrice: z.number(),
        discountPercentage: z.number(),
        productIds: z.array(z.number()),
      }))
      .mutation(async ({ input }) => {
        const { productIds, ...bundleData } = input;
        
        // Create bundle
        const bundle = await db.createBundle({
          ...bundleData,
          price: input.price.toString(),
          originalPrice: input.originalPrice.toString(),
        });

        // Add products to bundle
        for (const productId of productIds) {
          await db.addProductToBundle(bundle.id, productId);
        }

        return bundle;
      }),

    // Admin: Update bundle
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        longDescription: z.string().optional(),
        price: z.number().optional(),
        originalPrice: z.number().optional(),
        discountPercentage: z.number().optional(),
        isActive: z.boolean().optional(),
        productIds: z.array(z.number()).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, productIds, price, originalPrice, ...updateData } = input;
        
        // Update bundle
        const bundleUpdate: any = { ...updateData };
        if (price !== undefined) bundleUpdate.price = price.toString();
        if (originalPrice !== undefined) bundleUpdate.originalPrice = originalPrice.toString();
        
        await db.updateBundle(id, bundleUpdate);

        // Update products if provided
        if (productIds) {
          // Get current products
          const currentProducts = await db.getBundleProducts(id);
          const currentProductIds = currentProducts.map(p => p.id);

          // Remove products not in new list
          for (const productId of currentProductIds) {
            if (!productIds.includes(productId)) {
              await db.removeProductFromBundle(id, productId);
            }
          }

          // Add new products
          for (const productId of productIds) {
            if (!currentProductIds.includes(productId)) {
              await db.addProductToBundle(id, productId);
            }
          }
        }

        return { success: true };
      }),

    // Admin: Delete bundle (soft delete)
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteBundle(input.id);
        return { success: true };
      }),
  }),

  // Referral Program
  referrals: router({
    // Get or create user's referral code with tier info
    getMyReferral: protectedProcedure.query(async ({ ctx }) => {
      let referral = await db.getUserReferral(ctx.user.id);
      if (!referral) {
        referral = await db.createReferral(ctx.user.id);
      }
      
      // Add tier progression info
      const currentTier = referral.tier as TierName || calculateTier(referral.totalReferrals);
      const tierConfig = getTierConfig(currentTier);
      const nextTier = getNextTier(currentTier);
      const nextTierConfig = nextTier ? getTierConfig(nextTier) : null;
      const referralsToNext = getReferralsToNextTier(referral.totalReferrals);
      const progress = getTierProgress(referral.totalReferrals);
      
      return {
        ...referral,
        tierInfo: {
          current: tierConfig,
          next: nextTierConfig,
          referralsToNext,
          progress,
        },
      };
    }),

    // Get referral stats for dashboard with tier info
    getStats: protectedProcedure.query(async ({ ctx }) => {
      const stats = await db.getUserReferralStats(ctx.user.id);
      
      if (!stats.referral) {
        return {
          ...stats,
          tierInfo: null,
          allTiers: getAllTierBenefits(),
        };
      }
      
      const currentTier = stats.referral.tier as TierName || calculateTier(stats.totalReferrals);
      const tierConfig = getTierConfig(currentTier);
      const nextTier = getNextTier(currentTier);
      const nextTierConfig = nextTier ? getTierConfig(nextTier) : null;
      const referralsToNext = getReferralsToNextTier(stats.totalReferrals);
      const progress = getTierProgress(stats.totalReferrals);
      
      return {
        ...stats,
        tierInfo: {
          current: tierConfig,
          next: nextTierConfig,
          referralsToNext,
          progress,
        },
        allTiers: getAllTierBenefits(),
      };
    }),

    // Validate a referral code (for checkout)
    validateCode: publicProcedure
      .input(z.object({ code: z.string() }))
      .query(async ({ input }) => {
        const referral = await db.getReferralByCode(input.code);
        if (!referral) {
          return { valid: false, discount: 0, message: 'Invalid referral code' };
        }
        return {
          valid: true,
          discount: referral.refereeDiscount,
          message: `${referral.refereeDiscount}% discount will be applied!`,
        };
      }),

    // Apply referral code at checkout (called before Stripe session)
    applyCode: protectedProcedure
      .input(z.object({
        code: z.string(),
        orderTotal: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const referral = await db.getReferralByCode(input.code);
        if (!referral) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Invalid referral code' });
        }

        // Can't use your own referral code
        if (referral.userId === ctx.user.id) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Cannot use your own referral code' });
        }

        const discountAmount = (input.orderTotal * referral.refereeDiscount) / 100;
        const rewardAmount = (input.orderTotal * 0.10); // 10% reward for referrer

        // Record the referral usage (pending until order completes)
        const usage = await db.recordReferralUsage(
          referral.id,
          referral.userId,
          ctx.user.id,
          discountAmount,
          rewardAmount
        );

        return {
          usageId: usage.id,
          discountAmount,
          discountPercentage: referral.refereeDiscount,
          newTotal: input.orderTotal - discountAmount,
        };
      }),

    // Get available credit balance
    getCredit: protectedProcedure.query(async ({ ctx }) => {
      return { credit: await db.getUserAvailableCredit(ctx.user.id) };
    }),

    // Generate shareable link for a bundle
    getShareLink: protectedProcedure
      .input(z.object({ bundleSlug: z.string().optional() }))
      .query(async ({ ctx, input }) => {
        let referral = await db.getUserReferral(ctx.user.id);
        if (!referral) {
          referral = await db.createReferral(ctx.user.id);
        }

        const baseUrl = process.env.VITE_APP_URL || '';
        let shareUrl = `${baseUrl}/bundles?ref=${referral.code}`;
        if (input.bundleSlug) {
          shareUrl = `${baseUrl}/bundles/${input.bundleSlug}?ref=${referral.code}`;
        }

        return {
          code: referral.code,
          shareUrl,
          discount: referral.refereeDiscount,
        };
      }),

    // Get referral leaderboard
    getLeaderboard: publicProcedure
      .input(z.object({ limit: z.number().min(1).max(50).default(10) }).optional())
      .query(async ({ input }) => {
        const limit = input?.limit || 10;
        return db.getReferralLeaderboard(limit);
      }),
  }),

  // Wishlist router
  wishlist: router({
    // Get user's wishlist
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserWishlist(ctx.user.id);
    }),

    // Get wishlist product IDs (for quick check)
    getIds: protectedProcedure.query(async ({ ctx }) => {
      return db.getWishlistProductIds(ctx.user.id);
    }),

    // Add product to wishlist
    add: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return db.addToWishlist(ctx.user.id, input.productId);
      }),

    // Remove product from wishlist
    remove: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return db.removeFromWishlist(ctx.user.id, input.productId);
      }),

    // Check if product is in wishlist
    check: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ ctx, input }) => {
        return { inWishlist: await db.isInWishlist(ctx.user.id, input.productId) };
      }),
  }),

  // Subscription router
  subscriptions: router({
    // Get all subscription plans
    getPlans: publicProcedure.query(async () => {
      const plans = await db.getSubscriptionPlans();
      return plans.map(plan => ({
        ...plan,
        monthlyPrice: parseFloat(plan.monthlyPrice),
        yearlyPrice: parseFloat(plan.yearlyPrice),
        features: (() => { try { return plan.features ? JSON.parse(plan.features) : []; } catch { return plan.features ? plan.features.split(",").map((s: string) => s.trim()) : []; } })(),
      }));
    }),

    // Get tier configuration
    getTierInfo: publicProcedure.query(() => {
      return SUBSCRIPTION_TIERS;
    }),

    // Get user's current subscription
    getCurrent: protectedProcedure.query(async ({ ctx }) => {
      const subscription = await db.getUserSubscription(ctx.user.id);
      if (!subscription) return null;
      
      return {
        ...subscription,
        plan: {
          ...subscription.plan,
          monthlyPrice: parseFloat(subscription.plan.monthlyPrice),
          yearlyPrice: parseFloat(subscription.plan.yearlyPrice),
          features: (() => { try { return subscription.plan.features ? JSON.parse(subscription.plan.features) : []; } catch { return subscription.plan.features ? subscription.plan.features.split(",").map((s: string) => s.trim()) : []; } })(),
        }
      };
    }),

    // Sign up for free tier (no payment required)
    signupFree: protectedProcedure
      .mutation(async ({ ctx }) => {
        // Check if user already has a subscription
        const existing = await db.getUserSubscription(ctx.user.id);
        if (existing) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'You already have an active subscription' });
        }

        // Get the free plan
        const plans = await db.getSubscriptionPlans();
        const freePlan = plans.find(p => p.tier === 'free');
        if (!freePlan) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Free plan not found' });
        }

        // Create free subscription
        // Use a far-future date (year 2037) for free tier - MySQL timestamp max is 2038
        const farFuture = new Date('2037-12-31T23:59:59Z');
        
        await db.createUserSubscription({
          userId: ctx.user.id,
          planId: freePlan.id,
          tier: 'free',
          status: 'active',
          billingCycle: 'monthly',
          currentPeriodStart: new Date(),
          currentPeriodEnd: farFuture, // Free tier effectively never expires
        });

        return { success: true };
      }),

    // Create subscription checkout session
    createCheckout: protectedProcedure
      .input(z.object({
        tier: z.enum(['tier1', 'tier2', 'tier3', 'tier4']),
        billingCycle: z.enum(['monthly', 'yearly']),
      }))
      .mutation(async ({ ctx, input }) => {
        const baseUrl = process.env.VITE_APP_URL || 'http://localhost:3000';
        
        const session = await createSubscriptionCheckoutSession(
          ctx.user.id,
          ctx.user.email || '',
          input.tier,
          input.billingCycle,
          `${baseUrl}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
          `${baseUrl}/pricing`,
          ctx.user.stripeCustomerId || undefined
        );

        return session;
      }),

    // Get customer portal link
    getPortalLink: protectedProcedure.query(async ({ ctx }) => {
      const subscription = await db.getUserSubscription(ctx.user.id);
      if (!subscription || !subscription.stripeCustomerId) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'No active subscription found' });
      }

      const baseUrl = process.env.VITE_APP_URL || 'http://localhost:3000';
      const portalUrl = await createCustomerPortalSession(
        subscription.stripeCustomerId,
        `${baseUrl}/subscription`
      );

      return { url: portalUrl };
    }),

    // Cancel subscription
    cancel: protectedProcedure
      .input(z.object({ immediately: z.boolean().default(false) }))
      .mutation(async ({ ctx, input }) => {
        const subscription = await db.getUserSubscription(ctx.user.id);
        if (!subscription || !subscription.stripeSubscriptionId) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'No active subscription found' });
        }

        await cancelSubscription(subscription.stripeSubscriptionId, input.immediately);
        await db.cancelUserSubscription(subscription.id, input.immediately);

        return { success: true };
      }),

    // Check if user can access a specific algorithm
    canAccess: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ ctx, input }) => {
        return { canAccess: await db.canUserAccessAlgorithm(ctx.user.id, input.productId) };
      }),

    // Get all accessible products for user
    getAccessibleProducts: protectedProcedure.query(async ({ ctx }) => {
      return db.getAccessibleProductsForUser(ctx.user.id);
    }),

    // Admin: Get all subscribers with details
    adminGetAllSubscribers: adminProcedure.query(async () => {
      return db.getAllSubscribersWithDetails();
    }),

    // Admin: Get active subscribers
    adminGetActiveSubscribers: adminProcedure.query(async () => {
      return db.getActiveSubscribers();
    }),

    // Admin: Get expired/cancelled subscribers
    adminGetExpiredSubscribers: adminProcedure.query(async () => {
      return db.getExpiredOrCancelledSubscribers();
    }),

    // Admin: Get subscription stats
    adminGetStats: adminProcedure.query(async () => {
      return db.getSubscriptionStats();
    }),

    // Preview subscription tier change
    previewChange: protectedProcedure
      .input(z.object({
        newTier: z.enum(['tier1', 'tier2', 'tier3', 'tier4']),
        billingCycle: z.enum(['monthly', 'yearly']),
      }))
      .query(async ({ ctx, input }) => {
        const subscription = await db.getUserSubscription(ctx.user.id);
        if (!subscription || !subscription.stripeSubscriptionId) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'No active subscription found' });
        }
        
        if (subscription.tier === input.newTier) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Already on this tier' });
        }

        const preview = await previewSubscriptionChange(
          subscription.stripeSubscriptionId,
          input.newTier,
          input.billingCycle
        );

        return preview;
      }),

    // Change subscription tier (upgrade/downgrade)
    changeTier: protectedProcedure
      .input(z.object({
        newTier: z.enum(['tier1', 'tier2', 'tier3', 'tier4']),
        billingCycle: z.enum(['monthly', 'yearly']),
      }))
      .mutation(async ({ ctx, input }) => {
        const subscription = await db.getUserSubscription(ctx.user.id);
        if (!subscription || !subscription.stripeSubscriptionId) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'No active subscription found' });
        }
        
        if (subscription.tier === input.newTier) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Already on this tier' });
        }

        // Update in Stripe with proration
        const result = await updateSubscriptionTier(
          subscription.stripeSubscriptionId,
          input.newTier,
          input.billingCycle
        );

        // Update local database
        const newPlan = await db.getSubscriptionPlanByTier(input.newTier);
        if (newPlan) {
          await db.updateUserSubscription(subscription.id, {
            tier: input.newTier,
            planId: newPlan.id,
            billingCycle: input.billingCycle,
          });
        }

        return result;
      }),

    // Admin: Trigger renewal reminders manually
    adminTriggerRenewalReminders: adminProcedure.mutation(async () => {
      const { sendRenewalReminders } = await import('./renewalReminders');
      const result = await sendRenewalReminders();
      return result;
    }),

    // Admin: Send TradingView access granted email
    adminSendAccessGrantedEmail: adminProcedure
      .input(z.object({ 
        userId: z.number(),
        tier: z.string(),
      }))
      .mutation(async ({ input }) => {
        const user = await db.getUserById(input.userId);
        if (!user) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
        }
        
        const tradingViewUsername = await db.getUserTradingViewUsername(input.userId);
        if (!tradingViewUsername) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'User has not set TradingView username' });
        }
        
        if (!user.email) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'User has no email address' });
        }
        
        const emailContent = getTradingViewAccessGrantedEmail({
          userName: user.name || 'Subscriber',
          tier: input.tier,
          tradingViewUsername,
        });
        
        const success = await sendEmailNotification({
          to: user.email,
          subject: emailContent.subject,
          html: emailContent.html,
        });
        
        if (!success) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to send email' });
        }
        
        return { success: true };
      }),
  }),

  // User profile management
  profile: router({
    // Get user's TradingView username
    getTradingViewUsername: protectedProcedure.query(async ({ ctx }) => {
      return { tradingViewUsername: await db.getUserTradingViewUsername(ctx.user.id) };
    }),

    // Update user's TradingView username
    updateTradingViewUsername: protectedProcedure
      .input(z.object({ tradingViewUsername: z.string().min(1).max(100) }))
      .mutation(async ({ ctx, input }) => {
        // Get old username to check if this is a new entry or update
        const oldUsername = await db.getUserTradingViewUsername(ctx.user.id);
        
        await db.updateTradingViewUsername(ctx.user.id, input.tradingViewUsername);
        
        // Notify admin when user sets their TradingView username
        const subscription = await db.getUserSubscription(ctx.user.id);
        const tierName = subscription ? {
          free: 'Free',
          tier1: 'Pattern-Based',
          tier2: 'Technical Indicator',
          tier3: 'Advanced Scalping',
          tier4: 'Specialty Suite',
        }[subscription.tier] || subscription.tier : 'No subscription';
        
        // Send notification to owner via Manus notification system
        const { notifyOwner } = await import("./_core/notification");
        await notifyOwner({
          title: oldUsername 
            ? `📝 TradingView Username Updated: ${input.tradingViewUsername}`
            : `🆕 TradingView Username Set: ${input.tradingViewUsername}`,
          content: `A user has ${oldUsername ? 'updated' : 'set'} their TradingView username.\n\n` +
            `**User:** ${ctx.user.name || ctx.user.email}\n` +
            `**Email:** ${ctx.user.email}\n` +
            `**Plan:** ${tierName}${subscription ? ` (${subscription.billingCycle})` : ''}\n` +
            `**TradingView Username:** ${input.tradingViewUsername}\n` +
            (oldUsername ? `**Previous Username:** ${oldUsername}\n` : '') +
            `\nPlease grant TradingView access to this user.`
        });
        
        // Also send email notification to mtmgbs@tradehook.tech
        await sendEmailNotification({
          to: 'mtmgbs@tradehook.tech',
          subject: oldUsername 
            ? `📝 TradingView Username Updated: ${input.tradingViewUsername}`
            : `🆕 New TradingView Username Submission: ${input.tradingViewUsername}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; border-radius: 10px 10px 0 0;">
                <h1 style="color: white; margin: 0; font-size: 24px;">
                  ${oldUsername ? '📝 TradingView Username Updated' : '🆕 New TradingView Username Submission'}
                </h1>
              </div>
              
              <div style="background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-top: none;">
                <p style="font-size: 16px; color: #334155;">
                  A user has ${oldUsername ? 'updated' : 'submitted'} their TradingView username and needs access granted.
                </p>
                
                <div style="background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 20px 0;">
                  <h3 style="margin: 0 0 15px 0; color: #1e293b;">User Details</h3>
                  <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                      <td style="padding: 8px 0; color: #64748b;">Name:</td>
                      <td style="padding: 8px 0; color: #1e293b; font-weight: bold;">${ctx.user.name || 'Not provided'}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; color: #64748b;">Email:</td>
                      <td style="padding: 8px 0; color: #1e293b;">${ctx.user.email || 'Not provided'}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; color: #64748b;">Subscription:</td>
                      <td style="padding: 8px 0; color: #1e293b;">${tierName}${subscription ? ` (${subscription.billingCycle})` : ''}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; color: #64748b;">TradingView Username:</td>
                      <td style="padding: 8px 0; color: #10b981; font-weight: bold; font-size: 18px;">${input.tradingViewUsername}</td>
                    </tr>
                    ${oldUsername ? `
                    <tr>
                      <td style="padding: 8px 0; color: #64748b;">Previous Username:</td>
                      <td style="padding: 8px 0; color: #ef4444;">${oldUsername}</td>
                    </tr>
                    ` : ''}
                  </table>
                </div>
                
                <div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 15px; margin: 20px 0;">
                  <p style="color: #92400e; margin: 0; font-weight: bold;">⚠️ Action Required</p>
                  <p style="color: #92400e; margin: 10px 0 0 0;">
                    Please grant TradingView access to this user within 24 hours.
                  </p>
                </div>
                
                <p style="font-size: 12px; color: #64748b; margin-top: 30px;">
                  This is an automated notification from PineScript Market.
                </p>
              </div>
              
              <div style="background: #1e293b; padding: 20px; border-radius: 0 0 10px 10px; text-align: center;">
                <p style="color: #94a3b8; margin: 0; font-size: 12px;">
                  © ${new Date().getFullYear()} PineScript Market. All rights reserved.
                </p>
              </div>
            </div>
          `,
        });
        
        return { success: true };
      }),
    
    // Get complete order history
    getOrderHistory: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserOrderHistory(ctx.user.id);
    }),
    
    // Get subscription history
    getSubscriptionHistory: protectedProcedure.query(async ({ ctx }) => {
      const subscription = await db.getUserSubscription(ctx.user.id);
      if (!subscription) return null;
      
      // Get plan details
      const plan = await db.getSubscriptionPlanByTier(subscription.tier);
      
      return {
        ...subscription,
        planName: plan?.name || subscription.tier,
        planPrice: subscription.billingCycle === 'monthly' 
          ? plan?.monthlyPrice 
          : plan?.yearlyPrice,
      };
    }),
  }),

  // Indicators router
  indicators: router({
    list: publicProcedure.query(async () => {
      return db.getAllIndicators();
    }),

    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const indicator = await db.getIndicatorBySlug(input.slug);
        if (!indicator) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Indicator not found' });
        }
        return indicator;
      }),

    checkOwnership: protectedProcedure
      .input(z.object({ indicatorId: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.hasUserPurchasedIndicator(ctx.user.id, input.indicatorId);
      }),

    // Wishlist
    getWishlist: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserIndicatorWishlist(ctx.user.id);
    }),

    addToWishlist: protectedProcedure
      .input(z.object({ indicatorId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.addIndicatorToWishlist(ctx.user.id, input.indicatorId);
        return { success: true };
      }),

    removeFromWishlist: protectedProcedure
      .input(z.object({ indicatorId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.removeIndicatorFromWishlist(ctx.user.id, input.indicatorId);
        return { success: true };
      }),

    // Admin endpoints
    create: adminProcedure
      .input(z.object({
        name: z.string(),
        slug: z.string(),
        description: z.string(),
        longDescription: z.string().optional(),
        price: z.string(),
        fileKey: z.string(),
        fileName: z.string(),
        category: z.string().optional(),
        complexity: z.enum(['low', 'medium', 'high']).optional(),
        subscriptionTier: z.enum(['tier1', 'tier2', 'tier3', 'tier4']).optional(),
        imageUrl: z.string().optional(),
        features: z.string().optional(),
        isFeatured: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createIndicator(input);
        return { success: true };
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        longDescription: z.string().optional(),
        price: z.string().optional(),
        imageUrl: z.string().optional(),
        features: z.string().optional(),
        isFeatured: z.boolean().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        await db.updateIndicator(id, updates);
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteIndicator(input.id);
        return { success: true };
      }),
  }),

  // PineScript to NinjaScript Converter (subscription-only)
  converter: router({
    convert: protectedProcedure
      .input(z.object({
        pineScript: z.string().min(1).max(50000),
      }))
      .mutation(async ({ ctx, input }) => {
        // Check if user has an active subscription
        const subscription = await db.getUserSubscription(ctx.user.id);
        if (!subscription || subscription.status !== 'active') {
          throw new TRPCError({ 
            code: 'FORBIDDEN', 
            message: 'An active subscription is required to use the converter. Please subscribe to access this feature.' 
          });
        }

        // Import LLM helper
        const { invokeLLM } = await import("./_core/llm");

        const systemPrompt = `You are an expert code converter specializing in converting TradingView PineScript v5 indicators to NinjaTrader 8 NinjaScript (C#).

Key conversion rules:

1. **Class Structure:**
   - Inherit directly from Indicator class
   - Use OnStateChange() with State.SetDefaults, State.Configure, State.DataLoaded
   - Use OnBarUpdate() for bar processing

2. **State Machine:**
   - State.SetDefaults: Name, Description, Calculate, IsOverlay, AddPlot(), property defaults
   - State.Configure: AddDataSeries() calls only
   - State.DataLoaded: Series<T>, indicator instances, Brushes

3. **Type Conversions:**
   - float → double
   - na → double.NaN
   - na(value) → double.IsNaN(value)
   - nz(value, default) → (double.IsNaN(value) ? default : value)

4. **Function Mappings:**
   - ta.sma(src, len) → SMA(src, len)[0]
   - ta.ema(src, len) → EMA(src, len)[0]
   - ta.rsi(src, len) → RSI(len, 3)[0]
   - ta.macd(...) → MACD(fast, slow, signal) with .Default, .Avg, .Diff
   - ta.atr(len) → ATR(len)[0]
   - ta.highest(src, len) → MAX(src, len)[0]
   - ta.lowest(src, len) → MIN(src, len)[0]
   - ta.crossover(a, b) → CrossAbove(a, b, 1)
   - ta.crossunder(a, b) → CrossBelow(a, b, 1)
   - ta.stdev(src, len) → StdDev(src, len)[0]
   - close → Close[0], close[n] → Close[n]
   - open → Open[0], high → High[0], low → Low[0], volume → Volume[0]
   - bar_index → CurrentBar

5. **Critical Requirements:**
   - Add \`if (CurrentBar < Period) return;\` guard at start of OnBarUpdate()
   - Cache indicator references in State.DataLoaded
   - Use [NinjaScriptProperty], [Range], [Display] attributes for parameters
   - Use AddPlot() in SetDefaults, assign via Values[n][0] in OnBarUpdate()
   - Handle Brush serialization with [XmlIgnore] and serialize helper

6. **Output Format:**
   - Provide complete, compilable C# code
   - Include all necessary using statements
   - Add helpful comments explaining conversions
   - Note any manual review items at the top as comments

Convert the provided PineScript code to NinjaScript, ensuring it compiles and functions correctly.`;

        try {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: `Convert this PineScript v5 code to NinjaScript:\n\n\`\`\`pinescript\n${input.pineScript}\n\`\`\`` }
            ],
          });

          const ninjaScript = response.choices[0]?.message?.content;
          if (!ninjaScript || typeof ninjaScript !== 'string') {
            throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to generate NinjaScript code' });
          }

          // Extract code from markdown code blocks if present
          let cleanCode = ninjaScript;
          const codeBlockMatch = ninjaScript.match(/```(?:csharp|cs)?\n([\s\S]*?)```/);
          if (codeBlockMatch) {
            cleanCode = codeBlockMatch[1].trim();
          }

          return { 
            ninjaScript: cleanCode,
            fullResponse: ninjaScript,
          };
        } catch (error) {
          console.error('Converter error:', error);
          throw new TRPCError({ 
            code: 'INTERNAL_SERVER_ERROR', 
            message: error instanceof Error ? error.message : 'Failed to convert code' 
          });
        }
      }),
  }),

  // Contact form
  contact: router({
    submit: publicProcedure
      .input(z.object({
        name: z.string().min(1).max(100),
        email: z.string().email(),
        subject: z.string().min(1).max(200),
        message: z.string().min(10).max(5000),
      }))
      .mutation(async ({ input }) => {
        // Send notification to owner via Manus notification system
        const { notifyOwner } = await import("./_core/notification");
        await notifyOwner({
          title: `📩 New Contact Form Submission: ${input.subject}`,
          content: `A visitor has submitted the contact form.\n\n` +
            `**Name:** ${input.name}\n` +
            `**Email:** ${input.email}\n` +
            `**Subject:** ${input.subject}\n\n` +
            `**Message:**\n${input.message}`
        });
        
        // Also send email notification to mtmgbs@tradehook.tech
        await sendEmailNotification({
          to: 'mtmgbs@tradehook.tech',
          subject: `📩 New Contact Form: ${input.subject}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; border-radius: 10px 10px 0 0;">
                <h1 style="color: white; margin: 0; font-size: 24px;">
                  📩 New Contact Form Submission
                </h1>
              </div>
              
              <div style="background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-top: none;">
                <div style="background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 0 0 20px 0;">
                  <h3 style="margin: 0 0 15px 0; color: #1e293b;">Contact Details</h3>
                  <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                      <td style="padding: 8px 0; color: #64748b; width: 100px;">Name:</td>
                      <td style="padding: 8px 0; color: #1e293b; font-weight: bold;">${input.name}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; color: #64748b;">Email:</td>
                      <td style="padding: 8px 0; color: #1e293b;">
                        <a href="mailto:${input.email}" style="color: #10b981;">${input.email}</a>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; color: #64748b;">Subject:</td>
                      <td style="padding: 8px 0; color: #1e293b;">${input.subject}</td>
                    </tr>
                  </table>
                </div>
                
                <div style="background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px;">
                  <h3 style="margin: 0 0 15px 0; color: #1e293b;">Message</h3>
                  <p style="color: #334155; white-space: pre-wrap; margin: 0;">${input.message}</p>
                </div>
                
                <p style="font-size: 12px; color: #64748b; margin-top: 30px;">
                  This is an automated notification from PineScript Market.
                </p>
              </div>
              
              <div style="background: #1e293b; padding: 20px; border-radius: 0 0 10px 10px; text-align: center;">
                <p style="color: #94a3b8; margin: 0; font-size: 12px;">
                  © ${new Date().getFullYear()} PineScript Market. All rights reserved.
                </p>
              </div>
            </div>
          `,
        });
        
        return { success: true };
      }),
  }),

  // Troubleshooting feedback
  troubleshooting: router({
    submitFeedback: publicProcedure
      .input(z.object({
        issueId: z.string().min(1).max(100),
        helpful: z.boolean(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.createTroubleshootingFeedback({
          issueId: input.issueId,
          helpful: input.helpful,
          userId: ctx.user?.id || null,
        });
        return { success: true };
      }),

    // Admin endpoint to get feedback stats
    getStats: adminProcedure.query(async () => {
      return db.getTroubleshootingFeedbackStats();
    }),
  }),

  partner: router({
    submitInquiry: publicProcedure
      .input(z.object({
        companyName: z.string().min(1).max(200),
        contactName: z.string().min(1).max(200),
        email: z.string().email(),
        phone: z.string().max(50).optional(),
        website: z.string().url().optional().or(z.literal('')),
        companySize: z.string().max(50).optional(),
        partnershipType: z.string().min(1).max(100),
        message: z.string().min(10).max(5000),
      }))
      .mutation(async ({ ctx, input }) => {
        // Store the inquiry in database
        await db.createPartnerInquiry({
          companyName: input.companyName,
          contactName: input.contactName,
          email: input.email,
          phone: input.phone || null,
          website: input.website || null,
          companySize: input.companySize || null,
          partnershipType: input.partnershipType,
          message: input.message,
          userId: ctx.user?.id || null,
        });

        // Send notification email to owner
        try {
          const { notifyOwner } = await import('./_core/notification');
          await notifyOwner({
            title: `New Partnership Inquiry from ${input.companyName}`,
            content: `**Company:** ${input.companyName}\n**Contact:** ${input.contactName}\n**Email:** ${input.email}\n**Phone:** ${input.phone || 'Not provided'}\n**Website:** ${input.website || 'Not provided'}\n**Company Size:** ${input.companySize || 'Not provided'}\n**Partnership Type:** ${input.partnershipType}\n\n**Message:**\n${input.message}`,
          });
        } catch (e) {
          console.error('Failed to send partner inquiry notification:', e);
        }

        return { success: true };
      }),

    // Admin endpoint to list all inquiries
    list: adminProcedure.query(async () => {
      return db.getAllPartnerInquiries();
    }),

    // Admin endpoint to update inquiry status
    updateStatus: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['pending', 'contacted', 'in_progress', 'approved', 'rejected']),
      }))
      .mutation(async ({ input }) => {
        // Get the inquiry details before updating
        const inquiry = await db.getPartnerInquiryById(input.id);
        if (!inquiry) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Inquiry not found' });
        }
        
        const oldStatus = inquiry.status;
        await db.updatePartnerInquiryStatus(input.id, input.status);
        
        // Send notification to owner about status change
        try {
          const { notifyOwner } = await import('./_core/notification');
          const statusLabels: Record<string, string> = {
            pending: 'Pending',
            contacted: 'Contacted',
            in_progress: 'In Progress',
            approved: 'Approved',
            rejected: 'Rejected',
          };
          await notifyOwner({
            title: `Partner Inquiry Status Updated: ${inquiry.companyName}`,
            content: `**Company:** ${inquiry.companyName}\n**Contact:** ${inquiry.contactName}\n**Email:** ${inquiry.email}\n\n**Status Change:** ${statusLabels[oldStatus]} → ${statusLabels[input.status]}`,
          });
        } catch (e) {
          console.error('Failed to send status change notification:', e);
        }
        
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
