import { trpc } from "@/lib/trpc";
import { SEO } from "@/components/SEO";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";
import { Loader2, Star, Search, Heart, Activity, Clock, Layers, Settings } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Indicators() {
  const { data: indicators, isLoading } = trpc.indicators.list.useQuery();
  const { isAuthenticated } = useAuth();
  const { data: wishlistIds, refetch: refetchWishlist } = trpc.indicators.getWishlist.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const addToWishlistMutation = trpc.indicators.addToWishlist.useMutation({
    onSuccess: () => {
      refetchWishlist();
      toast.success("Added to wishlist!");
    },
  });
  const removeFromWishlistMutation = trpc.indicators.removeFromWishlist.useMutation({
    onSuccess: () => {
      refetchWishlist();
      toast.success("Removed from wishlist");
    },
  });
  const [sortBy, setSortBy] = useState<string>("name");
  const [filterComplexity, setFilterComplexity] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const TIER_NAMES: Record<string, string> = {
    tier1: 'Pattern-Based ($750)',
    tier2: 'Technical Indicator ($1,500)',
    tier3: 'Advanced Scalping ($2,250)',
    tier4: 'Specialty Suite ($3,000)',
  };

  const toggleWishlist = (indicatorId: number) => {
    if (!isAuthenticated) {
      toast.error("Please sign in to add to wishlist");
      return;
    }
    if (wishlistIds?.includes(indicatorId)) {
      removeFromWishlistMutation.mutate({ indicatorId });
    } else {
      addToWishlistMutation.mutate({ indicatorId });
    }
  };

  const isInWishlist = (indicatorId: number) => {
    return wishlistIds?.includes(indicatorId) || false;
  };

  // Filter and sort indicators
  const filteredAndSortedIndicators = useMemo(() => {
    if (!indicators) return [];

    let filtered = indicators.filter(indicator => {
      // Filter by search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = indicator.name.toLowerCase().includes(query);
        const matchesDescription = indicator.description?.toLowerCase().includes(query);
        if (!matchesName && !matchesDescription) {
          return false;
        }
      }

      // Filter by complexity
      if (filterComplexity !== "all" && indicator.complexity !== filterComplexity) {
        return false;
      }

      return true;
    });

    // Sort indicators - featured items always come first
    filtered.sort((a, b) => {
      // Featured indicators always come first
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
        case "name":
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return filtered;
  }, [indicators, sortBy, filterComplexity, searchQuery]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <SEO
        title="Indicators | Pine Script Algorithm Marketplace"
        description="Professional TradingView indicators for ICT trading concepts. Session times, market structure, liquidity zones, and more."
        url="/indicators"
      />
      
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 text-white">
          <div className="container py-16">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h1 className="text-4xl md:text-5xl font-bold mb-6">
                  Pine Script Indicators
                </h1>
                <p className="text-xl text-emerald-100 mb-8">
                  Professional TradingView indicators for ICT trading concepts. Visualize sessions, market structure, liquidity zones, and key price levels with precision.
                </p>
                {/* Search Bar */}
                <div className="relative max-w-xl">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-emerald-200" />
                  <Input
                    type="text"
                    placeholder="Search indicators by name or description..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-12 py-6 text-lg bg-white/10 border-white/20 text-white placeholder:text-emerald-200 focus:bg-white/20"
                  />
                </div>
              </div>
              
              {/* Feature highlights */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                  <Clock className="h-8 w-8 mb-3 text-emerald-200" />
                  <h3 className="font-semibold text-lg mb-1">Session Times</h3>
                  <p className="text-sm text-emerald-100">London, NY, Asian sessions with customizable times</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                  <Activity className="h-8 w-8 mb-3 text-emerald-200" />
                  <h3 className="font-semibold text-lg mb-1">Market Structure</h3>
                  <p className="text-sm text-emerald-100">BOS, CHoCH, and swing point detection</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                  <Layers className="h-8 w-8 mb-3 text-emerald-200" />
                  <h3 className="font-semibold text-lg mb-1">Liquidity Zones</h3>
                  <p className="text-sm text-emerald-100">FVG, order blocks, and imbalance zones</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                  <Settings className="h-8 w-8 mb-3 text-emerald-200" />
                  <h3 className="font-semibold text-lg mb-1">Fully Customizable</h3>
                  <p className="text-sm text-emerald-100">Adjust colors, times, and display options</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="container py-12">
          {/* Available Indicators Section */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2">Available Indicators</h2>
            <p className="text-muted-foreground">
              Choose from our collection of professional Pine Script indicators
            </p>
          </div>

          {/* Filters and Sort */}
          <Card className="mb-8">
            <CardContent className="pt-6">
              <div className="flex flex-wrap gap-4 items-end">
                <div className="flex-1 min-w-[200px]">
                  <label className="text-sm font-medium mb-2 block">Sort By</label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sort by..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="name">Name (A-Z)</SelectItem>
                      <SelectItem value="price-asc">Price (Low to High)</SelectItem>
                      <SelectItem value="price-desc">Price (High to Low)</SelectItem>
                      <SelectItem value="rating">Rating</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex-1 min-w-[200px]">
                  <label className="text-sm font-medium mb-2 block">Complexity</label>
                  <Select value={filterComplexity} onValueChange={setFilterComplexity}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Complexities" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Complexities</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="text-sm text-muted-foreground">
                  Showing {filteredAndSortedIndicators.length} indicator{filteredAndSortedIndicators.length !== 1 ? 's' : ''}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Indicators Grid */}
          {filteredAndSortedIndicators.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground text-lg">No indicators found matching your criteria.</p>
              <Button variant="outline" className="mt-4" onClick={() => {
                setSearchQuery("");
                setFilterComplexity("all");
              }}>
                Clear Filters
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAndSortedIndicators.map((indicator) => {
                // Parse features if available
                let features: string[] = [];
                try {
                  if (indicator.features) {
                    features = JSON.parse(indicator.features);
                  }
                } catch (e) {
                  features = [];
                }

                return (
                  <Card key={indicator.id} className="flex flex-col hover:shadow-lg transition-shadow relative overflow-hidden">
                    {/* Featured Badge */}
                    {indicator.isFeatured && (
                      <div className="absolute top-3 left-3 z-10">
                        <Badge className="bg-gradient-to-r from-amber-400 to-yellow-500 text-black font-semibold shadow-md">
                          <Star className="h-3 w-3 mr-1 fill-current" />
                          Featured
                        </Badge>
                      </div>
                    )}
                    
                    {/* Wishlist Button */}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-3 right-3 z-10 bg-white/80 hover:bg-white"
                      onClick={(e) => {
                        e.preventDefault();
                        toggleWishlist(indicator.id);
                      }}
                    >
                      <Heart
                        className={`h-5 w-5 ${isInWishlist(indicator.id) ? 'fill-red-500 text-red-500' : 'text-gray-500'}`}
                      />
                    </Button>

                    {/* Indicator Image */}
                    {indicator.imageUrl && (
                      <div className="relative h-48 overflow-hidden bg-gray-100">
                        <img
                          src={indicator.imageUrl}
                          alt={indicator.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <CardHeader className={indicator.imageUrl ? "pt-4" : ""}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            {indicator.complexity && (
                              <Badge variant="outline" className="text-xs">
                                {indicator.complexity}
                              </Badge>
                            )}
                            {indicator.category && (
                              <Badge variant="secondary" className="text-xs">
                                {indicator.category}
                              </Badge>
                            )}
                          </div>
                          <CardTitle className="text-xl">{indicator.name}</CardTitle>
                        </div>
                      </div>
                      <CardDescription className="line-clamp-2">
                        {indicator.description}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="flex-grow">
                      {/* Features Preview */}
                      {features.length > 0 && (
                        <div className="space-y-1 mb-4">
                          {features.slice(0, 3).map((feature, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              {feature}
                            </div>
                          ))}
                          {features.length > 3 && (
                            <p className="text-xs text-muted-foreground">+{features.length - 3} more features</p>
                          )}
                        </div>
                      )}

                      {/* Rating */}
                      {indicator.reviewCount > 0 && (
                        <div className="flex items-center gap-1 text-sm">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{parseFloat(indicator.averageRating || "0").toFixed(1)}</span>
                          <span className="text-muted-foreground">({indicator.reviewCount} reviews)</span>
                        </div>
                      )}
                    </CardContent>

                    <CardFooter className="flex items-center justify-between border-t pt-4">
                      <div className="text-2xl font-bold text-emerald-600">
                        ${parseFloat(indicator.price).toLocaleString()}
                      </div>
                      <Link href={`/indicators/${indicator.slug}`}>
                        <Button>View Details</Button>
                      </Link>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
