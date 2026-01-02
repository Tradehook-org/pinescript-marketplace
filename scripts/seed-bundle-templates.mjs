import { drizzle } from 'drizzle-orm/mysql2/index.js';
import { eq } from 'drizzle-orm';
import mysql from 'mysql2/promise.js';
import * as schema from '../drizzle/schema.js';

// Parse DATABASE_URL
const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  throw new Error('DATABASE_URL not set');
}

const connection = await mysql.createConnection(dbUrl);
const db = drizzle(connection, { schema, mode: 'default' });

// Get all products
const products = await db.select().from(schema.products).where(eq(schema.products.isActive, true));

console.log(`Found ${products.length} products\n`);

// Define bundle templates
const bundles = [
  {
    name: 'Scalper Bundle',
    slug: 'scalper-bundle',
    description: 'High-frequency scalping strategies optimized for fast-moving markets',
    longDescription: `The Scalper Bundle contains our fastest and most responsive algorithms designed for traders who execute multiple trades per day on lower timeframes. These strategies focus on quick entries and exits, capturing small but consistent profits.

Included Algorithms:
• VP_ScalperAlgo - Volume Profile-based scalping with POC/VAL levels
• MatrixScalperAlgo - Multi-indicator scalping matrix
• TSScalperAlgo - Trend-based scalping signals
• MegaBarAlgo - Large range bar detection for breakouts
• CloseFlipAlgo - Close position reversals for quick reversals

Perfect for: Day traders, scalpers, and high-frequency traders
Timeframes: 1m, 5m, 15m, 30m
Average Trade Duration: 5-60 minutes`,
    productNames: ['VP_ScalperAlgo', 'MatrixScalperAlgo', 'TSScalperAlgo', 'MegaBarAlgo', 'CloseFlipAlgo'],
    discountPercentage: 35,
  },
  {
    name: 'Swing Trader Bundle',
    slug: 'swing-trader-bundle',
    description: 'Trend-following strategies for multi-day swing trading positions',
    longDescription: `The Swing Trader Bundle features our most reliable trend-following algorithms designed for traders holding positions from hours to days. These strategies excel at identifying major trends and key support/resistance levels.

Included Algorithms:
• TrendStepper - Advanced trend identification and stepping logic
• ATTraderAlgo - ATR-based trend trading with dynamic stops
• FractalBreakoutAlgo - Fractal-based breakout detection
• BOSFibAlgo - Break of Structure with Fibonacci levels
• AutoFibAlgo - Automatic Fibonacci level generation
• DivAlgo - Divergence detection for reversals
• RSGAlgo - RSI-based gap trading

Perfect for: Swing traders, position traders, and trend followers
Timeframes: 4h, 1D, 1W
Average Trade Duration: 4 hours to 5 days`,
    productNames: ['TrendStepper', 'ATTraderAlgo', 'FractalBreakoutAlgo', 'BOSFibAlgo', 'AutoFibAlgo', 'DivAlgo', 'RSGAlgo'],
    discountPercentage: 40,
  },
  {
    name: 'Complete Trading Suite',
    slug: 'complete-trading-suite',
    description: 'All 28 premium algorithms - the complete arsenal for every trading style',
    longDescription: `The Complete Trading Suite gives you access to our entire collection of 28 professionally-developed trading algorithms. This is the ultimate package for serious traders who want maximum flexibility and coverage across all trading styles and timeframes.

What You Get:
• 5 High-frequency scalping algorithms
• 7 Swing trading and trend-following algorithms
• 8 Multi-indicator and hybrid strategies
• 8 Specialized algorithms for specific market conditions

Coverage:
• All timeframes from 1-minute to weekly
• All market conditions: trending, ranging, volatile, quiet
• All trading styles: scalping, day trading, swing trading, position trading
• All experience levels: beginner-friendly to advanced

This bundle represents our complete algorithmic trading system - everything you need to adapt to any market condition.

Perfect for: Professional traders, algorithmic traders, and traders wanting complete market coverage`,
    productNames: null, // Will include all products
    discountPercentage: 50,
  },
];

// Process each bundle
for (const bundle of bundles) {
  try {
    // Get product IDs for this bundle
    let productIds;
    if (bundle.productNames === null) {
      // Complete suite - include all products
      productIds = products.map(p => p.id);
    } else {
      // Specific bundle - find matching products
      productIds = bundle.productNames
        .map(name => products.find(p => p.name === name)?.id)
        .filter(id => id !== undefined);
    }

    if (productIds.length === 0) {
      console.warn(`⚠️  No products found for bundle: ${bundle.name}`);
      continue;
    }

    // Calculate bundle price
    const selectedProducts = productIds.map(id => products.find(p => p.id === id));
    const originalPrice = selectedProducts.reduce((sum, p) => sum + parseFloat(p.price), 0);
    const price = originalPrice * (1 - bundle.discountPercentage / 100);

    // Check if bundle already exists
    const existing = await db.select().from(schema.bundles)
      .where(eq(schema.bundles.slug, bundle.slug))
      .limit(1);

    if (existing.length > 0) {
      console.log(`✓ Bundle already exists: ${bundle.name}`);
      continue;
    }

    // Create bundle
    const result = await db.insert(schema.bundles).values({
      name: bundle.name,
      slug: bundle.slug,
      description: bundle.description,
      longDescription: bundle.longDescription,
      price: price.toFixed(2),
      originalPrice: originalPrice.toFixed(2),
      discountPercentage: bundle.discountPercentage,
      isActive: true,
    });

    const bundleId = result[0].insertId;
    console.log(`✓ Created bundle: ${bundle.name} (ID: ${bundleId})`);
    console.log(`  - Products: ${productIds.length}`);
    console.log(`  - Original Price: $${originalPrice.toFixed(2)}`);
    console.log(`  - Bundle Price: $${price.toFixed(2)}`);
    console.log(`  - Discount: ${bundle.discountPercentage}% (Save $${(originalPrice - price).toFixed(2)})`);

    // Add products to bundle
    for (const productId of productIds) {
      await db.insert(schema.bundleProducts).values({
        bundleId,
        productId,
      });
    }

    console.log(`  - Added ${productIds.length} products to bundle\n`);
  } catch (error) {
    console.error(`✗ Error creating bundle ${bundle.name}:`, error.message);
  }
}

console.log('✓ Bundle templates seeding complete!');
await connection.end();
