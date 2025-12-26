import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useRoute, Link } from "wouter";
import { Loader2, ArrowLeft, Download, ShoppingCart, Check, Star, TrendingUp, TrendingDown, BarChart3, DollarSign } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function ProductDetail() {
  const [, params] = useRoute("/products/:slug");
  const slug = params?.slug || "";
  const { user, isAuthenticated } = useAuth();
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");

  const { data: product, isLoading } = trpc.products.getBySlug.useQuery({ slug });
  const { data: isOwned } = trpc.products.checkOwnership.useQuery(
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
  
  const downloadMutation = trpc.products.downloadFile.useMutation();
  const createReviewMutation = trpc.reviews.create.useMutation();
  const utils = trpc.useUtils();

  const handleDownload = async () => {
    if (!product) return;
    
    try {
      const result = await downloadMutation.mutateAsync({ productId: product.id });
      
      const link = document.createElement('a');
      link.href = result.downloadUrl;
      link.download = result.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success("Download started!");
    } catch (error: any) {
      toast.error(error.message || "Failed to download file");
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    
    setIsAddingToCart(true);
    
    const existingCart = JSON.parse(localStorage.getItem('cart') || '[]');
    
    if (existingCart.some((item: any) => item.id === product.id)) {
      toast.info("This product is already in your cart");
      setIsAddingToCart(false);
      return;
    }
    
    const updatedCart = [...existingCart, {
      id: product.id,
      name: product.name,
      price: product.price,
      slug: product.slug,
    }];
    
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    toast.success("Added to cart!");
    setIsAddingToCart(false);
    
    window.dispatchEvent(new Event('cartUpdated'));
  };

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

  return (
    <div className="min-h-screen bg-background">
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

            <div className="prose prose-slate max-w-none">
              <h2 className="text-2xl font-bold mb-4">About This Algorithm</h2>
              <div className="whitespace-pre-line text-foreground/90 leading-relaxed">
                {product.longDescription}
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
                            placeholder="Sum up your experience"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="review-comment">Comment (optional)</Label>
                          <Textarea
                            id="review-comment"
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            placeholder="Share your thoughts about this algorithm"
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
                                  Verified Purchase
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
                <CardTitle className="text-3xl">${product.price}</CardTitle>
                <p className="text-sm text-muted-foreground">One-time purchase</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {isOwned ? (
                  <>
                    <div className="flex items-center gap-2 text-green-600 bg-green-50 dark:bg-green-950 p-3 rounded-lg">
                      <Check className="w-5 h-5" />
                      <span className="font-medium">You own this product</span>
                    </div>
                    <Button 
                      onClick={handleDownload} 
                      className="w-full" 
                      size="lg"
                      disabled={downloadMutation.isPending}
                    >
                      {downloadMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Preparing Download...
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4 mr-2" />
                          Download File
                        </>
                      )}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button 
                      onClick={handleAddToCart} 
                      className="w-full" 
                      size="lg"
                      disabled={isAddingToCart}
                    >
                      {isAddingToCart ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Adding...
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-4 h-4 mr-2" />
                          Add to Cart
                        </>
                      )}
                    </Button>
                    <Link href="/cart" className="block">
                      <Button variant="outline" className="w-full" size="lg">
                        View Cart
                      </Button>
                    </Link>
                  </>
                )}

                <Separator />

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Format</span>
                    <span className="font-medium">Pine Script (.pine)</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Platform</span>
                    <span className="font-medium">TradingView</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Delivery</span>
                    <span className="font-medium">Instant Download</span>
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
