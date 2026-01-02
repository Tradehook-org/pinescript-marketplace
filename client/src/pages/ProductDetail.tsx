import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useRoute, Link } from "wouter";
import { Loader2, ArrowLeft, Check, Star, TrendingUp, TrendingDown, BarChart3, DollarSign, Lock, Crown, ExternalLink } from "lucide-react";
import { Streamdown } from "streamdown";
import { toast } from "sonner";
import { useState } from "react";

const TIER_NAMES: Record<string, string> = {
  tier1: 'Pattern-Based',
  tier2: 'Technical Indicator',
  tier3: 'Advanced Scalping',
  tier4: 'Specialty Suite',
};

const TIER_COLORS: Record<string, string> = {
  tier1: 'bg-blue-100 text-blue-800',
  tier2: 'bg-emerald-100 text-emerald-800',
  tier3: 'bg-purple-100 text-purple-800',
  tier4: 'bg-amber-100 text-amber-800',
};

export default function ProductDetail() {
  const [, params] = useRoute("/products/:slug");
  const slug = params?.slug || "";
  const { user, isAuthenticated } = useAuth();
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");

  const { data: product, isLoading } = trpc.products.getBySlug.useQuery({ slug });
  
  // Check subscription access
  const { data: subscription } = trpc.subscriptions.getCurrent.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: canAccessData } = trpc.subscriptions.canAccess.useQuery(
    { productId: product?.id || 0 },
    { enabled: isAuthenticated && !!product }
  );
  
  const { data: canReviewData } = trpc.reviews.canReview.useQuery(
    { productId: product?.id || 0 },
    { enabled: isAuthenticated && !!product }
  );
  const { data: reviews } = trpc.reviews.list.useQuery(
    { productId: product?.id || 0 },
    { enabled: !!product }
  );
  
  const createReviewMutation = trpc.reviews.create.useMutation();
  const utils = trpc.useUtils();

  // Check if user has access via subscription
  const hasAccess = canAccessData?.canAccess;

  const handleSubmitReview = async () => {
    if (!product) return;

    try {
      await createReviewMutation.mutateAsync({
        productId: product.id,
        rating,
        title: reviewTitle || undefined,
        comment: reviewComment || undefined,
      });

      toast.success("Review submitted successfully!");
      setIsReviewDialogOpen(false);
      setReviewTitle("");
      setReviewComment("");
      setRating(5);

      // Refresh reviews and product data
      utils.reviews.list.invalidate({ productId: product.id });
      utils.products.getBySlug.invalidate({ slug });
      utils.reviews.canReview.invalidate({ productId: product.id });
    } catch (error: any) {
      toast.error(error.message || "Failed to submit review");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Product not found</h2>
          <Link href="/products">
            <Button variant="link">Back to products</Button>
          </Link>
        </div>
      </div>
    );
  }

  const productTier = product.subscriptionTier || 'tier1';

  // Calculate average rating and review count for SEO
  const avgRating = reviews && reviews.length > 0 
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length 
    : undefined;
  const reviewCount = reviews?.length || 0;

  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title={product.name}
        description={product.description.substring(0, 160)}
        url={`/products/${product.slug}`}
        type="product"
        image={product.imageUrl || undefined}
        keywords={`${product.name}, ${product.tradingStyle || 'trading'} algorithm, Pine Script, TradingView indicator, ${product.category || 'trading strategy'}`}
        product={{
          name: product.name,
          description: product.description,
          price: parseFloat(product.price) || 0,
          currency: 'USD',
          image: product.imageUrl || undefined,
          rating: avgRating,
          reviewCount: reviewCount,
          availability: 'InStock',
          sku: product.slug,
          category: product.tradingStyle || 'Trading Algorithm',
          tradingStyle: product.tradingStyle || undefined,
          complexity: product.complexity || undefined,
          winRate: product.winRate ? parseFloat(product.winRate) : undefined,
          profitFactor: product.profitFactor ? parseFloat(product.profitFactor) : undefined,
        }}
      />
      <div className="container py-8">
        <Link href="/products">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Products
          </Button>
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Badge variant={product.complexity === "low" ? "secondary" : product.complexity === "high" ? "destructive" : "default"}>
                  {product.complexity}
                </Badge>
                <Badge variant="outline">{product.category}</Badge>
                <Badge className={TIER_COLORS[productTier]}>
                  {TIER_NAMES[productTier]}
                </Badge>
                {product.reviewCount > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">{parseFloat(product.averageRating || "0").toFixed(1)}</span>
                    <span className="text-muted-foreground">({product.reviewCount} reviews)</span>
                  </div>
                )}
              </div>
              <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
              <p className="text-xl text-muted-foreground">{product.description}</p>
            </div>

            {/* TradingView Chart Screenshot */}
            {product.imageUrl && (
              <Card className="overflow-hidden">
                <CardHeader>
                  <CardTitle>TradingView Preview</CardTitle>
                  <CardDescription>See this algorithm in action on real charts</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <img 
                    src={product.imageUrl} 
                    alt={`${product.name} TradingView chart`}
                    className="w-full h-auto"
                  />
                </CardContent>
              </Card>
            )}

            {/* Performance Metrics */}
            {product.winRate && (
              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                  <CardDescription>Historical backtesting results</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="flex flex-col items-center p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                      <TrendingUp className="h-8 w-8 text-green-600 mb-2" />
                      <div className="text-2xl font-bold">{parseFloat(product.winRate).toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">Win Rate</div>
                    </div>
                    <div className="flex flex-col items-center p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                      <BarChart3 className="h-8 w-8 text-blue-600 mb-2" />
                      <div className="text-2xl font-bold">{parseFloat(product.profitFactor || "0").toFixed(2)}</div>
                      <div className="text-sm text-muted-foreground">Profit Factor</div>
                    </div>
                    <div className="flex flex-col items-center p-4 bg-red-50 dark:bg-red-950 rounded-lg">
                      <TrendingDown className="h-8 w-8 text-red-600 mb-2" />
                      <div className="text-2xl font-bold">{parseFloat(product.maxDrawdown || "0").toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">Max Drawdown</div>
                    </div>
                    <div className="flex flex-col items-center p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                      <DollarSign className="h-8 w-8 text-green-600 mb-2" />
                      <div className="text-2xl font-bold">${parseFloat(product.avgTrade || "0").toFixed(0)}</div>
                      <div className="text-sm text-muted-foreground">Avg Trade</div>
                    </div>
                  </div>
                  {product.totalTrades && (
                    <div className="mt-4 text-center text-sm text-muted-foreground">
                      Based on {product.totalTrades} trades
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            <Separator />

            <div className="prose prose-slate max-w-none dark:prose-invert">
              <h2 className="text-2xl font-bold mb-4">About This Algorithm</h2>
              <div className="text-foreground/90 leading-relaxed [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-5 [&_h3]:mb-2 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_li]:mb-1 [&_strong]:font-semibold">
                <Streamdown>{product.longDescription || ''}</Streamdown>
              </div>
            </div>

            <Separator />

            {/* Reviews Section */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Customer Reviews</h2>
                {canReviewData?.canReview && (
                  <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
                    <DialogTrigger asChild>
                      <Button>Write a Review</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Write a Review</DialogTitle>
                        <DialogDescription>
                          Share your experience with {product.name}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Rating</Label>
                          <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                onClick={() => setRating(star)}
                                className="focus:outline-none"
                              >
                                <Star
                                  className={`h-8 w-8 ${
                                    star <= rating
                                      ? "fill-yellow-400 text-yellow-400"
                                      : "text-gray-300"
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="review-title">Title (optional)</Label>
                          <Input
                            id="review-title"
                            value={reviewTitle}
                            onChange={(e) => setReviewTitle(e.target.value)}
                            placeholder="Summarize your experience"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="review-comment">Comment (optional)</Label>
                          <Textarea
                            id="review-comment"
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            placeholder="Share more details about your experience..."
                            rows={4}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          onClick={handleSubmitReview}
                          disabled={createReviewMutation.isPending}
                        >
                          {createReviewMutation.isPending ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Submitting...
                            </>
                          ) : (
                            "Submit Review"
                          )}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
              </div>

              {reviews && reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <Card key={review.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <div className="flex">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`h-4 w-4 ${
                                      star <= review.rating
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-gray-300"
                                    }`}
                                  />
                                ))}
                              </div>
                              {review.isVerifiedPurchase && (
                                <Badge variant="secondary" className="text-xs">
                                  Verified Subscriber
                                </Badge>
                              )}
                            </div>
                            {review.title && (
                              <CardTitle className="text-lg">{review.title}</CardTitle>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">by {review.userName}</p>
                      </CardHeader>
                      {review.comment && (
                        <CardContent>
                          <p className="text-foreground/90">{review.comment}</p>
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No reviews yet. Be the first to review this algorithm!
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={TIER_COLORS[productTier]}>
                    <Crown className="h-3 w-3 mr-1" />
                    {TIER_NAMES[productTier]}
                  </Badge>
                </div>
                <CardTitle className="text-2xl">
                  {hasAccess ? (
                    <span className="text-green-600">Access Granted</span>
                  ) : (
                    <span>Requires {TIER_NAMES[productTier]} Plan</span>
                  )}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {hasAccess 
                    ? "You have access to this algorithm on TradingView" 
                    : `Subscribe to ${TIER_NAMES[productTier]} or higher to access`}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Subscription Access Section */}
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                    <h4 className="font-semibold text-blue-800 dark:text-blue-200 flex items-center gap-2 mb-2">
                      <Crown className="w-4 h-4" />
                      Subscription Access
                    </h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
                      Get access to this indicator/strategy on TradingView through our invite-only system. Your TradingView account will be granted access.
                    </p>
                    {hasAccess ? (
                      <div className="flex items-center gap-2 text-green-600 bg-green-100 dark:bg-green-900 p-2 rounded">
                        <Check className="w-4 h-4" />
                        <span className="text-sm font-medium">Included in your subscription</span>
                      </div>
                    ) : (
                      <Link href="/pricing" className="block">
                        <Button className="w-full" size="sm">
                          {subscription ? "Upgrade Plan" : "View Plans"}
                        </Button>
                      </Link>
                    )}
                  </div>

                  {hasAccess && (
                    <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg space-y-3">
                      <h4 className="font-semibold text-green-800 dark:text-green-200">How to Access</h4>
                      <p className="text-sm text-green-700 dark:text-green-300">
                        This algorithm has been granted to your TradingView account. Open TradingView and search for "{product.name}" in your indicators.
                      </p>
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => window.open('https://www.tradingview.com/chart/', '_blank')}
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Open TradingView
                      </Button>
                    </div>
                  )}
                </div>

                <Separator />

                {/* One-Time Purchase Section */}
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950 dark:to-orange-950 p-4 rounded-lg border border-amber-200 dark:border-amber-800">
                    <h4 className="font-semibold text-amber-800 dark:text-amber-200 flex items-center gap-2 mb-2">
                      <DollarSign className="w-4 h-4" />
                      One-Time Purchase
                    </h4>
                    <p className="text-sm text-amber-700 dark:text-amber-300 mb-3">
                      Own the complete Pine Script source code forever. Modify, customize, and use it on your own TradingView account.
                    </p>
                    <div className="text-2xl font-bold text-amber-900 dark:text-amber-100 mb-3">
                      ${parseFloat(product.price).toLocaleString()}
                    </div>
                    {subscription ? (
                      <Button 
                        className="w-full bg-amber-600 hover:bg-amber-700" 
                        size="sm"
                        onClick={() => {
                          const cart = JSON.parse(localStorage.getItem("cart") || "[]");
                          if (!cart.includes(product.id)) {
                            cart.push(product.id);
                            localStorage.setItem("cart", JSON.stringify(cart));
                            window.dispatchEvent(new Event('cartUpdated'));
                            toast.success("Added to cart!");
                          } else {
                            toast.info("Already in cart");
                          }
                        }}
                      >
                        Buy Source Code
                      </Button>
                    ) : (
                      <div className="text-xs text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900 p-2 rounded">
                        <Lock className="w-3 h-3 inline mr-1" />
                        Subscribe to any tier to unlock one-time purchases
                      </div>
                    )}
                  </div>
                  
                  <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-lg text-xs space-y-2">
                    <p className="font-medium text-slate-700 dark:text-slate-300">What you get with source code:</p>
                    <ul className="text-slate-600 dark:text-slate-400 space-y-1">
                      <li className="flex items-start gap-1">
                        <Check className="w-3 h-3 mt-0.5 text-green-500 flex-shrink-0" />
                        Complete Pine Script v5 source code
                      </li>
                      <li className="flex items-start gap-1">
                        <Check className="w-3 h-3 mt-0.5 text-green-500 flex-shrink-0" />
                        Lifetime ownership - no recurring fees
                      </li>
                      <li className="flex items-start gap-1">
                        <Check className="w-3 h-3 mt-0.5 text-green-500 flex-shrink-0" />
                        Full customization rights
                      </li>
                      <li className="flex items-start gap-1">
                        <Check className="w-3 h-3 mt-0.5 text-green-500 flex-shrink-0" />
                        Use on your own TradingView account
                      </li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Platform</span>
                    <span className="font-medium">TradingView</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Subscription Access</span>
                    <span className="font-medium">TradingView Invite</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">One-Time Purchase</span>
                    <span className="font-medium">Source Code</span>
                  </div>
                  <div className="flex items-center justify-between">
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
  );
}
