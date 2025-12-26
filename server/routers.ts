import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import { storageGet } from "./storage";
import { createCheckoutSession } from "./stripe";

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

    checkOwnership: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ ctx, input }) => {
        return db.hasUserPurchasedProduct(ctx.user.id, input.productId);
      }),

    downloadFile: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const hasPurchased = await db.hasUserPurchasedProduct(ctx.user.id, input.productId);
        if (!hasPurchased) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'You must purchase this product first' });
        }

        const product = await db.getProductById(input.productId);
        if (!product) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Product not found' });
        }

        // Generate presigned download URL
        const { url } = await storageGet(product.fileKey);
        
        return {
          downloadUrl: url,
          fileName: product.fileName,
        };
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
        productIds: z.array(z.number()),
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
          input.productIds,
          origin
        );

        return { checkoutUrl };
      }),
  }),
});

export type AppRouter = typeof appRouter;
