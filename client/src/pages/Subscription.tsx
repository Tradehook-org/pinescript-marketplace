import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { useState } from "react";
import { 
  Check, 
  Crown, 
  CreditCard, 
  ExternalLink, 
  Loader2, 
  AlertCircle,
  Zap,
  TrendingUp,
  BarChart3,
  ArrowRight,
  ArrowDown,
  RefreshCw,
  Sparkles,
  User,
  AlertTriangle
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

const tierNames: Record<string, string> = {
  tier1: "Pattern-Based",
  tier2: "Technical Indicator",
  tier3: "Advanced Scalping",
  tier4: "Specialty Suite",
};

const tierPrices: Record<string, { monthly: number; yearly: number }> = {
  tier1: { monthly: 29.99, yearly: 299 },
  tier2: { monthly: 59.99, yearly: 599 },
  tier3: { monthly: 99.99, yearly: 999 },
  tier4: { monthly: 149.99, yearly: 1499 },
};

const tierAlgorithmCounts: Record<string, number> = {
  tier1: 5,
  tier2: 9,
  tier3: 9,
  tier4: 28,
};

export default function Subscription() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [showChangePlanDialog, setShowChangePlanDialog] = useState(false);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [selectedBillingCycle, setSelectedBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [isPreviewingChange, setIsPreviewingChange] = useState(false);
  const [previewData, setPreviewData] = useState<{
    prorationAmount: number;
    newPrice: number;
    currentPrice: number;
    isUpgrade: boolean;
  } | null>(null);

  const { data: subscription, isLoading: subLoading, refetch } = trpc.subscriptions.getCurrent.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: accessibleProducts, isLoading: productsLoading } = trpc.subscriptions.getAccessibleProducts.useQuery(undefined, {
    enabled: isAuthenticated && !!subscription,
  });

  const { data: plans } = trpc.subscriptions.getPlans.useQuery();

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

  const changeTier = trpc.subscriptions.changeTier.useMutation({
    onSuccess: () => {
      toast.success("Subscription updated successfully!");
      setShowChangePlanDialog(false);
      setSelectedTier(null);
      setPreviewData(null);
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

  const handlePreviewChange = async (tier: string) => {
    if (!subscription) return;
    setSelectedTier(tier);
    setIsPreviewingChange(true);
    
    try {
      // Calculate preview locally since we have the pricing info
      const currentTierNum = parseInt(subscription.tier.replace('tier', ''));
      const newTierNum = parseInt(tier.replace('tier', ''));
      const currentPrice = selectedBillingCycle === 'yearly' 
        ? tierPrices[subscription.tier].yearly 
        : tierPrices[subscription.tier].monthly;
      const newPrice = selectedBillingCycle === 'yearly' 
        ? tierPrices[tier].yearly 
        : tierPrices[tier].monthly;
      
      // Calculate prorated amount based on remaining time
      const now = new Date();
      const periodEnd = subscription.currentPeriodEnd ? new Date(subscription.currentPeriodEnd) : now;
      const periodStart = subscription.currentPeriodStart ? new Date(subscription.currentPeriodStart) : now;
      const totalPeriod = periodEnd.getTime() - periodStart.getTime();
      const remainingPeriod = Math.max(0, periodEnd.getTime() - now.getTime());
      const remainingRatio = totalPeriod > 0 ? remainingPeriod / totalPeriod : 0;
      
      const currentCredit = currentPrice * remainingRatio;
      const newCharge = newPrice * remainingRatio;
      const prorationAmount = Math.max(0, newCharge - currentCredit);
      
      setPreviewData({
        prorationAmount,
        newPrice,
        currentPrice,
        isUpgrade: newTierNum > currentTierNum,
      });
    } catch (error) {
      toast.error("Failed to preview changes");
    } finally {
      setIsPreviewingChange(false);
    }
  };

  const handleConfirmChange = () => {
    if (!selectedTier) return;
    changeTier.mutate({
      newTier: selectedTier as 'tier1' | 'tier2' | 'tier3' | 'tier4',
      billingCycle: selectedBillingCycle,
    });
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

  const availableTiers = ['tier1', 'tier2', 'tier3', 'tier4'].filter(t => t !== subscription.tier);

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
              
              <Button onClick={() => {
                setSelectedBillingCycle(subscription.billingCycle as 'monthly' | 'yearly');
                setShowChangePlanDialog(true);
              }}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Change Plan
              </Button>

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

        {/* Change Plan Dialog */}
        <Dialog open={showChangePlanDialog} onOpenChange={setShowChangePlanDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Change Your Plan
              </DialogTitle>
              <DialogDescription>
                Select a new plan. Changes take effect immediately with prorated billing.
              </DialogDescription>
            </DialogHeader>

            <Tabs defaultValue={selectedBillingCycle} onValueChange={(v) => {
              setSelectedBillingCycle(v as 'monthly' | 'yearly');
              setSelectedTier(null);
              setPreviewData(null);
            }}>
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="monthly">Monthly</TabsTrigger>
                <TabsTrigger value="yearly">
                  Yearly <Badge variant="secondary" className="ml-2 text-xs">Save 17%</Badge>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="monthly" className="space-y-3">
                {availableTiers.map((tier) => {
                  const isUpgrade = parseInt(tier.replace('tier', '')) > tierNum;
                  return (
                    <div
                      key={tier}
                      onClick={() => handlePreviewChange(tier)}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedTier === tier 
                          ? 'border-primary bg-primary/5 ring-2 ring-primary' 
                          : 'hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${tierColors[tier]} flex items-center justify-center text-white`}>
                            {tierIcons[tier]}
                          </div>
                          <div>
                            <div className="font-medium flex items-center gap-2">
                              {tierNames[tier]}
                              {isUpgrade ? (
                                <Badge className="bg-green-100 text-green-700">
                                  <ArrowRight className="h-3 w-3 mr-1" />
                                  Upgrade
                                </Badge>
                              ) : (
                                <Badge variant="secondary">
                                  <ArrowDown className="h-3 w-3 mr-1" />
                                  Downgrade
                                </Badge>
                              )}
                            </div>
                            <div className="text-sm text-slate-500">
                              {tierAlgorithmCounts[tier]} algorithms included
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">${tierPrices[tier].monthly}/mo</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </TabsContent>

              <TabsContent value="yearly" className="space-y-3">
                {availableTiers.map((tier) => {
                  const isUpgrade = parseInt(tier.replace('tier', '')) > tierNum;
                  return (
                    <div
                      key={tier}
                      onClick={() => handlePreviewChange(tier)}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedTier === tier 
                          ? 'border-primary bg-primary/5 ring-2 ring-primary' 
                          : 'hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${tierColors[tier]} flex items-center justify-center text-white`}>
                            {tierIcons[tier]}
                          </div>
                          <div>
                            <div className="font-medium flex items-center gap-2">
                              {tierNames[tier]}
                              {isUpgrade ? (
                                <Badge className="bg-green-100 text-green-700">
                                  <ArrowRight className="h-3 w-3 mr-1" />
                                  Upgrade
                                </Badge>
                              ) : (
                                <Badge variant="secondary">
                                  <ArrowDown className="h-3 w-3 mr-1" />
                                  Downgrade
                                </Badge>
                              )}
                            </div>
                            <div className="text-sm text-slate-500">
                              {tierAlgorithmCounts[tier]} algorithms included
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">${tierPrices[tier].yearly}/yr</div>
                          <div className="text-xs text-green-600">
                            Save ${((tierPrices[tier].monthly * 12) - tierPrices[tier].yearly).toFixed(0)}/yr
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </TabsContent>
            </Tabs>

            {/* Proration Preview */}
            {selectedTier && previewData && (
              <div className="mt-4 p-4 bg-slate-50 rounded-lg border">
                <h4 className="font-medium mb-3">Billing Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Current plan</span>
                    <span>{tierNames[subscription.tier]} - ${subscription.billingCycle === 'yearly' ? subscription.plan.yearlyPrice : subscription.plan.monthlyPrice}/{subscription.billingCycle === 'yearly' ? 'yr' : 'mo'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">New plan</span>
                    <span>{tierNames[selectedTier]} - ${selectedBillingCycle === 'yearly' ? tierPrices[selectedTier].yearly : tierPrices[selectedTier].monthly}/{selectedBillingCycle === 'yearly' ? 'yr' : 'mo'}</span>
                  </div>
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between font-medium">
                      <span>{previewData.isUpgrade ? 'Amount due today' : 'Credit applied'}</span>
                      <span className={previewData.isUpgrade ? 'text-amber-600' : 'text-green-600'}>
                        {previewData.isUpgrade ? '+' : '-'}${previewData.prorationAmount.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {previewData.isUpgrade 
                        ? 'Prorated charge for the remaining billing period'
                        : 'Credit will be applied to your next billing cycle'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setShowChangePlanDialog(false);
                setSelectedTier(null);
                setPreviewData(null);
              }}>
                Cancel
              </Button>
              <Button 
                onClick={handleConfirmChange}
                disabled={!selectedTier || changeTier.isPending}
              >
                {changeTier.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                {previewData?.isUpgrade ? 'Upgrade Now' : 'Change Plan'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* TradingView Username Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              TradingView Access
            </CardTitle>
            <CardDescription>
              Your TradingView username is required to receive access to your subscribed algorithms
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
                <div>
                  <p className="text-sm text-amber-800 dark:text-amber-200 mb-3">
                    To access your algorithms on TradingView, you need to set your TradingView username in your profile.
                    Once set, we'll grant you access to the indicators within 24 hours.
                  </p>
                  <Button asChild>
                    <Link href="/profile">
                      <User className="mr-2 h-4 w-4" />
                      Set TradingView Username
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Accessible Algorithms */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Check className="h-5 w-5" />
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
