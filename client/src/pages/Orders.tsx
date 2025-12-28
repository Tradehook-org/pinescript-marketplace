import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Link } from "wouter";
import { Loader2, ShoppingBag, ArrowLeft, ExternalLink, Crown, Check } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Orders() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { data: subscription } = trpc.subscriptions.getCurrent.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: accessibleProducts, isLoading: productsLoading } = trpc.subscriptions.getAccessibleProducts.useQuery(undefined, {
    enabled: isAuthenticated,
  });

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
          <h2 className="text-2xl font-bold mb-4">Please log in to view your algorithms</h2>
          <Button onClick={() => window.location.href = getLoginUrl()}>
            Log In
          </Button>
        </div>
      </div>
    );
  }

  if (productsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const TIER_NAMES: Record<string, string> = {
    tier1: 'Pattern-Based',
    tier2: 'Technical Indicator',
    tier3: 'Advanced Scalping',
    tier4: 'Specialty Suite',
  };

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
            <h1 className="text-3xl font-bold mb-2">My Algorithms</h1>
            <p className="text-muted-foreground">
              Access your Pine Script algorithms on TradingView
            </p>
          </div>

          {/* Subscription Status */}
          {subscription ? (
            <Card className="mb-6 border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Crown className="w-6 h-6 text-green-600" />
                    <div>
                      <p className="font-semibold text-green-800 dark:text-green-200">
                        {subscription.plan.name} Plan Active
                      </p>
                      <p className="text-sm text-green-700 dark:text-green-300">
                        {subscription.billingCycle === 'yearly' ? 'Annual' : 'Monthly'} subscription
                        {subscription.currentPeriodEnd && ` • Renews ${new Date(subscription.currentPeriodEnd).toLocaleDateString()}`}
                      </p>
                    </div>
                  </div>
                  <Link href="/subscription">
                    <Button variant="outline" size="sm">
                      Manage Plan
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="mb-6 border-amber-200 bg-amber-50 dark:bg-amber-950 dark:border-amber-800">
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-amber-800 dark:text-amber-200">
                      No Active Subscription
                    </p>
                    <p className="text-sm text-amber-700 dark:text-amber-300">
                      Subscribe to access our Pine Script algorithms
                    </p>
                  </div>
                  <Link href="/pricing">
                    <Button>
                      <Crown className="w-4 h-4 mr-2" />
                      View Plans
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* How to Access */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">How to Access Your Algorithms</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">1</div>
                <p className="text-sm text-muted-foreground">Make sure your TradingView username is set in your profile</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">2</div>
                <p className="text-sm text-muted-foreground">Open TradingView and go to your chart</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">3</div>
                <p className="text-sm text-muted-foreground">Click "Indicators" and search for the algorithm name</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">4</div>
                <p className="text-sm text-muted-foreground">The indicator will appear in your "Invite-only scripts" section</p>
              </div>
              <Separator className="my-4" />
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => window.open('https://www.tradingview.com/chart/', '_blank')}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Open TradingView
              </Button>
            </CardContent>
          </Card>

          {/* Accessible Algorithms */}
          {!accessibleProducts || accessibleProducts.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h2 className="text-2xl font-bold mb-2">No algorithms available</h2>
                <p className="text-muted-foreground mb-6">
                  Subscribe to a plan to access our Pine Script algorithms
                </p>
                <Link href="/pricing">
                  <Button>View Subscription Plans</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold mb-4">
                Your Accessible Algorithms ({accessibleProducts.length})
              </h2>
              {accessibleProducts.map((product) => (
                <Card key={product.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <Check className="w-5 h-5 text-green-600" />
                        <div>
                          <CardTitle className="text-lg">
                            {product.name}
                          </CardTitle>
                          <p className="text-sm text-muted-foreground">
                            {TIER_NAMES[product.subscriptionTier || 'tier1']} Tier
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary">
                        {product.category || 'Algorithm'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      {product.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-muted-foreground">
                        Search for "{product.name}" in TradingView indicators
                      </p>
                      <Link href={`/products/${product.slug}`}>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </Link>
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
