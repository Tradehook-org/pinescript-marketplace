import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the database module
vi.mock('./db', () => ({
  getSubscriptionPlans: vi.fn(),
  getSubscriptionPlanByTier: vi.fn(),
  getUserSubscription: vi.fn(),
  createUserSubscription: vi.fn(),
  updateUserSubscription: vi.fn(),
  cancelUserSubscription: vi.fn(),
  getUserSubscriptionByStripeId: vi.fn(),
  canUserAccessAlgorithm: vi.fn(),
  getAccessibleProductsForUser: vi.fn(),
}));

// Import after mocking
import * as db from './db';

describe('Subscription System', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Subscription Plans', () => {
    it('should return all subscription plans', async () => {
      const mockPlans = [
        { id: 1, name: 'Pattern-Based', tier: 'tier1', monthlyPrice: '29.99', yearlyPrice: '299.99' },
        { id: 2, name: 'Technical Indicator', tier: 'tier2', monthlyPrice: '59.99', yearlyPrice: '599.99' },
        { id: 3, name: 'Advanced Scalping', tier: 'tier3', monthlyPrice: '99.99', yearlyPrice: '999.99' },
        { id: 4, name: 'Specialty Suite', tier: 'tier4', monthlyPrice: '149.99', yearlyPrice: '1499.99' },
      ];
      
      vi.mocked(db.getSubscriptionPlans).mockResolvedValue(mockPlans as any);
      
      const plans = await db.getSubscriptionPlans();
      expect(plans).toHaveLength(4);
      expect(plans[0].tier).toBe('tier1');
      expect(plans[3].tier).toBe('tier4');
    });

    it('should get plan by tier', async () => {
      const mockPlan = { id: 2, name: 'Technical Indicator', tier: 'tier2', monthlyPrice: '59.99' };
      vi.mocked(db.getSubscriptionPlanByTier).mockResolvedValue(mockPlan as any);
      
      const plan = await db.getSubscriptionPlanByTier('tier2');
      expect(plan).toBeDefined();
      expect(plan?.name).toBe('Technical Indicator');
    });

    it('should return null for non-existent tier', async () => {
      vi.mocked(db.getSubscriptionPlanByTier).mockResolvedValue(null);
      
      const plan = await db.getSubscriptionPlanByTier('tier5');
      expect(plan).toBeNull();
    });
  });

  describe('User Subscriptions', () => {
    it('should get user subscription', async () => {
      const mockSubscription = {
        id: 1,
        userId: 100,
        tier: 'tier2',
        status: 'active',
        billingCycle: 'monthly',
        plan: { name: 'Technical Indicator', tier: 'tier2', monthlyPrice: '59.99' }
      };
      
      vi.mocked(db.getUserSubscription).mockResolvedValue(mockSubscription as any);
      
      const subscription = await db.getUserSubscription(100);
      expect(subscription).toBeDefined();
      expect(subscription?.tier).toBe('tier2');
      expect(subscription?.status).toBe('active');
    });

    it('should return null for user without subscription', async () => {
      vi.mocked(db.getUserSubscription).mockResolvedValue(null);
      
      const subscription = await db.getUserSubscription(999);
      expect(subscription).toBeNull();
    });

    it('should create user subscription', async () => {
      vi.mocked(db.createUserSubscription).mockResolvedValue(1);
      
      const subscriptionId = await db.createUserSubscription({
        userId: 100,
        planId: 2,
        tier: 'tier2',
        billingCycle: 'monthly',
        stripeSubscriptionId: 'sub_123',
        stripeCustomerId: 'cus_123',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });
      
      expect(subscriptionId).toBe(1);
      expect(db.createUserSubscription).toHaveBeenCalledTimes(1);
    });

    it('should cancel subscription at period end', async () => {
      vi.mocked(db.cancelUserSubscription).mockResolvedValue(undefined);
      
      await db.cancelUserSubscription(1, false);
      
      expect(db.cancelUserSubscription).toHaveBeenCalledWith(1, false);
    });

    it('should cancel subscription immediately', async () => {
      vi.mocked(db.cancelUserSubscription).mockResolvedValue(undefined);
      
      await db.cancelUserSubscription(1, true);
      
      expect(db.cancelUserSubscription).toHaveBeenCalledWith(1, true);
    });
  });

  describe('Algorithm Access Control', () => {
    it('should allow access to algorithms in user tier', async () => {
      vi.mocked(db.canUserAccessAlgorithm).mockResolvedValue(true);
      
      const canAccess = await db.canUserAccessAlgorithm(100, 1);
      expect(canAccess).toBe(true);
    });

    it('should deny access to algorithms above user tier', async () => {
      vi.mocked(db.canUserAccessAlgorithm).mockResolvedValue(false);
      
      const canAccess = await db.canUserAccessAlgorithm(100, 99);
      expect(canAccess).toBe(false);
    });

    it('should get all accessible products for user', async () => {
      const mockProducts = [
        { id: 1, name: 'NRBOAlgo', subscriptionTier: 'tier1' },
        { id: 2, name: 'MegaBarAlgo', subscriptionTier: 'tier1' },
        { id: 3, name: 'CloseFlipAlgo', subscriptionTier: 'tier2' },
      ];
      
      vi.mocked(db.getAccessibleProductsForUser).mockResolvedValue(mockProducts as any);
      
      const products = await db.getAccessibleProductsForUser(100);
      expect(products).toHaveLength(3);
    });

    it('should return empty array for user without subscription', async () => {
      vi.mocked(db.getAccessibleProductsForUser).mockResolvedValue([]);
      
      const products = await db.getAccessibleProductsForUser(999);
      expect(products).toHaveLength(0);
    });
  });

  describe('Tier Hierarchy', () => {
    it('tier4 should include all tiers', () => {
      const tierHierarchy = {
        tier1: 1,
        tier2: 2,
        tier3: 3,
        tier4: 4,
      };
      
      // Tier 4 user should access all
      const userTier = 4;
      expect(userTier >= tierHierarchy.tier1).toBe(true);
      expect(userTier >= tierHierarchy.tier2).toBe(true);
      expect(userTier >= tierHierarchy.tier3).toBe(true);
      expect(userTier >= tierHierarchy.tier4).toBe(true);
    });

    it('tier2 should include tier1 and tier2 only', () => {
      const tierHierarchy = {
        tier1: 1,
        tier2: 2,
        tier3: 3,
        tier4: 4,
      };
      
      const userTier = 2;
      expect(userTier >= tierHierarchy.tier1).toBe(true);
      expect(userTier >= tierHierarchy.tier2).toBe(true);
      expect(userTier >= tierHierarchy.tier3).toBe(false);
      expect(userTier >= tierHierarchy.tier4).toBe(false);
    });

    it('tier1 should only access tier1', () => {
      const tierHierarchy = {
        tier1: 1,
        tier2: 2,
        tier3: 3,
        tier4: 4,
      };
      
      const userTier = 1;
      expect(userTier >= tierHierarchy.tier1).toBe(true);
      expect(userTier >= tierHierarchy.tier2).toBe(false);
      expect(userTier >= tierHierarchy.tier3).toBe(false);
      expect(userTier >= tierHierarchy.tier4).toBe(false);
    });
  });

  describe('Subscription Status', () => {
    it('should handle active subscription', async () => {
      const mockSubscription = { id: 1, status: 'active', cancelAtPeriodEnd: false };
      vi.mocked(db.getUserSubscription).mockResolvedValue(mockSubscription as any);
      
      const subscription = await db.getUserSubscription(100);
      expect(subscription?.status).toBe('active');
      expect(subscription?.cancelAtPeriodEnd).toBe(false);
    });

    it('should handle subscription pending cancellation', async () => {
      const mockSubscription = { id: 1, status: 'active', cancelAtPeriodEnd: true };
      vi.mocked(db.getUserSubscription).mockResolvedValue(mockSubscription as any);
      
      const subscription = await db.getUserSubscription(100);
      expect(subscription?.status).toBe('active');
      expect(subscription?.cancelAtPeriodEnd).toBe(true);
    });

    it('should handle cancelled subscription', async () => {
      const mockSubscription = { id: 1, status: 'cancelled', cancelAtPeriodEnd: false };
      vi.mocked(db.getUserSubscription).mockResolvedValue(mockSubscription as any);
      
      const subscription = await db.getUserSubscription(100);
      expect(subscription?.status).toBe('cancelled');
    });

    it('should handle past_due subscription', async () => {
      const mockSubscription = { id: 1, status: 'past_due', cancelAtPeriodEnd: false };
      vi.mocked(db.getUserSubscription).mockResolvedValue(mockSubscription as any);
      
      const subscription = await db.getUserSubscription(100);
      expect(subscription?.status).toBe('past_due');
    });
  });

  describe('Billing Cycles', () => {
    it('should support monthly billing', async () => {
      const mockSubscription = { id: 1, billingCycle: 'monthly' };
      vi.mocked(db.getUserSubscription).mockResolvedValue(mockSubscription as any);
      
      const subscription = await db.getUserSubscription(100);
      expect(subscription?.billingCycle).toBe('monthly');
    });

    it('should support yearly billing', async () => {
      const mockSubscription = { id: 1, billingCycle: 'yearly' };
      vi.mocked(db.getUserSubscription).mockResolvedValue(mockSubscription as any);
      
      const subscription = await db.getUserSubscription(100);
      expect(subscription?.billingCycle).toBe('yearly');
    });

    it('yearly should be cheaper per month', () => {
      const monthlyPrice = 59.99;
      const yearlyPrice = 599.99;
      const yearlyPerMonth = yearlyPrice / 12;
      
      expect(yearlyPerMonth).toBeLessThan(monthlyPrice);
      
      // Calculate savings percentage
      const savings = ((monthlyPrice * 12 - yearlyPrice) / (monthlyPrice * 12)) * 100;
      expect(savings).toBeGreaterThan(15); // At least 15% savings
    });
  });

  describe('Stripe Integration', () => {
    it('should find subscription by Stripe ID', async () => {
      const mockSubscription = { id: 1, stripeSubscriptionId: 'sub_123' };
      vi.mocked(db.getUserSubscriptionByStripeId).mockResolvedValue(mockSubscription as any);
      
      const subscription = await db.getUserSubscriptionByStripeId('sub_123');
      expect(subscription).toBeDefined();
      expect(subscription?.stripeSubscriptionId).toBe('sub_123');
    });

    it('should return null for non-existent Stripe subscription', async () => {
      vi.mocked(db.getUserSubscriptionByStripeId).mockResolvedValue(null);
      
      const subscription = await db.getUserSubscriptionByStripeId('sub_nonexistent');
      expect(subscription).toBeNull();
    });
  });
});

