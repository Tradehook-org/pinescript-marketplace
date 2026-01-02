import { storagePut } from "../server/storage.js";
import { getDb } from "../server/db.js";
import { products } from "../drizzle/schema.js";
import { readFileSync, readdirSync } from "fs";
import { join } from "path";

const ALGORITHMS_DIR = "/home/ubuntu/pinescript-marketplace/algorithms";

// Product pricing tiers
const PRICING = {
  // Tier 1 - Pattern-Based (Simple)
  "NRBOAlgo": "79.99",
  "MegaBarAlgo": "79.99",
  "CloseFlipAlgo": "79.99",
  "IBOBAlgo": "79.99",
  "SpringboardAlgo": "79.99",
  
  // Tier 2 - Structure-Based (Medium complexity)
  "FractalBreakoutAlgo": "129.99",
  "ATTraderAlgo": "149.99",
  "VBandsAlgo": "129.99",
  "BOSFibAlgo": "149.99",
  "RSGAlgo": "129.99",
  "DivAlgo": "149.99",
  "ThrustBreakoutAlgo": "129.99",
  "AutoFibAlgo": "149.99",
  
  // Tier 3 - Complex Multi-Indicator (Advanced)
  "HybridAlgo": "199.99",
  "MatrixScalperAlgo": "249.99",
  "VP_ScalperAlgo": "249.99",
  "TSScalperAlgo": "199.99",
  "HFTAlgo": "299.99",
  "APSAlgo": "249.99",
  "VABOAlgo": "199.99",
  "CWAPAlgo": "199.99",
  "UnizonesAlgo": "249.99",
  "VWapperAlgo": "199.99",
  "VolDivAlgo": "199.99",
};

// Complexity levels
const COMPLEXITY = {
  "NRBOAlgo": "low",
  "MegaBarAlgo": "low",
  "CloseFlipAlgo": "low",
  "IBOBAlgo": "low",
  "SpringboardAlgo": "low",
  "FractalBreakoutAlgo": "medium",
  "ATTraderAlgo": "medium",
  "VBandsAlgo": "medium",
  "BOSFibAlgo": "medium",
  "RSGAlgo": "medium",
  "DivAlgo": "medium",
  "ThrustBreakoutAlgo": "medium",
  "AutoFibAlgo": "medium",
  "HybridAlgo": "high",
  "MatrixScalperAlgo": "high",
  "VP_ScalperAlgo": "high",
  "TSScalperAlgo": "high",
  "HFTAlgo": "high",
  "APSAlgo": "high",
  "VABOAlgo": "high",
  "CWAPAlgo": "high",
  "UnizonesAlgo": "high",
  "VWapperAlgo": "high",
  "VolDivAlgo": "high",
};

async function uploadAndSeedProducts() {
  console.log("Starting product upload and seeding...\n");

  const db = await getDb();
  if (!db) {
    throw new Error("Database connection failed");
  }

  // Get all Pine Script files
  const files = readdirSync(ALGORITHMS_DIR).filter(f => f.endsWith("_PineScript.pine"));
  
  console.log(`Found ${files.length} algorithms to process\n`);

  for (const file of files) {
    const algoName = file.replace("_PineScript.pine", "");
    const slug = algoName.toLowerCase().replace(/_/g, "-");
    
    console.log(`Processing: ${algoName}...`);

    try {
      // Read algorithm file
      const pineScriptPath = join(ALGORITHMS_DIR, file);
      const pineScriptContent = readFileSync(pineScriptPath, "utf-8");

      // Read metadata
      const metadataPath = join(ALGORITHMS_DIR, `${algoName}_metadata.txt`);
      const metadataContent = readFileSync(metadataPath, "utf-8");
      
      // Parse metadata
      const nameMatch = metadataContent.match(/Name: (.+)/);
      const descMatch = metadataContent.match(/Description: (.+)/);
      const featuresMatch = metadataContent.match(/Features: (.+)/);
      
      const name = nameMatch ? nameMatch[1].trim() : algoName;
      const description = descMatch ? descMatch[1].trim() : "";
      const features = featuresMatch ? featuresMatch[1].trim() : "";

      // Upload to S3
      const fileKey = `products/${slug}/${Date.now()}-${algoName}.pine`;
      const fileBuffer = Buffer.from(pineScriptContent, "utf-8");
      
      console.log(`  Uploading to S3...`);
      const { url: fileUrl } = await storagePut(fileKey, fileBuffer, "text/plain");
      
      console.log(`  File URL: ${fileUrl}`);

      // Insert into database
      const price = PRICING[algoName] || "99.99";
      const complexity = COMPLEXITY[algoName] || "medium";
      
      console.log(`  Inserting into database (Price: $${price}, Complexity: ${complexity})...`);
      
      await db.insert(products).values({
        name,
        slug,
        description,
        longDescription: `${description}\n\nKey Features:\n${features}`,
        price,
        fileUrl,
        fileKey,
        fileName: `${algoName}.pine`,
        complexity,
        isActive: true,
      });

      console.log(`  ✅ ${algoName} completed\n`);
    } catch (error) {
      console.error(`  ❌ Error processing ${algoName}:`, error.message);
      console.error(error);
    }
  }

  console.log("\n🎉 All products uploaded and seeded successfully!");
  process.exit(0);
}

uploadAndSeedProducts().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
