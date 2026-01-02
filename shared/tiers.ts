/**
 * Tiered Rewards Configuration
 * 
 * Tier progression based on total successful referrals:
 * - Bronze: 0-4 referrals (default)
 * - Silver: 5-14 referrals
 * - Gold: 15-29 referrals
 * - Platinum: 30+ referrals
 */

export type TierName = "bronze" | "silver" | "gold" | "platinum";

export interface TierConfig {
  name: TierName;
  displayName: string;
  minReferrals: number;
  maxReferrals: number | null; // null = unlimited
  referrerDiscount: number; // % credit for referrer
  refereeDiscount: number; // % discount for new customer
  color: string; // For UI display
  icon: string; // Emoji for tier
}

export const TIER_CONFIG: Record<TierName, TierConfig> = {
  bronze: {
    name: "bronze",
    displayName: "Bronze",
    minReferrals: 0,
    maxReferrals: 4,
    referrerDiscount: 10,
    refereeDiscount: 15,
    color: "#CD7F32",
    icon: "🥉",
  },
  silver: {
    name: "silver",
    displayName: "Silver",
    minReferrals: 5,
    maxReferrals: 14,
    referrerDiscount: 15,
    refereeDiscount: 18,
    color: "#C0C0C0",
    icon: "🥈",
  },
  gold: {
    name: "gold",
    displayName: "Gold",
    minReferrals: 15,
    maxReferrals: 29,
    referrerDiscount: 20,
    refereeDiscount: 20,
    color: "#FFD700",
    icon: "🥇",
  },
  platinum: {
    name: "platinum",
    displayName: "Platinum",
    minReferrals: 30,
    maxReferrals: null,
    referrerDiscount: 25,
    refereeDiscount: 25,
    color: "#E5E4E2",
    icon: "💎",
  },
};

// Ordered list of tiers for progression
export const TIER_ORDER: TierName[] = ["bronze", "silver", "gold", "platinum"];

/**
 * Calculate the tier based on total referrals
 */
export function calculateTier(totalReferrals: number): TierName {
  if (totalReferrals >= 30) return "platinum";
  if (totalReferrals >= 15) return "gold";
  if (totalReferrals >= 5) return "silver";
  return "bronze";
}

/**
 * Get tier configuration for a given tier name
 */
export function getTierConfig(tier: TierName): TierConfig {
  return TIER_CONFIG[tier];
}

/**
 * Get the next tier after the current one
 */
export function getNextTier(currentTier: TierName): TierName | null {
  const currentIndex = TIER_ORDER.indexOf(currentTier);
  if (currentIndex === -1 || currentIndex === TIER_ORDER.length - 1) {
    return null;
  }
  return TIER_ORDER[currentIndex + 1];
}

/**
 * Calculate referrals needed to reach the next tier
 */
export function getReferralsToNextTier(totalReferrals: number): number | null {
  const currentTier = calculateTier(totalReferrals);
  const nextTier = getNextTier(currentTier);
  
  if (!nextTier) return null; // Already at max tier
  
  const nextTierConfig = TIER_CONFIG[nextTier];
  return nextTierConfig.minReferrals - totalReferrals;
}

/**
 * Get tier progress percentage (0-100)
 */
export function getTierProgress(totalReferrals: number): number {
  const currentTier = calculateTier(totalReferrals);
  const currentConfig = TIER_CONFIG[currentTier];
  const nextTier = getNextTier(currentTier);
  
  if (!nextTier) return 100; // Already at max tier
  
  const nextConfig = TIER_CONFIG[nextTier];
  const tierRange = nextConfig.minReferrals - currentConfig.minReferrals;
  const progressInTier = totalReferrals - currentConfig.minReferrals;
  
  return Math.min(100, Math.round((progressInTier / tierRange) * 100));
}

/**
 * Get all tier benefits for display
 */
export function getAllTierBenefits(): TierConfig[] {
  return TIER_ORDER.map(tier => TIER_CONFIG[tier]);
}
