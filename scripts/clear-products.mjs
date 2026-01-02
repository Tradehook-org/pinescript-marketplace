import { getDb } from "../server/db.js";
import { products } from "../drizzle/schema.js";

async function clearProducts() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database connection failed");
  }
  
  await db.delete(products);
  console.log("All products cleared from database");
  process.exit(0);
}

clearProducts().catch((error) => {
  console.error("Error:", error);
  process.exit(1);
});
