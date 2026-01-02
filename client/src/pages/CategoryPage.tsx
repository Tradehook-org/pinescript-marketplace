import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { SEO, SEOConfigs } from "@/components/SEO";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  TrendingUp, 
  Zap, 
  Target, 
  BarChart3, 
  ArrowUpDown,
  Shapes,
  Star,
  ChevronRight,
  ArrowLeft
} from "lucide-react";

// Category configuration with metadata
const categoryConfig: Record<string, {
  title: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  gradient: string;
  benefits: string[];
  idealFor: string[];
}> = {
  'scalping': {
    title: 'Scalping Algorithms',
    subtitle: 'Lightning-Fast Profit Capture',
    description: 'High-frequency trading algorithms designed for rapid, small-profit trades. These algorithms excel at capturing micro-movements in price action, executing multiple trades per session with tight stop losses and quick profit targets.',
    icon: <Zap className="w-8 h-8" />,
    color: 'text-yellow-500',
    gradient: 'from-yellow-500/20 to-orange-500/20',
    benefits: [
      'Multiple trades per session',
      'Small, consistent profits',
      'Tight risk management',
      'Quick position turnover'
    ],
    idealFor: [
      'Active day traders',
      'High-liquidity markets',
      'Volatile market conditions',
      'Traders with fast execution'
    ]
  },
  'swing-trading': {
    title: 'Swing Trading Algorithms',
    subtitle: 'Capture Multi-Day Moves',
    description: 'Algorithms optimized for holding positions over multiple days to weeks. These strategies identify trend reversals and continuation patterns, allowing traders to capture larger price movements with fewer trades.',
    icon: <ArrowUpDown className="w-8 h-8" />,
    color: 'text-blue-500',
    gradient: 'from-blue-500/20 to-cyan-500/20',
    benefits: [
      'Larger profit targets',
      'Less screen time required',
      'Lower transaction costs',
      'Works with part-time trading'
    ],
    idealFor: [
      'Part-time traders',
      'Position traders',
      'Those preferring less frequent trades',
      'Markets with clear trends'
    ]
  },
  'trend-following': {
    title: 'Trend Following Algorithms',
    subtitle: 'Ride the Market Momentum',
    description: 'Algorithms that identify and follow established market trends. These strategies use momentum indicators and trend confirmation signals to enter positions in the direction of the prevailing trend and exit when momentum fades.',
    icon: <TrendingUp className="w-8 h-8" />,
    color: 'text-green-500',
    gradient: 'from-green-500/20 to-emerald-500/20',
    benefits: [
      'Captures major market moves',
      'Clear entry/exit signals',
      'Works across timeframes',
      'Reduced noise filtering'
    ],
    idealFor: [
      'Trending markets',
      'Commodity traders',
      'Forex traders',
      'Index traders'
    ]
  },
  'mean-reversion': {
    title: 'Mean Reversion Algorithms',
    subtitle: 'Trade Back to Equilibrium',
    description: 'Algorithms that capitalize on price returning to its average or key support/resistance levels. These strategies identify overextended price moves and trade the correction back toward fair value using Fibonacci levels, VWAP, and statistical measures.',
    icon: <Target className="w-8 h-8" />,
    color: 'text-purple-500',
    gradient: 'from-purple-500/20 to-pink-500/20',
    benefits: [
      'High win rate potential',
      'Clear profit targets',
      'Works in ranging markets',
      'Mathematical precision'
    ],
    idealFor: [
      'Range-bound markets',
      'Options traders',
      'Statistical arbitrage',
      'Pairs trading'
    ]
  },
  'breakout': {
    title: 'Breakout Algorithms',
    subtitle: 'Capture Price Explosions',
    description: 'Algorithms designed to identify and trade price breakouts from consolidation patterns, support/resistance levels, and chart formations. These strategies aim to catch the beginning of significant price moves.',
    icon: <BarChart3 className="w-8 h-8" />,
    color: 'text-red-500',
    gradient: 'from-red-500/20 to-rose-500/20',
    benefits: [
      'Catches major moves early',
      'Clear entry points',
      'High reward potential',
      'Works with volume confirmation'
    ],
    idealFor: [
      'News-driven markets',
      'Earnings season trading',
      'Cryptocurrency markets',
      'Volatile instruments'
    ]
  },
  'pattern-recognition': {
    title: 'Pattern Recognition Algorithms',
    subtitle: 'Trade Classic Chart Patterns',
    description: 'Algorithms that automatically detect and trade candlestick patterns and chart formations. These strategies identify high-probability setups like engulfing patterns, pin bars, and momentum bars with precision timing.',
    icon: <Shapes className="w-8 h-8" />,
    color: 'text-indigo-500',
    gradient: 'from-indigo-500/20 to-violet-500/20',
    benefits: [
      'Time-tested patterns',
      'Visual confirmation',
      'Works across all markets',
      'Combines with other analysis'
    ],
    idealFor: [
      'Technical analysts',
      'Price action traders',
      'All market types',
      'Multiple timeframes'
    ]
  }
};

