import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(user?: AuthenticatedUser): TrpcContext {
  const ctx: TrpcContext = {
    user: user || null,
    req: {
      protocol: "https",
      headers: { origin: "https://test.example.com" },
      get: (header: string) => "test.example.com",
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

function createTestUser(role: "user" | "admin" = "user"): AuthenticatedUser {
  return {
    id: role === "admin" ? 1 : 2,
    openId: role === "admin" ? "admin-user" : "test-user",
    email: role === "admin" ? "admin@test.com" : "user@test.com",
    name: role === "admin" ? "Admin User" : "Test User",
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
}

describe("Products API", () => {
  it("should list all active products without authentication", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const products = await caller.products.list();

    expect(products).toBeDefined();
    expect(Array.isArray(products)).toBe(true);
    expect(products.length).toBeGreaterThan(0);
    
    // Verify product structure
    const product = products[0];
    expect(product).toHaveProperty("id");
    expect(product).toHaveProperty("name");
    expect(product).toHaveProperty("slug");
    expect(product).toHaveProperty("price");
    expect(product).toHaveProperty("description");
    expect(product.isActive).toBe(true);
  });

  it("should get a product by slug without authentication", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const product = await caller.products.getBySlug({ slug: "nrboalgo" });

    expect(product).toBeDefined();
    expect(product.name).toBe("NRBOAlgo");
    expect(product.slug).toBe("nrboalgo");
    expect(product.price).toBeDefined();
  });

  it("should throw error for non-existent product", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.products.getBySlug({ slug: "non-existent-product" })
    ).rejects.toThrow("Product not found");
  });

  it("should check product ownership for authenticated user", async () => {
    const user = createTestUser();
    const ctx = createTestContext(user);
    const caller = appRouter.createCaller(ctx);

    // Get a product ID
    const products = await db.getAllProducts();
    const productId = products[0]?.id || 1;

    const isOwned = await caller.products.checkOwnership({ productId });

    expect(typeof isOwned).toBe("boolean");
  });

  it("should require authentication for checking ownership", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.products.checkOwnership({ productId: 1 })
    ).rejects.toThrow();
  });
});

describe("Admin API", () => {
  it("should allow admin to update product", async () => {
    const admin = createTestUser("admin");
    const ctx = createTestContext(admin);
    const caller = appRouter.createCaller(ctx);

    // Get a product to update
    const products = await db.getAllProducts();
    const product = products[0];

    if (product) {
      const result = await caller.products.update({
        id: product.id,
        price: "99.99",
      });

      expect(result.success).toBe(true);

      // Verify the update
      const updated = await db.getProductById(product.id);
      expect(updated?.price).toBe("99.99");

      // Restore original price
      await caller.products.update({
        id: product.id,
        price: product.price,
      });
    }
  });

  it("should deny non-admin users from updating products", async () => {
    const user = createTestUser("user");
    const ctx = createTestContext(user);
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.products.update({
        id: 1,
        price: "99.99",
      })
    ).rejects.toThrow("Admin access required");
  });

  it("should deny unauthenticated users from updating products", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.products.update({
        id: 1,
        price: "99.99",
      })
    ).rejects.toThrow();
  });
});

describe("Orders API", () => {
  it("should require authentication to view orders", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.orders.myOrders()).rejects.toThrow();
  });

  it("should allow authenticated user to view their orders", async () => {
    const user = createTestUser();
    const ctx = createTestContext(user);
    const caller = appRouter.createCaller(ctx);

    const orders = await caller.orders.myOrders();

    expect(Array.isArray(orders)).toBe(true);
  });

  it("should allow authenticated user to view their purchases", async () => {
    const user = createTestUser();
    const ctx = createTestContext(user);
    const caller = appRouter.createCaller(ctx);

    const purchases = await caller.orders.myPurchases();

    expect(Array.isArray(purchases)).toBe(true);
  });
});

describe("Checkout API", () => {
  it("should require authentication to create checkout session", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.checkout.createSession({ productIds: [1] })
    ).rejects.toThrow();
  });

  it("should require email to create checkout session", async () => {
    const user = createTestUser();
    user.email = null;
    const ctx = createTestContext(user);
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.checkout.createSession({ items: [{ type: 'product', id: 1 }] })
    ).rejects.toThrow("Email is required");
  });

  it("should create checkout session for authenticated user with email", async () => {
    const user = createTestUser();
    const ctx = createTestContext(user);
    const caller = appRouter.createCaller(ctx);

    // Get valid product IDs
    const products = await db.getAllProducts();
    const items = products.slice(0, 2).map(p => ({ type: 'product' as const, id: p.id }));

    if (items.length > 0) {
      const result = await caller.checkout.createSession({ items });

      expect(result).toHaveProperty("checkoutUrl");
      expect(result.checkoutUrl).toContain("checkout.stripe.com");
    }
  }, 15000);
});

describe("Database Operations", () => {
  it("should retrieve all active products", async () => {
    const products = await db.getAllProducts();

    expect(Array.isArray(products)).toBe(true);
    expect(products.length).toBeGreaterThan(0);
    expect(products.every(p => p.isActive)).toBe(true);
  });

  it("should retrieve product by slug", async () => {
    const product = await db.getProductBySlug("nrboalgo");

    expect(product).toBeDefined();
    expect(product?.name).toBe("NRBOAlgo");
  });

  it("should return undefined for non-existent slug", async () => {
    const product = await db.getProductBySlug("non-existent");

    expect(product).toBeUndefined();
  });

  it("should check if user has purchased product", async () => {
    const hasPurchased = await db.hasUserPurchasedProduct(999, 1);

    expect(typeof hasPurchased).toBe("boolean");
  });
});
