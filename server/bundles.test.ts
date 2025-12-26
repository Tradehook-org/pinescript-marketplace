import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): { ctx: TrpcContext; clearedCookies: any[] } {
  const clearedCookies: any[] = [];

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
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("Bundle System", () => {
  describe("Admin Bundle Management", () => {
    it("should create a bundle with products", async () => {
      const { ctx } = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // First get available products
      const products = await caller.products.list();
      expect(products.length).toBeGreaterThan(0);

      const productIds = products.slice(0, 2).map(p => p.id);

      // Create bundle
      const bundle = await caller.bundles.create({
        name: "Test Bundle",
        slug: `test-bundle-${Date.now()}`,
        description: "A test bundle",
        longDescription: "This is a test bundle for unit testing",
        price: 99.99,
        originalPrice: 149.99,
        discountPercentage: 33,
        productIds,
      });

      expect(bundle).toBeDefined();
      expect(bundle.name).toBe("Test Bundle");
      expect(bundle.discountPercentage).toBe(33);
      expect(parseFloat(bundle.price)).toBe(99.99);
      expect(parseFloat(bundle.originalPrice)).toBe(149.99);
    });

    it("should update a bundle", async () => {
      const { ctx } = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create bundle first
      const products = await caller.products.list();
      const productIds = products.slice(0, 2).map(p => p.id);

      const bundle = await caller.bundles.create({
        name: "Update Test Bundle",
        slug: `update-test-${Date.now()}`,
        description: "Original description",
        price: 99.99,
        originalPrice: 149.99,
        discountPercentage: 33,
        productIds,
      });

      // Update bundle
      const result = await caller.bundles.update({
        id: bundle.id,
        name: "Updated Bundle Name",
        description: "Updated description",
        discountPercentage: 40,
      });

      expect(result.success).toBe(true);

      // Verify update
      const updated = await caller.bundles.getBySlug({
        slug: bundle.slug,
      });

      expect(updated.name).toBe("Updated Bundle Name");
      expect(updated.description).toBe("Updated description");
      expect(updated.discountPercentage).toBe(40);
    });

    it("should delete a bundle (soft delete)", async () => {
      const { ctx } = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create bundle
      const products = await caller.products.list();
      const productIds = products.slice(0, 2).map(p => p.id);

      const bundle = await caller.bundles.create({
        name: "Delete Test Bundle",
        slug: `delete-test-${Date.now()}`,
        description: "To be deleted",
        price: 99.99,
        originalPrice: 149.99,
        discountPercentage: 33,
        productIds,
      });

      // Delete bundle
      const result = await caller.bundles.delete({
        id: bundle.id,
      });

      expect(result.success).toBe(true);

      // Verify it's not in list (soft deleted)
      const bundles = await caller.bundles.list();
      const found = bundles.find(b => b.id === bundle.id);
      expect(found).toBeUndefined();
    });
  });

  describe("Bundle Listing and Details", () => {
    it("should list all active bundles", async () => {
      const { ctx } = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create a test bundle
      const products = await caller.products.list();
      const productIds = products.slice(0, 3).map(p => p.id);

      await caller.bundles.create({
        name: "List Test Bundle",
        slug: `list-test-${Date.now()}`,
        description: "For listing test",
        price: 99.99,
        originalPrice: 149.99,
        discountPercentage: 33,
        productIds,
      });

      // List bundles
      const bundles = await caller.bundles.list();

      expect(Array.isArray(bundles)).toBe(true);
      expect(bundles.length).toBeGreaterThan(0);

      // Verify bundle structure
      const bundle = bundles[0];
      expect(bundle).toHaveProperty('id');
      expect(bundle).toHaveProperty('name');
      expect(bundle).toHaveProperty('price');
      expect(bundle).toHaveProperty('products');
      expect(Array.isArray(bundle.products)).toBe(true);
    });

    it("should get bundle by slug with included products", async () => {
      const { ctx } = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create bundle
      const products = await caller.products.list();
      const productIds = products.slice(0, 2).map(p => p.id);
      const slug = `slug-test-${Date.now()}`;

      await caller.bundles.create({
        name: "Slug Test Bundle",
        slug,
        description: "For slug test",
        price: 99.99,
        originalPrice: 149.99,
        discountPercentage: 33,
        productIds,
      });

      // Get by slug
      const bundle = await caller.bundles.getBySlug({ slug });

      expect(bundle).toBeDefined();
      expect(bundle.name).toBe("Slug Test Bundle");
      expect(bundle.products.length).toBe(2);
      expect(bundle.products[0]).toHaveProperty('name');
      expect(bundle.products[0]).toHaveProperty('price');
    });
  });

  describe("Bundle Ownership", () => {
    it("should check bundle ownership for user", async () => {
      const userCtx = createUserContext();
      const caller = appRouter.createCaller(userCtx);

      // Non-existent bundle should return false
      const isOwned = await caller.bundles.checkOwnership({
        bundleId: 99999,
      });

      expect(isOwned).toBe(false);
    });
  });

  describe("Authorization", () => {
    it("should prevent non-admin from creating bundles", async () => {
      const userCtx = createUserContext();
      const caller = appRouter.createCaller(userCtx);

      try {
        await caller.bundles.create({
          name: "Unauthorized Bundle",
          slug: "unauthorized",
          description: "Should fail",
          price: 99.99,
          originalPrice: 149.99,
          discountPercentage: 33,
          productIds: [1],
        });

        expect.fail("Should have thrown FORBIDDEN error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });

    it("should prevent non-admin from updating bundles", async () => {
      const userCtx = createUserContext();
      const caller = appRouter.createCaller(userCtx);

      try {
        await caller.bundles.update({
          id: 1,
          name: "Unauthorized Update",
        });

        expect.fail("Should have thrown FORBIDDEN error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });

    it("should prevent non-admin from deleting bundles", async () => {
      const userCtx = createUserContext();
      const caller = appRouter.createCaller(userCtx);

      try {
        await caller.bundles.delete({
          id: 1,
        });

        expect.fail("Should have thrown FORBIDDEN error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });
  });

  describe("Bundle Pricing", () => {
    it("should calculate correct bundle price with discount", async () => {
      const { ctx } = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create bundle with known discount
      const products = await caller.products.list();
      const selectedProducts = products.slice(0, 2);
      const totalPrice = selectedProducts.reduce((sum, p) => sum + parseFloat(p.price), 0);
      const discountPercentage = 25;
      const expectedBundlePrice = totalPrice * (1 - discountPercentage / 100);

      const bundle = await caller.bundles.create({
        name: "Pricing Test Bundle",
        slug: `pricing-test-${Date.now()}`,
        description: "For pricing test",
        price: expectedBundlePrice,
        originalPrice: totalPrice,
        discountPercentage,
        productIds: selectedProducts.map(p => p.id),
      });

      expect(parseFloat(bundle.price)).toBeCloseTo(expectedBundlePrice, 2);
      expect(parseFloat(bundle.originalPrice)).toBeCloseTo(totalPrice, 2);
      expect(bundle.discountPercentage).toBe(discountPercentage);
    });
  });

  describe("Bundle Products Management", () => {
    it("should include correct products in bundle", async () => {
      const { ctx } = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Get specific products
      const products = await caller.products.list();
      const selectedProducts = products.slice(0, 3);
      const productIds = selectedProducts.map(p => p.id);

      // Create bundle
      const bundle = await caller.bundles.create({
        name: "Products Test Bundle",
        slug: `products-test-${Date.now()}`,
        description: "For products test",
        price: 99.99,
        originalPrice: 149.99,
        discountPercentage: 33,
        productIds,
      });

      // Get bundle and verify products
      const retrieved = await caller.bundles.getBySlug({
        slug: bundle.slug,
      });

      expect(retrieved.products.length).toBe(3);
      expect(retrieved.products.map(p => p.id).sort()).toEqual(productIds.sort());
    });

    it("should update bundle products", async () => {
      const { ctx } = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create bundle with 2 products
      const products = await caller.products.list();
      const initialProductIds = products.slice(0, 2).map(p => p.id);

      const bundle = await caller.bundles.create({
        name: "Update Products Bundle",
        slug: `update-products-${Date.now()}`,
        description: "For update products test",
        price: 99.99,
        originalPrice: 149.99,
        discountPercentage: 33,
        productIds: initialProductIds,
      });

      // Update with different products
      const newProductIds = products.slice(2, 4).map(p => p.id);
      await caller.bundles.update({
        id: bundle.id,
        productIds: newProductIds,
      });

      // Verify products were updated
      const updated = await caller.bundles.getBySlug({
        slug: bundle.slug,
      });

      expect(updated.products.length).toBe(2);
      expect(updated.products.map(p => p.id).sort()).toEqual(newProductIds.sort());
    });
  });
});
