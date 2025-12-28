import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "wouter";
import { Loader2, ArrowLeft, User, ExternalLink, Check, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { getLoginUrl } from "@/const";

export default function Profile() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [tradingViewUsername, setTradingViewUsername] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  
  const { data: profileData, isLoading: profileLoading } = trpc.profile.getTradingViewUsername.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  
  const updateUsernameMutation = trpc.profile.updateTradingViewUsername.useMutation();
  const utils = trpc.useUtils();

  useEffect(() => {
    if (profileData?.tradingViewUsername) {
      setTradingViewUsername(profileData.tradingViewUsername);
    }
  }, [profileData]);

  const handleSave = async () => {
    if (!tradingViewUsername.trim()) {
      toast.error("Please enter your TradingView username");
      return;
    }

    setIsSaving(true);
    try {
      await updateUsernameMutation.mutateAsync({ tradingViewUsername: tradingViewUsername.trim() });
      toast.success("TradingView username saved successfully!");
      utils.profile.getTradingViewUsername.invalidate();
    } catch (error: any) {
      toast.error(error.message || "Failed to save username");
    } finally {
      setIsSaving(false);
    }
  };

  if (authLoading || profileLoading) {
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
          <h2 className="text-2xl font-bold mb-4">Please log in to view your profile</h2>
          <Button onClick={() => window.location.href = getLoginUrl()}>
            Log In
          </Button>
        </div>
      </div>
    );
  }

  const hasUsername = !!profileData?.tradingViewUsername;

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        <Link href="/products">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Products
          </Button>
        </Link>

        <div className="max-w-2xl mx-auto space-y-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">My Profile</h1>
            <p className="text-muted-foreground">
              Manage your account settings
            </p>
          </div>

          {/* Account Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-muted-foreground">Name</Label>
                <p className="font-medium">{user?.name || 'Not set'}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Email</Label>
                <p className="font-medium">{user?.email || 'Not set'}</p>
              </div>
            </CardContent>
          </Card>

          {/* TradingView Username */}
          <Card className={!hasUsername ? 'border-amber-300' : ''}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {hasUsername ? (
                  <Check className="w-5 h-5 text-green-600" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                )}
                TradingView Username
              </CardTitle>
              <CardDescription>
                {hasUsername 
                  ? "Your TradingView username is set. You'll receive indicator access on this account."
                  : "Required to receive access to your subscribed algorithms on TradingView."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!hasUsername && (
                <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mb-4">
                  <p className="text-sm text-amber-800 dark:text-amber-200">
                    <strong>Important:</strong> You must set your TradingView username to receive access to your subscribed algorithms. 
                    Without this, we cannot grant you access to the indicators.
                  </p>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="tradingview-username">TradingView Username</Label>
                <div className="flex gap-2">
                  <Input
                    id="tradingview-username"
                    placeholder="Enter your TradingView username"
                    value={tradingViewUsername}
                    onChange={(e) => setTradingViewUsername(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save"
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  This is the username shown on your TradingView profile, not your email.
                </p>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-medium mb-2">How to find your TradingView username:</h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                  <li>Go to TradingView.com and log in</li>
                  <li>Click on your profile icon in the top right</li>
                  <li>Your username is shown at the top of the dropdown</li>
                  <li>It's also in your profile URL: tradingview.com/u/<strong>your_username</strong></li>
                </ol>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => window.open('https://www.tradingview.com/', '_blank')}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open TradingView
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Links */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/subscription" className="block">
                <Button variant="outline" className="w-full justify-start">
                  Manage Subscription
                </Button>
              </Link>
              <Link href="/orders" className="block">
                <Button variant="outline" className="w-full justify-start">
                  My Algorithms
                </Button>
              </Link>
              <Link href="/referrals" className="block">
                <Button variant="outline" className="w-full justify-start">
                  Referral Program
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
