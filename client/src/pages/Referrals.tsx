import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Copy, Gift, Share2, Users, DollarSign, TrendingUp, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

export default function Referrals() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [copied, setCopied] = useState(false);

  const { data: stats, isLoading: statsLoading } = trpc.referrals.getStats.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const { data: shareLink } = trpc.referrals.getShareLink.useQuery(
    { bundleSlug: undefined },
    { enabled: isAuthenticated }
  );

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const shareOnTwitter = () => {
    const text = `Check out these amazing Pine Script trading algorithms! Use my referral code ${shareLink?.code} for ${shareLink?.discount}% off your first purchase!`;
    const url = shareLink?.shareUrl || '';
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
  };

  const shareOnLinkedIn = () => {
    const url = shareLink?.shareUrl || '';
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-16">
          <div className="max-w-2xl mx-auto text-center">
            <Gift className="h-16 w-16 mx-auto text-primary mb-6" />
            <h1 className="text-3xl font-bold mb-4">Referral Program</h1>
            <p className="text-muted-foreground mb-8">
              Share Pine Script algorithms with friends and earn rewards! Get 10% credit on every successful referral, 
              and your friends get 15% off their first purchase.
            </p>
            <Button asChild size="lg">
              <a href={getLoginUrl()}>Sign In to Get Your Referral Code</a>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Referral Program</h1>
          <p className="text-muted-foreground">
            Share with friends and earn rewards on every successful referral
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-full">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Referrals</p>
                  <p className="text-2xl font-bold">{stats?.totalReferrals || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-500/10 rounded-full">
                  <DollarSign className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Earnings</p>
                  <p className="text-2xl font-bold">${stats?.totalEarnings?.toFixed(2) || '0.00'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-500/10 rounded-full">
                  <TrendingUp className="h-6 w-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Available Credit</p>
                  <p className="text-2xl font-bold">${stats?.availableCredit?.toFixed(2) || '0.00'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-500/10 rounded-full">
                  <Gift className="h-6 w-6 text-purple-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Friend's Discount</p>
                  <p className="text-2xl font-bold">{stats?.referral?.refereeDiscount || 15}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Referral Code Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Your Referral Code</CardTitle>
              <CardDescription>
                Share this code with friends to give them {stats?.referral?.refereeDiscount || 15}% off their first purchase
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={shareLink?.code || ''}
                  readOnly
                  className="font-mono text-lg font-bold text-center"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => copyToClipboard(shareLink?.code || '')}
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground mb-3">Or share your referral link:</p>
                <div className="flex gap-2">
                  <Input
                    value={shareLink?.shareUrl || ''}
                    readOnly
                    className="text-sm"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => copyToClipboard(shareLink?.shareUrl || '')}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground mb-3">Share on social media:</p>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={shareOnTwitter} className="flex-1">
                    <Share2 className="h-4 w-4 mr-2" />
                    Twitter
                  </Button>
                  <Button variant="outline" onClick={shareOnLinkedIn} className="flex-1">
                    <Share2 className="h-4 w-4 mr-2" />
                    LinkedIn
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>How It Works</CardTitle>
              <CardDescription>
                Earn rewards by sharing Pine Script algorithms with your network
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    1
                  </div>
                  <div>
                    <h4 className="font-semibold">Share Your Code</h4>
                    <p className="text-sm text-muted-foreground">
                      Send your unique referral code or link to friends interested in trading algorithms
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    2
                  </div>
                  <div>
                    <h4 className="font-semibold">Friend Gets {stats?.referral?.refereeDiscount || 15}% Off</h4>
                    <p className="text-sm text-muted-foreground">
                      When they use your code at checkout, they receive an instant discount on their purchase
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    3
                  </div>
                  <div>
                    <h4 className="font-semibold">You Earn 10% Credit</h4>
                    <p className="text-sm text-muted-foreground">
                      After their purchase completes, you receive 10% of the order value as store credit
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    4
                  </div>
                  <div>
                    <h4 className="font-semibold">Use Your Credit</h4>
                    <p className="text-sm text-muted-foreground">
                      Apply your earned credit to any future purchase on the marketplace
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Referrals */}
        {stats?.recentReferrals && stats.recentReferrals.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Referrals</CardTitle>
              <CardDescription>
                Track the status of your referrals
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium">Date</th>
                      <th className="text-left py-3 px-4 font-medium">Status</th>
                      <th className="text-right py-3 px-4 font-medium">Discount Given</th>
                      <th className="text-right py-3 px-4 font-medium">Your Reward</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentReferrals.map((referral) => (
                      <tr key={referral.id} className="border-b last:border-0">
                        <td className="py-3 px-4">
                          {new Date(referral.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            referral.status === 'completed' 
                              ? 'bg-green-100 text-green-800' 
                              : referral.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {referral.status.charAt(0).toUpperCase() + referral.status.slice(1)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          ${parseFloat(referral.discountApplied).toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-right font-medium text-green-600">
                          +${parseFloat(referral.rewardEarned).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
