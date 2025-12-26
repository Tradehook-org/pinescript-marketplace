import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Package, Check } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function Bundles() {
  const { data: bundles, isLoading } = trpc.bundles.list.useQuery();

  const addToCart = (bundle: any) => {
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
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Algorithm Bundles</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Save big with our curated algorithm packages. Get multiple trading strategies at a discounted price.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {bundles?.map((bundle) => {
            const savings = parseFloat(bundle.originalPrice) - parseFloat(bundle.price);
            
            return (
              <Card key={bundle.id} className="flex flex-col hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between mb-4">
                    <div className="bg-primary/10 p-3 rounded-lg">
                      <Package className="w-8 h-8 text-primary" />
                    </div>
                    <Badge variant="default" className="text-sm px-3 py-1">
                      Save {bundle.discountPercentage}%
                    </Badge>
                  </div>
                  <CardTitle className="text-2xl">{bundle.name}</CardTitle>
                  <CardDescription className="text-base">{bundle.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="mb-6">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-3xl font-bold text-primary">
                        ${parseFloat(bundle.price).toFixed(2)}
                      </span>
                      <span className="text-lg text-muted-foreground line-through">
                        ${parseFloat(bundle.originalPrice).toFixed(2)}
                      </span>
                    </div>
                    <p className="text-sm text-green-600 font-medium">
                      You save ${savings.toFixed(2)}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm">Includes {bundle.products.length} Algorithms:</h4>
                    <ul className="space-y-2">
                      {bundle.products.map((product: any) => (
                        <li key={product.id} className="flex items-start gap-2 text-sm">
                          <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <div className="font-medium">{product.name}</div>
                            <div className="text-xs text-muted-foreground">
                              ${product.price} value
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-2">
                  <Button 
                    className="w-full" 
                    size="lg"
                    onClick={() => addToCart(bundle)}
                  >
                    Add Bundle to Cart
                  </Button>
                  <Link href={`/bundles/${bundle.slug}`}>
                    <Button variant="outline" className="w-full" size="sm">
                      View Details
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {bundles?.length === 0 && (
          <Card className="max-w-md mx-auto">
            <CardContent className="py-12 text-center">
              <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">No bundles available at the moment.</p>
              <Link href="/products">
                <Button>Browse Individual Algorithms</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
