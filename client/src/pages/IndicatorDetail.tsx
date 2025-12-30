import { trpc } from "@/lib/trpc";
import { SEO } from "@/components/SEO";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link, useParams, useLocation } from "wouter";
import { Loader2, ArrowLeft, Star, Heart, Check, Clock, Activity, Layers, Settings, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { Streamdown } from "streamdown";

export default function IndicatorDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [, setLocation] = useLocation();
  const { data: indicator, isLoading, error } = trpc.indicators.getBySlug.useQuery(
    { slug: slug || "" },
    { enabled: !!slug }
  );
  const { isAuthenticated, user } = useAuth();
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

  const toggleWishlist = () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to add to wishlist");
      return;
    }
    if (!indicator) return;
    if (wishlistIds?.includes(indicator.id)) {
      removeFromWishlistMutation.mutate({ indicatorId: indicator.id });
    } else {
      addToWishlistMutation.mutate({ indicatorId: indicator.id });
    }
  };

  const isInWishlist = indicator ? wishlistIds?.includes(indicator.id) || false : false;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !indicator) {
    return (
      <div className="container py-12">
        <Card className="p-12 text-center">
          <h2 className="text-2xl font-bold mb-4">Indicator Not Found</h2>
          <p className="text-muted-foreground mb-6">The indicator you're looking for doesn't exist or has been removed.</p>
          <Link href="/indicators">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Indicators
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  // Parse features
  let features: string[] = [];
  try {
    if (indicator.features) {
      features = JSON.parse(indicator.features);
    }
  } catch (e) {
    features = [];
  }

  const TIER_NAMES: Record<string, string> = {
    tier1: 'Pattern-Based',
    tier2: 'Technical Indicator',
    tier3: 'Advanced Scalping',
    tier4: 'Specialty Suite',
  };

  return (
    <>
      <SEO
        title={`${indicator.name} | Pine Script Algorithm Marketplace`}
        description={indicator.description}
        url={`/indicators/${indicator.slug}`}
        image={indicator.imageUrl || undefined}
        type="product"
        product={{
          name: indicator.name,
          description: indicator.description,
          price: parseFloat(indicator.price),
          currency: "USD",
          category: indicator.category || "Indicator",
        }}
      />

      <div className="min-h-screen bg-background">
        <div className="container py-8">
          {/* Back Button */}
          <Link href="/indicators">
            <Button variant="ghost" className="mb-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Indicators
            </Button>
          </Link>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Header */}
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  {indicator.isFeatured && (
                    <Badge className="bg-gradient-to-r from-amber-400 to-yellow-500 text-black font-semibold">
                      <Star className="h-3 w-3 mr-1 fill-current" />
                      Featured
                    </Badge>
                  )}
                  {indicator.complexity && (
                    <Badge variant="outline">{indicator.complexity}</Badge>
                  )}
                  {indicator.category && (
                    <Badge variant="secondary">{indicator.category}</Badge>
                  )}
                </div>
                <h1 className="text-4xl font-bold mb-4">{indicator.name}</h1>
                <p className="text-xl text-muted-foreground">{indicator.description}</p>
              </div>

              {/* TradingView Preview */}
              {indicator.imageUrl && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="h-5 w-5 text-emerald-500" />
                      TradingView Preview
                    </CardTitle>
                    <CardDescription>See this indicator in action on real charts</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-lg overflow-hidden border bg-gray-50">
                      <img
                        src={indicator.imageUrl}
                        alt={`${indicator.name} TradingView preview`}
                        className="w-full h-auto"
                      />
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Key Features */}
              {features.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Layers className="h-5 w-5 text-emerald-500" />
                      Key Features
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-3">
                      {features.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/20">
                          <Check className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* About This Indicator */}
              {indicator.longDescription && (
                <Card>
                  <CardHeader>
                    <CardTitle>About This Indicator</CardTitle>
                  </CardHeader>
                  <CardContent className="prose prose-sm dark:prose-invert max-w-none">
                    <Streamdown>{indicator.longDescription}</Streamdown>
                  </CardContent>
                </Card>
              )}

              {/* Customer Reviews */}
              <Card>
                <CardHeader>
                  <CardTitle>Customer Reviews</CardTitle>
                </CardHeader>
                <CardContent>
                  {indicator.reviewCount > 0 ? (
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-5 w-5 ${
                              star <= Math.round(parseFloat(indicator.averageRating || "0"))
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-medium">{parseFloat(indicator.averageRating || "0").toFixed(1)}</span>
                      <span className="text-muted-foreground">({indicator.reviewCount} reviews)</span>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No reviews yet. Be the first to review this indicator!</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar - Purchase Options */}
            <div className="space-y-6">
              {/* Subscription Access Card */}
              <Card className="sticky top-6">
                <CardHeader className="pb-4">
                  <Badge variant="secondary" className="w-fit mb-2">
                    {indicator.subscriptionTier ? TIER_NAMES[indicator.subscriptionTier] : 'Indicator'}
                  </Badge>
                  <CardTitle>Requires {indicator.subscriptionTier ? TIER_NAMES[indicator.subscriptionTier] : 'Subscription'} Plan</CardTitle>
                  <CardDescription>
                    Subscribe to {indicator.subscriptionTier ? TIER_NAMES[indicator.subscriptionTier] : 'a plan'} or higher to access
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Subscription Access */}
                  <div className="p-4 rounded-lg border bg-muted/30">
                    <div className="flex items-center gap-2 mb-2">
                      <ExternalLink className="h-4 w-4 text-emerald-600" />
                      <h4 className="font-semibold">Subscription Access</h4>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      Get access to this indicator on TradingView through our invite-only system. Your TradingView account will be granted access.
                    </p>
                    <Link href="/pricing">
                      <Button className="w-full bg-emerald-600 hover:bg-emerald-700">
                        View Plans
                      </Button>
                    </Link>
                  </div>

                  {/* One-Time Purchase */}
                  <div className="p-4 rounded-lg border">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-emerald-600 font-bold">$</span>
                      <h4 className="font-semibold">One-Time Purchase</h4>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      Own the complete Pine Script source code forever. Modify, customize, and use it on your own TradingView account.
                    </p>
                    <div className="text-3xl font-bold text-emerald-600 mb-3">
                      ${parseFloat(indicator.price).toLocaleString()}
                    </div>
                    <Button variant="outline" className="w-full" disabled>
                      Subscribe to any tier to unlock one-time purchases
                    </Button>
                    <div className="mt-4 space-y-2">
                      <p className="text-xs text-muted-foreground font-medium">What you get with source code:</p>
                      <div className="space-y-1">
                        {[
                          "Complete Pine Script v5 source code",
                          "Lifetime ownership - no recurring fees",
                          "Full customization rights",
                          "Use on your own TradingView account"
                        ].map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Check className="h-3 w-3 text-emerald-500" />
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Wishlist Button */}
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={toggleWishlist}
                  >
                    <Heart className={`mr-2 h-4 w-4 ${isInWishlist ? 'fill-red-500 text-red-500' : ''}`} />
                    {isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
                  </Button>
                </CardContent>
              </Card>

              {/* Product Info */}
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Platform</span>
                      <span className="font-medium">TradingView</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subscription Access</span>
                      <span className="font-medium">TradingView Invite</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">One-Time Purchase</span>
                      <span className="font-medium">Source Code</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">License</span>
                      <span className="font-medium">Personal Use</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
