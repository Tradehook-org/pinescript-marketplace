import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { 
  ExternalLink, 
  UserPlus, 
  Search, 
  Plus, 
  Settings, 
  Bell, 
  CheckCircle2, 
  ArrowRight,
  Monitor,
  Smartphone,
  Globe,
  ChevronRight,
  Play,
  BookOpen,
  HelpCircle,
  Lightbulb,
  Youtube,
  AlertTriangle
} from "lucide-react";

const TRADINGVIEW_AFFILIATE_LINK = "https://www.tradingview.com/?aff_id=160052&aff_sub=MTMGBS&source=Tradehook";

// TradingView official tutorial videos
const TUTORIAL_VIDEOS = {
  gettingStarted: "jgMyUjMDNbM", // TradingView for Beginners (20 Minute Setup Guide)
  indicators: "cNlAiTpvDSQ", // How to use indicators on TradingView
  fullTutorial: "rJj4ZbnzEGs", // How To Use TradingView For BEGINNERS [Full 2025 Tutorial]
};

function YouTubeEmbed({ videoId, title }: { videoId: string; title: string }) {
  return (
    <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-border bg-black/50">
      <iframe
        src={`https://www.youtube.com/embed/${videoId}?rel=0`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="absolute inset-0 w-full h-full"
      />
    </div>
  );
}

export default function GettingStarted() {
  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title="Getting Started with TradingView | Pine Script Algorithm Marketplace"
        description="Step-by-step guide to setting up TradingView, adding our Pine Script indicators, and configuring alerts for automated trading signals."
      />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-emerald-900/20 via-background to-background py-16 border-b border-border">
        <div className="container">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-emerald-400 mb-4">
              <BookOpen className="h-5 w-5" />
              <span className="text-sm font-medium uppercase tracking-wider">Tutorial Guide</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Getting Started with
              <span className="text-emerald-400 block mt-2">TradingView</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Follow this step-by-step guide to set up your TradingView account, add our Pine Script indicators, 
              and start receiving trading signals in minutes.
            </p>
            <div className="flex flex-wrap gap-4">
              <a href={TRADINGVIEW_AFFILIATE_LINK} target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 gap-2">
                  Create Free Account
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
              <Link href="/pricing">
                <Button size="lg" variant="outline" className="gap-2">
                  View Our Indicators
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/troubleshooting">
                <Button size="lg" variant="outline" className="gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Troubleshooting
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Navigation */}
      <section className="py-8 bg-muted/30 border-b border-border sticky top-0 z-40">
        <div className="container">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <span className="text-muted-foreground font-medium">Jump to:</span>
            <a href="#video-overview" className="text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1">
              <Youtube className="h-3 w-3" /> Video Overview
            </a>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
            <a href="#step-1" className="text-emerald-400 hover:text-emerald-300 transition-colors">1. Create Account</a>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
            <a href="#step-2" className="text-emerald-400 hover:text-emerald-300 transition-colors">2. Navigate Platform</a>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
            <a href="#step-3" className="text-emerald-400 hover:text-emerald-300 transition-colors">3. Add Indicators</a>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
            <a href="#step-4" className="text-emerald-400 hover:text-emerald-300 transition-colors">4. Configure Settings</a>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
            <a href="#step-5" className="text-emerald-400 hover:text-emerald-300 transition-colors">5. Set Up Alerts</a>
          </div>
        </div>
      </section>

      {/* Video Overview Section */}
      <section id="video-overview" className="py-16 bg-gradient-to-b from-background to-muted/20 scroll-mt-20">
        <div className="container">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 text-red-500 mb-4">
              <Youtube className="h-6 w-6" />
              <span className="text-sm font-medium uppercase tracking-wider">Video Tutorials</span>
            </div>
            <h2 className="text-3xl font-bold mb-4">Watch & Learn</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Prefer video tutorials? Watch these official TradingView guides to get started quickly. 
              These videos cover everything from account setup to advanced features.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-8 mb-8">
            {/* Main Tutorial Video */}
            <div className="lg:col-span-2">
              <Card className="bg-card border-border overflow-hidden">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-2 text-red-500 mb-2">
                    <Play className="h-5 w-5" />
                    <span className="text-sm font-medium">Featured Tutorial</span>
                  </div>
                  <CardTitle className="text-xl">Complete TradingView Beginner's Guide (2025)</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    A comprehensive 20-minute walkthrough covering account setup, chart customization, 
                    and essential features for new traders.
                  </p>
                </CardHeader>
                <CardContent>
                  <YouTubeEmbed 
                    videoId={TUTORIAL_VIDEOS.gettingStarted} 
                    title="TradingView for Beginners - Complete Setup Guide"
                  />
                </CardContent>
              </Card>
            </div>
            
            {/* Secondary Videos */}
            <Card className="bg-card border-border overflow-hidden">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2 text-purple-500 mb-2">
                  <Plus className="h-5 w-5" />
                  <span className="text-sm font-medium">Indicators Tutorial</span>
                </div>
                <CardTitle className="text-lg">How to Use Indicators</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Learn how to add, configure, and use indicators on TradingView charts.
                </p>
              </CardHeader>
              <CardContent>
                <YouTubeEmbed 
                  videoId={TUTORIAL_VIDEOS.indicators} 
                  title="How to use indicators on TradingView"
                />
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border overflow-hidden">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2 text-blue-500 mb-2">
                  <BookOpen className="h-5 w-5" />
                  <span className="text-sm font-medium">Full Course</span>
                </div>
                <CardTitle className="text-lg">Advanced TradingView Tutorial</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Deep dive into all TradingView features including alerts, watchlists, and more.
                </p>
              </CardHeader>
              <CardContent>
                <YouTubeEmbed 
                  videoId={TUTORIAL_VIDEOS.fullTutorial} 
                  title="How To Use TradingView For BEGINNERS - Full Tutorial"
                />
              </CardContent>
            </Card>
          </div>
          
          <div className="text-center">
            <a 
              href="https://www.youtube.com/playlist?list=PLo4O5L04aNGDAKqevdlR-j1JPZonUvNNP" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              <Button variant="outline" className="gap-2">
                <Youtube className="h-4 w-4 text-red-500" />
                View More TradingView Tutorials
                <ExternalLink className="h-4 w-4" />
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Prerequisites */}
      <section className="py-12 bg-background">
        <div className="container">
          <Card className="bg-amber-500/10 border-amber-500/30">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Lightbulb className="h-5 w-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-amber-400 mb-2">Before You Begin</h3>
                  <ul className="space-y-2 text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      An active subscription to our indicator service (or source code purchase)
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      Your TradingView username submitted in your profile settings
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      A web browser (Chrome, Firefox, Safari, or Edge recommended)
                    </li>
                  </ul>
                  <p className="mt-4 text-sm">
                    Don't have a subscription yet? <Link href="/pricing" className="text-emerald-400 hover:underline">View our pricing plans</Link>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Step 1: Create Account */}
      <section id="step-1" className="py-16 bg-background scroll-mt-20">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                  1
                </div>
                <h2 className="text-3xl font-bold">Create Your TradingView Account</h2>
              </div>
              <p className="text-muted-foreground mb-6">
                TradingView offers a free account that gives you access to charts, indicators, and our Pine Script algorithms. 
                Follow these steps to get started:
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    A
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Visit TradingView</h4>
                    <p className="text-sm text-muted-foreground">
                      Click the button below to open TradingView in a new tab. You'll be taken to their homepage.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    B
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Click "Get Started" or "Sign Up"</h4>
                    <p className="text-sm text-muted-foreground">
                      Look for the sign-up button in the top-right corner of the page.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    C
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Choose Your Sign-Up Method</h4>
                    <p className="text-sm text-muted-foreground">
                      You can sign up with email, Google, Facebook, Apple, or other social accounts. 
                      Email signup is recommended for easier account recovery.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    D
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Complete Your Profile</h4>
                    <p className="text-sm text-muted-foreground">
                      Choose a username (this is what you'll provide us for indicator access), 
                      verify your email, and complete any required profile information.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="mt-8">
                <a href={TRADINGVIEW_AFFILIATE_LINK} target="_blank" rel="noopener noreferrer">
                  <Button size="lg" className="bg-[#2962ff] hover:bg-[#1e4bd8] gap-2">
                    <UserPlus className="h-5 w-5" />
                    Create Free TradingView Account
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </a>
              </div>
            </div>
            
            <div className="bg-muted/30 rounded-xl p-8 border border-border">
              <h4 className="font-semibold mb-4 flex items-center gap-2">
                <Monitor className="h-5 w-5 text-emerald-400" />
                Available Platforms
              </h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-background rounded-lg">
                  <Globe className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <span className="text-sm">Web Browser</span>
                </div>
                <div className="text-center p-4 bg-background rounded-lg">
                  <Monitor className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <span className="text-sm">Desktop App</span>
                </div>
                <div className="text-center p-4 bg-background rounded-lg">
                  <Smartphone className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <span className="text-sm">Mobile App</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                TradingView works on all devices. Your charts, indicators, and settings sync automatically across platforms.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Step 2: Navigate Platform */}
      <section id="step-2" className="py-16 bg-muted/20 scroll-mt-20">
        <div className="container">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
              2
            </div>
            <h2 className="text-3xl font-bold">Navigate the TradingView Platform</h2>
          </div>
          
          <p className="text-muted-foreground mb-8 max-w-3xl">
            Once logged in, you'll see the TradingView dashboard. Here's a quick overview of the key areas you'll use:
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-card border-border">
              <CardHeader className="pb-2">
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mb-2">
                  <Search className="h-5 w-5 text-blue-400" />
                </div>
                <CardTitle className="text-lg">Symbol Search</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Top-left corner. Search for any stock, forex pair, crypto, or futures contract to chart.
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border">
              <CardHeader className="pb-2">
                <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center mb-2">
                  <Plus className="h-5 w-5 text-purple-400" />
                </div>
                <CardTitle className="text-lg">Indicators Menu</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Click "Indicators" at the top toolbar or press "/" to open the indicator search panel.
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border">
              <CardHeader className="pb-2">
                <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center mb-2">
                  <Settings className="h-5 w-5 text-amber-400" />
                </div>
                <CardTitle className="text-lg">Chart Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Right-click on the chart or use the gear icon to customize timeframes, colors, and display options.
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border">
              <CardHeader className="pb-2">
                <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center mb-2">
                  <Bell className="h-5 w-5 text-red-400" />
                </div>
                <CardTitle className="text-lg">Alerts Panel</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Click the alarm clock icon on the right sidebar to manage your trading alerts.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Step 3: Add Indicators */}
      <section id="step-3" className="py-16 bg-background scroll-mt-20">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                  3
                </div>
                <h2 className="text-3xl font-bold">Add Our Indicators to Your Chart</h2>
              </div>
              <p className="text-muted-foreground mb-6">
                Once we've granted you access to our indicators (after you submit your TradingView username), 
                follow these steps to add them to your charts:
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg border-l-4 border-emerald-500">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    1
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Open the Indicators Panel</h4>
                    <p className="text-sm text-muted-foreground">
                      Click "Indicators" in the top toolbar, or press the <kbd className="px-2 py-1 bg-muted rounded text-xs">/</kbd> key on your keyboard.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg border-l-4 border-emerald-500">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    2
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Go to "Invite-Only Scripts"</h4>
                    <p className="text-sm text-muted-foreground">
                      In the indicator panel, click on the "Invite-only scripts" tab on the left sidebar. 
                      This is where our indicators will appear after we grant you access.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg border-l-4 border-emerald-500">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    3
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Find Our Indicators</h4>
                    <p className="text-sm text-muted-foreground">
                      Look for indicators starting with "Tradehook.tech-MTMGBS-" in the list. 
                      Click on any indicator to add it to your chart.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg border-l-4 border-emerald-500">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    4
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Add to Favorites</h4>
                    <p className="text-sm text-muted-foreground">
                      Click the star icon next to any indicator to add it to your favorites for quick access later.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <Card className="bg-emerald-500/10 border-emerald-500/30 mb-6">
                <CardContent className="pt-6">
                  <h4 className="font-semibold text-emerald-400 mb-3 flex items-center gap-2">
                    <HelpCircle className="h-5 w-5" />
                    Don't See Our Indicators?
                  </h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    If you don't see our indicators in the "Invite-only scripts" section, please check:
                  </p>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                      You have an active subscription
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                      You've submitted your TradingView username in your profile
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                      You've waited 24-48 hours for access to be granted
                    </li>
                  </ul>
                  <div className="mt-4 flex gap-2">
                    <Link href="/troubleshooting">
                      <Button variant="outline" size="sm" className="gap-2">
                        <AlertTriangle className="h-4 w-4" />
                        Troubleshooting
                      </Button>
                    </Link>
                    <Link href="/contact">
                      <Button variant="outline" size="sm" className="gap-2">
                        Contact Support
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Play className="h-5 w-5 text-emerald-400" />
                    Pro Tip: Keyboard Shortcuts
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center p-2 bg-muted/30 rounded">
                      <span className="text-muted-foreground">Open Indicators</span>
                      <kbd className="px-2 py-1 bg-background rounded text-xs">/</kbd>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-muted/30 rounded">
                      <span className="text-muted-foreground">Search Symbol</span>
                      <kbd className="px-2 py-1 bg-background rounded text-xs">Enter</kbd>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-muted/30 rounded">
                      <span className="text-muted-foreground">Toggle Fullscreen</span>
                      <kbd className="px-2 py-1 bg-background rounded text-xs">F</kbd>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-muted/30 rounded">
                      <span className="text-muted-foreground">Create Alert</span>
                      <kbd className="px-2 py-1 bg-background rounded text-xs">Alt + A</kbd>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Step 4: Configure Settings */}
      <section id="step-4" className="py-16 bg-muted/20 scroll-mt-20">
        <div className="container">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
              4
            </div>
            <h2 className="text-3xl font-bold">Configure Indicator Settings</h2>
          </div>
          
          <p className="text-muted-foreground mb-8 max-w-3xl">
            Each indicator has customizable settings to match your trading style. Here's how to access and modify them:
          </p>
          
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5 text-emerald-400" />
                  Accessing Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  To open indicator settings:
                </p>
                <ol className="space-y-3 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="w-6 h-6 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-xs">1</span>
                    <span>Hover over the indicator name in the top-left of the chart</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-6 h-6 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-xs">2</span>
                    <span>Click the gear icon (⚙️) that appears</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-6 h-6 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-xs">3</span>
                    <span>Or double-click directly on the indicator on the chart</span>
                  </li>
                </ol>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-amber-400" />
                  Common Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3 text-sm">
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <h5 className="font-semibold mb-1">Inputs Tab</h5>
                    <p className="text-muted-foreground">Adjust parameters like period lengths, sensitivity, and thresholds.</p>
                  </div>
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <h5 className="font-semibold mb-1">Style Tab</h5>
                    <p className="text-muted-foreground">Change colors, line thickness, and visual appearance.</p>
                  </div>
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <h5 className="font-semibold mb-1">Visibility Tab</h5>
                    <p className="text-muted-foreground">Control which timeframes the indicator appears on.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Step 5: Set Up Alerts */}
      <section id="step-5" className="py-16 bg-background scroll-mt-20">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                  5
                </div>
                <h2 className="text-3xl font-bold">Set Up Trading Alerts</h2>
              </div>
              <p className="text-muted-foreground mb-6">
                Never miss a trading signal! Set up alerts to get notified via email, push notification, 
                or webhook when our indicators generate signals.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-red-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Bell className="h-4 w-4 text-red-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Create an Alert</h4>
                    <p className="text-sm text-muted-foreground">
                      Right-click on the chart and select "Add Alert", or press <kbd className="px-2 py-1 bg-muted rounded text-xs">Alt + A</kbd>.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Settings className="h-4 w-4 text-purple-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Configure Condition</h4>
                    <p className="text-sm text-muted-foreground">
                      Select the indicator from the dropdown, then choose the alert condition 
                      (e.g., "Buy Signal", "Sell Signal", "Crossing Above/Below").
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Globe className="h-4 w-4 text-blue-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Choose Notification Method</h4>
                    <p className="text-sm text-muted-foreground">
                      Select how you want to be notified: app notification, email, SMS (paid plans), 
                      or webhook for automation.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Save and Activate</h4>
                    <p className="text-sm text-muted-foreground">
                      Click "Create" to save your alert. It will now run 24/7 on TradingView's servers, 
                      even when you're not logged in.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <Card className="bg-gradient-to-br from-emerald-900/20 to-background border-emerald-500/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-emerald-400" />
                    Alert Limits by Plan
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-background/50 rounded-lg">
                      <span>Free Plan</span>
                      <span className="text-emerald-400 font-semibold">1 Alert</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-background/50 rounded-lg">
                      <span>Essential</span>
                      <span className="text-emerald-400 font-semibold">20 Alerts</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-background/50 rounded-lg">
                      <span>Plus</span>
                      <span className="text-emerald-400 font-semibold">100 Alerts</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-background/50 rounded-lg">
                      <span>Premium</span>
                      <span className="text-emerald-400 font-semibold">400 Alerts</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-background/50 rounded-lg">
                      <span>Ultimate</span>
                      <span className="text-emerald-400 font-semibold">Unlimited</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-4">
                    * TradingView plan limits. Our indicators work with any plan.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Success Section */}
      <section className="py-16 bg-gradient-to-r from-emerald-900/30 to-background">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <div className="w-20 h-20 bg-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold mb-4">You're All Set!</h2>
            <p className="text-xl text-muted-foreground mb-8">
              Congratulations! You now have everything you need to start using our Pine Script indicators on TradingView. 
              If you have any questions, our support team is here to help.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/indicators">
                <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 gap-2">
                  Browse Indicators
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/troubleshooting">
                <Button size="lg" variant="outline" className="gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Troubleshooting
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="gap-2">
                  Contact Support
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Related Resources */}
      <section className="py-12 bg-background border-t border-border">
        <div className="container">
          <h3 className="text-xl font-semibold mb-6">Related Resources</h3>
          <div className="grid md:grid-cols-4 gap-6">
            <Link href="/tradingview">
              <Card className="bg-card border-border hover:border-emerald-500/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6">
                  <h4 className="font-semibold mb-2">TradingView Partner Page</h4>
                  <p className="text-sm text-muted-foreground">
                    Learn more about TradingView features and create your free account.
                  </p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/troubleshooting">
              <Card className="bg-card border-border hover:border-emerald-500/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6">
                  <h4 className="font-semibold mb-2">Troubleshooting Guide</h4>
                  <p className="text-sm text-muted-foreground">
                    Solutions for common issues like indicators not showing or alerts not firing.
                  </p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/faq">
              <Card className="bg-card border-border hover:border-emerald-500/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6">
                  <h4 className="font-semibold mb-2">Frequently Asked Questions</h4>
                  <p className="text-sm text-muted-foreground">
                    Find answers to common questions about our indicators and services.
                  </p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/pricing">
              <Card className="bg-card border-border hover:border-emerald-500/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6">
                  <h4 className="font-semibold mb-2">Subscription Plans</h4>
                  <p className="text-sm text-muted-foreground">
                    Compare our subscription tiers and find the right plan for you.
                  </p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
