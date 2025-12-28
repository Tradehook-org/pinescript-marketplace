import Stripe from "stripe";
import { ENV } from "./_core/env";
import { notifyOwner } from "./_core/notification";
import { 
  getSubscriptionPlanByTier, 
  createUserSubscription, 
  updateUserSubscription,
  getUserSubscriptionByStripeId,
  getUserByOpenId,
  getUserTradingViewUsername,
  getUserById
} from "./db";
import {
  sendEmailNotification,
  getSubscriptionCreatedEmail,
  getSubscriptionCancelledEmail,
  getPaymentFailedEmail
} from "./emailNotification";

const TIER_NAMES: Record<string, string> = {
  tier1: 'Pattern-Based',
  tier2: 'Technical Indicator',
  tier3: 'Advanced Scalping',
  tier4: 'Specialty Suite',
};

const stripe = new Stripe(ENV.stripeSecretKey || "");

export async function createSubscriptionCheckoutSession(
  userId: number,
  userEmail: string,
  tier: string,
  billingCycle: 'monthly' | 'yearly',
  successUrl: string,
  cancelUrl: string,
  stripeCustomerId?: string
): Promise<{ sessionId: string; url: string }> {
  // Get the plan
  const plan = await getSubscriptionPlanByTier(tier);
  if (!plan) {
    throw new Error(`Plan not found for tier: ${tier}`);
  }

  // Create or get Stripe customer
  let customerId = stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: userEmail,
      metadata: { userId: userId.toString() },
    });
    customerId = customer.id;
  }

  // Get or create Stripe price
  const priceId = billingCycle === 'monthly' 
    ? plan.stripeMonthlyPriceId 
    : plan.stripeYearlyPriceId;

  let stripePriceId = priceId;
  
  if (!stripePriceId) {
    // Create Stripe product and price if not exists
    let productId = plan.stripeProductId;
    
    if (!productId) {
      const product = await stripe.products.create({
        name: `${plan.name} Subscription`,
        description: plan.description || undefined,
        metadata: { tier, planId: plan.id.toString() },
      });
      productId = product.id;
    }

    const price = await stripe.prices.create({
      product: productId,
      unit_amount: Math.round(
        parseFloat(billingCycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice) * 100
      ),
      currency: 'usd',
      recurring: {
        interval: billingCycle === 'monthly' ? 'month' : 'year',
      },
      metadata: { tier, billingCycle },
    });
    stripePriceId = price.id;
  }

  // Create checkout session
  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    line_items: [
      {
        price: stripePriceId,
        quantity: 1,
      },
    ],
    mode: 'subscription',
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      userId: userId.toString(),
      tier,
      billingCycle,
      planId: plan.id.toString(),
    },
    subscription_data: {
      metadata: {
        userId: userId.toString(),
        tier,
        planId: plan.id.toString(),
      },
    },
  });

  return {
    sessionId: session.id,
    url: session.url || '',
  };
}

