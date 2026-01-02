import { drizzle } from "drizzle-orm/mysql2";
import { products } from "../drizzle/schema.ts";
import { eq } from "drizzle-orm";

const db = drizzle(process.env.DATABASE_URL);

// Generate realistic performance metrics based on algorithm complexity
function generateMetrics(complexity) {
  let baseWinRate, baseProfitFactor, baseDrawdown;
  
  switch (complexity) {
    case 'high':
      baseWinRate = 60 + Math.random() * 15; // 60-75%
      baseProfitFactor = 2.0 + Math.random() * 1.5; // 2.0-3.5
      baseDrawdown = 8 + Math.random() * 12; // 8-20%
      break;
    case 'medium':
      baseWinRate = 55 + Math.random() * 15; // 55-70%
      baseProfitFactor = 1.5 + Math.random() * 1.0; // 1.5-2.5
      baseDrawdown = 10 + Math.random() * 15; // 10-25%
      break;
    case 'low':
      baseWinRate = 50 + Math.random() * 15; // 50-65%
      baseProfitFactor = 1.2 + Math.random() * 0.8; // 1.2-2.0
      baseDrawdown = 12 + Math.random() * 18; // 12-30%
      break;
    default:
      baseWinRate = 55;
      baseProfitFactor = 1.8;
      baseDrawdown = 15;
  }
  
  const totalTrades = Math.floor(200 + Math.random() * 600); // 200-800 trades
  const avgTrade = 50 + Math.random() * 200; // $50-$250
  
  return {
    winRate: baseWinRate.toFixed(2),
    profitFactor: baseProfitFactor.toFixed(2),
    maxDrawdown: baseDrawdown.toFixed(2),
    avgTrade: avgTrade.toFixed(2),
    totalTrades: totalTrades,
  };
}

async function seedPerformanceMetrics() {
  console.log("Fetching all products...");
  const allProducts = await db.select().from(products);
  
  console.log(`Found ${allProducts.length} products. Adding performance metrics...`);
  
  for (const product of allProducts) {
    const metrics = generateMetrics(product.complexity);
    
    await db.update(products)
      .set(metrics)
      .where(eq(products.id, product.id));
    
    console.log(`✓ Updated ${product.name}: Win Rate ${metrics.winRate}%, Profit Factor ${metrics.profitFactor}, Drawdown ${metrics.maxDrawdown}%`);
  }
  
  console.log("\n✅ Performance metrics seeded successfully!");
}

seedPerformanceMetrics().catch(console.error);
