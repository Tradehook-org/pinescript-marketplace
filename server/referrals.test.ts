import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Generate unique test identifiers
const testId = Date.now();

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1, role: "user" | "admin" = "user"): { ctx: TrpcContext; clearedCookies: any[] } {
  const clearedCookies: any[] = [];

  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}-${testId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "test",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: Record<string, unknown>) => {
        clearedCookies.push({ name, options });
      },
    } as TrpcContext["res"],
  };

  return { ctx, clearedCookies };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Referral Program", () => {
  describe("referrals.getMyReferral", () => {
    it("creates a referral code for authenticated user", async () => {
      const { ctx } = createAuthContext(100 + testId % 1000);
      const caller = appRouter.createCaller(ctx);

      const referral = await caller.referrals.getMyReferral();

      expect(referral).toBeDefined();
      expect(referral.code).toBeDefined();
      expect(referral.code.length).toBe(8);
      expect(referral.referrerDiscount).toBe(10);
      expect(referral.refereeDiscount).toBe(15);
      expect(referral.isActive).toBe(true);
    });

    it("returns existing referral code on subsequent calls", async () => {
      const { ctx } = createAuthContext(101 + testId % 1000);
      const caller = appRouter.createCaller(ctx);

      const referral1 = await caller.referrals.getMyReferral();
      const referral2 = await caller.referrals.getMyReferral();

      expect(referral1.code).toBe(referral2.code);
    });
  });

  describe("referrals.getStats", () => {
    it("returns stats for authenticated user", async () => {
      const { ctx } = createAuthContext(102 + testId % 1000);
      const caller = appRouter.createCaller(ctx);

      // First create a referral
      await caller.referrals.getMyReferral();

      const stats = await caller.referrals.getStats();

      expect(stats).toBeDefined();
      expect(stats.referral).toBeDefined();
      expect(stats.totalReferrals).toBe(0);
      expect(stats.totalEarnings).toBe(0);
      expect(stats.availableCredit).toBe(0);
      expect(Array.isArray(stats.recentReferrals)).toBe(true);
    });
  });

  describe("referrals.validateCode", () => {
    it("validates a valid referral code", async () => {
      const { ctx } = createAuthContext(103 + testId % 1000);
      const caller = appRouter.createCaller(ctx);

      // Create a referral code
      const referral = await caller.referrals.getMyReferral();

      // Validate it from public context
      const publicCaller = appRouter.createCaller(createPublicContext());
      const result = await publicCaller.referrals.validateCode({ code: referral.code });

      expect(result.valid).toBe(true);
      expect(result.discount).toBe(15);
      expect(result.message).toContain("15%");
    });

    it("returns invalid for non-existent code", async () => {
      const publicCaller = appRouter.createCaller(createPublicContext());
      const result = await publicCaller.referrals.validateCode({ code: "INVALID123" });

      expect(result.valid).toBe(false);
      expect(result.discount).toBe(0);
      expect(result.message).toContain("Invalid");
    });
  });

  describe("referrals.getShareLink", () => {
    it("generates share link for bundles", async () => {
      const { ctx } = createAuthContext(104 + testId % 1000);
      const caller = appRouter.createCaller(ctx);

      const shareLink = await caller.referrals.getShareLink({ bundleSlug: "scalper-bundle" });

      expect(shareLink.code).toBeDefined();
      expect(shareLink.shareUrl).toContain("ref=");
      expect(shareLink.shareUrl).toContain(shareLink.code);
      expect(shareLink.shareUrl).toContain("scalper-bundle");
      expect(shareLink.discount).toBe(15);
    });

    it("generates general share link without bundle", async () => {
      const { ctx } = createAuthContext(105 + testId % 1000);
      const caller = appRouter.createCaller(ctx);

      const shareLink = await caller.referrals.getShareLink({ bundleSlug: undefined });

      expect(shareLink.code).toBeDefined();
      expect(shareLink.shareUrl).toContain("/bundles?ref=");
      expect(shareLink.discount).toBe(15);
    });
  });

  describe("referrals.getCredit", () => {
    it("returns zero credit for new user", async () => {
      const { ctx } = createAuthContext(106 + testId % 1000);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.referrals.getCredit();

      expect(result.credit).toBe(0);
    });
  });

  describe("referrals.applyCode", () => {
    it("prevents using own referral code", async () => {
      const { ctx } = createAuthContext(107 + testId % 1000);
      const caller = appRouter.createCaller(ctx);

      // Create own referral code
      const referral = await caller.referrals.getMyReferral();

      // Try to apply own code
      await expect(
        caller.referrals.applyCode({ code: referral.code, orderTotal: 100 })
      ).rejects.toThrow("Cannot use your own referral code");
    });

    it("applies valid referral code from another user", async () => {
      // User 1 creates referral code
      const { ctx: ctx1 } = createAuthContext(108 + testId % 1000);
      const caller1 = appRouter.createCaller(ctx1);
      const referral = await caller1.referrals.getMyReferral();

      // User 2 applies the code
      const { ctx: ctx2 } = createAuthContext(109 + testId % 1000);
      const caller2 = appRouter.createCaller(ctx2);
      
      const result = await caller2.referrals.applyCode({ 
        code: referral.code, 
        orderTotal: 100 
      });

      expect(result.discountPercentage).toBe(15);
      expect(result.discountAmount).toBe(15); // 15% of 100
      expect(result.newTotal).toBe(85); // 100 - 15
      expect(result.usageId).toBeDefined();
    });

    it("throws error for invalid referral code", async () => {
      const { ctx } = createAuthContext(110 + testId % 1000);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.referrals.applyCode({ code: "INVALID999", orderTotal: 100 })
      ).rejects.toThrow("Invalid referral code");
    });
  });
});

describe("Referral Code Format", () => {
  it("generates codes with only allowed characters", async () => {
    const { ctx } = createAuthContext(111 + testId % 1000);
    const caller = appRouter.createCaller(ctx);

    const referral = await caller.referrals.getMyReferral();
    
    // Should only contain uppercase letters (excluding O, I) and numbers (excluding 0, 1)
    const allowedChars = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]+$/;
    expect(referral.code).toMatch(allowedChars);
  });

  it("generates 8-character codes", async () => {
    const { ctx } = createAuthContext(112 + testId % 1000);
    const caller = appRouter.createCaller(ctx);

    const referral = await caller.referrals.getMyReferral();
    
    expect(referral.code.length).toBe(8);
  });
});