export async function handleSubscriptionWebhook(
  event: Stripe.Event
): Promise<{ success: boolean; message: string }> {
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      
      if (session.mode === 'subscription' && session.subscription) {
        const subscription = await stripe.subscriptions.retrieve(
          session.subscription as string
        ) as any;
        
        const userId = parseInt(session.metadata?.userId || '0');
        const tier = session.metadata?.tier || 'tier1';
        const planId = parseInt(session.metadata?.planId || '0');
        const billingCycle = (session.metadata?.billingCycle || 'monthly') as 'monthly' | 'yearly';
        
        if (userId && planId) {
          await createUserSubscription({
            userId,
            planId,
            tier,
            billingCycle,
            stripeSubscriptionId: subscription.id,
            stripeCustomerId: subscription.customer as string,
            currentPeriodStart: new Date((subscription.current_period_start || Date.now() / 1000) * 1000),
            currentPeriodEnd: new Date((subscription.current_period_end || Date.now() / 1000) * 1000),
          });
          
          // Notify owner of new subscription
          const tradingViewUsername = await getUserTradingViewUsername(userId);
          const customerEmail = session.customer_email || session.customer_details?.email || 'Unknown';
          await notifyOwner({
            title: `🎉 New Subscription: ${TIER_NAMES[tier] || tier}`,
            content: `A new subscriber has joined!\n\n` +
              `**Plan:** ${TIER_NAMES[tier] || tier} (${billingCycle})\n` +
              `**Email:** ${customerEmail}\n` +
              `**TradingView Username:** ${tradingViewUsername || 'Not set yet'}\n\n` +
              `${tradingViewUsername ? `Please grant TradingView access to: ${tradingViewUsername}` : 'The user has not set their TradingView username yet. They will need to set it in their profile.'}`
          });
          
          // Send email to user
          const user = await getUserById(userId);
          if (user?.email) {
            const emailContent = getSubscriptionCreatedEmail({
              userName: user.name || 'Subscriber',
              tier,
              billingCycle,
              tradingViewUsername,
            });
            await sendEmailNotification({
              to: user.email,
              subject: emailContent.subject,
              html: emailContent.html,
            });
          }
        }
      }
      break;
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription;
      const existingSub = await getUserSubscriptionByStripeId(subscription.id);
      
      if (existingSub) {
        const subData = subscription as any;
        await updateUserSubscription(existingSub.id, {
          status: subscription.status === 'active' ? 'active' : 
                  subscription.status === 'past_due' ? 'past_due' :
                  subscription.status === 'canceled' ? 'cancelled' : 'active',
          currentPeriodStart: new Date((subData.current_period_start || Date.now() / 1000) * 1000),
          currentPeriodEnd: new Date((subData.current_period_end || Date.now() / 1000) * 1000),
          cancelAtPeriodEnd: subscription.cancel_at_period_end,
        });
      }
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      const existingSub = await getUserSubscriptionByStripeId(subscription.id);
      
      if (existingSub) {
        await updateUserSubscription(existingSub.id, {
          status: 'cancelled',
        });
        
        // Notify owner of cancelled subscription
        const tradingViewUsername = await getUserTradingViewUsername(existingSub.userId);
        await notifyOwner({
          title: `❌ Subscription Cancelled: ${TIER_NAMES[existingSub.tier] || existingSub.tier}`,
          content: `A subscription has been cancelled.\n\n` +
            `**Plan:** ${TIER_NAMES[existingSub.tier] || existingSub.tier}\n` +
            `**TradingView Username:** ${tradingViewUsername || 'Not set'}\n\n` +
            `${tradingViewUsername ? `Please remove TradingView access for: ${tradingViewUsername}` : 'No TradingView username was set for this user.'}`
        });
        
        // Send email to user
        const user = await getUserById(existingSub.userId);
        if (user?.email) {
          const subData = subscription as any;
          const emailContent = getSubscriptionCancelledEmail({
            userName: user.name || 'Subscriber',
            tier: existingSub.tier,
            endDate: new Date((subData.current_period_end || Date.now() / 1000) * 1000),
          });
          await sendEmailNotification({
            to: user.email,
            subject: emailContent.subject,
            html: emailContent.html,
          });
        }
      }
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as any;
      if (invoice.subscription) {
        const existingSub = await getUserSubscriptionByStripeId(invoice.subscription as string);
        if (existingSub) {
          await updateUserSubscription(existingSub.id, {
            status: 'past_due',
          });
          
          // Notify owner of payment failure
          const tradingViewUsername = await getUserTradingViewUsername(existingSub.userId);
          await notifyOwner({
            title: `⚠️ Payment Failed: ${TIER_NAMES[existingSub.tier] || existingSub.tier}`,
            content: `A subscription payment has failed.\n\n` +
              `**Plan:** ${TIER_NAMES[existingSub.tier] || existingSub.tier}\n` +
              `**TradingView Username:** ${tradingViewUsername || 'Not set'}\n\n` +
              `The subscription is now past due. Consider reaching out to the customer or monitoring for resolution.`
          });
          
          // Send email to user
          const user = await getUserById(existingSub.userId);
          if (user?.email) {
            const emailContent = getPaymentFailedEmail({
              userName: user.name || 'Subscriber',
              tier: existingSub.tier,
            });
            await sendEmailNotification({
              to: user.email,
              subject: emailContent.subject,
              html: emailContent.html,
            });
          }
        }
      }
      break;
    }
  }

  return { success: true, message: 'Webhook processed' };
}

export async function createCustomerPortalSession(
  stripeCustomerId: string,
  returnUrl: string
): Promise<string> {
  const session = await stripe.billingPortal.sessions.create({
    customer: stripeCustomerId,
    return_url: returnUrl,
  });
  
  return session.url;
}

export async function cancelSubscription(
  stripeSubscriptionId: string,
  cancelImmediately: boolean = false
): Promise<void> {
  if (cancelImmediately) {
    await stripe.subscriptions.cancel(stripeSubscriptionId);
  } else {
    await stripe.subscriptions.update(stripeSubscriptionId, {
      cancel_at_period_end: true,
    });
  }
}

export async function updateSubscriptionTier(
  stripeSubscriptionId: string,
  newTier: string,
  billingCycle: 'monthly' | 'yearly'
): Promise<void> {
  const plan = await getSubscriptionPlanByTier(newTier);
  if (!plan) throw new Error(`Plan not found for tier: ${newTier}`);

  const priceId = billingCycle === 'monthly' 
    ? plan.stripeMonthlyPriceId 
    : plan.stripeYearlyPriceId;

  if (!priceId) throw new Error('Price not configured for this plan');

  const subscription = await stripe.subscriptions.retrieve(stripeSubscriptionId);
  
  await stripe.subscriptions.update(stripeSubscriptionId, {
    items: [
      {
        id: subscription.items.data[0].id,
        price: priceId,
      },
    ],
    proration_behavior: 'create_prorations',
  });
}
