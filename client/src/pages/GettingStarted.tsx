import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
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
  gettingStarted: "jgMyUjMDNbM",
  indicators: "cNlAiTpvDSQ",
  fullTutorial: "rJj4ZbnzEGs",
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
  const { t } = useLanguage();
  
  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title={`${t('gettingStarted.title')} | Pine Script Algorithm Marketplace`}
        description={t('gettingStarted.metaDescription')}
      />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-emerald-900/20 via-background to-background py-16 border-b border-border">
        <div className="container">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-emerald-400 mb-4">
              <BookOpen className="h-5 w-5" />
              <span className="text-sm font-medium uppercase tracking-wider">{t('gettingStarted.tutorialGuide')}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              {t('gettingStarted.heroTitle')}
              <span className="text-emerald-400 block mt-2">TradingView</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              {t('gettingStarted.heroSubtitle')}
            </p>
            <div className="flex flex-wrap gap-4">
              <a href={TRADINGVIEW_AFFILIATE_LINK} target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 gap-2">
                  {t('gettingStarted.createFreeAccount')}
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
              <Link href="/pricing">
                <Button size="lg" variant="outline" className="gap-2">
                  {t('gettingStarted.viewIndicators')}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/troubleshooting">
                <Button size="lg" variant="outline" className="gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  {t('troubleshooting.title')}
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
            <span className="text-muted-foreground font-medium">{t('gettingStarted.jumpTo')}:</span>
            <a href="#video-overview" className="text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1">
              <Youtube className="h-3 w-3" /> {t('gettingStarted.videoOverview')}
            </a>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
            <a href="#step-1" className="text-emerald-400 hover:text-emerald-300 transition-colors">1. {t('gettingStarted.step1Short')}</a>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
            <a href="#step-2" className="text-emerald-400 hover:text-emerald-300 transition-colors">2. {t('gettingStarted.step2Short')}</a>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
            <a href="#step-3" className="text-emerald-400 hover:text-emerald-300 transition-colors">3. {t('gettingStarted.step3Short')}</a>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
            <a href="#step-4" className="text-emerald-400 hover:text-emerald-300 transition-colors">4. {t('gettingStarted.step4Short')}</a>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
            <a href="#step-5" className="text-emerald-400 hover:text-emerald-300 transition-colors">5. {t('gettingStarted.step5Short')}</a>
          </div>
        </div>
      </section>

      {/* Video Overview Section */}
      <section id="video-overview" className="py-16 bg-gradient-to-b from-background to-muted/20 scroll-mt-20">
        <div className="container">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 text-red-500 mb-4">
              <Youtube className="h-6 w-6" />
              <span className="text-sm font-medium uppercase tracking-wider">{t('gettingStarted.videoTutorials')}</span>
            </div>
            <h2 className="text-3xl font-bold mb-4">{t('gettingStarted.watchAndLearn')}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {t('gettingStarted.videoDescription')}
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-8 mb-8">
            <div className="lg:col-span-2">
              <Card className="bg-card border-border overflow-hidden">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-2 text-red-500 mb-2">
                    <Play className="h-5 w-5" />
                    <span className="text-sm font-medium">{t('gettingStarted.featuredTutorial')}</span>
                  </div>
                  <CardTitle className="text-xl">{t('gettingStarted.completeBeginnersGuide')}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {t('gettingStarted.completeBeginnersGuideDesc')}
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
            
            <Card className="bg-card border-border overflow-hidden">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2 text-purple-500 mb-2">
                  <Plus className="h-5 w-5" />
                  <span className="text-sm font-medium">{t('gettingStarted.indicatorsTutorial')}</span>
                </div>
                <CardTitle className="text-lg">{t('gettingStarted.howToUseIndicators')}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {t('gettingStarted.howToUseIndicatorsDesc')}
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
                  <span className="text-sm font-medium">{t('gettingStarted.fullCourse')}</span>
                </div>
                <CardTitle className="text-lg">{t('gettingStarted.advancedTutorial')}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {t('gettingStarted.advancedTutorialDesc')}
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
                {t('gettingStarted.viewMoreTutorials')}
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
                  <h3 className="text-lg font-semibold text-amber-400 mb-2">{t('gettingStarted.beforeYouBegin')}</h3>
                  <ul className="space-y-2 text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      {t('gettingStarted.prereq1')}
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      {t('gettingStarted.prereq2')}
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      {t('gettingStarted.prereq3')}
                    </li>
                  </ul>
                  <p className="mt-4 text-sm">
                    {t('gettingStarted.noSubscription')} <Link href="/pricing" className="text-emerald-400 hover:underline">{t('gettingStarted.viewPricingPlans')}</Link>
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
                <h2 className="text-3xl font-bold">{t('gettingStarted.step1Title')}</h2>
              </div>
              <p className="text-muted-foreground mb-6">
                {t('gettingStarted.step1Desc')}
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    A
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t('gettingStarted.step1a')}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t('gettingStarted.step1aDesc')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    B
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t('gettingStarted.step1b')}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t('gettingStarted.step1bDesc')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    C
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t('gettingStarted.step1c')}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t('gettingStarted.step1cDesc')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    D
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t('gettingStarted.step1d')}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t('gettingStarted.step1dDesc')}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="mt-8">
                <a href={TRADINGVIEW_AFFILIATE_LINK} target="_blank" rel="noopener noreferrer">
                  <Button size="lg" className="bg-[#2962ff] hover:bg-[#1e4bd8] gap-2">
                    <UserPlus className="h-5 w-5" />
                    {t('gettingStarted.createFreeAccount')}
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </a>
              </div>
            </div>
            
            <div className="bg-muted/30 rounded-xl p-8 border border-border">
              <h4 className="font-semibold mb-4 flex items-center gap-2">
                <Monitor className="h-5 w-5 text-emerald-400" />
                {t('gettingStarted.availablePlatforms')}
              </h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-background rounded-lg">
                  <Globe className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <span className="text-sm">{t('gettingStarted.webBrowser')}</span>
                </div>
                <div className="text-center p-4 bg-background rounded-lg">
                  <Monitor className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <span className="text-sm">{t('gettingStarted.desktopApp')}</span>
                </div>
                <div className="text-center p-4 bg-background rounded-lg">
                  <Smartphone className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <span className="text-sm">{t('gettingStarted.mobileApp')}</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                {t('gettingStarted.platformsDesc')}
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
            <h2 className="text-3xl font-bold">{t('gettingStarted.step2Title')}</h2>
          </div>
          
          <p className="text-muted-foreground mb-8 max-w-3xl">
            {t('gettingStarted.step2Desc')}
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-card border-border">
              <CardHeader className="pb-2">
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mb-2">
                  <Search className="h-5 w-5 text-blue-400" />
                </div>
                <CardTitle className="text-lg">{t('gettingStarted.symbolSearch')}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {t('gettingStarted.symbolSearchDesc')}
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border">
              <CardHeader className="pb-2">
                <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center mb-2">
                  <Plus className="h-5 w-5 text-purple-400" />
                </div>
                <CardTitle className="text-lg">{t('gettingStarted.indicatorsMenu')}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {t('gettingStarted.indicatorsMenuDesc')}
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border">
              <CardHeader className="pb-2">
                <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center mb-2">
                  <Settings className="h-5 w-5 text-amber-400" />
                </div>
                <CardTitle className="text-lg">{t('gettingStarted.chartSettings')}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {t('gettingStarted.chartSettingsDesc')}
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border">
              <CardHeader className="pb-2">
                <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center mb-2">
                  <Bell className="h-5 w-5 text-red-400" />
                </div>
                <CardTitle className="text-lg">{t('gettingStarted.alertsPanel')}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {t('gettingStarted.alertsPanelDesc')}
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
                <h2 className="text-3xl font-bold">{t('gettingStarted.step3Title')}</h2>
              </div>
              <p className="text-muted-foreground mb-6">
                {t('gettingStarted.step3Desc')}
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg border-l-4 border-emerald-500">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    1
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t('gettingStarted.step3a')}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t('gettingStarted.step3aDesc')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg border-l-4 border-emerald-500">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    2
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t('gettingStarted.step3b')}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t('gettingStarted.step3bDesc')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg border-l-4 border-emerald-500">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    3
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t('gettingStarted.step3c')}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t('gettingStarted.step3cDesc')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg border-l-4 border-emerald-500">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    4
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t('gettingStarted.step3d')}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t('gettingStarted.step3dDesc')}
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
                    {t('gettingStarted.dontSeeIndicators')}
                  </h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    {t('gettingStarted.dontSeeIndicatorsDesc')}
                  </p>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                      {t('gettingStarted.checkActiveSubscription')}
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                      {t('gettingStarted.checkUsernameSubmitted')}
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                      {t('gettingStarted.checkWaitTime')}
                    </li>
                  </ul>
                  <div className="mt-4 flex gap-2">
                    <Link href="/troubleshooting">
                      <Button variant="outline" size="sm" className="gap-2">
                        <AlertTriangle className="h-4 w-4" />
                        {t('troubleshooting.title')}
                      </Button>
                    </Link>
                    <Link href="/contact">
                      <Button variant="outline" size="sm" className="gap-2">
                        {t('troubleshooting.contactSupport')}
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
                    {t('gettingStarted.proTipKeyboard')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center p-2 bg-muted/30 rounded">
                      <span className="text-muted-foreground">{t('gettingStarted.openIndicators')}</span>
                      <kbd className="px-2 py-1 bg-background rounded text-xs">/</kbd>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-muted/30 rounded">
                      <span className="text-muted-foreground">{t('gettingStarted.searchSymbol')}</span>
                      <kbd className="px-2 py-1 bg-background rounded text-xs">Enter</kbd>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-muted/30 rounded">
                      <span className="text-muted-foreground">{t('gettingStarted.toggleFullscreen')}</span>
                      <kbd className="px-2 py-1 bg-background rounded text-xs">F</kbd>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-muted/30 rounded">
                      <span className="text-muted-foreground">{t('gettingStarted.createAlert')}</span>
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
            <h2 className="text-3xl font-bold">{t('gettingStarted.step4Title')}</h2>
          </div>
          
          <p className="text-muted-foreground mb-8 max-w-3xl">
            {t('gettingStarted.step4Desc')}
          </p>
          
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5 text-emerald-400" />
                  {t('gettingStarted.accessingSettings')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {t('gettingStarted.toOpenSettings')}
                </p>
                <ol className="space-y-3 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="w-6 h-6 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-xs">1</span>
                    <span>{t('gettingStarted.settingsStep1')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-6 h-6 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-xs">2</span>
                    <span>{t('gettingStarted.settingsStep2')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-6 h-6 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-xs">3</span>
                    <span>{t('gettingStarted.settingsStep3')}</span>
                  </li>
                </ol>
              </CardContent>
            </Card>
            
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-amber-400" />
                  {t('gettingStarted.commonSettings')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3 text-sm">
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <h5 className="font-semibold mb-1">{t('gettingStarted.inputsTab')}</h5>
                    <p className="text-muted-foreground">{t('gettingStarted.inputsTabDesc')}</p>
                  </div>
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <h5 className="font-semibold mb-1">{t('gettingStarted.styleTab')}</h5>
                    <p className="text-muted-foreground">{t('gettingStarted.styleTabDesc')}</p>
                  </div>
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <h5 className="font-semibold mb-1">{t('gettingStarted.visibilityTab')}</h5>
                    <p className="text-muted-foreground">{t('gettingStarted.visibilityTabDesc')}</p>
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
                <h2 className="text-3xl font-bold">{t('gettingStarted.step5Title')}</h2>
              </div>
              <p className="text-muted-foreground mb-6">
                {t('gettingStarted.step5Desc')}
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-red-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Bell className="h-4 w-4 text-red-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t('gettingStarted.createAnAlert')}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t('gettingStarted.createAnAlertDesc')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Settings className="h-4 w-4 text-purple-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t('gettingStarted.configureCondition')}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t('gettingStarted.configureConditionDesc')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Globe className="h-4 w-4 text-blue-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t('gettingStarted.chooseNotification')}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t('gettingStarted.chooseNotificationDesc')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{t('gettingStarted.saveAndActivate')}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t('gettingStarted.saveAndActivateDesc')}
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
                    {t('gettingStarted.alertLimitsByPlan')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-background/50 rounded-lg">
                      <span>{t('gettingStarted.freePlan')}</span>
                      <span className="text-emerald-400 font-semibold">{t('gettingStarted.oneAlert')}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-background/50 rounded-lg">
                      <span>Essential</span>
                      <span className="text-emerald-400 font-semibold">{t('gettingStarted.twentyAlerts')}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-background/50 rounded-lg">
                      <span>Plus</span>
                      <span className="text-emerald-400 font-semibold">{t('gettingStarted.hundredAlerts')}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-background/50 rounded-lg">
                      <span>Premium</span>
                      <span className="text-emerald-400 font-semibold">{t('gettingStarted.fourHundredAlerts')}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-background/50 rounded-lg">
                      <span>Ultimate</span>
                      <span className="text-emerald-400 font-semibold">{t('gettingStarted.unlimitedAlerts')}</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-4">
                    {t('gettingStarted.alertLimitsNote')}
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
            <h2 className="text-3xl font-bold mb-4">{t('gettingStarted.youreAllSet')}</h2>
            <p className="text-xl text-muted-foreground mb-8">
              {t('gettingStarted.youreAllSetDesc')}
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/indicators">
                <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 gap-2">
                  {t('gettingStarted.browseIndicators')}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/troubleshooting">
                <Button size="lg" variant="outline" className="gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  {t('troubleshooting.title')}
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="gap-2">
                  {t('troubleshooting.contactSupport')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Related Resources */}
      <section className="py-12 bg-background border-t border-border">
        <div className="container">
          <h3 className="text-xl font-semibold mb-6">{t('gettingStarted.relatedResources')}</h3>
          <div className="grid md:grid-cols-4 gap-6">
            <Link href="/tradingview">
              <Card className="bg-card border-border hover:border-emerald-500/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6">
                  <h4 className="font-semibold mb-2">{t('gettingStarted.tradingViewPartnerPage')}</h4>
                  <p className="text-sm text-muted-foreground">
                    {t('gettingStarted.tradingViewPartnerPageDesc')}
                  </p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/troubleshooting">
              <Card className="bg-card border-border hover:border-emerald-500/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6">
                  <h4 className="font-semibold mb-2">{t('troubleshooting.title')}</h4>
                  <p className="text-sm text-muted-foreground">
                    {t('gettingStarted.troubleshootingDesc')}
                  </p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/faq">
              <Card className="bg-card border-border hover:border-emerald-500/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6">
                  <h4 className="font-semibold mb-2">{t('gettingStarted.faq')}</h4>
                  <p className="text-sm text-muted-foreground">
                    {t('gettingStarted.faqDesc')}
                  </p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/pricing">
              <Card className="bg-card border-border hover:border-emerald-500/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6">
                  <h4 className="font-semibold mb-2">{t('gettingStarted.subscriptionPlans')}</h4>
                  <p className="text-sm text-muted-foreground">
                    {t('gettingStarted.subscriptionPlansDesc')}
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
