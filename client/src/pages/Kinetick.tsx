import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ExternalLink, 
  Database, 
  Zap, 
  DollarSign,
  Clock,
  BarChart3,
  CheckCircle2
} from "lucide-react";

export default function Kinetick() {
  const affiliateLink = "http://kinetick.com/NinjaTrader?utm_source=pinescript-market&utm_medium=website&utm_campaign=kinetick-partner";
  
  return (
    <>
      <SEO 
        title="Kinetick Market Data" 
        description="Kinetick delivers reliable, fast and cost-effective market data for active traders. Get FREE end-of-day historical data and reduce exchange fees on real-time data."
      />
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-blue-600/20 via-background to-emerald-900/20 border-b border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="flex flex-col lg:flex-row items-center gap-12">
              <div className="flex-1 text-center lg:text-left">
                <div className="mb-6">
                  <img 
                    src="/partners/kinetick-logo.png" 
                    alt="Kinetick" 
                    className="h-16 mx-auto lg:mx-0"
                  />
                </div>
                <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-4">
                  Our Recommended Market Data Feed
                </h1>
                <p className="text-xl text-muted-foreground mb-8">
                  Kinetick® delivers reliable, fast and cost-effective market data to help level the playing field for active traders. Take advantage of unfiltered, real time quotes for stocks, futures and forex that exceed the expectations of the world's most demanding traders, like us!
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <a 
                    href={affiliateLink}
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto">
                      Get Started with Free EOD Data
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </Button>
                  </a>
                  <a 
                    href="http://kinetick.com/?utm_source=pinescript-market&utm_medium=website&utm_campaign=kinetick-partner"
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    <Button size="lg" variant="outline" className="w-full sm:w-auto">
                      <Database className="mr-2 h-4 w-4" />
                      View Historical Data
                    </Button>
                  </a>
                </div>
              </div>
              <div className="flex-1 flex justify-center">
                <img 
                  src="/partners/kinetick-promo.png" 
                  alt="Kinetick Free EOD Data" 
                  className="rounded-lg shadow-2xl max-w-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-center text-foreground mb-4">
            Why Traders Choose Kinetick
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-3xl mx-auto">
            Get started with FREE end-of-day historical market data directly through the NinjaTrader platform and learn how you can significantly reduce CME Group Globex exchange fees on real-time market data with Kinetick.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-card border-border">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Zap className="h-6 w-6 text-blue-500" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Lightning Fast</h3>
                <p className="text-sm text-muted-foreground">
                  Unfiltered, real-time quotes with minimal latency
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <DollarSign className="h-6 w-6 text-green-500" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Cost-Effective</h3>
                <p className="text-sm text-muted-foreground">
                  Reduce CME Group Globex exchange fees significantly
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Clock className="h-6 w-6 text-purple-500" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Free EOD Data</h3>
                <p className="text-sm text-muted-foreground">
                  End-of-day historical data at no cost
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-6 w-6 text-orange-500" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Multi-Asset</h3>
                <p className="text-sm text-muted-foreground">
                  Stocks, futures, and forex data coverage
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="bg-muted/30 border-y border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold text-foreground mb-6">
                  Level the Playing Field
                </h2>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-emerald-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold text-foreground">Professional-Grade Data</h3>
                      <p className="text-muted-foreground">Access the same quality data used by institutional traders</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-emerald-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold text-foreground">NinjaTrader Integration</h3>
                      <p className="text-muted-foreground">Seamlessly connects with NinjaTrader platform</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-emerald-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold text-foreground">Reliable & Stable</h3>
                      <p className="text-muted-foreground">Consistent uptime and data quality you can depend on</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-emerald-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold text-foreground">Exchange Fee Savings</h3>
                      <p className="text-muted-foreground">Significant savings on CME Group Globex fees</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-center">
                <img 
                  src="/partners/kinetick-badge.png" 
                  alt="Kinetick Badge" 
                  className="max-w-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="bg-gradient-to-r from-blue-600/20 to-emerald-600/20 rounded-2xl p-8 md:p-12 text-center border border-border">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Get FREE end-of-day historical market data and discover how Kinetick can reduce your trading costs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a 
                href={affiliateLink}
                target="_blank" 
                rel="noopener noreferrer"
              >
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto">
                  Get Started for FREE
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Button>
              </a>
              <a 
                href="http://kinetick.com/?utm_source=pinescript-market&utm_medium=website&utm_campaign=kinetick-partner"
                target="_blank" 
                rel="noopener noreferrer"
              >
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Learn More at Kinetick.com
                </Button>
              </a>
            </div>
          </div>
        </div>

        {/* Trademark Notice */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <p className="text-xs text-muted-foreground text-center">
            Kinetick® is a registered trademark of Kinetick, Inc. No Kinetick company has any affiliation 
            with the owner, developer, or provider of the products or services described herein, or any interest, 
            ownership or otherwise, in any such product or service, or endorses, recommends or approves any such 
            product or service.
          </p>
        </div>
      </div>
    </>
  );
}
