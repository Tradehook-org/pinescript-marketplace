import Stripe from "stripe";
import { ENV } from "./_core/env";
import * as db from "./db";

if (!ENV.stripeSecretKey) {
  throw new Error("STRIPE_SECRET_KEY is not configured");
}

export const stripe = new Stripe(ENV.stripeSecretKey, {
  apiVersion: "2025-12-15.clover",
});

export async function createCheckoutSession(
  userId: number,
  userEmail: string,
  userName: string,
  productIds: number[],
  origin: string,
  couponCode?: string
): Promise<string> {
  // Fetch products
  const products = await Promise.all(
    productIds.map((id) => db.getProductById(id))
  );

  // Filter out any null products
  const validProducts = products.filter((p) => p !== undefined);

  if (validProducts.length === 0) {
    throw new Error("No valid products found");
  }

  // Create line items
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = validProducts.map((product) => ({
    price_data: {
      currency: "usd",
      product_data: {
        name: product.name,
        description: product.description,
      },
      unit_amount: Math.round(parseFloat(product.price) * 100), // Convert to cents
    },
    quantity: 1,
  }));

  // Calculate total
  const totalAmount = validProducts.reduce((sum, p) => sum + parseFloat(p.price), 0);

  // Create pending order
  const orderId = await db.createOrder({
    userId,
    totalAmount: totalAmount.toFixed(2),
    status: "pending",
  });

  // Create order items
  for (const product of validProducts) {
    await db.createOrderItem({
      orderId,
      productId: product.id,
      productName: product.name,
      price: product.price,
    });
  }

  // Apply coupon if provided
  let discounts: Stripe.Checkout.SessionCreateParams.Discount[] | undefined;
  if (couponCode) {
    const coupon = await db.getCouponByCode(couponCode);
    if (coupon && coupon.isActive && coupon.stripeCouponId) {
      // Validate coupon
      if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
        throw new Error('Coupon has expired');
      }
      if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
        throw new Error('Coupon usage limit reached');
      }
      
      discounts = [{ coupon: coupon.stripeCouponId }];
      
      // Increment usage count
      await db.incrementCouponUsage(coupon.id);
    }
  }

  // Create Stripe checkout session
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    line_items: lineItems,
    mode: "payment",
    success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/cart`,
    customer_email: userEmail,
    client_reference_id: userId.toString(),
    metadata: {
      user_id: userId.toString(),
      order_id: orderId.toString(),
      customer_email: userEmail,
      customer_name: userName,
      ...(couponCode && { coupon_code: couponCode }),
    },
    ...(discounts && { discounts }),
    allow_promotion_codes: true,
  });

  // Update order with session ID
  const database = await db.getDb();
  if (database) {
    await database.execute(
      `UPDATE orders SET stripeCheckoutSessionId = '${session.id}' WHERE id = ${orderId}`
    );
  }

  return session.url!;
}

export async function handleCheckoutComplete(session: Stripe.Checkout.Session) {
  const orderId = parseInt(session.metadata?.order_id || "0");
  const userId = parseInt(session.metadata?.user_id || "0");

  if (!orderId || !userId) {
    console.error("[Stripe] Missing order_id or user_id in session metadata");
    return;
  }

  // Update order status
  await db.updateOrderStatus(orderId, "completed", session.payment_intent as string);

  // Get order items
  const orderItems = await db.getOrderItems(orderId);

  // Create user purchases for each item
  for (const item of orderItems) {
    await db.createUserPurchase({
      userId,
      productId: item.productId,
      orderId,
    });
  }

  // Update or create Stripe customer ID
  if (session.customer) {
    await db.updateUserStripeCustomerId(userId, session.customer as string);
  }

  console.log(`[Stripe] Order ${orderId} completed for user ${userId}`);
}
