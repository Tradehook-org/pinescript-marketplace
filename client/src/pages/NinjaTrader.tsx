import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ExternalLink, 
  Download, 
  BarChart3, 
  LineChart, 
  PlayCircle,
  Code2,
  CheckCircle2
} from "lucide-react";

export default function NinjaTrader() {
  return (
    <>
      <SEO 
        title="NinjaTrader Partner" 
        description="TradeHook is a proud member of the NinjaTrader Ecosystem. Download NinjaTrader for free and access real-time futures data, advanced charting, trade simulator, and more."
      />
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-[#ff5500]/20 via-background to-emerald-900/20 border-b border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="flex flex-col lg:flex-row items-center gap-12">
              <div className="flex-1 text-center lg:text-left">
                <div className="mb-6">
                  <img 
                    src="/partners/ninjatrader-ecosystem-white.png" 
                    alt="NinjaTrader Ecosystem" 
                    className="h-12 mx-auto lg:mx-0"
                  />
                </div>
                <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-4">
                  Our Recommended Trading Platform
                </h1>
                <p className="text-xl text-muted-foreground mb-8">
                  NinjaTrader® is our #1 recommended trading software platform preferred by traders worldwide including our clients.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <a 
                    href="https://ninjatraderus.pxf.io/MA4jPM?utm_source=pinescript-market&utm_medium=website&utm_campaign=ninjatrader-partner" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    <Button size="lg" className="bg-[#ff5500] hover:bg-[#e64d00] text-white w-full sm:w-auto">
                      Get Started for FREE
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </Button>
                  </a>
                  <a 
                    href="https://ninjatraderus.pxf.io/MA4jPM?utm_source=pinescript-market&utm_medium=website&utm_campaign=ninjatrader-partner" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    <Button size="lg" variant="outline" className="w-full sm:w-auto">
                      <Download className="mr-2 h-4 w-4" />
                      Download NinjaTrader
                    </Button>
                  </a>
                </div>
              </div>
              <div className="flex-1">
                <img 
                  src="/partners/ninjatrader-monitor.png" 
                  alt="NinjaTrader Platform" 
                  className="rounded-lg shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-center text-foreground mb-4">
            Download NinjaTrader & Receive Immediate FREE Access To:
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-3xl mx-auto">
            NinjaTrader's award-winning trading platform is consistently voted an industry leader by the trading community.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-card/50 border-border hover:border-[#ff5500]/50 transition-colors">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-[#ff5500]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-6 w-6 text-[#ff5500]" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Real-Time Futures Data</h3>
                <p className="text-sm text-muted-foreground">
                  Access live market data for informed trading decisions
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border hover:border-[#ff5500]/50 transition-colors">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-[#ff5500]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <LineChart className="h-6 w-6 text-[#ff5500]" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Advanced Charting</h3>
                <p className="text-sm text-muted-foreground">
                  Professional-grade charting tools and indicators
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border hover:border-[#ff5500]/50 transition-colors">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-[#ff5500]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <PlayCircle className="h-6 w-6 text-[#ff5500]" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Trade Simulator</h3>
                <p className="text-sm text-muted-foreground">
                  Practice trading with real-time market data risk-free
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border hover:border-[#ff5500]/50 transition-colors">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-[#ff5500]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Code2 className="h-6 w-6 text-[#ff5500]" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Strategy Development</h3>
                <p className="text-sm text-muted-foreground">
                  Build and backtest your trading strategies
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Why NinjaTrader Section */}
        <div className="bg-card/30 border-y border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-foreground mb-6">
                  Why Traders Choose NinjaTrader
                </h2>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                    <p className="text-muted-foreground">
                      <span className="text-foreground font-medium">1000s of Apps & Add-Ons</span> for unlimited customization
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                    <p className="text-muted-foreground">
                      <span className="text-foreground font-medium">Used by over 500,000 traders</span> for advanced market analysis
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                    <p className="text-muted-foreground">
                      <span className="text-foreground font-medium">Professional charting</span> and fast order execution
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                    <p className="text-muted-foreground">
                      <span className="text-foreground font-medium">Award-winning platform</span> consistently voted industry leader
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-gradient-to-br from-[#ff5500]/10 to-emerald-500/10 rounded-2xl p-8 text-center">
                <h3 className="text-2xl font-bold text-foreground mb-4">
                  New to Trading?
                </h3>
                <p className="text-muted-foreground mb-6">
                  Start preparing for the live markets with a free trading simulator featuring real-time market data.
                </p>
                <a 
                  href="https://ninjatraderus.pxf.io/MA4jPM?utm_source=pinescript-market&utm_medium=website&utm_campaign=ninjatrader-partner" 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <Button className="bg-[#ff5500] hover:bg-[#e64d00] text-white">
                    Try the Free Simulator
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <img 
              src="/partners/ninjatrader-wordmark.png" 
              alt="NinjaTrader" 
              className="h-10 mx-auto mb-6"
            />
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join hundreds of thousands of traders who trust NinjaTrader for their trading needs. 
              Download now and get immediate free access to all features.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a 
                href="https://ninjatraderus.pxf.io/MA4jPM?utm_source=pinescript-market&utm_medium=website&utm_campaign=ninjatrader-partner" 
                target="_blank" 
                rel="noopener noreferrer"
              >
                <Button size="lg" className="bg-[#ff5500] hover:bg-[#e64d00] text-white w-full sm:w-auto">
                  Get Started for FREE
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Button>
              </a>
              <a 
                href="https://ninjatraderus.pxf.io/MA4jPM?utm_source=pinescript-market&utm_medium=website&utm_campaign=ninjatrader-partner" 
                target="_blank" 
                rel="noopener noreferrer"
              >
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Learn More at NinjaTrader.com
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Button>
              </a>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="bg-card/30 border-t border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <p className="text-xs text-muted-foreground text-center">
              NinjaTrader® is a registered trademark of NinjaTrader Group, LLC. No NinjaTrader company has any affiliation with the owner, developer, or provider of the products or services described herein, or any interest, ownership or otherwise, in any such product or service, or endorses, recommends or approves any such product or service.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
