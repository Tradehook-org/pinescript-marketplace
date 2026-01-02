import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Loader2, Heart, ShoppingCart, Trash2, Star, TrendingUp, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

export default function Wishlist() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { data: wishlistItems, isLoading, refetch } = trpc.wishlist.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const removeMutation = trpc.wishlist.remove.useMutation({
    onSuccess: () => {
      refetch();
      toast.success("Removed from wishlist");
    },
  });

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

  const handleRemove = (productId: number) => {
    removeMutation.mutate({ productId });
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
        <div className="container py-16">
          <Card className="max-w-md mx-auto text-center">
            <CardContent className="pt-8 pb-8">
              <Heart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-2xl font-bold mb-2">Sign In to View Wishlist</h2>
              <p className="text-muted-foreground mb-6">
                Create an account to save your favorite algorithms for later.
              </p>
              <Button onClick={() => window.location.href = getLoginUrl()}>
                Sign In
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Hero Section */}
      <section className="bg-primary text-primary-foreground py-12">
        <div className="container">
          <div className="flex items-center gap-3 mb-2">
            <Heart className="h-8 w-8" />
            <Badge variant="secondary">Your Wishlist</Badge>
          </div>
          <h1 className="text-3xl font-bold">Saved Algorithms</h1>
          <p className="text-primary-foreground/80 mt-2">
            {wishlistItems?.length || 0} items saved for later
          </p>
        </div>
      </section>

      <div className="container py-12">
        {!wishlistItems || wishlistItems.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Heart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-2xl font-bold mb-2">Your Wishlist is Empty</h2>
              <p className="text-muted-foreground mb-6">
                Browse our algorithms and click the heart icon to save items for later.
              </p>
              <Link href="/products">
                <Button>Browse Algorithms</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistItems.map((item) => (
              <Card key={item.id} className="group hover:shadow-lg transition-all duration-300">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl">{item.product.name}</CardTitle>
                      <CardDescription className="mt-1">
                        {item.product.description?.slice(0, 100)}...
                      </CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => handleRemove(item.productId)}
                      disabled={removeMutation.isPending}
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {item.product.complexity && (
                      <Badge variant="outline" className="capitalize">
                        {item.product.complexity} complexity
                      </Badge>
                    )}
                    {item.product.winRate && (
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" />
                        {parseFloat(item.product.winRate).toFixed(1)}% Win Rate
                      </Badge>
                    )}
                  </div>
                  
                  {/* Rating */}
                  {item.product.averageRating && parseFloat(item.product.averageRating) > 0 && (
                    <div className="flex items-center gap-1 mb-4">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      <span className="font-medium">{parseFloat(item.product.averageRating).toFixed(1)}</span>
                      <span className="text-muted-foreground text-sm">
                        ({item.product.reviewCount} reviews)
                      </span>
                    </div>
                  )}

                  <div className="text-2xl font-bold text-primary">
                    ${parseFloat(item.product.price).toFixed(2)}
                  </div>
                </CardContent>
                <CardFooter className="flex gap-2">
                  <Link href={`/products/${item.product.slug}`} className="flex-1">
                    <Button variant="outline" className="w-full">
                      View Details
                    </Button>
                  </Link>
                  <Button 
                    className="flex-1 gap-2"
                    onClick={() => addToCart(item.productId)}
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Add to Cart
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        {wishlistItems && wishlistItems.length > 0 && (
          <Card className="mt-8 bg-muted/50">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-lg">Ready to purchase?</h3>
                  <p className="text-muted-foreground">
                    Add all items to your cart and save with our bulk discounts!
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => {
                      wishlistItems.forEach(item => addToCart(item.productId));
                      toast.success("All items added to cart!");
                    }}
                  >
                    Add All to Cart
                  </Button>
                  <Link href="/pricing">
                    <Button>View Subscription Plans</Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
