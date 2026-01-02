import { ExternalLink, Zap, BarChart3, LineChart, Database, Shield, Award, Users, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import SEO from "@/components/SEO";

interface Partner {
  name: string;
  logo: string;
  tagline: string;
  description: string;
  features: string[];
  benefits: string[];
  affiliateLink: string;
  ctaText: string;
  color: string;
  bgGradient: string;
  dedicatedPage?: string;
}

const partners: Partner[] = [
  {
    name: "TradingView",
    logo: "📊",
    tagline: "Advanced Charting Platform",
    description: "TradingView is the world's most popular charting platform, used by over 50 million traders worldwide. Our Pine Script algorithms are designed specifically for TradingView, giving you access to professional-grade trading tools with an intuitive interface.",
    features: [
      "Real-time market data for stocks, forex, crypto, and more",
      "Advanced charting with 100+ technical indicators",
      "Pine Script programming language for custom strategies",
      "Social network for traders with idea sharing",
      "Paper trading to test strategies risk-free",
      "Multi-device sync across desktop, web, and mobile"
    ],
    benefits: [
      "All TradeHook algorithms run natively on TradingView",
      "Easy one-click indicator installation",
      "Real-time alerts and notifications",
      "Backtest your strategies with historical data"
    ],
    affiliateLink: "https://www.tradingview.com/?aff_id=160052&aff_sub=MTMGBS&source=Tradehook",
    ctaText: "Get TradingView",
    color: "#2962FF",
    bgGradient: "from-blue-600 to-blue-800",
    dedicatedPage: "/tradingview"
  },
  {
    name: "NinjaTrader",
    logo: "🥷",
    tagline: "Professional Trading Platform",
    description: "NinjaTrader is an award-winning trading platform trusted by over 1.8 million traders. With advanced charting, market analysis, and automated trading capabilities, it's the platform of choice for serious futures and forex traders.",
    features: [
      "Advanced order management and trade simulation",
      "Automated trading with NinjaScript (C#)",
      "Market Analyzer for real-time scanning",
      "Advanced Trade Management (ATM) strategies",
      "Free platform with live trading accounts",
      "Extensive third-party add-on ecosystem"
    ],
    benefits: [
      "Use our PineScript to NinjaScript converter",
      "Professional-grade execution for futures trading",
      "Free platform download with paper trading",
      "Extensive educational resources"
    ],
    affiliateLink: "https://ninjatraderus.pxf.io/MA4jPM?utm_source=pinescript-market&utm_medium=partners-page&utm_campaign=ninjatrader-partner",
    ctaText: "Get NinjaTrader FREE",
    color: "#F97316",
    bgGradient: "from-orange-500 to-orange-700",
    dedicatedPage: "/ninjatrader"
  },
  {
    name: "Kinetick",
    logo: "📡",
    tagline: "Premium Market Data Feed",
    description: "Kinetick delivers fast, unfiltered, real-time quotes for stocks, futures, and forex. As NinjaTrader's preferred data provider, Kinetick offers institutional-quality data at retail prices, ensuring you never miss a trading opportunity.",
    features: [
      "Unfiltered real-time market data",
      "End-of-day data included free with NinjaTrader",
      "Tick-by-tick historical data",
      "Low latency data delivery",
      "Seamless NinjaTrader integration",
      "Affordable pricing for retail traders"
    ],
    benefits: [
      "Accurate data for backtesting strategies",
      "Real-time quotes for live trading",
      "No exchange fees for delayed data",
      "Reliable uptime and data quality"
    ],
    affiliateLink: "https://kinetick.com/NinjaTrader?utm_source=pinescript-market&utm_medium=partners-page&utm_campaign=kinetick-partner",
    ctaText: "Get Kinetick Data",
    color: "#10B981",
    bgGradient: "from-emerald-500 to-emerald-700",
    dedicatedPage: "/kinetick"
  },
  {
    name: "Tradehook.org",
    logo: "🪝",
    tagline: "Trading Automation Service",
    description: "Tradehook.org is our flagship trading automation platform that bridges the gap between TradingView signals and broker execution. Automate your trading strategies with webhook-based order execution across multiple brokers.",
    features: [
      "TradingView webhook integration",
      "Multi-broker support",
      "Position sizing and risk management",
      "Trade logging and analytics",
      "Discord and Telegram notifications",
      "Paper trading mode for testing"
    ],
    benefits: [
      "Automate any TradingView strategy",
      "Execute trades 24/7 without manual intervention",
      "Reduce emotional trading decisions",
      "Track all trades with detailed logs"
    ],
    affiliateLink: "https://tradehook.org",
    ctaText: "Visit Tradehook.org",
    color: "#10B981",
    bgGradient: "from-emerald-500 to-teal-600"
  },
  {
    name: "PineTest",
    logo: "🧪",
    tagline: "Pine Script Strategy Tester",
    description: "PineTest is our powerful Pine Script strategy testing tool that helps you validate and optimize your trading algorithms before going live. Test multiple parameter combinations and find the optimal settings for your strategies.",
    features: [
      "Multi-parameter optimization",
      "Walk-forward analysis",
      "Monte Carlo simulation",
      "Detailed performance reports",
      "Export results to CSV/Excel",
      "Cloud-based testing infrastructure"
    ],
    benefits: [
      "Optimize strategy parameters quickly",
      "Identify overfitting with walk-forward testing",
      "Understand strategy robustness",
      "Save time on manual backtesting"
    ],
    affiliateLink: "https://pinetest.manus.space",
    ctaText: "Try PineTest",
    color: "#3B82F6",
    bgGradient: "from-blue-500 to-indigo-600"
  }
];

export default function Partners() {
  return (
    <>
      <SEO 
        title="Partners & Integrations"
        description="Explore TradeHook's partner ecosystem including TradingView, NinjaTrader, Kinetick, and more. Access professional trading platforms and data feeds."
      />
      
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative py-20 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-background to-blue-900/20" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <Badge variant="secondary" className="mb-4">
                <Users className="w-4 h-4 mr-1" />
                Partner Ecosystem
              </Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                Our <span className="text-emerald-500">Partners</span> & Integrations
              </h1>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
                TradeHook works seamlessly with the industry's leading trading platforms and data providers. 
                Explore our partner ecosystem to enhance your trading experience.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <div className="flex items-center gap-2 bg-card/50 px-4 py-2 rounded-full border border-border">
                  <Shield className="w-5 h-5 text-emerald-500" />
                  <span className="text-sm text-muted-foreground">Trusted Partners</span>
                </div>
                <div className="flex items-center gap-2 bg-card/50 px-4 py-2 rounded-full border border-border">
                  <Zap className="w-5 h-5 text-yellow-500" />
                  <span className="text-sm text-muted-foreground">Seamless Integration</span>
                </div>
                <div className="flex items-center gap-2 bg-card/50 px-4 py-2 rounded-full border border-border">
                  <Award className="w-5 h-5 text-blue-500" />
                  <span className="text-sm text-muted-foreground">Industry Leaders</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Partners Grid */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="space-y-12">
              {partners.map((partner, index) => (
                <Card key={partner.name} className="overflow-hidden border-border/50 hover:border-border transition-colors">
                  <div className={`h-2 bg-gradient-to-r ${partner.bgGradient}`} />
                  <CardHeader className="pb-4">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div 
                          className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl"
                          style={{ backgroundColor: `${partner.color}20` }}
                        >
                          {partner.logo}
                        </div>
                        <div>
                          <CardTitle className="text-2xl">{partner.name}</CardTitle>
                          <CardDescription className="text-base">{partner.tagline}</CardDescription>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {partner.dedicatedPage && (
                          <Button variant="outline" asChild>
                            <a href={partner.dedicatedPage}>
                              Learn More
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </a>
                          </Button>
                        )}
                        <Button 
                          asChild
                          style={{ backgroundColor: partner.color }}
                          className="hover:opacity-90"
                        >
                          <a href={partner.affiliateLink} target="_blank" rel="noopener noreferrer">
                            {partner.ctaText}
                            <ExternalLink className="w-4 h-4 ml-2" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-6 text-lg leading-relaxed">
                      {partner.description}
                    </p>
                    
                    <div className="grid md:grid-cols-2 gap-8">
                      {/* Features */}
                      <div>
                        <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                          <BarChart3 className="w-5 h-5" style={{ color: partner.color }} />
                          Key Features
                        </h4>
                        <ul className="space-y-2">
                          {partner.features.map((feature, i) => (
                            <li key={i} className="flex items-start gap-2 text-muted-foreground">
                              <span className="text-emerald-500 mt-1">✓</span>
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {/* Benefits */}
                      <div>
                        <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                          <LineChart className="w-5 h-5" style={{ color: partner.color }} />
                          TradeHook Integration Benefits
                        </h4>
                        <ul className="space-y-2">
                          {partner.benefits.map((benefit, i) => (
                            <li key={i} className="flex items-start gap-2 text-muted-foreground">
                              <span style={{ color: partner.color }} className="mt-1">★</span>
                              {benefit}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-emerald-900/20 via-background to-blue-900/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Ready to Start Trading?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Combine TradeHook's powerful algorithms with our partner platforms for the ultimate trading experience.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" className="bg-emerald-500 hover:bg-emerald-600" asChild>
                <a href="/products">
                  Browse Algorithms
                  <ArrowRight className="w-5 h-5 ml-2" />
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="/pricing">
                  View Pricing
                </a>
              </Button>
            </div>
          </div>
        </section>

        {/* Disclaimer */}
        <section className="py-8 border-t border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-xs text-muted-foreground text-center">
              <strong>Affiliate Disclosure:</strong> Some links on this page are affiliate links. 
              We may earn a commission if you sign up through these links at no additional cost to you. 
              We only partner with platforms we trust and use ourselves.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
