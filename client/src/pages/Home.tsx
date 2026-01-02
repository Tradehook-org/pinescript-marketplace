import { useAuth } from "@/_core/hooks/useAuth";
import { SEO, SEOConfigs } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, TrendingUp, Shield, Zap, ExternalLink } from "lucide-react";

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <SEO {...SEOConfigs.home} />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground py-20">
          <div className="container">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                Professional Pine Script Algorithms for TradingView
              </h1>
              <p className="text-xl text-primary-foreground/90 mb-8">
                Access 28+ battle-tested trading algorithms with proven backtesting results. 
                From scalping to swing trading, find the perfect strategy for your trading style.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/products">
                  <Button size="lg" variant="secondary" className="text-lg px-8">
                    Browse Algorithms
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/pricing">
                  <Button size="lg" variant="outline" className="text-lg px-8 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                    View Pricing
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 bg-background">
          <div className="container">
            <h2 className="text-3xl font-bold text-center mb-12">Why Choose Our Algorithms?</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center p-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Proven Performance</h3>
                <p className="text-muted-foreground">
                  All algorithms come with detailed backtesting results including win rates, profit factors, and drawdown metrics.
                </p>
              </div>
              <div className="text-center p-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Risk Management Built-In</h3>
                <p className="text-muted-foreground">
                  Every algorithm includes configurable stop losses, take profits, and position sizing to protect your capital.
                </p>
              </div>
              <div className="text-center p-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Easy Integration</h3>
                <p className="text-muted-foreground">
                  Simply copy the Pine Script code into TradingView and start trading. Full documentation included.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Partners & Ecosystem Section */}
        <section className="py-16 bg-muted/30 border-y border-border">
          <div className="container">
            <h2 className="text-3xl font-bold text-center mb-4">Our Partners & Ecosystem</h2>
            <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
              We're proud to partner with industry leaders and offer a complete ecosystem of trading tools and resources.
            </p>
            
            {/* Trading Partners */}
            <div className="mb-12">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider text-center mb-6">Trading Partners</h3>
              <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12">
                <a 
                  href="/ninjatrader" 
                  className="group flex flex-col items-center gap-2 hover:opacity-80 transition-opacity"
                >
                  <img 
                    src="/partners/ninjatrader-ecosystem-white.png" 
                    alt="NinjaTrader Ecosystem" 
                    className="h-10 md:h-12"
                  />
                  <span className="text-xs text-muted-foreground group-hover:text-primary transition-colors">Trading Platform</span>
                </a>
                <a 
                  href="/kinetick" 
                  className="group flex flex-col items-center gap-2 hover:opacity-80 transition-opacity"
                >
                  <img 
                    src="/partners/kinetick-logo.png" 
                    alt="Kinetick" 
                    className="h-10 md:h-12"
                  />
                  <span className="text-xs text-muted-foreground group-hover:text-primary transition-colors">Market Data</span>
                </a>
              </div>
            </div>
            
            {/* Our Ecosystem */}
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider text-center mb-6">Our Ecosystem</h3>
              <div className="flex flex-wrap justify-center items-center gap-6 md:gap-10">
                <a 
                  href="https://tradehook.org" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-emerald-500" />
                  </div>
                  <span className="font-medium text-foreground">Tradehook.org</span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    Trading Automation <ExternalLink className="h-3 w-3" />
                  </span>
                </a>
                <a 
                  href="https://pinetest.manus.space" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center">
                    <Zap className="h-6 w-6 text-blue-500" />
                  </div>
                  <span className="font-medium text-foreground">PineTest</span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    Strategy Testing <ExternalLink className="h-3 w-3" />
                  </span>
                </a>
                <a 
                  href="https://makingtradesmatter.carrd.co" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center">
                    <Shield className="h-6 w-6 text-purple-500" />
                  </div>
                  <span className="font-medium text-foreground">Making Trades Matter</span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    Education & Community <ExternalLink className="h-3 w-3" />
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-muted/50">
          <div className="container">
            <div className="max-w-2xl mx-auto text-center">
              <h2 className="text-3xl font-bold mb-4">Ready to Upgrade Your Trading?</h2>
              <p className="text-lg text-muted-foreground mb-8">
                Join traders who are already using our professional algorithms to enhance their TradingView experience.
              </p>
              <Link href="/products">
                <Button size="lg" className="text-lg px-8">
                  Get Started Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