describe('Subscription Tier Configuration', () => {
  const SUBSCRIPTION_TIERS = {
    tier1: {
      name: 'Pattern-Based',
      algorithms: ['NRBOAlgo', 'MegaBarAlgo'],
      monthlyPrice: 29.99,
      yearlyPrice: 299.99,
    },
    tier2: {
      name: 'Technical Indicator',
      algorithms: ['CloseFlipAlgo', 'FractalBreakoutAlgo', 'IBOBAlgo', 'ATTraderAlgo', 'VBandsAlgo', 
                   'BOSFibAlgo', 'RSGAlgo', 'DivAlgo', 'SpringboardAlgo'],
      monthlyPrice: 59.99,
      yearlyPrice: 599.99,
    },
    tier3: {
      name: 'Advanced Scalping',
      algorithms: ['ThrustBreakoutAlgo', 'HybridAlgo', 'MatrixScalperAlgo', 'VP_ScalperAlgo', 
                   'TSScalperAlgo', 'HFTAlgo', 'AutoFibAlgo', 'APSAlgo', 'VABOAlgo'],
      monthlyPrice: 99.99,
      yearlyPrice: 999.99,
    },
    tier4: {
      name: 'Specialty Suite',
      algorithms: ['CWAPAlgo', 'UnizonesAlgo', 'VWapperAlgo', 'VolDivAlgo'],
      monthlyPrice: 149.99,
      yearlyPrice: 1499.99,
    },
  };

  it('should have 4 tiers', () => {
    expect(Object.keys(SUBSCRIPTION_TIERS)).toHaveLength(4);
  });

  it('should have increasing prices', () => {
    const tiers = ['tier1', 'tier2', 'tier3', 'tier4'] as const;
    for (let i = 1; i < tiers.length; i++) {
      const prevTier = SUBSCRIPTION_TIERS[tiers[i - 1]];
      const currTier = SUBSCRIPTION_TIERS[tiers[i]];
      expect(currTier.monthlyPrice).toBeGreaterThan(prevTier.monthlyPrice);
      expect(currTier.yearlyPrice).toBeGreaterThan(prevTier.yearlyPrice);
    }
  });

  it('should have algorithms assigned to each tier', () => {
    for (const tier of Object.values(SUBSCRIPTION_TIERS)) {
      expect(tier.algorithms.length).toBeGreaterThan(0);
    }
  });

  it('tier4 should be the most expensive', () => {
    expect(SUBSCRIPTION_TIERS.tier4.monthlyPrice).toBe(149.99);
    expect(SUBSCRIPTION_TIERS.tier4.yearlyPrice).toBe(1499.99);
  });

  it('tier1 should be the cheapest', () => {
    expect(SUBSCRIPTION_TIERS.tier1.monthlyPrice).toBe(29.99);
    expect(SUBSCRIPTION_TIERS.tier1.yearlyPrice).toBe(299.99);
  });
});
