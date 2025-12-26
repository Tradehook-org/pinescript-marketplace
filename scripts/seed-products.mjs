import { drizzle } from "drizzle-orm/mysql2";
import { products } from "../drizzle/schema.js";
import * as dotenv from "dotenv";
import { readFileSync } from "fs";
import { storagePut } from "../server/storage.js";

dotenv.config();

const db = drizzle(process.env.DATABASE_URL);

const productData = [
  {
    name: "VMAlgo",
    slug: "vmalgo",
    description: "Core confirmation system with volatility bands and momentum oscillator",
    longDescription: `VMAlgo is the foundational confirmation system used by all advanced algorithms in the suite. It combines volatility bands with a momentum oscillator and distance-to-band calculations to provide reliable signal confirmation.

**Key Features:**
- Bollinger-style volatility bands for market context
- MACD-style momentum oscillator for trend direction
- Distance-to-band normalization using ATR
- Configurable swing strength detection
- Optional EMA crossover filter

**Parameters:**
- Band Period: Volatility band lookback period
- Fast/Slow: Momentum calculation periods
- Standard Deviation: Band width multiplier
- Swing Strength: Sensitivity for swing detection
- Multiplier MD: Momentum-Distance multiplier
- Multiplier DTB: Distance-to-Band multiplier

**Best For:** Signal confirmation, trend validation, entry/exit timing`,
    price: "49.99",
    fileName: "VMAlgo_PineScript.pine",
    fileKey: "products/vmalgo/VMAlgo_PineScript.pine",
    category: "Indicators",
    complexity: "medium",
  },
  {
    name: "EngulfingAlgo",
    slug: "engulfing-algo",
    description: "Complete strategy for bullish and bearish engulfing pattern detection",
    longDescription: `EngulfingAlgo is a complete trading strategy that identifies and trades bullish and bearish engulfing candlestick patterns with integrated confirmation systems and comprehensive risk management.

**Key Features:**
- Automatic bullish/bearish engulfing pattern detection
- VMAlgo confirmation integration for signal validation
- TrendFilter integration for trend alignment
- Multiple stop loss types (ATR-based, Pattern-based, Fixed)
- Configurable target levels with risk/reward ratios
- Opposite signal handling for position management

**Pattern Detection:**
- Current bar body fully engulfs previous bar body
- Direction filter ensures alignment with trend
- Confirmation from VMAlgo and TrendFilter systems
- Visual alerts and background highlighting

**Risk Management:**
- ATR-based dynamic stops
- Pattern-based stops at swing points
- Fixed tick/point stops
- Multiple target levels
- Trailing stop options

**Best For:** Pattern traders, swing trading, trend-following entries`,
    price: "79.99",
    fileName: "EngulfingAlgo_PineScript.pine",
    fileKey: "products/engulfing-algo/EngulfingAlgo_PineScript.pine",
    category: "Strategies",
    complexity: "medium",
  },
  {
    name: "PinBarAlgo",
    slug: "pinbar-algo",
    description: "Pin bar and hammer pattern detection with configurable entry methods",
    longDescription: `PinBarAlgo specializes in detecting and trading pin bar patterns (hammers and shooting stars) with flexible entry methods and comprehensive confirmation systems.

**Key Features:**
- Automatic pin bar pattern recognition
- Configurable wick-to-body ratios for pattern validation
- Break-entry or close-entry options
- VMAlgo confirmation for signal quality
- TrendFilter integration for trend alignment
- Full risk management suite

**Pattern Criteria:**
- Long wick in direction of rejection (2-3x body size)
- Small body relative to total range
- Close near opposite end from wick
- Configurable sensitivity settings

**Entry Methods:**
- Break Entry: Enter when price breaks pattern high/low
- Close Entry: Enter immediately on pattern close
- Both methods include confirmation filters

**Risk Management:**
- Stop placement at pattern extreme
- ATR-based position sizing
- Multiple target levels
- Trailing stop functionality

**Best For:** Reversal trading, support/resistance bounces, rejection patterns`,
    price: "79.99",
    fileName: "PinBarAlgo_PineScript.pine",
    fileKey: "products/pinbar-algo/PinBarAlgo_PineScript.pine",
    category: "Strategies",
    complexity: "medium",
  },
  {
    name: "TrendStepper",
    slug: "trend-stepper",
    description: "Step-based trend indicator with visual background coloring",
    longDescription: `TrendStepper is a unique trend-following indicator that uses step-based methodology to identify and visualize market trends with clear directional signals.

**Key Features:**
- Step-based trend calculation
- Multiple step methods (ATR, Tick, Percent)
- Visual trend background coloring
- Configurable step size for sensitivity
- Clean, uncluttered chart presentation

**Step Methods:**
- ATR-based: Adapts to market volatility
- Tick-based: Fixed point movements
- Percent-based: Relative price changes

**Visual Indicators:**
- Green background for uptrends
- Red background for downtrends
- Adjustable opacity for clarity
- Step lines showing trend structure

**Configuration:**
- Step Size: Controls trend sensitivity
- Background Opacity: Visual preference
- Step Method: Choose calculation type

**Best For:** Trend identification, trend-following strategies, visual trend analysis, multi-timeframe analysis`,
    price: "39.99",
    fileName: "TrendStepper_PineScript.pine",
    fileKey: "products/trend-stepper/TrendStepper_PineScript.pine",
    category: "Indicators",
    complexity: "low",
  },
];

async function uploadFiles() {
  console.log("Uploading Pine Script files to S3...");
  
  for (const product of productData) {
    const filePath = `./assets/pinescripts/${product.fileName}`;
    try {
      const fileContent = readFileSync(filePath, "utf-8");
      const buffer = Buffer.from(fileContent, "utf-8");
      
      const { key, url } = await storagePut(product.fileKey, buffer, "text/plain");
      console.log(`✓ Uploaded ${product.fileName} to ${url}`);
    } catch (error) {
      console.error(`✗ Failed to upload ${product.fileName}:`, error.message);
    }
  }
}

async function seedProducts() {
  console.log("Seeding products...");

  for (const product of productData) {
    try {
      await db.insert(products).values(product);
      console.log(`✓ Created product: ${product.name}`);
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        console.log(`- Product ${product.name} already exists, skipping`);
      } else {
        console.error(`✗ Failed to create ${product.name}:`, error.message);
      }
    }
  }

  console.log("Seeding complete!");
  process.exit(0);
}

// Run both upload and seed
await uploadFiles();
await seedProducts();
