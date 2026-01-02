import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createUserContext(userId: number = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `user-${userId}`,
    email: `user${userId}@example.com`,
    name: `User ${userId}`,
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

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
      get: () => "localhost",
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("Reviews System", () => {
  describe("Review Listing", () => {
    it("should list reviews for a product", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const products = await caller.products.list();
      expect(products.length).toBeGreaterThan(0);

      const reviews = await caller.reviews.list({ productId: products[0].id });
      expect(Array.isArray(reviews)).toBe(true);
    });
  });

  describe("Review Permissions", () => {
    it("should check if user can review a product", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      const products = await caller.products.list();
      expect(products.length).toBeGreaterThan(0);

      const canReview = await caller.reviews.canReview({ productId: products[0].id });
      
      expect(canReview).toHaveProperty("canReview");
      expect(canReview).toHaveProperty("hasPurchased");
      expect(canReview).toHaveProperty("hasReviewed");
      expect(typeof canReview.canReview).toBe("boolean");
    });

    it("should prevent review creation without purchase", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      const products = await caller.products.list();
      
      await expect(
        caller.reviews.create({
          productId: products[0].id,
          rating: 5,
          title: "Great algorithm",
          comment: "Works perfectly!",
        })
      ).rejects.toThrow("You must purchase this product before reviewing it");
    });
  });
});

describe("Product Filtering and Sorting", () => {
  describe("Product List with Performance Metrics", () => {
    it("should return products with performance metrics", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const products = await caller.products.list();
      
      expect(products.length).toBeGreaterThan(0);
      
      // Check that at least some products have performance metrics
      const productsWithMetrics = products.filter(p => p.winRate !== null);
      expect(productsWithMetrics.length).toBeGreaterThan(0);
      
      // Verify metric structure
      const productWithMetrics = productsWithMetrics[0];
      expect(productWithMetrics).toHaveProperty("winRate");
      expect(productWithMetrics).toHaveProperty("profitFactor");
      expect(productWithMetrics).toHaveProperty("maxDrawdown");
      expect(productWithMetrics).toHaveProperty("avgTrade");
      expect(productWithMetrics).toHaveProperty("totalTrades");
    });

    it("should return products with rating information", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const products = await caller.products.list();
      
      expect(products.length).toBeGreaterThan(0);
      
      // Verify rating structure
      const product = products[0];
      expect(product).toHaveProperty("averageRating");
      expect(product).toHaveProperty("reviewCount");
      expect(typeof product.reviewCount).toBe("number");
    });
  });

  describe("Product Complexity Levels", () => {
    it("should have products with different complexity levels", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const products = await caller.products.list();
      
      const complexityLevels = new Set(products.map(p => p.complexity));
      expect(complexityLevels.size).toBeGreaterThan(1);
      expect(Array.from(complexityLevels).every(c => ["low", "medium", "high"].includes(c || ""))).toBe(true);
    });
  });

  describe("Price Range Validation", () => {
    it("should have products in various price ranges", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const products = await caller.products.list();
      
      const prices = products.map(p => parseFloat(p.price));
      const minPrice = Math.min(...prices);
      const maxPrice = Math.max(...prices);
      
      expect(minPrice).toBeGreaterThan(0);
      expect(maxPrice).toBeGreaterThan(minPrice);
      expect(maxPrice).toBeLessThan(4000); // Should be under $4000 (tier pricing: $750-$3000)
    });
  });

  describe("Performance Metrics Validation", () => {
    it("should have realistic win rates", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const products = await caller.products.list();
      const productsWithWinRate = products.filter(p => p.winRate !== null);
      
      expect(productsWithWinRate.length).toBeGreaterThan(0);
      
      productsWithWinRate.forEach(product => {
        const winRate = parseFloat(product.winRate!);
        expect(winRate).toBeGreaterThanOrEqual(0);
        expect(winRate).toBeLessThanOrEqual(100);
      });
    });

    it("should have valid profit factors", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const products = await caller.products.list();
      const productsWithPF = products.filter(p => p.profitFactor !== null);
      
      expect(productsWithPF.length).toBeGreaterThan(0);
      
      productsWithPF.forEach(product => {
        const profitFactor = parseFloat(product.profitFactor!);
        expect(profitFactor).toBeGreaterThan(0);
        expect(profitFactor).toBeLessThan(10); // Reasonable upper bound
      });
    });

    it("should have valid drawdown percentages", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);

      const products = await caller.products.list();
      const productsWithDD = products.filter(p => p.maxDrawdown !== null);
      
      expect(productsWithDD.length).toBeGreaterThan(0);
      
      productsWithDD.forEach(product => {
        const drawdown = parseFloat(product.maxDrawdown!);
        expect(drawdown).toBeGreaterThanOrEqual(0);
        expect(drawdown).toBeLessThanOrEqual(100);
      });
    });
  });
});

describe("Product Detail with Reviews", () => {
  it("should get product by slug with all details", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const products = await caller.products.list();
    expect(products.length).toBeGreaterThan(0);

    const product = await caller.products.getBySlug({ slug: products[0].slug });
    
    expect(product).toBeDefined();
    expect(product?.id).toBe(products[0].id);
    expect(product).toHaveProperty("winRate");
    expect(product).toHaveProperty("averageRating");
    expect(product).toHaveProperty("reviewCount");
  });
});
