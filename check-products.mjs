import mysql from 'mysql2/promise';

async function checkProducts() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  const [rows] = await connection.execute('SELECT id, name, subscriptionTier FROM products ORDER BY name');
  console.log('Products in database:');
  for (const row of rows) {
    console.log(`  ${row.id}: ${row.name} (${row.subscriptionTier || 'no tier'})`);
  }
  await connection.end();
}

checkProducts().catch(console.error);
