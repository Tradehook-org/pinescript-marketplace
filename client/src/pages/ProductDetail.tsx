import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useRoute, Link } from "wouter";
import { Loader2, ArrowLeft, Download, ShoppingCart, Check } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function ProductDetail() {
  const [, params] = useRoute("/products/:slug");
  const slug = params?.slug || "";
  const { user, isAuthenticated } = useAuth();
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const { data: product, isLoading } = trpc.products.getBySlug.useQuery({ slug });
  const { data: isOwned } = trpc.products.checkOwnership.useQuery(
    { productId: product?.id || 0 },
    { enabled: isAuthenticated && !!product }
  );
  const downloadMutation = trpc.products.downloadFile.useMutation();

  const handleDownload = async () => {
    if (!product) return;
    
    try {
      const result = await downloadMutation.mutateAsync({ productId: product.id });
      
      // Create a temporary link and trigger download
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
    
    // Get existing cart from localStorage
    const existingCart = JSON.parse(localStorage.getItem('cart') || '[]');
    
    // Check if product already in cart
    if (existingCart.some((item: any) => item.id === product.id)) {
      toast.info("This product is already in your cart");
      setIsAddingToCart(false);
      return;
    }
    
    // Add product to cart
    const updatedCart = [...existingCart, {
      id: product.id,
      name: product.name,
      price: product.price,
      slug: product.slug,
    }];
    
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    toast.success("Added to cart!");
    setIsAddingToCart(false);
    
    // Dispatch custom event to update cart count
    window.dispatchEvent(new Event('cartUpdated'));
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
          <div className="lg:col-span-2">
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-4">
                <Badge variant={product.complexity === "low" ? "secondary" : product.complexity === "high" ? "destructive" : "default"}>
                  {product.complexity}
                </Badge>
                <Badge variant="outline">{product.category}</Badge>
              </div>
              <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
              <p className="text-xl text-muted-foreground">{product.description}</p>
            </div>

            <Separator className="my-8" />

            <div className="prose prose-slate max-w-none">
              <h2 className="text-2xl font-bold mb-4">About This Algorithm</h2>
              <div className="whitespace-pre-line text-foreground/90 leading-relaxed">
                {product.longDescription}
              </div>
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
