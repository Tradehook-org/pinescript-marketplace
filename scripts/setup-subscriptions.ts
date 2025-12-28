import { drizzle } from "drizzle-orm/mysql2";
import { eq, sql } from "drizzle-orm";
import { products, subscriptionPlans } from "../drizzle/schema";
import { ALGORITHM_TIER_MAP, SUBSCRIPTION_TIERS, SubscriptionTierName } from "../shared/subscriptionTiers";

async function setupSubscriptions() {
  const db = drizzle(process.env.DATABASE_URL!);

  console.log("Setting up subscription system...\n");

  // 1. Create subscription plans
  console.log("Creating subscription plans...");
  
  for (const [tierKey, tierConfig] of Object.entries(SUBSCRIPTION_TIERS)) {
    const tier = tierKey as SubscriptionTierName;
    
    // Check if plan already exists
    const existing = await db
      .select()
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.tier, tier))
      .limit(1);
    
    if (existing.length > 0) {
      console.log(`  - ${tierConfig.displayName} plan already exists, updating...`);
      await db.update(subscriptionPlans)
        .set({
          name: tierConfig.displayName,
          description: tierConfig.description,
          monthlyPrice: tierConfig.monthlyPrice.toFixed(2),
          yearlyPrice: tierConfig.yearlyPrice.toFixed(2),
          features: JSON.stringify(tierConfig.features),
        })
        .where(eq(subscriptionPlans.tier, tier));
    } else {
      console.log(`  - Creating ${tierConfig.displayName} plan...`);
      await db.insert(subscriptionPlans).values({
        name: tierConfig.displayName,
        tier: tier,
        description: tierConfig.description,
        monthlyPrice: tierConfig.monthlyPrice.toFixed(2),
        yearlyPrice: tierConfig.yearlyPrice.toFixed(2),
        features: JSON.stringify(tierConfig.features),
        isActive: true,
      });
    }
  }

  // 2. Update products with their subscription tiers
  console.log("\nUpdating product subscription tiers...");
  
  const allProducts = await db.select().from(products);
  
  for (const product of allProducts) {
    // Extract algorithm name from product name (remove "Algo" suffix variations)
    let algoName = product.name;
    
    // Try to find matching tier
    let tier: SubscriptionTierName | undefined;
    
    // Direct match
    if (ALGORITHM_TIER_MAP[algoName]) {
      tier = ALGORITHM_TIER_MAP[algoName];
    }
    
    // Try without spaces
    if (!tier) {
      const noSpaces = algoName.replace(/\s+/g, '');
      if (ALGORITHM_TIER_MAP[noSpaces]) {
        tier = ALGORITHM_TIER_MAP[noSpaces];
      }
    }
    
    // Try common variations
    if (!tier) {
      for (const [key, value] of Object.entries(ALGORITHM_TIER_MAP)) {
        if (algoName.toLowerCase().includes(key.toLowerCase().replace('algo', ''))) {
          tier = value;
          break;
        }
      }
    }
    
    // Default to tier based on complexity if no match found
    if (!tier) {
      if (product.complexity === 'low') tier = 'tier1';
      else if (product.complexity === 'medium') tier = 'tier2';
      else tier = 'tier3';
    }
    
    console.log(`  - ${product.name} -> ${tier}`);
    
    await db.update(products)
      .set({ subscriptionTier: tier })
      .where(eq(products.id, product.id));
  }

  console.log("\n✅ Subscription system setup complete!");
  console.log("\nSubscription Plans:");
  for (const [tierKey, tierConfig] of Object.entries(SUBSCRIPTION_TIERS)) {
    console.log(`  ${tierConfig.displayName}: $${tierConfig.monthlyPrice}/mo or $${tierConfig.yearlyPrice}/yr`);
  }
  
  process.exit(0);
}

setupSubscriptions().catch(console.error);
