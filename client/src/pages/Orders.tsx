import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Link } from "wouter";
import { Loader2, Download, ShoppingBag, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

export default function Orders() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { data: purchases, isLoading: purchasesLoading } = trpc.orders.myPurchases.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const downloadMutation = trpc.products.downloadFile.useMutation();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Please log in to view your orders</h2>
          <Button onClick={() => window.location.href = getLoginUrl()}>
            Log In
          </Button>
        </div>
      </div>
    );
  }

  const handleDownload = async (productId: number, productName: string) => {
    try {
      const result = await downloadMutation.mutateAsync({ productId });
      
      // Create a temporary link and trigger download
      const link = document.createElement('a');
      link.href = result.downloadUrl;
      link.download = result.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success(`Downloading ${productName}...`);
    } catch (error: any) {
      toast.error(error.message || "Failed to download file");
    }
  };

  if (purchasesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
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

        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">My Purchases</h1>
            <p className="text-muted-foreground">
              Download your purchased Pine Script algorithms anytime
            </p>
          </div>

          {!purchases || purchases.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h2 className="text-2xl font-bold mb-2">No purchases yet</h2>
                <p className="text-muted-foreground mb-6">
                  Browse our collection to find the perfect algorithm for your trading strategy
                </p>
                <Link href="/products">
                  <Button>Browse Products</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {purchases.map((purchase) => (
                <Card key={purchase.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-xl mb-2">
                          {purchase.product?.name || 'Unknown Product'}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          Purchased on {new Date(purchase.purchasedAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                      <Badge variant="secondary">
                        {purchase.product?.category || 'Algorithm'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      {purchase.product?.description}
                    </p>
                    <Separator className="my-4" />
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">
                          {purchase.product?.fileName}
                        </span>
                      </div>
                      <Button
                        onClick={() => handleDownload(purchase.productId, purchase.product?.name || 'file')}
                        disabled={downloadMutation.isPending}
                      >
                        {downloadMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Downloading...
                          </>
                        ) : (
                          <>
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
