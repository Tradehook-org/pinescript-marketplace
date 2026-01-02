import { trpc } from "@/lib/trpc";
import { SEO, SEOConfigs } from "@/components/SEO";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Link } from "wouter";
import { Loader2, TrendingUp, BarChart3, Star, TrendingDown, DollarSign, Filter, ShoppingCart, Search, Heart, ExternalLink, Zap, Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useMemo, useEffect, useRef } from "react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Products() {
  const { data: products, isLoading } = trpc.products.list.useQuery();
  const { isAuthenticated } = useAuth();
  const { data: wishlistIds, refetch: refetchWishlist } = trpc.wishlist.getIds.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const addToWishlistMutation = trpc.wishlist.add.useMutation({
    onSuccess: () => {
      refetchWishlist();
      toast.success("Added to wishlist!");
    },
  });
  const removeFromWishlistMutation = trpc.wishlist.remove.useMutation({
    onSuccess: () => {
      refetchWishlist();
      toast.success("Removed from wishlist");
    },
  });
  const [sortBy, setSortBy] = useState<string>("name");
  const [filterComplexity, setFilterComplexity] = useState<string>("all");
  const [filterTier, setFilterTier] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 3000]);
  const [minWinRate, setMinWinRate] = useState<number>(0);
  const [minRating, setMinRating] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>("");
  
  // Featured algorithms carousel state - must be before any early returns
  const [currentSlide, setCurrentSlide] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const TIER_NAMES: Record<string, string> = {
    tier1: 'Pattern-Based ($750)',
    tier2: 'Technical Indicator ($1,500)',
    tier3: 'Advanced Scalping ($2,250)',
    tier4: 'Specialty Suite ($3,000)',
  };

  const addToCart = (productId: number) => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    if (!cart.includes(productId)) {
      cart.push(productId);
      localStorage.setItem("cart", JSON.stringify(cart));
      window.dispatchEvent(new Event('cartUpdated'));
      toast.success("Added to cart!");
    } else {
      toast.info("Already in cart");
    }
  };

  const toggleWishlist = (productId: number) => {
    if (!isAuthenticated) {
      toast.error("Please sign in to add to wishlist");
      return;
    }
    if (wishlistIds?.includes(productId)) {
      removeFromWishlistMutation.mutate({ productId });
    } else {
      addToWishlistMutation.mutate({ productId });
    }
  };

  const isInWishlist = (productId: number) => {
    return wishlistIds?.includes(productId) || false;
  };

  // Filter and sort products
  const filteredAndSortedProducts = useMemo(() => {
    if (!products) return [];

    let filtered = products.filter(product => {
      // Filter by search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesDescription = product.description?.toLowerCase().includes(query);
        if (!matchesName && !matchesDescription) {
          return false;
        }
      }

      // Filter by complexity
      if (filterComplexity !== "all" && product.complexity !== filterComplexity) {
        return false;
      }

      // Filter by subscription tier
      if (filterTier !== "all" && product.subscriptionTier !== filterTier) {
        return false;
      }

      // Filter by price range
      const price = parseFloat(product.price);
      if (price < priceRange[0] || price > priceRange[1]) {
        return false;
      }

      // Filter by win rate
      const winRate = product.winRate ? parseFloat(product.winRate) : 0;
      if (winRate < minWinRate) {
        return false;
      }

      // Filter by rating
      const rating = product.averageRating ? parseFloat(product.averageRating) : 0;
      if (rating < minRating) {
        return false;
      }

      return true;
    });

    // Sort products - featured items always come first
    filtered.sort((a, b) => {
      // Featured products always come first
      if (a.isFeatured && !b.isFeatured) return -1;
      if (!a.isFeatured && b.isFeatured) return 1;
      
      // Then apply selected sort
      switch (sortBy) {
        case "price-asc":
          return parseFloat(a.price) - parseFloat(b.price);
        case "price-desc":
          return parseFloat(b.price) - parseFloat(a.price);
        case "rating":
          return parseFloat(b.averageRating || "0") - parseFloat(a.averageRating || "0");
        case "winrate":
          return parseFloat(b.winRate || "0") - parseFloat(a.winRate || "0");
        case "profitfactor":
          return parseFloat(b.profitFactor || "0") - parseFloat(a.profitFactor || "0");
        case "name":
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return filtered;
  }, [products, sortBy, filterComplexity, filterTier, priceRange, minWinRate, minRating, searchQuery]);

  // Get top performing algorithms for carousel (sorted by profit factor)
  const featuredAlgorithms = useMemo(() => {
    if (!products) return [];
    return [...products]
      .filter(p => p.imageUrl && p.profitFactor)
      .sort((a, b) => parseFloat(b.profitFactor || "0") - parseFloat(a.profitFactor || "0"))
      .slice(0, 6);
  }, [products]);

  // Auto-advance carousel
  useEffect(() => {
    if (featuredAlgorithms.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % featuredAlgorithms.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [featuredAlgorithms.length]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <SEO {...SEOConfigs.products} />
      {/* Hero Section with Featured Carousel */}
      <section className="bg-primary text-primary-foreground py-12 pb-6">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            {/* Left: Text Content */}
            <div>
              <h1 className="text-4xl lg:text-5xl font-bold mb-4">Pine Script Algorithm Marketplace</h1>
              <p className="text-lg text-primary-foreground/90 mb-6">
                Professional trading algorithms and indicators for TradingView. 
                Enhance your trading strategy with battle-tested Pine Script code.
              </p>
              {/* Search Bar */}
              <div className="relative max-w-xl">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search algorithms by name or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 py-6 text-lg bg-background text-foreground border-0 shadow-lg"
                />
              </div>
            </div>
            
            {/* Right: Featured Algorithm Carousel */}
            {featuredAlgorithms.length > 0 && (
              <div className="hidden lg:block">
                <div className="relative">
                  <div className="text-sm font-medium text-primary-foreground/70 mb-2 flex items-center gap-2">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    Top Performing Algorithms
                  </div>
                  <div 
                    ref={carouselRef}
                    className="relative overflow-hidden rounded-xl bg-background/10 backdrop-blur-sm border border-primary-foreground/20"
                  >
                    {featuredAlgorithms.map((algo, index) => (
                      <Link key={algo.id} href={`/products/${algo.slug}`}>
                        <div
                          className={`transition-all duration-500 ease-in-out cursor-pointer ${
                            index === currentSlide ? 'opacity-100' : 'opacity-0 absolute inset-0'
                          }`}
                        >
                          {/* Chart Image */}
                          <div className="relative h-48 overflow-hidden">
                            <img 
                              src={algo.imageUrl!} 
                              alt={algo.name}
                              className="w-full h-full object-cover object-top"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                          </div>
                          {/* Info Overlay */}
                          <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="font-bold text-lg">{algo.name}</h3>
                                <div className="flex items-center gap-4 text-sm mt-1">
                                  <span className="flex items-center gap-1">
                                    <TrendingUp className="h-3 w-3 text-green-400" />
                                    {parseFloat(algo.winRate || "0").toFixed(1)}% Win
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <BarChart3 className="h-3 w-3 text-blue-400" />
                                    {parseFloat(algo.profitFactor || "0").toFixed(2)} PF
                                  </span>
                                </div>
                              </div>
                              <Badge variant="secondary" className="bg-green-500/90 text-white border-0">
                                ${algo.price}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                  {/* Carousel Dots */}
                  <div className="flex justify-center gap-2 mt-3">
                    {featuredAlgorithms.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentSlide(index)}
                        className={`w-2 h-2 rounded-full transition-all ${
                          index === currentSlide 
                            ? 'bg-primary-foreground w-6' 
                            : 'bg-primary-foreground/40 hover:bg-primary-foreground/60'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Trading Style Categories */}
      <section className="py-8 border-b">
        <div className="container">
          <h2 className="text-lg font-semibold mb-4">Browse by Trading Style</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/category/scalping">
              <Badge variant="outline" className="py-2 px-4 text-sm cursor-pointer hover:bg-yellow-500/10 hover:border-yellow-500 transition-colors">
                ⚡ Scalping
              </Badge>
            </Link>
            <Link href="/category/swing-trading">
              <Badge variant="outline" className="py-2 px-4 text-sm cursor-pointer hover:bg-blue-500/10 hover:border-blue-500 transition-colors">
                📊 Swing Trading
              </Badge>
            </Link>
            <Link href="/category/trend-following">
              <Badge variant="outline" className="py-2 px-4 text-sm cursor-pointer hover:bg-green-500/10 hover:border-green-500 transition-colors">
                📈 Trend Following
              </Badge>
            </Link>
            <Link href="/category/mean-reversion">
              <Badge variant="outline" className="py-2 px-4 text-sm cursor-pointer hover:bg-purple-500/10 hover:border-purple-500 transition-colors">
                🎯 Mean Reversion
              </Badge>
            </Link>
            <Link href="/category/breakout">
              <Badge variant="outline" className="py-2 px-4 text-sm cursor-pointer hover:bg-red-500/10 hover:border-red-500 transition-colors">
                💥 Breakout
              </Badge>
            </Link>
            <Link href="/category/pattern-recognition">
              <Badge variant="outline" className="py-2 px-4 text-sm cursor-pointer hover:bg-indigo-500/10 hover:border-indigo-500 transition-colors">
                🔷 Pattern Recognition
              </Badge>
            </Link>
          </div>
        </div>
      </section>

      {/* Subscription Model Explanation Banner */}
      <section className="py-8 bg-gradient-to-r from-emerald-950/50 to-green-950/50 border-y border-emerald-800/50">
        <div className="container">
          <div className="flex flex-col lg:flex-row items-center gap-6 lg:gap-12">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-emerald-500 text-white hover:bg-emerald-600">How It Works</Badge>
              </div>
              <h2 className="text-2xl lg:text-3xl font-bold mb-3">Subscription-Based TradingView Access</h2>
              <p className="text-muted-foreground mb-4">
                Get instant access to our professional Pine Script indicators through TradingView's invite-only system. 
                Subscribe to unlock algorithms based on your trading style, and we'll grant your TradingView account access within 24 hours.
              </p>
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span>Monthly or yearly subscriptions</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <span>TradingView invite-only access</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                  <span>Source code purchase optional</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/pricing">
                <Button size="lg" className="bg-emerald-500 hover:bg-emerald-600 hover:scale-105 text-white shadow-lg transition-all duration-200">
                  <DollarSign className="mr-2 h-5 w-5" />
                  View Subscription Plans
                </Button>
              </Link>
              <Link href="/faq">
                <Button size="lg" variant="outline" className="border-emerald-500 text-emerald-400 hover:bg-emerald-900/30 hover:scale-105 transition-all duration-200">
                  Learn More
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-16">
        <div className="container">
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2">Available Algorithms</h2>
            <p className="text-muted-foreground">
              Choose from our collection of professional Pine Script algorithms
            </p>
          </div>

          {/* Filters and Sort */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filter & Sort
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Sort By */}
                <div className="space-y-2">
                  <Label>Sort By</Label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="name">Name (A-Z)</SelectItem>
                      <SelectItem value="price-asc">Price (Low to High)</SelectItem>
                      <SelectItem value="price-desc">Price (High to Low)</SelectItem>
                      <SelectItem value="rating">Highest Rated</SelectItem>
                      <SelectItem value="winrate">Best Win Rate</SelectItem>
                      <SelectItem value="profitfactor">Best Profit Factor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Subscription Tier Filter */}
                <div className="space-y-2">
                  <Label>Subscription Tier</Label>
                  <Select value={filterTier} onValueChange={setFilterTier}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Tiers</SelectItem>
                      <SelectItem value="tier1">Tier 1: Pattern-Based ($750)</SelectItem>
                      <SelectItem value="tier2">Tier 2: Technical Indicator ($1,500)</SelectItem>
                      <SelectItem value="tier3">Tier 3: Advanced Scalping ($2,250)</SelectItem>
                      <SelectItem value="tier4">Tier 4: Specialty Suite ($3,000)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Complexity Filter */}
                <div className="space-y-2">
                  <Label>Complexity</Label>
                  <Select value={filterComplexity} onValueChange={setFilterComplexity}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Min Rating Filter */}
                <div className="space-y-2">
                  <Label>Minimum Rating</Label>
                  <Select value={minRating.toString()} onValueChange={(v) => setMinRating(parseFloat(v))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Any Rating</SelectItem>
                      <SelectItem value="3">3+ Stars</SelectItem>
                      <SelectItem value="4">4+ Stars</SelectItem>
                      <SelectItem value="4.5">4.5+ Stars</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Price Range */}
                <div className="space-y-2">
                  <Label>Price Range: ${priceRange[0].toLocaleString()} - ${priceRange[1].toLocaleString()}</Label>
                  <Slider
                    min={0}
                    max={3000}
                    step={250}
                    value={priceRange}
                    onValueChange={(value) => setPriceRange(value as [number, number])}
                    className="w-full"
                  />
                </div>

                {/* Min Win Rate */}
                <div className="space-y-2">
                  <Label>Minimum Win Rate: {minWinRate}%</Label>
                  <Slider
                    min={0}
                    max={80}
                    step={5}
                    value={[minWinRate]}
                    onValueChange={(value) => setMinWinRate(value[0])}
                    className="w-full"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="mb-4 text-sm text-muted-foreground">
            Showing {filteredAndSortedProducts.length} of {products?.length || 0} algorithms
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedProducts.map((product) => (
              <Card key={product.id} className="flex flex-col hover:shadow-lg transition-shadow overflow-hidden">
                {/* Thumbnail Image */}
                {product.imageUrl && (
                  <div className="relative w-full h-40 bg-muted">
                    <img 
                      src={product.imageUrl} 
                      alt={`${product.name} TradingView chart`}
                      className="w-full h-full object-cover object-top"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                  </div>
                )}
                <CardHeader className={product.imageUrl ? "pt-3" : ""}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <BarChart3 className="w-6 h-6 text-primary" />
                      </div>
                      {product.isFeatured && (
                        <Badge className="bg-gradient-to-r from-yellow-500 to-amber-500 text-white border-0">
                          <Star className="w-3 h-3 mr-1 fill-current" />
                          Featured
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge variant={product.complexity === "high" ? "destructive" : product.complexity === "medium" ? "default" : "secondary"}>
                        {product.complexity}
                      </Badge>
                      {product.reviewCount > 0 && (
                        <div className="flex items-center gap-1 text-sm">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{parseFloat(product.averageRating || "0").toFixed(1)}</span>
                          <span className="text-muted-foreground">({product.reviewCount})</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <CardTitle className="text-xl">{product.name}</CardTitle>
                  <CardDescription className="line-clamp-2">{product.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  {/* Performance Metrics */}
                  {product.winRate && (
                    <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-green-600" />
                        <div>
                          <div className="font-medium">{parseFloat(product.winRate).toFixed(1)}%</div>
                          <div className="text-xs text-muted-foreground">Win Rate</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <BarChart3 className="h-4 w-4 text-blue-600" />
                        <div>
                          <div className="font-medium">{parseFloat(product.profitFactor || "0").toFixed(2)}</div>
                          <div className="text-xs text-muted-foreground">Profit Factor</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingDown className="h-4 w-4 text-red-600" />
                        <div>
                          <div className="font-medium">{parseFloat(product.maxDrawdown || "0").toFixed(1)}%</div>
                          <div className="text-xs text-muted-foreground">Max Drawdown</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        <div>
                          <div className="font-medium">${parseFloat(product.avgTrade || "0").toFixed(0)}</div>
                          <div className="text-xs text-muted-foreground">Avg Trade</div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-3xl font-bold">${product.price}</span>
                    <span className="text-muted-foreground">one-time</span>
                  </div>
                </CardContent>
                <CardFooter className="flex gap-2">
                  <Link href={`/products/${product.slug}`} className="flex-1">
                    <Button className="w-full" variant="outline">
                      View Details
                    </Button>
                  </Link>
                  <Button 
                    onClick={() => toggleWishlist(product.id)} 
                    size="icon" 
                    variant="ghost"
                    className={isInWishlist(product.id) ? "text-red-500 hover:text-red-600" : "text-muted-foreground hover:text-red-500"}
                  >
                    <Heart className={`h-4 w-4 ${isInWishlist(product.id) ? "fill-current" : ""}`} />
                  </Button>
                  <Button onClick={() => addToCart(product.id)} size="icon">
                    <ShoppingCart className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          {filteredAndSortedProducts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No algorithms match your filters. Try adjusting your criteria.</p>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-4">Why Choose Our Algorithms?</h2>
            <div className="grid md:grid-cols-3 gap-8 mt-12">
              <div>
                <div className="text-4xl mb-3">🎯</div>
                <h3 className="font-semibold mb-2">Battle-Tested</h3>
                <p className="text-sm text-muted-foreground">
                  Each algorithm has been thoroughly tested and refined
                </p>
              </div>
              <div>
                <div className="text-4xl mb-3">📊</div>
                <h3 className="font-semibold mb-2">Professional Grade</h3>
                <p className="text-sm text-muted-foreground">
                  Built with advanced risk management and confirmation systems
                </p>
              </div>
              <div>
                <div className="text-4xl mb-3">⚡</div>
                <h3 className="font-semibold mb-2">TradingView Access</h3>
                <p className="text-sm text-muted-foreground">
                  Get instant invite-only access to indicators on TradingView
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gradient-to-b from-background to-muted/20">
        <div className="container">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">Testimonials</Badge>
            <h2 className="text-3xl font-bold mb-4">Trusted by Traders Worldwide</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Join hundreds of traders who have improved their strategies with our professional Pine Script algorithms
            </p>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
            <div className="text-center p-6 bg-card rounded-xl border">
              <div className="text-4xl font-bold text-primary mb-1">500+</div>
              <div className="text-sm text-muted-foreground">Active Traders</div>
            </div>
            <div className="text-center p-6 bg-card rounded-xl border">
              <div className="text-4xl font-bold text-primary mb-1">28</div>
              <div className="text-sm text-muted-foreground">Algorithms</div>
            </div>
            <div className="text-center p-6 bg-card rounded-xl border">
              <div className="text-4xl font-bold text-primary mb-1">4.8</div>
              <div className="text-sm text-muted-foreground flex items-center justify-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                Avg Rating
              </div>
            </div>
            <div className="text-center p-6 bg-card rounded-xl border">
              <div className="text-4xl font-bold text-primary mb-1">24/7</div>
              <div className="text-sm text-muted-foreground">TradingView Access</div>
            </div>
          </div>

          {/* Testimonial Cards */}
          <div className="grid md:grid-cols-3 gap-8">
            {/* Testimonial 1 */}
            <Card className="bg-card border-2 hover:border-primary/50 transition-colors">
              <CardContent className="pt-6">
                <div className="flex items-center gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-6 italic">
                  "The NRBOAlgo completely transformed my trading approach. The pattern recognition is incredibly accurate, and I've seen consistent results since subscribing. Worth every penny!"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                    MK
                  </div>
                  <div>
                    <div className="font-semibold">Michael K.</div>
                    <div className="text-sm text-muted-foreground">Day Trader • Tier 3 Subscriber</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Testimonial 2 */}
            <Card className="bg-card border-2 hover:border-primary/50 transition-colors">
              <CardContent className="pt-6">
                <div className="flex items-center gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-6 italic">
                  "I've tried many indicators over the years, but the Advanced Scalping suite is on another level. The HFTAlgo catches moves I would have missed. Highly recommend the Tier 3 subscription."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold">
                    SL
                  </div>
                  <div>
                    <div className="font-semibold">Sarah L.</div>
                    <div className="text-sm text-muted-foreground">Swing Trader • Tier 4 Subscriber</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Testimonial 3 */}
            <Card className="bg-card border-2 hover:border-primary/50 transition-colors">
              <CardContent className="pt-6">
                <div className="flex items-center gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-6 italic">
                  "Started with Tier 1 to test the waters and upgraded to Tier 2 within a week. The technical indicators are precise and the TradingView integration is seamless. Great value!"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white font-bold">
                    JR
                  </div>
                  <div>
                    <div className="font-semibold">James R.</div>
                    <div className="text-sm text-muted-foreground">Position Trader • Tier 2 Subscriber</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* CTA */}
          <div className="text-center mt-12">
            <Link href="/pricing">
              <Button size="lg" className="gap-2">
                <TrendingUp className="h-5 w-5" />
                Start Your Trading Journey
              </Button>
            </Link>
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
              <a 
                href="/tradingview" 
                className="group flex flex-col items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <img 
                  src="/partners/tradingview-logo.png" 
                  alt="TradingView" 
                  className="h-10 md:h-12"
                />
                <span className="text-xs text-muted-foreground group-hover:text-primary transition-colors">Charting Platform</span>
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
    </div>
  );
}
