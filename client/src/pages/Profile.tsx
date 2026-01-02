import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";
import { 
  Loader2, ArrowLeft, User, ExternalLink, Check, AlertTriangle, 
  CreditCard, ShoppingBag, Calendar, Receipt, Crown, Clock, Settings, Users, Package, Ticket
} from "lucide-react";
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
  
  const { data: orderHistory, isLoading: ordersLoading } = trpc.profile.getOrderHistory.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  
  const { data: subscriptionHistory, isLoading: subscriptionLoading } = trpc.profile.getSubscriptionHistory.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  
  const updateUsernameMutation = trpc.profile.updateTradingViewUsername.useMutation();
  const billingPortalMutation = trpc.checkout.getBillingPortal.useMutation();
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

  const handleManagePaymentMethods = async () => {
    try {
      const result = await billingPortalMutation.mutateAsync();
      window.open(result.portalUrl, '_blank');
    } catch (error: any) {
      toast.error(error.message || "Failed to open billing portal");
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
  const completedOrders = orderHistory?.filter(o => o.status === 'completed') || [];
  const totalSpent = completedOrders.reduce((sum, o) => sum + parseFloat(o.totalAmount), 0);

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        <Link href="/products">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Products
          </Button>
        </Link>

        <div className="max-w-4xl mx-auto space-y-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">My Profile</h1>
            <p className="text-muted-foreground">
              Manage your account settings, orders, and payment methods
            </p>
          </div>

          <Tabs defaultValue="account" className="space-y-6">
            <TabsList className={`grid w-full ${user?.role === 'admin' ? 'grid-cols-4' : 'grid-cols-3'}`}>
              <TabsTrigger value="account">Account</TabsTrigger>
              <TabsTrigger value="orders">Order History</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
              {user?.role === 'admin' && (
                <TabsTrigger value="admin">Admin</TabsTrigger>
              )}
            </TabsList>

            {/* Account Tab */}
            <TabsContent value="account" className="space-y-6">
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
                  <div>
                    <Label className="text-muted-foreground">Member Since</Label>
                    <p className="font-medium">
                      {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
                    </p>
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
            </TabsContent>

            {/* Order History Tab */}
            <TabsContent value="orders" className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <ShoppingBag className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{completedOrders.length}</p>
                        <p className="text-sm text-muted-foreground">Total Orders</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                        <Receipt className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">${totalSpent.toFixed(2)}</p>
                        <p className="text-sm text-muted-foreground">Total Spent</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-amber-100 dark:bg-amber-900 rounded-lg">
                        <Crown className="w-5 h-5 text-amber-600" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">
                          {subscriptionHistory ? subscriptionHistory.planName : 'None'}
                        </p>
                        <p className="text-sm text-muted-foreground">Current Plan</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Order List */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5" />
                    Order History
                  </CardTitle>
                  <CardDescription>
                    Your complete purchase history
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {ordersLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  ) : orderHistory && orderHistory.length > 0 ? (
                    <div className="space-y-4">
                      {orderHistory.map((order) => (
                        <div key={order.id} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <Badge variant={order.status === 'completed' ? 'default' : order.status === 'pending' ? 'secondary' : 'destructive'}>
                                {order.status}
                              </Badge>
                              <span className="text-sm text-muted-foreground">
                                Order #{order.id}
                              </span>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">${parseFloat(order.totalAmount).toFixed(2)}</p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {new Date(order.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          {order.items && order.items.length > 0 && (
                            <div className="bg-muted/50 rounded-md p-3">
                              <p className="text-sm font-medium mb-2">Items:</p>
                              <ul className="space-y-1">
                                {order.items.map((item, idx) => (
                                  <li key={idx} className="text-sm flex justify-between">
                                    <span>{item.productName}</span>
                                    <span className="text-muted-foreground">${parseFloat(item.price).toFixed(2)}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">No orders yet</p>
                      <Link href="/products">
                        <Button variant="outline" className="mt-4">
                          Browse Algorithms
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Billing Tab */}
            <TabsContent value="billing" className="space-y-6">
              {/* Current Subscription */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Crown className="w-5 h-5" />
                    Current Subscription
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {subscriptionLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  ) : subscriptionHistory ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-lg">{subscriptionHistory.planName}</p>
                          <p className="text-sm text-muted-foreground capitalize">
                            {subscriptionHistory.billingCycle} billing
                          </p>
                        </div>
                        <Badge variant={subscriptionHistory.status === 'active' ? 'default' : 'secondary'}>
                          {subscriptionHistory.status}
                        </Badge>
                      </div>
                      <Separator />
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Price</p>
                          <p className="font-medium">${subscriptionHistory.planPrice}/{subscriptionHistory.billingCycle === 'monthly' ? 'mo' : 'yr'}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Next Billing</p>
                          <p className="font-medium flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {subscriptionHistory.currentPeriodEnd 
                              ? new Date(subscriptionHistory.currentPeriodEnd).toLocaleDateString()
                              : 'N/A'}
                          </p>
                        </div>
                      </div>
                      <Link href="/subscription">
                        <Button variant="outline" className="w-full">
                          Manage Subscription
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Crown className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground mb-4">No active subscription</p>
                      <Link href="/pricing">
                        <Button>View Plans</Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Payment Methods */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Payment Methods
                  </CardTitle>
                  <CardDescription>
                    Manage your saved payment methods for future purchases
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Your payment methods are securely stored by Stripe. Click below to add, update, or remove payment methods.
                    </p>
                    <Button 
                      onClick={handleManagePaymentMethods}
                      disabled={billingPortalMutation.isPending || !user?.stripeCustomerId}
                      className="w-full"
                    >
                      {billingPortalMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Opening...
                        </>
                      ) : (
                        <>
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Manage Payment Methods
                        </>
                      )}
                    </Button>
                    {!user?.stripeCustomerId && (
                      <p className="text-xs text-muted-foreground text-center">
                        Complete a purchase to save payment methods
                      </p>
                    )}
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
            </TabsContent>

            {/* Admin Tab - Only visible to admins */}
            {user?.role === 'admin' && (
              <TabsContent value="admin" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="w-5 h-5" />
                      Admin Dashboard
                    </CardTitle>
                    <CardDescription>
                      Manage your marketplace settings and content
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Link href="/admin/products">
                      <Button variant="outline" className="w-full justify-start">
                        <Package className="w-4 h-4 mr-2" />
                        Manage Products
                      </Button>
                    </Link>
                    <Link href="/admin/coupons">
                      <Button variant="outline" className="w-full justify-start">
                        <Ticket className="w-4 h-4 mr-2" />
                        Manage Coupons
                      </Button>
                    </Link>
                    <Link href="/admin/subscriptions">
                      <Button variant="outline" className="w-full justify-start">
                        <Crown className="w-4 h-4 mr-2" />
                        Manage Subscriptions
                      </Button>
                    </Link>
                    <Link href="/admin/partners">
                      <Button variant="outline" className="w-full justify-start">
                        <Users className="w-4 h-4 mr-2" />
                        Partner Inquiries
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </TabsContent>
            )}
          </Tabs>
        </div>
      </div>
    </div>
  );
}
