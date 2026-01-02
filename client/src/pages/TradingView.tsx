import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SEO } from "@/components/SEO";
import { ExternalLink, BarChart3, Code, Zap, Globe, Users, TrendingUp } from "lucide-react";

const TRADINGVIEW_AFFILIATE_LINK = "https://www.tradingview.com/?aff_id=160052&aff_sub=MTMGBS&source=Tradehook";

export default function TradingViewPartner() {
  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title="TradingView Partner | Pine Script Algorithm Marketplace"
        description="Access TradingView's powerful charting platform. Create an account to use our Pine Script algorithms and indicators with real-time market data."
      />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#131722] via-[#1e222d] to-[#131722] py-20 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%232962ff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>
        
        <div className="container relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="flex-1 text-center lg:text-left">
              <div className="flex items-center justify-center lg:justify-start gap-4 mb-6">
                <img 
                  src="/partners/tradingview-logo.png" 
                  alt="TradingView" 
                  className="h-16"
                />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
                The World's Most Popular
                <span className="text-[#2962ff] block mt-2">Charting Platform</span>
              </h1>
              <p className="text-xl text-gray-300 mb-8 max-w-xl">
                TradingView is where our Pine Script algorithms come to life. Get access to professional-grade charts, 
                real-time data, and a community of millions of traders worldwide.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <a href={TRADINGVIEW_AFFILIATE_LINK} target="_blank" rel="noopener noreferrer">
                  <Button size="lg" className="bg-[#2962ff] hover:bg-[#1e4bd8] text-white gap-2 text-lg px-8">
                    Get TradingView FREE
                    <ExternalLink className="h-5 w-5" />
                  </Button>
                </a>
                <a href={`${TRADINGVIEW_AFFILIATE_LINK}&feature=pricing`} target="_blank" rel="noopener noreferrer">
                  <Button size="lg" variant="outline" className="border-[#2962ff] text-[#2962ff] hover:bg-[#2962ff]/10 gap-2">
                    View Plans
                  </Button>
                </a>
              </div>
            </div>
            <div className="flex-1">
              <div className="relative">
                <div className="absolute -inset-4 bg-[#2962ff]/20 rounded-2xl blur-xl"></div>
                <img 
                  src="https://s3.tradingview.com/userpics/6171439-Hlns_big.png" 
                  alt="TradingView Charts" 
                  className="relative rounded-xl shadow-2xl border border-[#2962ff]/30 w-full"
                  onError={(e) => {
                    e.currentTarget.src = "/partners/tradingview-logo.png";
                    e.currentTarget.className = "relative rounded-xl shadow-2xl border border-[#2962ff]/30 w-full p-12 bg-[#1e222d]";
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why TradingView Section */}
      <section className="py-16 bg-background">
        <div className="container">
          <h2 className="text-3xl font-bold text-center mb-4">Why TradingView?</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            TradingView is the platform of choice for traders worldwide, and it's where all our Pine Script algorithms run.
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="bg-card border-border hover:border-[#2962ff]/50 transition-colors">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-[#2962ff]/20 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-[#2962ff]" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Advanced Charting</h3>
                <p className="text-muted-foreground text-sm">
                  Professional-grade charts with 100+ indicators, 50+ drawing tools, and multiple chart types including Renko, Kagi, and Point & Figure.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:border-[#2962ff]/50 transition-colors">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-[#2962ff]/20 rounded-lg flex items-center justify-center mb-4">
                  <Code className="h-6 w-6 text-[#2962ff]" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Pine Script</h3>
                <p className="text-muted-foreground text-sm">
                  Create custom indicators and strategies with Pine Script, TradingView's powerful scripting language. Our algorithms are built with Pine Script v5.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:border-[#2962ff]/50 transition-colors">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-[#2962ff]/20 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6 text-[#2962ff]" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Real-Time Data</h3>
                <p className="text-muted-foreground text-sm">
                  Access real-time and historical data for stocks, forex, crypto, futures, and more from exchanges worldwide.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:border-[#2962ff]/50 transition-colors">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-[#2962ff]/20 rounded-lg flex items-center justify-center mb-4">
                  <Globe className="h-6 w-6 text-[#2962ff]" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Cloud-Based</h3>
                <p className="text-muted-foreground text-sm">
                  Access your charts, indicators, and watchlists from any device. Your settings sync automatically across desktop, tablet, and mobile.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:border-[#2962ff]/50 transition-colors">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-[#2962ff]/20 rounded-lg flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-[#2962ff]" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Social Trading</h3>
                <p className="text-muted-foreground text-sm">
                  Join a community of 50+ million traders. Share ideas, follow top traders, and discover new strategies.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:border-[#2962ff]/50 transition-colors">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-[#2962ff]/20 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-[#2962ff]" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Strategy Backtesting</h3>
                <p className="text-muted-foreground text-sm">
                  Test your strategies against historical data with detailed performance reports including win rate, profit factor, and drawdown.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <h2 className="text-3xl font-bold text-center mb-4">How Our Algorithms Work with TradingView</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Getting started with our Pine Script algorithms on TradingView is simple.
          </p>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#2962ff] rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold">
                1
              </div>
              <h3 className="text-lg font-semibold mb-2">Create TradingView Account</h3>
              <p className="text-muted-foreground text-sm">
                Sign up for a free TradingView account to access charts and indicators.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-[#2962ff] rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold">
                2
              </div>
              <h3 className="text-lg font-semibold mb-2">Subscribe to Our Indicators</h3>
              <p className="text-muted-foreground text-sm">
                Choose a subscription tier and provide your TradingView username for invite-only access.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-[#2962ff] rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold">
                3
              </div>
              <h3 className="text-lg font-semibold mb-2">Start Trading</h3>
              <p className="text-muted-foreground text-sm">
                Access our algorithms directly in TradingView's indicator menu and apply them to any chart.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-[#131722] to-[#1e222d]">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-4">Ready to Get Started?</h2>
            <p className="text-xl text-gray-300 mb-8">
              Create your free TradingView account today and unlock the power of professional charting.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href={TRADINGVIEW_AFFILIATE_LINK} target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="bg-[#2962ff] hover:bg-[#1e4bd8] text-white gap-2 text-lg px-8">
                  Create Free Account
                  <ExternalLink className="h-5 w-5" />
                </Button>
              </a>
              <a href="/pricing">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 gap-2">
                  View Our Algorithms
                </Button>
              </a>
              <a href="/getting-started">
                <Button size="lg" variant="outline" className="border-[#2962ff] text-[#2962ff] hover:bg-[#2962ff]/10 gap-2">
                  Getting Started Guide
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="py-8 bg-background border-t border-border">
        <div className="container">
          <p className="text-xs text-muted-foreground text-center max-w-4xl mx-auto">
            TradingView is a registered trademark of TradingView Inc. We are an independent affiliate partner and are not 
            directly affiliated with or endorsed by TradingView Inc. The links on this page are affiliate links, and we may 
            receive a commission if you sign up for a paid TradingView plan through our links.
          </p>
        </div>
      </section>
    </div>
  );
}
