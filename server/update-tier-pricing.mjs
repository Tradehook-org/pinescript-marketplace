import mysql from 'mysql2/promise';

// Tier pricing in dollars (decimal format for database)
const TIER_PRICES = {
  tier1: 750.00,   // $750
  tier2: 1500.00,  // $1500
  tier3: 2250.00,  // $2250
  tier4: 3000.00,  // $3000
};

async function updateTierPricing() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  
  try {
    console.log('Updating algorithm pricing by tier...\n');
    
    for (const [tier, price] of Object.entries(TIER_PRICES)) {
      const [result] = await connection.execute(
        'UPDATE products SET price = ? WHERE subscriptionTier = ?',
        [price, tier]
      );
      
      console.log(`Updated ${tier} algorithms to $${price.toFixed(2)} (${result.affectedRows} products)`);
    }
    
    // Verify the updates
    console.log('\nVerifying pricing updates:');
    const [products] = await connection.execute(
      'SELECT name, subscriptionTier, price FROM products ORDER BY subscriptionTier, name'
    );
    
    let currentTier = '';
    for (const product of products) {
      if (product.subscriptionTier !== currentTier) {
        currentTier = product.subscriptionTier;
        console.log(`\n--- ${currentTier.toUpperCase()} ($${TIER_PRICES[currentTier].toFixed(2)}) ---`);
      }
      console.log(`  ${product.name}: $${parseFloat(product.price).toFixed(2)}`);
    }
    
    console.log('\n✅ Pricing update complete!');
    
  } catch (error) {
    console.error('Error updating pricing:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

updateTierPricing();
