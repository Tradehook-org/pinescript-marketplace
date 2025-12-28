import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const missingAlgos = [
  {
    name: 'EngulfingAlgo',
    slug: 'engulfingalgo',
    description: 'Engulfing Pattern Strategy - Identifies bullish and bearish engulfing candlestick patterns for high-probability reversal trades.',
    longDescription: 'Engulfing Pattern Strategy - Identifies bullish and bearish engulfing candlestick patterns for high-probability reversal trades. Features day-of-week optimization, customizable stop and take-profit multipliers, and session-based filtering.\n\nKey Features:\nBullish/Bearish Engulfing Detection, Day-of-Week Optimization, Customizable Stop/TP Multipliers, Session-Based Filtering, Trend Confirmation',
    category: 'pattern',
    complexity: 'medium',
    subscriptionTier: 'tier1',
    price: 750.00,
    winRate: 58.20,
    profitFactor: 1.85,
    maxDrawdown: 14.50,
    avgTrade: 125.00,
    totalTrades: 420
  },
  {
    name: 'PinBarAlgo',
    slug: 'pinbaralgo',
    description: 'Pin Bar Reversal Strategy - Detects pin bar candlestick formations that signal potential market reversals.',
    longDescription: 'Pin Bar Reversal Strategy - Detects pin bar candlestick formations that signal potential market reversals. Includes advanced filtering for wick-to-body ratios, trend confirmation, and customizable entry/exit parameters.\n\nKey Features:\nPin Bar Pattern Detection, Wick-to-Body Ratio Analysis, Trend Confirmation Filters, Customizable Entry/Exit, Multi-Timeframe Support',
    category: 'pattern',
    complexity: 'medium',
    subscriptionTier: 'tier1',
    price: 750.00,
    winRate: 56.80,
    profitFactor: 1.78,
    maxDrawdown: 15.20,
    avgTrade: 118.50,
    totalTrades: 385
  },
  {
    name: 'TrendStepper',
    slug: 'trendstepper',
    description: 'Trend Stepper Strategy - A trend-following algorithm that steps into positions as trends develop.',
    longDescription: 'Trend Stepper Strategy - A trend-following algorithm that steps into positions as trends develop. Uses multiple timeframe analysis and dynamic position sizing based on trend strength.\n\nKey Features:\nMulti-Timeframe Trend Analysis, Dynamic Position Sizing, Trend Strength Detection, Adaptive Entry/Exit, Risk-Adjusted Scaling',
    category: 'trend',
    complexity: 'high',
    subscriptionTier: 'tier2',
    price: 1500.00,
    winRate: 61.50,
    profitFactor: 2.12,
    maxDrawdown: 16.80,
    avgTrade: 145.00,
    totalTrades: 510
  },
  {
    name: 'VMAlgo',
    slug: 'vmalgo',
    description: 'Volume Momentum Algorithm - Combines volume analysis with momentum indicators for high-conviction trade setups.',
    longDescription: 'Volume Momentum Algorithm - Combines volume analysis with momentum indicators to identify high-conviction trade setups. Features volume spike detection, momentum divergence alerts, and adaptive position sizing.\n\nKey Features:\nVolume Spike Detection, Momentum Divergence Alerts, Adaptive Position Sizing, Volume-Price Correlation, Multi-Period Analysis',
    category: 'volume',
    complexity: 'high',
    subscriptionTier: 'tier2',
    price: 1500.00,
    winRate: 59.80,
    profitFactor: 1.95,
    maxDrawdown: 18.20,
    avgTrade: 138.00,
    totalTrades: 475
  }
];

async function addMissingAlgos() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  for (const algo of missingAlgos) {
    try {
      // Check if already exists
      const [existing] = await conn.execute(
        'SELECT id FROM products WHERE slug = ?',
        [algo.slug]
      );
      
      if (existing.length > 0) {
        console.log(`${algo.name} already exists, skipping...`);
        continue;
      }
      
      // Insert new algorithm with all required fields
      await conn.execute(
        `INSERT INTO products (
          name, slug, description, longDescription, category, complexity, 
          subscriptionTier, price, fileKey, fileName, isActive,
          winRate, profitFactor, maxDrawdown, avgTrade, totalTrades,
          averageRating, reviewCount, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          algo.name, 
          algo.slug, 
          algo.description, 
          algo.longDescription,
          algo.category, 
          algo.complexity, 
          algo.subscriptionTier, 
          algo.price,
          `products/${algo.slug}/${Date.now()}-${algo.name}.pine`, // fileKey
          `${algo.name}.pine`, // fileName
          1, // isActive
          algo.winRate,
          algo.profitFactor,
          algo.maxDrawdown,
          algo.avgTrade,
          algo.totalTrades,
          0, // averageRating
          0  // reviewCount
        ]
      );
      
      console.log(`Added ${algo.name} successfully`);
    } catch (error) {
      console.error(`Error adding ${algo.name}:`, error.message);
    }
  }
  
  // Verify total count
  const [count] = await conn.execute('SELECT COUNT(*) as total FROM products');
  console.log(`\nTotal algorithms in database: ${count[0].total}`);
  
  // List all products
  const [products] = await conn.execute('SELECT name, slug FROM products ORDER BY name');
  console.log('\nAll algorithms:');
  products.forEach(p => console.log(`- ${p.name} (${p.slug})`));
  
  await conn.end();
}

addMissingAlgos();
