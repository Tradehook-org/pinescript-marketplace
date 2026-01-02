// Subscription tier configuration
export type SubscriptionTierName = "tier1" | "tier2" | "tier3" | "tier4";

export interface TierConfig {
  name: string;
  displayName: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  algorithms: string[];
  features: string[];
  color: string;
}

export const SUBSCRIPTION_TIERS: Record<SubscriptionTierName, TierConfig> = {
  tier1: {
    name: "tier1",
    displayName: "Pattern-Based",
    description: "Essential pattern recognition algorithms for beginners",
    monthlyPrice: 29.99,
    yearlyPrice: 299.99, // ~17% discount
    algorithms: [
      "VMAlgo",
      "EngulfingAlgo", 
      "PinBarAlgo",
      "NRBOAlgo",
      "MegaBarAlgo"
    ],
    features: [
      "5 Pattern-Based Algorithms",
      "Volume Momentum Analysis",
      "Engulfing Pattern Detection",
      "Pin Bar Rejection Strategy",
      "Narrow Range Breakout",
      "Momentum Expansion Detection",
      "Email Support",
      "Monthly Updates"
    ],
    color: "emerald"
  },
  tier2: {
    name: "tier2",
    displayName: "Technical Indicator",
    description: "Advanced technical indicator algorithms for intermediate traders",
    monthlyPrice: 59.99,
    yearlyPrice: 599.99, // ~17% discount
    algorithms: [
      "CloseFlipAlgo",
      "FractalBreakoutAlgo",
      "IBOBAlgo",
      "ATTraderAlgo",
      "VBandsAlgo",
      "BOSFibAlgo",
      "RSGAlgo",
      "DivAlgo",
      "SpringboardAlgo"
    ],
    features: [
      "All Tier 1 Algorithms",
      "9 Technical Indicator Algorithms",
      "Williams Fractal Breakout",
      "ATR Trend Following",
      "Volatility Bands Strategy",
      "Fibonacci Break of Structure",
      "Divergence Detection",
      "Priority Email Support",
      "Weekly Updates"
    ],
    color: "blue"
  },
  tier3: {
    name: "tier3",
    displayName: "Advanced Scalping",
    description: "Professional scalping algorithms for active traders",
    monthlyPrice: 99.99,
    yearlyPrice: 999.99, // ~17% discount
    algorithms: [
      "ThrustBreakoutAlgo",
      "HybridAlgo",
      "MatrixScalperAlgo",
      "VP_ScalperAlgo",
      "TSScalperAlgo",
      "HFTAlgo",
      "AutoFibAlgo",
      "APSAlgo",
      "VABOAlgo"
    ],
    features: [
      "All Tier 1 & 2 Algorithms",
      "9 Advanced Scalping Algorithms",
      "Matrix Grid Scalping",
      "Volume Profile Scalping",
      "High-Frequency Style Trading",
      "Adaptive Position Sizing",
      "Automated Fibonacci Trading",
      "Live Chat Support",
      "Daily Updates"
    ],
    color: "purple"
  },
  tier4: {
    name: "tier4",
    displayName: "Specialty Suite",
    description: "Complete suite with specialty algorithms for professional traders",
    monthlyPrice: 149.99,
    yearlyPrice: 1499.99, // ~17% discount
    algorithms: [
      "CWAPAlgo",
      "UnizonesAlgo",
      "VWapperAlgo",
      "TrendStepper",
      "VolDivAlgo"
    ],
    features: [
      "All Tier 1, 2 & 3 Algorithms",
      "5 Specialty Algorithms",
      "Cumulative VWAP Strategy",
      "Universal Zone Detection",
      "Advanced VWAP Wrapper",
      "Step-Based Trend Following",
      "Volume Divergence Strategy",
      "1-on-1 Strategy Consultation",
      "Real-time Updates",
      "Custom Indicator Requests"
    ],
    color: "amber"
  }
};

// Map algorithm names to their tiers
export const ALGORITHM_TIER_MAP: Record<string, SubscriptionTierName> = {
  // Tier 1 - Pattern-Based
  "VMAlgo": "tier1",
  "EngulfingAlgo": "tier1",
  "PinBarAlgo": "tier1",
  "NRBOAlgo": "tier1",
  "MegaBarAlgo": "tier1",
  
  // Tier 2 - Technical Indicator
  "CloseFlipAlgo": "tier2",
  "FractalBreakoutAlgo": "tier2",
  "IBOBAlgo": "tier2",
  "ATTraderAlgo": "tier2",
  "VBandsAlgo": "tier2",
  "BOSFibAlgo": "tier2",
  "RSGAlgo": "tier2",
  "DivAlgo": "tier2",
  "SpringboardAlgo": "tier2",
  
  // Tier 3 - Advanced Scalping
  "ThrustBreakoutAlgo": "tier3",
  "HybridAlgo": "tier3",
  "MatrixScalperAlgo": "tier3",
  "VP_ScalperAlgo": "tier3",
  "TSScalperAlgo": "tier3",
  "HFTAlgo": "tier3",
  "AutoFibAlgo": "tier3",
  "APSAlgo": "tier3",
  "VABOAlgo": "tier3",
  
  // Tier 4 - Specialty
  "CWAPAlgo": "tier4",
  "UnizonesAlgo": "tier4",
  "VWapperAlgo": "tier4",
  "TrendStepper": "tier4",
  "VolDivAlgo": "tier4",
};

// Get tier number from tier name
export function getTierNumber(tier: SubscriptionTierName): number {
  return parseInt(tier.replace("tier", ""));
}

// Check if a user with a given tier can access a specific algorithm tier
export function canAccessTier(userTier: SubscriptionTierName, algorithmTier: SubscriptionTierName): boolean {
  return getTierNumber(userTier) >= getTierNumber(algorithmTier);
}

// Get all algorithms accessible at a given tier level
export function getAccessibleAlgorithms(tier: SubscriptionTierName): string[] {
  const tierNum = getTierNumber(tier);
  const accessible: string[] = [];
  
  for (const [algo, algoTier] of Object.entries(ALGORITHM_TIER_MAP)) {
    if (getTierNumber(algoTier) <= tierNum) {
      accessible.push(algo);
    }
  }
  
  return accessible;
}

// Get tier config by name
export function getTierConfig(tier: SubscriptionTierName): TierConfig {
  return SUBSCRIPTION_TIERS[tier];
}

// Get all tier configs
export function getAllTierConfigs(): TierConfig[] {
  return Object.values(SUBSCRIPTION_TIERS);
}
