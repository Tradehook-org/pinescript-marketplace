import { describe, expect, it } from "vitest";
import { 
  calculateTier, 
  getTierConfig, 
  getNextTier, 
  getReferralsToNextTier, 
  getTierProgress,
  getAllTierBenefits,
  TIER_CONFIG,
  TIER_ORDER,
  TierName
} from "../shared/tiers";

describe("Tiered Rewards System", () => {
  describe("calculateTier", () => {
    it("returns bronze for 0-4 referrals", () => {
      expect(calculateTier(0)).toBe("bronze");
      expect(calculateTier(1)).toBe("bronze");
      expect(calculateTier(4)).toBe("bronze");
    });

    it("returns silver for 5-14 referrals", () => {
      expect(calculateTier(5)).toBe("silver");
      expect(calculateTier(10)).toBe("silver");
      expect(calculateTier(14)).toBe("silver");
    });

    it("returns gold for 15-29 referrals", () => {
      expect(calculateTier(15)).toBe("gold");
      expect(calculateTier(20)).toBe("gold");
      expect(calculateTier(29)).toBe("gold");
    });

    it("returns platinum for 30+ referrals", () => {
      expect(calculateTier(30)).toBe("platinum");
      expect(calculateTier(50)).toBe("platinum");
      expect(calculateTier(100)).toBe("platinum");
    });
  });

  describe("getTierConfig", () => {
    it("returns correct config for bronze tier", () => {
      const config = getTierConfig("bronze");
      expect(config.name).toBe("bronze");
      expect(config.displayName).toBe("Bronze");
      expect(config.minReferrals).toBe(0);
      expect(config.maxReferrals).toBe(4);
      expect(config.referrerDiscount).toBe(10);
      expect(config.refereeDiscount).toBe(15);
    });

    it("returns correct config for silver tier", () => {
      const config = getTierConfig("silver");
      expect(config.name).toBe("silver");
      expect(config.minReferrals).toBe(5);
      expect(config.maxReferrals).toBe(14);
      expect(config.referrerDiscount).toBe(15);
      expect(config.refereeDiscount).toBe(18);
    });

    it("returns correct config for gold tier", () => {
      const config = getTierConfig("gold");
      expect(config.name).toBe("gold");
      expect(config.minReferrals).toBe(15);
      expect(config.maxReferrals).toBe(29);
      expect(config.referrerDiscount).toBe(20);
      expect(config.refereeDiscount).toBe(20);
    });

    it("returns correct config for platinum tier", () => {
      const config = getTierConfig("platinum");
      expect(config.name).toBe("platinum");
      expect(config.minReferrals).toBe(30);
      expect(config.maxReferrals).toBeNull();
      expect(config.referrerDiscount).toBe(25);
      expect(config.refereeDiscount).toBe(25);
    });
  });

  describe("getNextTier", () => {
    it("returns silver for bronze tier", () => {
      expect(getNextTier("bronze")).toBe("silver");
    });

    it("returns gold for silver tier", () => {
      expect(getNextTier("silver")).toBe("gold");
    });

    it("returns platinum for gold tier", () => {
      expect(getNextTier("gold")).toBe("platinum");
    });

    it("returns null for platinum tier (max tier)", () => {
      expect(getNextTier("platinum")).toBeNull();
    });
  });

  describe("getReferralsToNextTier", () => {
    it("calculates correctly for bronze tier users", () => {
      expect(getReferralsToNextTier(0)).toBe(5); // 5 - 0 = 5
      expect(getReferralsToNextTier(2)).toBe(3); // 5 - 2 = 3
      expect(getReferralsToNextTier(4)).toBe(1); // 5 - 4 = 1
    });

    it("calculates correctly for silver tier users", () => {
      expect(getReferralsToNextTier(5)).toBe(10); // 15 - 5 = 10
      expect(getReferralsToNextTier(10)).toBe(5); // 15 - 10 = 5
      expect(getReferralsToNextTier(14)).toBe(1); // 15 - 14 = 1
    });

    it("calculates correctly for gold tier users", () => {
      expect(getReferralsToNextTier(15)).toBe(15); // 30 - 15 = 15
      expect(getReferralsToNextTier(25)).toBe(5); // 30 - 25 = 5
      expect(getReferralsToNextTier(29)).toBe(1); // 30 - 29 = 1
    });

    it("returns null for platinum tier users (max tier)", () => {
      expect(getReferralsToNextTier(30)).toBeNull();
      expect(getReferralsToNextTier(50)).toBeNull();
    });
  });

  describe("getTierProgress", () => {
    it("calculates progress within bronze tier", () => {
      expect(getTierProgress(0)).toBe(0);
      expect(getTierProgress(2)).toBe(40); // 2/5 = 40%
      expect(getTierProgress(4)).toBe(80); // 4/5 = 80%
    });

    it("calculates progress within silver tier", () => {
      expect(getTierProgress(5)).toBe(0);
      expect(getTierProgress(10)).toBe(50); // 5/10 = 50%
      expect(getTierProgress(14)).toBe(90); // 9/10 = 90%
    });

    it("calculates progress within gold tier", () => {
      expect(getTierProgress(15)).toBe(0);
      expect(getTierProgress(22)).toBe(47); // 7/15 ≈ 47%
      expect(getTierProgress(29)).toBe(93); // 14/15 ≈ 93%
    });

    it("returns 100 for platinum tier (max tier)", () => {
      expect(getTierProgress(30)).toBe(100);
      expect(getTierProgress(50)).toBe(100);
    });
  });

  describe("getAllTierBenefits", () => {
    it("returns all 4 tiers in correct order", () => {
      const tiers = getAllTierBenefits();
      expect(tiers).toHaveLength(4);
      expect(tiers[0].name).toBe("bronze");
      expect(tiers[1].name).toBe("silver");
      expect(tiers[2].name).toBe("gold");
      expect(tiers[3].name).toBe("platinum");
    });

    it("returns tiers with increasing rewards", () => {
      const tiers = getAllTierBenefits();
      
      // Referrer discount should increase with each tier
      expect(tiers[0].referrerDiscount).toBeLessThan(tiers[1].referrerDiscount);
      expect(tiers[1].referrerDiscount).toBeLessThan(tiers[2].referrerDiscount);
      expect(tiers[2].referrerDiscount).toBeLessThan(tiers[3].referrerDiscount);
      
      // Referee discount should increase with each tier
      expect(tiers[0].refereeDiscount).toBeLessThan(tiers[1].refereeDiscount);
      expect(tiers[1].refereeDiscount).toBeLessThanOrEqual(tiers[2].refereeDiscount);
      expect(tiers[2].refereeDiscount).toBeLessThanOrEqual(tiers[3].refereeDiscount);
    });
  });

  describe("TIER_CONFIG constants", () => {
    it("has all required tier configurations", () => {
      expect(TIER_CONFIG.bronze).toBeDefined();
      expect(TIER_CONFIG.silver).toBeDefined();
      expect(TIER_CONFIG.gold).toBeDefined();
      expect(TIER_CONFIG.platinum).toBeDefined();
    });

    it("has consistent tier boundaries", () => {
      // Bronze ends where silver begins
      expect(TIER_CONFIG.bronze.maxReferrals! + 1).toBe(TIER_CONFIG.silver.minReferrals);
      // Silver ends where gold begins
      expect(TIER_CONFIG.silver.maxReferrals! + 1).toBe(TIER_CONFIG.gold.minReferrals);
      // Gold ends where platinum begins
      expect(TIER_CONFIG.gold.maxReferrals! + 1).toBe(TIER_CONFIG.platinum.minReferrals);
    });

    it("has visual properties for UI display", () => {
      for (const tier of TIER_ORDER) {
        const config = TIER_CONFIG[tier];
        expect(config.color).toBeTruthy();
        expect(config.icon).toBeTruthy();
        expect(config.displayName).toBeTruthy();
      }
    });
  });

  describe("TIER_ORDER constant", () => {
    it("contains all tiers in ascending order", () => {
      expect(TIER_ORDER).toEqual(["bronze", "silver", "gold", "platinum"]);
    });

    it("matches TIER_CONFIG keys", () => {
      const configKeys = Object.keys(TIER_CONFIG).sort();
      const orderSorted = [...TIER_ORDER].sort();
      expect(orderSorted).toEqual(configKeys);
    });
  });

  describe("Tier progression scenarios", () => {
    it("user starts at bronze with correct benefits", () => {
      const tier = calculateTier(0);
      const config = getTierConfig(tier);
      
      expect(tier).toBe("bronze");
      expect(config.referrerDiscount).toBe(10);
      expect(config.refereeDiscount).toBe(15);
    });

    it("user upgrades to silver after 5 referrals", () => {
      const tier = calculateTier(5);
      const config = getTierConfig(tier);
      
      expect(tier).toBe("silver");
      expect(config.referrerDiscount).toBe(15);
      expect(config.refereeDiscount).toBe(18);
    });

    it("user upgrades to gold after 15 referrals", () => {
      const tier = calculateTier(15);
      const config = getTierConfig(tier);
      
      expect(tier).toBe("gold");
      expect(config.referrerDiscount).toBe(20);
      expect(config.refereeDiscount).toBe(20);
    });

    it("user reaches platinum after 30 referrals", () => {
      const tier = calculateTier(30);
      const config = getTierConfig(tier);
      
      expect(tier).toBe("platinum");
      expect(config.referrerDiscount).toBe(25);
      expect(config.refereeDiscount).toBe(25);
    });

    it("platinum users get maximum benefits regardless of referral count", () => {
      const tier50 = calculateTier(50);
      const tier100 = calculateTier(100);
      const config50 = getTierConfig(tier50);
      const config100 = getTierConfig(tier100);
      
      expect(tier50).toBe("platinum");
      expect(tier100).toBe("platinum");
      expect(config50.referrerDiscount).toBe(config100.referrerDiscount);
      expect(config50.refereeDiscount).toBe(config100.refereeDiscount);
    });
  });
});
