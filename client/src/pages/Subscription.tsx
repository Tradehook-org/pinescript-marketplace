import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { 
  Check, 
  Crown, 
  Calendar, 
  CreditCard, 
  Download, 
  ExternalLink, 
  Loader2, 
  AlertCircle,
  Zap,
  TrendingUp,
  BarChart3
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const tierIcons: Record<string, React.ReactNode> = {
  tier1: <Zap className="h-6 w-6" />,
  tier2: <TrendingUp className="h-6 w-6" />,
  tier3: <BarChart3 className="h-6 w-6" />,
  tier4: <Crown className="h-6 w-6" />,
};

const tierColors: Record<string, string> = {
  tier1: "from-blue-500 to-blue-600",
  tier2: "from-emerald-500 to-emerald-600",
  tier3: "from-purple-500 to-purple-600",
  tier4: "from-amber-500 to-amber-600",
};

export default function Subscription() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  const { data: subscription, isLoading: subLoading, refetch } = trpc.subscriptions.getCurrent.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: accessibleProducts, isLoading: productsLoading } = trpc.subscriptions.getAccessibleProducts.useQuery(undefined, {
    enabled: isAuthenticated && !!subscription,
  });

  const { data: tierInfo } = trpc.subscriptions.getTierInfo.useQuery();

  const getPortalLink = trpc.subscriptions.getPortalLink.useQuery(undefined, {
    enabled: false,
  });

  const cancelSubscription = trpc.subscriptions.cancel.useMutation({
    onSuccess: () => {
      toast.success("Subscription cancelled. You'll have access until the end of your billing period.");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleManageBilling = async () => {
    try {
      const result = await getPortalLink.refetch();
      if (result.data?.url) {
        window.open(result.data.url, '_blank');
      }
    } catch (error) {
      toast.error("Failed to open billing portal");
    }
  };

  if (authLoading || subLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>Please sign in to manage your subscription.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <a href={getLoginUrl()}>Sign In</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white py-12">
        <div className="container max-w-2xl">
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                <AlertCircle className="h-8 w-8 text-slate-400" />
              </div>
              <CardTitle>No Active Subscription</CardTitle>
              <CardDescription>
                Subscribe to access our professional Pine Script algorithms
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button asChild size="lg">
                <Link href="/pricing">View Subscription Plans</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const tierNum = parseInt(subscription.tier.replace('tier', ''));
  const daysRemaining = subscription.currentPeriodEnd 
    ? Math.ceil((new Date(subscription.currentPeriodEnd).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : 0;
  const totalDays = subscription.billingCycle === 'yearly' ? 365 : 30;
  const progressPercent = Math.max(0, Math.min(100, ((totalDays - daysRemaining) / totalDays) * 100));

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white py-12">
      <div className="container max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">My Subscription</h1>

        {/* Current Plan Card */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${tierColors[subscription.tier]} flex items-center justify-center text-white`}>
                  {tierIcons[subscription.tier]}
                </div>
                <div>
                  <CardTitle className="text-2xl">{subscription.plan.name}</CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-1">
                    <Badge variant={subscription.status === 'active' ? 'default' : 'destructive'}>
                      {subscription.status === 'active' ? 'Active' : subscription.status}
                    </Badge>
                    <span className="text-slate-500">•</span>
                    <span className="capitalize">{subscription.billingCycle} billing</span>
                  </CardDescription>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">
                  ${subscription.billingCycle === 'yearly' 
                    ? subscription.plan.yearlyPrice.toFixed(2) 
                    : subscription.plan.monthlyPrice.toFixed(2)}
                </div>
                <div className="text-sm text-slate-500">
                  per {subscription.billingCycle === 'yearly' ? 'year' : 'month'}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Billing Period Progress */}
            <div className="mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-600">Current billing period</span>
                <span className="font-medium">{daysRemaining} days remaining</span>
              </div>
              <Progress value={progressPercent} className="h-2" />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>
                  {subscription.currentPeriodStart && format(new Date(subscription.currentPeriodStart), 'MMM d, yyyy')}
                </span>
                <span>
                  {subscription.currentPeriodEnd && format(new Date(subscription.currentPeriodEnd), 'MMM d, yyyy')}
                </span>
              </div>
            </div>

            {subscription.cancelAtPeriodEnd && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-2 text-amber-800">
                  <AlertCircle className="h-5 w-5" />
                  <span className="font-medium">Subscription ending</span>
                </div>
                <p className="text-sm text-amber-700 mt-1">
                  Your subscription will end on {subscription.currentPeriodEnd && format(new Date(subscription.currentPeriodEnd), 'MMMM d, yyyy')}.
                  You'll lose access to your algorithms after this date.
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" onClick={handleManageBilling} disabled={getPortalLink.isFetching}>
                {getPortalLink.isFetching ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <CreditCard className="mr-2 h-4 w-4" />
                )}
                Manage Billing
              </Button>
              
              {tierNum < 4 && (
                <Button asChild>
                  <Link href="/pricing">
                    <TrendingUp className="mr-2 h-4 w-4" />
                    Upgrade Plan
                  </Link>
                </Button>
              )}

              {!subscription.cancelAtPeriodEnd && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                      Cancel Subscription
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Cancel Subscription?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Your subscription will remain active until {subscription.currentPeriodEnd && format(new Date(subscription.currentPeriodEnd), 'MMMM d, yyyy')}.
                        After that, you'll lose access to all algorithms in your plan.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep Subscription</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => cancelSubscription.mutate({ immediately: false })}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        {cancelSubscription.isPending ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : null}
                        Cancel at Period End
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Accessible Algorithms */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Your Algorithms
            </CardTitle>
            <CardDescription>
              {accessibleProducts?.length || 0} algorithms included in your {subscription.plan.name} plan
            </CardDescription>
          </CardHeader>
          <CardContent>
            {productsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {accessibleProducts?.map((product) => (
                  <div 
                    key={product.id} 
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-white border flex items-center justify-center">
                        <Check className="h-5 w-5 text-green-500" />
                      </div>
                      <div>
                        <div className="font-medium">{product.name}</div>
                        <div className="text-xs text-slate-500 capitalize">
                          {product.subscriptionTier?.replace('tier', 'Tier ')}
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/products/${product.slug}`}>
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
