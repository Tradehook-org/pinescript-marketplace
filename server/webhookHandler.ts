import { Request, Response } from "express";
import { stripe } from "./stripe";
import { ENV } from "./_core/env";
import { handleCheckoutComplete } from "./stripe";
import { handleSubscriptionWebhook } from "./subscriptionStripe";

export async function handleStripeWebhook(req: Request, res: Response) {
  const sig = req.headers["stripe-signature"];

  if (!sig) {
    console.error("[Webhook] No signature found");
    return res.status(200).json({ verified: false, error: "No signature" });
  }

  let event: any;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      ENV.stripeWebhookSecret
    );
  } catch (err: any) {
    console.error("[Webhook] Signature verification failed:", err.message);
    return res.status(200).json({ verified: false, error: err.message });
  }

  // Handle test events
  if (event.id.startsWith("evt_test_")) {
    console.log("[Webhook] Test event detected, returning verification response");
    return res.json({
      verified: true,
    });
  }

  console.log(`[Webhook] Received event: ${event.type}`);

  try {
    // Subscription-related events
    const subscriptionEvents = [
      'checkout.session.completed',
      'customer.subscription.updated',
      'customer.subscription.deleted',
      'invoice.payment_failed',
    ];

    if (subscriptionEvents.includes(event.type)) {
      // Check if this is a subscription checkout or product checkout
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        
        if (session.mode === 'subscription') {
          // Handle subscription checkout
          console.log(`[Webhook] Processing subscription checkout: ${session.id}`);
          await handleSubscriptionWebhook(event);
        } else if (session.mode === 'payment') {
          // Handle product/bundle checkout
          console.log(`[Webhook] Processing product checkout: ${session.id}`);
          await handleCheckoutComplete(session);
        }
      } else {
        // Other subscription events
        console.log(`[Webhook] Processing subscription event: ${event.type}`);
        await handleSubscriptionWebhook(event);
      }
    } else {
      switch (event.type) {
        case "payment_intent.succeeded":
          console.log(`[Webhook] Payment succeeded: ${event.data.object.id}`);
          break;

        case "payment_intent.payment_failed":
          console.log(`[Webhook] Payment failed: ${event.data.object.id}`);
          break;

        default:
          console.log(`[Webhook] Unhandled event type: ${event.type}`);
      }
    }

    return res.status(200).json({ received: true });
  } catch (error: any) {
    console.error("[Webhook] Error processing event:", error);
    return res.status(200).json({ received: false, error: error.message });
  }
}
