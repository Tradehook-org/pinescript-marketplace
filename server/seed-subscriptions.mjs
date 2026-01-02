// Seed subscription plans into the database
import mysql from 'mysql2/promise';

const SUBSCRIPTION_PLANS = [
  {
    name: 'Free',
    tier: 'free',
    description: 'Get started with basic marketplace access',
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: JSON.stringify([
      'Browse all algorithms',
      'View algorithm details & performance',
      'Access to community reviews',
      'Unlock one-time source code purchases'
    ]),
    isActive: true,
  },
  {
    name: 'Pattern-Based',
    tier: 'tier1',
    description: 'Essential pattern recognition algorithms for beginners',
    monthlyPrice: 29.99,
    yearlyPrice: 299.99,
    features: JSON.stringify([
      '5 Pattern-Based Algorithms',
      'NRBOAlgo, MegaBarAlgo + 3 more',
      'TradingView integration guides',
      'Monthly updates'
    ]),
    isActive: true,
  },
  {
    name: 'Technical Indicator',
    tier: 'tier2',
    description: 'Advanced technical indicator algorithms for intermediate traders',
    monthlyPrice: 59.99,
    yearlyPrice: 599.99,
    features: JSON.stringify([
      'All Tier 1 algorithms (5)',
      '9 Technical Indicator algorithms',
      'CloseFlipAlgo, FractalBreakoutAlgo, IBOBAlgo, ATTraderAlgo, VBandsAlgo',
      'BOSFibAlgo, RSGAlgo, DivAlgo, SpringboardAlgo'
    ]),
    isActive: true,
  },
  {
    name: 'Advanced Scalping',
    tier: 'tier3',
    description: 'Professional scalping algorithms for active traders',
    monthlyPrice: 99.99,
    yearlyPrice: 999.99,
    features: JSON.stringify([
      'All Tier 1 & 2 algorithms (14)',
      '9 Advanced Scalping algorithms',
      'ThrustBreakoutAlgo, HybridAlgo, MatrixScalperAlgo',
      'VP_ScalperAlgo, TSScalperAlgo, HFTAlgo',
      'AutoFibAlgo, APSAlgo, VABOAlgo'
    ]),
    isActive: true,
  },
  {
    name: 'Specialty Suite',
    tier: 'tier4',
    description: 'Complete access to all algorithms including exclusive specialty tools',
    monthlyPrice: 149.99,
    yearlyPrice: 1499.99,
    features: JSON.stringify([
      'All 28 algorithms included',
      '5 Exclusive Specialty algorithms',
      'CWAPAlgo, UnizonesAlgo, VWapperAlgo, VolDivAlgo + more',
      'Early access to new algorithms',
      'Lifetime updates guarantee'
    ]),
    isActive: true,
  },
];

// Product tier assignments based on actual database names
const PRODUCT_TIERS = {
  // Tier 1: Pattern-Based (currently 2 products, need to add 3 more)
  tier1: ['NRBOAlgo', 'MegaBarAlgo'],
  
  // Tier 2: Technical Indicator (9 algorithms)
  tier2: ['CloseFlipAlgo', 'FractalBreakoutAlgo', 'IBOBAlgo', 'ATTraderAlgo', 'VBandsAlgo', 
          'BOSFibAlgo', 'RSGAlgo', 'DivAlgo', 'SpringboardAlgo'],
  
  // Tier 3: Advanced Scalping (9 algorithms)
  tier3: ['ThrustBreakoutAlgo', 'HybridAlgo', 'MatrixScalperAlgo', 'VP_ScalperAlgo', 
          'TSScalperAlgo (TrendStepper Scalper)', 'HFTAlgo', 'AutoFibAlgo', 'APSAlgo', 'VABOAlgo'],
  
  // Tier 4: Specialty (4 algorithms currently)
  tier4: ['CWAPAlgo', 'UnizonesAlgo', 'VWapperAlgo', 'VolDivAlgo'],
};

async function seedSubscriptions() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  
  try {
    console.log('Seeding subscription plans...');
    
    // Insert subscription plans
    for (const plan of SUBSCRIPTION_PLANS) {
      const [existing] = await connection.execute(
        'SELECT id FROM subscription_plans WHERE tier = ?',
        [plan.tier]
      );
      
      if (existing.length > 0) {
        console.log(`Plan ${plan.name} already exists, updating...`);
        await connection.execute(
          `UPDATE subscription_plans SET 
            name = ?, description = ?, monthlyPrice = ?, yearlyPrice = ?, 
            features = ?, isActive = ?
          WHERE tier = ?`,
          [plan.name, plan.description, plan.monthlyPrice, plan.yearlyPrice, 
           plan.features, plan.isActive, plan.tier]
        );
      } else {
        console.log(`Creating plan: ${plan.name}`);
        await connection.execute(
          `INSERT INTO subscription_plans (name, tier, description, monthlyPrice, yearlyPrice, features, isActive)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [plan.name, plan.tier, plan.description, plan.monthlyPrice, plan.yearlyPrice, 
           plan.features, plan.isActive]
        );
      }
    }
    
    console.log('\nUpdating product tiers...');
    
    // Update products with their subscription tiers
    for (const [tier, productNames] of Object.entries(PRODUCT_TIERS)) {
      for (const name of productNames) {
        const [result] = await connection.execute(
          'UPDATE products SET subscriptionTier = ? WHERE name = ?',
          [tier, name]
        );
        
        if (result.affectedRows > 0) {
          console.log(`  Updated ${name} to ${tier}`);
        } else {
          console.log(`  Warning: Product ${name} not found`);
        }
      }
    }
    
    console.log('\nSubscription seeding complete!');
    
    // Display summary
    const [plans] = await connection.execute('SELECT * FROM subscription_plans ORDER BY monthlyPrice');
    console.log('\nSubscription Plans:');
    console.log('==================');
    for (const plan of plans) {
      console.log(`${plan.name} (${plan.tier}): $${plan.monthlyPrice}/mo or $${plan.yearlyPrice}/yr`);
    }
    
    // Count products per tier
    console.log('\nProducts per tier:');
    for (const tier of ['free', 'tier1', 'tier2', 'tier3', 'tier4']) {
      const [count] = await connection.execute(
        'SELECT COUNT(*) as count FROM products WHERE subscriptionTier = ?',
        [tier]
      );
      console.log(`  ${tier}: ${count[0].count} products`);
    }
    
  } catch (error) {
    console.error('Error seeding subscriptions:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

seedSubscriptions().catch(console.error);
