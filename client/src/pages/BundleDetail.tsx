import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Loader2, Package, Check, ArrowLeft, ShoppingCart, Share2, Copy } from "lucide-react";
import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";

export default function BundleDetail() {
  const { slug } = useParams();
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const [showShareMenu, setShowShareMenu] = useState(false);
  
  const { data: shareLink } = trpc.referrals.getShareLink.useQuery(
    { bundleSlug: slug },
    { enabled: isAuthenticated }
  );
  const { data: bundle, isLoading } = trpc.bundles.getBySlug.useQuery({ slug: slug! });
  const { data: isOwned } = trpc.bundles.checkOwnership.useQuery(
    { bundleId: bundle?.id || 0 },
    { enabled: isAuthenticated && !!bundle }
  );

  const addToCart = () => {
    if (!bundle) return;

    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    
    // Check if bundle already in cart
    if (cart.some((item: any) => item.type === 'bundle' && item.id === bundle.id)) {
      toast.info("This bundle is already in your cart");
      return;
    }

    cart.push({
      type: 'bundle',
      id: bundle.id,
      name: bundle.name,
      price: parseFloat(bundle.price),
      originalPrice: parseFloat(bundle.originalPrice),
      discountPercentage: bundle.discountPercentage,
      products: bundle.products,
    });

    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
    toast.success("Bundle added to cart!");
    setLocation('/cart');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!bundle) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">Bundle not found</p>
            <Link href="/bundles">
              <Button>Back to Bundles</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const savings = parseFloat(bundle.originalPrice) - parseFloat(bundle.price);

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        <Link href="/bundles">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Bundles
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <div className="flex items-start gap-4 mb-4">
                <div className="bg-primary/10 p-4 rounded-lg">
                  <Package className="w-12 h-12 text-primary" />
                </div>
                <div className="flex-1">
                  <h1 className="text-4xl font-bold mb-2">{bundle.name}</h1>
                  <p className="text-xl text-muted-foreground">{bundle.description}</p>
                </div>
              </div>
            </div>

            {bundle.longDescription && (
              <Card>
                <CardHeader>
                  <CardTitle>About This Bundle</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground whitespace-pre-line">
                    {bundle.longDescription}
                  </p>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Included Algorithms ({bundle.products.length})</CardTitle>
                <CardDescription>
                  All algorithms included in this bundle package
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {bundle.products.map((product: any, index: number) => (
                    <div key={product.id}>
                      {index > 0 && <Separator className="my-4" />}
                      <div className="flex items-start gap-4">
                        <div className="bg-green-100 dark:bg-green-900/20 p-2 rounded-full">
                          <Check className="w-5 h-5 text-green-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="font-semibold text-lg">{product.name}</h3>
                              <p className="text-sm text-muted-foreground">{product.description}</p>
                            </div>
                            <Badge variant="outline">${product.price}</Badge>
                          </div>
                          {product.complexity && (
                            <Badge variant="secondary" className="mt-2">
                              {product.complexity} complexity
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardHeader>
                <Badge variant="default" className="w-fit mb-2">
                  Save {bundle.discountPercentage}%
                </Badge>
                <CardTitle>Bundle Pricing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-4xl font-bold text-primary">
                      ${parseFloat(bundle.price).toFixed(2)}
                    </span>
                  </div>
                  <div className="text-lg text-muted-foreground line-through mb-2">
                    ${parseFloat(bundle.originalPrice).toFixed(2)}
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
                    <p className="text-sm font-medium text-green-700 dark:text-green-400">
                      You save ${savings.toFixed(2)} with this bundle!
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="font-semibold">What's Included:</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>{bundle.products.length} Premium Pine Script Algorithms</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>Instant download access</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>Lifetime access to all algorithms</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>Ready for TradingView</span>
                    </li>
                  </ul>
                </div>

                <Separator />

                {isOwned ? (
                  <div className="space-y-2">
                    <Badge variant="secondary" className="w-full justify-center py-2">
                      ✓ You own this bundle
                    </Badge>
                    <Link href="/orders">
                      <Button variant="outline" className="w-full">
                        View in My Orders
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <Button 
                    className="w-full" 
                    size="lg"
                    onClick={addToCart}
                  >
                    <ShoppingCart className="w-5 h-5 mr-2" />
                    Add to Cart
                  </Button>
                )}

                {/* Share & Referral Section */}
                {isAuthenticated && shareLink && (
                  <div className="pt-4 border-t">
                    <p className="text-sm font-medium mb-2">Share & Earn</p>
                    <p className="text-xs text-muted-foreground mb-3">
                      Share this bundle and earn 10% credit when friends purchase!
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          navigator.clipboard.writeText(shareLink.shareUrl);
                          toast.success("Referral link copied!");
                        }}
                      >
                        <Copy className="w-4 h-4 mr-1" />
                        Copy Link
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          const text = `Check out this ${bundle.name}! Use my code ${shareLink.code} for ${shareLink.discount}% off!`;
                          window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareLink.shareUrl)}`, '_blank');
                        }}
                      >
                        <Share2 className="w-4 h-4 mr-1" />
                        Tweet
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 text-center">
                      Your code: <span className="font-mono font-bold">{shareLink.code}</span>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
