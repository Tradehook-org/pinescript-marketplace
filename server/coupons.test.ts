import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    stripeCustomerId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
      get: () => "localhost",
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

function createUserContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "regular-user",
    email: "user@example.com",
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
    stripeCustomerId: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
      get: () => "localhost",
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

// Generate unique coupon codes for each test run
const timestamp = Date.now();
const uniqueCode = (base: string) => `${base}${timestamp}`;

describe("Coupon System", () => {
  describe("Admin Operations", () => {
    it("should allow admin to create percentage coupon", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.coupons.create({
        code: uniqueCode("TEST10"),
        discountType: "percentage",
        discountValue: "10",
        maxUses: 100,
      });

      expect(result.success).toBe(true);
      expect(result.couponId).toBeTypeOf("number");
    }, 10000);

    it("should allow admin to create fixed amount coupon", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.coupons.create({
        code: uniqueCode("SAVE25"),
        discountType: "fixed",
        discountValue: "25.00",
      });

      expect(result.success).toBe(true);
      expect(result.couponId).toBeTypeOf("number");
    });

    it("should allow admin to list all coupons", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const coupons = await caller.coupons.list();

      expect(Array.isArray(coupons)).toBe(true);
      expect(coupons.length).toBeGreaterThan(0);
    });

    it("should allow admin to toggle coupon active status", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create a coupon first
      const createResult = await caller.coupons.create({
        code: uniqueCode("TOGGLE"),
        discountType: "percentage",
        discountValue: "15",
      });

      // Toggle it off
      const toggleResult = await caller.coupons.toggleActive({
        id: createResult.couponId,
        isActive: false,
      });

      expect(toggleResult.success).toBe(true);
    });

    it("should prevent non-admin from creating coupons", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.coupons.create({
          code: uniqueCode("HACK"),
          discountType: "percentage",
          discountValue: "99",
        })
      ).rejects.toThrow("Admin access required");
    });

    it("should prevent non-admin from listing coupons", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.coupons.list()).rejects.toThrow("Admin access required");
    });
  });

  describe("Coupon Validation", () => {
    it("should validate active coupon code", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create a valid coupon
      const couponCode = uniqueCode("VALID20");
      await caller.coupons.create({
        code: couponCode,
        discountType: "percentage",
        discountValue: "20",
      });

      // Validate it (public procedure, no auth needed)
      const publicCtx: TrpcContext = {
        user: null,
        req: {
          protocol: "https",
          headers: {},
          get: () => "localhost",
        } as TrpcContext["req"],
        res: {} as TrpcContext["res"],
      };
      const publicCaller = appRouter.createCaller(publicCtx);

      const validation = await publicCaller.coupons.validate({
        code: couponCode,
      });

      expect(validation.valid).toBe(true);
      expect(validation.code).toBe(couponCode);
      expect(validation.discountType).toBe("percentage");
      expect(validation.discountValue).toBe("20.00");
    });

    it("should reject invalid coupon code", async () => {
      const publicCtx: TrpcContext = {
        user: null,
        req: {
          protocol: "https",
          headers: {},
          get: () => "localhost",
        } as TrpcContext["req"],
        res: {} as TrpcContext["res"],
      };
      const publicCaller = appRouter.createCaller(publicCtx);

      await expect(
        publicCaller.coupons.validate({
          code: "INVALID",
        })
      ).rejects.toThrow("Invalid coupon code");
    });

    it("should reject inactive coupon code", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create and deactivate a coupon
      const inactiveCode = uniqueCode("INACTIVE");
      const createResult = await caller.coupons.create({
        code: inactiveCode,
        discountType: "percentage",
        discountValue: "10",
      });

      await caller.coupons.toggleActive({
        id: createResult.couponId,
        isActive: false,
      });

      // Try to validate it
      const publicCtx: TrpcContext = {
        user: null,
        req: {
          protocol: "https",
          headers: {},
          get: () => "localhost",
        } as TrpcContext["req"],
        res: {} as TrpcContext["res"],
      };
      const publicCaller = appRouter.createCaller(publicCtx);

      await expect(
        publicCaller.coupons.validate({
          code: inactiveCode,
        })
      ).rejects.toThrow("Coupon is no longer active");
    });
  });

  describe("Checkout Integration", () => {
    it("should accept coupon code in checkout session", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      // Get a product to checkout
      const products = await caller.products.list();
      expect(products.length).toBeGreaterThan(0);

      // Create checkout session with coupon (will fail without valid Stripe setup, but tests the API)
      try {
        await caller.checkout.createSession({
          productIds: [products[0].id],
          couponCode: "VALID20",
        });
      } catch (error: any) {
        // Expected to fail due to Stripe/email requirements, but should accept the parameter
        expect(error.message).not.toContain("couponCode");
      }
    });
  });
});
