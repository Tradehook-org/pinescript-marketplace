import { SEO, SEOConfigs } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { Check, Zap, TrendingUp, BarChart3, Crown, Loader2, Gift } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const tierIcons: Record<string, React.ReactNode> = {
  free: <Gift className="h-6 w-6" />,
  tier1: <Zap className="h-6 w-6" />,
  tier2: <TrendingUp className="h-6 w-6" />,
  tier3: <BarChart3 className="h-6 w-6" />,
  tier4: <Crown className="h-6 w-6" />,
};

const tierColors: Record<string, string> = {
  free: "from-slate-400 to-slate-500",
  tier1: "from-blue-500 to-blue-600",
  tier2: "from-emerald-500 to-emerald-600",
  tier3: "from-purple-500 to-purple-600",
  tier4: "from-amber-500 to-amber-600",
};

const tierBadgeColors: Record<string, string> = {
  free: "bg-slate-100 text-slate-800",
  tier1: "bg-blue-100 text-blue-800",
  tier2: "bg-emerald-100 text-emerald-800",
  tier3: "bg-purple-100 text-purple-800",
  tier4: "bg-amber-100 text-amber-800",
};

export default function Pricing() {
  const { user, isAuthenticated } = useAuth();
  const [isYearly, setIsYearly] = useState(false);
  const [loadingTier, setLoadingTier] = useState<string | null>(null);

  const { data: plans, isLoading: plansLoading } = trpc.subscriptions.getPlans.useQuery();
  const { data: currentSubscription } = trpc.subscriptions.getCurrent.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { data: tierInfo } = trpc.subscriptions.getTierInfo.useQuery();

  const createCheckout = trpc.subscriptions.createCheckout.useMutation({
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: (error) => {
      toast.error(error.message);
      setLoadingTier(null);
    },
  });

  const signupFree = trpc.subscriptions.signupFree.useMutation({
    onSuccess: () => {
      toast.success('Welcome! You are now signed up for the free tier.');
      setLoadingTier(null);
      window.location.href = '/subscription';
    },
    onError: (error) => {
      toast.error(error.message);
      setLoadingTier(null);
    },
  });

  const handleSubscribe = async (tier: string) => {
    if (!isAuthenticated) {
      window.dispatchEvent(new CustomEvent("openLoginDialog"));
      return;
    }

    setLoadingTier(tier);
    
    if (tier === 'free') {
      signupFree.mutate();
    } else {
      createCheckout.mutate({
        tier: tier as 'tier1' | 'tier2' | 'tier3' | 'tier4',
        billingCycle: isYearly ? 'yearly' : 'monthly',
      });
    }
  };

  if (plansLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const sortedPlans = plans?.sort((a, b) => a.monthlyPrice - b.monthlyPrice) || [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <SEO {...SEOConfigs.pricing} />
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" />
        <div className="container relative py-20">
          <div className="text-center max-w-3xl mx-auto">
            <Badge className="mb-4" variant="secondary">Subscription Plans</Badge>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4">
              Choose Your Trading Arsenal
            </h1>
            <p className="text-xl text-slate-600 mb-8">
              Access professional-grade Pine Script algorithms with our flexible subscription tiers.
              Upgrade anytime as your trading needs grow.
            </p>

            {/* Billing Toggle */}
            <div className="flex items-center justify-center gap-4 mb-12">
              <Label htmlFor="billing-toggle" className={!isYearly ? "font-semibold" : "text-slate-500"}>
                Monthly
              </Label>
              <Switch
                id="billing-toggle"
                checked={isYearly}
                onCheckedChange={setIsYearly}
              />
              <Label htmlFor="billing-toggle" className={isYearly ? "font-semibold" : "text-slate-500"}>
                Yearly
                <Badge variant="secondary" className="ml-2 bg-green-100 text-green-800">
                  Save 17%
                </Badge>
              </Label>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="container pb-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {sortedPlans.map((plan) => {
            const isCurrentPlan = currentSubscription?.tier === plan.tier;
            const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
            const monthlyEquivalent = isYearly ? (plan.yearlyPrice / 12).toFixed(2) : null;
            const tierConfig = tierInfo?.[plan.tier as keyof typeof tierInfo];
            const algorithmCount = tierConfig?.algorithms?.length || 0;

            return (
              <Card 
                key={plan.id} 
                className={`relative overflow-hidden transition-all hover:shadow-lg ${
                  plan.tier === 'tier3' ? 'ring-2 ring-purple-500 shadow-lg' : ''
                } ${isCurrentPlan ? 'ring-2 ring-green-500' : ''}`}
              >
                {plan.tier === 'tier3' && (
                  <div className="absolute top-0 right-0 bg-purple-500 text-white text-xs font-semibold px-3 py-1 rounded-bl-lg">
                    Most Popular
                  </div>
                )}
                {isCurrentPlan && (
                  <div className="absolute top-0 left-0 bg-green-500 text-white text-xs font-semibold px-3 py-1 rounded-br-lg">
                    Current Plan
                  </div>
                )}

                <CardHeader className="pb-4">
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${tierColors[plan.tier]} flex items-center justify-center text-white mb-4`}>
                    {tierIcons[plan.tier]}
                  </div>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription className="text-sm">
                    {plan.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="pb-4">
                  <div className="mb-6">
                    <div className="flex items-baseline gap-1">
                      {plan.tier === 'free' ? (
                        <span className="text-4xl font-bold">FREE</span>
                      ) : (
                        <>
                          <span className="text-4xl font-bold">${price.toFixed(2)}</span>
                          <span className="text-slate-500">/{isYearly ? 'year' : 'month'}</span>
                        </>
                      )}
                    </div>
                    {monthlyEquivalent && (
                      <p className="text-sm text-slate-500 mt-1">
                        ${monthlyEquivalent}/month billed annually
                      </p>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Badge className={tierBadgeColors[plan.tier]}>
                        {algorithmCount} Algorithms
                      </Badge>
                    </div>

                    {plan.features?.map((feature: string, index: number) => (
                      <div key={index} className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                        <span className="text-sm text-slate-600">{feature}</span>
                      </div>
                    ))}

                    {/* Show included algorithms */}
                    <div className="pt-4 border-t">
                      <p className="text-xs font-semibold text-slate-500 uppercase mb-2">
                        Included Algorithms:
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {tierConfig?.algorithms?.slice(0, 4).map((algo: string) => (
                          <Badge key={algo} variant="outline" className="text-xs">
                            {algo}
                          </Badge>
                        ))}
                        {algorithmCount > 4 && (
                          <Badge variant="outline" className="text-xs">
                            +{algorithmCount - 4} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>

                <CardFooter>
                  <Button
                    className={`w-full ${plan.tier === 'tier3' ? 'bg-purple-600 hover:bg-purple-700' : ''}`}
                    variant={plan.tier === 'tier3' ? 'default' : 'outline'}
                    disabled={isCurrentPlan || loadingTier === plan.tier}
                    onClick={() => handleSubscribe(plan.tier)}
                  >
                    {loadingTier === plan.tier ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : isCurrentPlan ? (
                      'Current Plan'
                    ) : plan.tier === 'free' ? (
                      'Get Started Free'
                    ) : currentSubscription ? (
                      'Upgrade'
                    ) : (
                      'Subscribe'
                    )}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">Frequently Asked Questions</h2>
          <div className="space-y-6">
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <h3 className="font-semibold mb-2">Can I upgrade my plan later?</h3>
              <p className="text-slate-600 text-sm">
                Yes! You can upgrade your subscription at any time. When you upgrade, you'll be charged 
                the prorated difference for the remainder of your billing cycle.
              </p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <h3 className="font-semibold mb-2">What happens when I cancel?</h3>
              <p className="text-slate-600 text-sm">
                You'll continue to have access to your algorithms until the end of your current billing 
                period. After that, you won't be charged again.
              </p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <h3 className="font-semibold mb-2">Do higher tiers include lower tier algorithms?</h3>
              <p className="text-slate-600 text-sm">
                Yes! Each tier includes all algorithms from lower tiers. For example, Tier 3 includes 
                all Tier 1 and Tier 2 algorithms plus the Tier 3 exclusive algorithms.
              </p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <h3 className="font-semibold mb-2">How do I access my algorithms?</h3>
              <p className="text-slate-600 text-sm">
                After subscribing, go to the Algorithms page. All algorithms included in your tier will 
                be available for download. Simply click the download button to get the Pine Script file.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