// Tier display names
const tierNames: Record<string, string> = {
  'tier1': 'Pattern-Based',
  'tier2': 'Technical Indicator',
  'tier3': 'Advanced Scalping',
  'tier4': 'Specialty'
};

export default function CategoryPage() {
  const params = useParams<{ category: string }>();
  const category = params.category || '';
  
  const config = categoryConfig[category];
  
  const { data: products, isLoading } = trpc.products.getByTradingStyle.useQuery(
    { tradingStyle: category },
    { enabled: !!category && !!config }
  );

  if (!config) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Category Not Found</h1>
          <p className="text-muted-foreground mb-6">The trading style category you're looking for doesn't exist.</p>
          <Link href="/products">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to All Algorithms
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SEO 
        {...SEOConfigs.category(category)}
        description={config.description}
      />
      {/* Hero Section */}
      <section className={`relative bg-gradient-to-br ${config.gradient} border-b`}>
        <div className="container py-16">
          <Link href="/products">
            <Button variant="ghost" size="sm" className="mb-6">
              <ArrowLeft className="w-4 h-4 mr-2" />
              All Algorithms
            </Button>
          </Link>
          
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className={`inline-flex items-center gap-2 ${config.color} mb-4`}>
                {config.icon}
                <span className="text-sm font-medium uppercase tracking-wider">Trading Style</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                {config.title}
              </h1>
              
              <p className="text-xl text-muted-foreground mb-6">
                {config.subtitle}
              </p>
              
              <p className="text-muted-foreground mb-8 max-w-xl">
                {config.description}
              </p>
              
              <div className="flex items-center gap-4">
                <Badge variant="secondary" className="text-sm py-1 px-3">
                  {products?.length || 0} Algorithms
                </Badge>
                <Badge variant="outline" className="text-sm py-1 px-3">
                  All Skill Levels
                </Badge>
              </div>
            </div>
            
            <div className="grid sm:grid-cols-2 gap-4">
              <Card className="bg-background/50 backdrop-blur">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Key Benefits</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {config.benefits.map((benefit, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <ChevronRight className={`w-4 h-4 ${config.color}`} />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              
              <Card className="bg-background/50 backdrop-blur">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Ideal For</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {config.idealFor.map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <ChevronRight className={`w-4 h-4 ${config.color}`} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="container py-12">
        <h2 className="text-2xl font-bold mb-8">
          Available {config.title}
        </h2>
        
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4].map(i => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-40 w-full rounded-md" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-full mb-4" />
                  <Skeleton className="h-4 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : products && products.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map(product => (
              <Link key={product.id} href={`/products/${product.slug}`}>
                <Card className="h-full hover:shadow-lg transition-all cursor-pointer group overflow-hidden">
                  {/* Product Image */}
                  {product.imageUrl && (
                    <div className="relative h-40 overflow-hidden bg-muted">
                      <img 
                        src={product.imageUrl} 
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {product.isFeatured && (
                        <Badge className="absolute top-2 left-2 bg-gradient-to-r from-yellow-500 to-amber-500 text-white">
                          <Star className="w-3 h-3 mr-1" />
                          Featured
                        </Badge>
                      )}
                    </div>
                  )}
                  
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-lg group-hover:text-primary transition-colors">
                        {product.name}
                      </CardTitle>
                      <Badge variant="outline" className="shrink-0">
                        {tierNames[product.subscriptionTier || 'tier1']}
                      </Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pb-2">
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {product.description}
                    </p>
                    
                    {/* Performance Metrics */}
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {product.winRate && (
                        <div className="flex items-center gap-1">
                          <span className="text-green-500 font-medium">{Number(product.winRate).toFixed(1)}%</span>
                          <span className="text-muted-foreground">Win Rate</span>
                        </div>
                      )}
                      {product.profitFactor && (
                        <div className="flex items-center gap-1">
                          <span className="text-blue-500 font-medium">{Number(product.profitFactor).toFixed(2)}</span>
                          <span className="text-muted-foreground">PF</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                  
                  <CardFooter className="pt-2 border-t">
                    <div className="flex items-center justify-between w-full">
                      <span className="font-bold text-lg">
                        ${Number(product.price).toLocaleString()}
                      </span>
                      <Button size="sm" variant="ghost" className="group-hover:bg-primary group-hover:text-primary-foreground">
                        View Details
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No algorithms found in this category.</p>
          </div>
        )}
      </section>

      {/* Other Categories */}
      <section className="container py-12 border-t">
        <h2 className="text-2xl font-bold mb-8">Explore Other Trading Styles</h2>
        
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(categoryConfig)
            .filter(([key]) => key !== category)
            .map(([key, cat]) => (
              <Link key={key} href={`/category/${key}`}>
                <Card className="hover:shadow-md transition-all cursor-pointer group">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className={`${cat.color}`}>
                      {cat.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium group-hover:text-primary transition-colors">
                        {cat.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {cat.subtitle}
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </CardContent>
                </Card>
              </Link>
            ))}
        </div>
      </section>
    </div>
  );
}
