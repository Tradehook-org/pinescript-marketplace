import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { 
  Loader2, ArrowLeft, Users, UserCheck, UserX, AlertTriangle, 
  Crown, Copy, ExternalLink, Search, RefreshCw, Mail, Check
} from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

const TIER_NAMES: Record<string, string> = {
  tier1: 'Pattern-Based',
  tier2: 'Technical Indicator',
  tier3: 'Advanced Scalping',
  tier4: 'Specialty Suite',
};

const TIER_COLORS: Record<string, string> = {
  tier1: 'bg-blue-100 text-blue-800',
  tier2: 'bg-emerald-100 text-emerald-800',
  tier3: 'bg-purple-100 text-purple-800',
  tier4: 'bg-amber-100 text-amber-800',
};

export default function AdminSubscriptions() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = trpc.subscriptions.adminGetStats.useQuery();
  const { data: activeSubscribers, isLoading: activeLoading, refetch: refetchActive } = trpc.subscriptions.adminGetActiveSubscribers.useQuery();
  const { data: expiredSubscribers, isLoading: expiredLoading, refetch: refetchExpired } = trpc.subscriptions.adminGetExpiredSubscribers.useQuery();
  const { data: allSubscribers, isLoading: allLoading, refetch: refetchAll } = trpc.subscriptions.adminGetAllSubscribers.useQuery();
  
  const sendAccessEmail = trpc.subscriptions.adminSendAccessGrantedEmail.useMutation({
    onSuccess: () => {
      toast.success("Access granted email sent successfully!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to send email");
    },
  });

  const handleRefresh = () => {
    refetchStats();
    refetchActive();
    refetchExpired();
    refetchAll();
    toast.success("Data refreshed");
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const copyAllActiveUsernames = () => {
    if (!activeSubscribers || activeSubscribers.length === 0) {
      toast.error("No active subscribers to copy");
      return;
    }
    const usernames = activeSubscribers
      .filter((s: any) => s.tradingViewUsername)
      .map((s: any) => s.tradingViewUsername)
      .join('\n');
    
    if (!usernames) {
      toast.error("No TradingView usernames set for active subscribers");
      return;
    }
    
    navigator.clipboard.writeText(usernames);
    const count = usernames.split('\n').length;
    toast.success(`Copied ${count} TradingView username${count > 1 ? 's' : ''} to clipboard`);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Admin Access Required</h2>
          <Link href="/products">
            <Button>Back to Products</Button>
          </Link>
        </div>
      </div>
    );
  }

  const filterSubscribers = (subscribers: any[]) => {
    if (!searchTerm) return subscribers;
    const term = searchTerm.toLowerCase();
    return subscribers.filter(s => 
      s.userName?.toLowerCase().includes(term) ||
      s.userEmail?.toLowerCase().includes(term) ||
      s.tradingViewUsername?.toLowerCase().includes(term)
    );
  };

  const SubscriberCard = ({ subscriber, showStatus = false }: { subscriber: any, showStatus?: boolean }) => {
    const isExpiring = subscriber.cancelAtPeriodEnd;
    const isPastDue = subscriber.status === 'past_due';
    const isCancelled = subscriber.status === 'cancelled';
    
    return (
      <Card className={`${isExpiring ? 'border-amber-300' : ''} ${isPastDue || isCancelled ? 'border-red-300 bg-red-50/50 dark:bg-red-950/20' : ''}`}>
        <CardContent className="py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-semibold truncate">{subscriber.userName || 'Unknown User'}</span>
                <Badge className={TIER_COLORS[subscriber.tier]}>
                  {TIER_NAMES[subscriber.tier]}
                </Badge>
                {showStatus && (
                  <>
                    {isExpiring && (
                      <Badge variant="outline" className="text-amber-600 border-amber-300">
                        Cancelling
                      </Badge>
                    )}
                    {isPastDue && (
                      <Badge variant="destructive">Past Due</Badge>
                    )}
                    {isCancelled && (
                      <Badge variant="destructive">Cancelled</Badge>
                    )}
                    {!isExpiring && !isPastDue && !isCancelled && (
                      <Badge variant="secondary" className="text-green-600">Active</Badge>
                    )}
                  </>
                )}
              </div>
              <p className="text-sm text-muted-foreground truncate">{subscriber.userEmail}</p>
              
              {/* TradingView Username - Key Info */}
              <div className="mt-3 p-3 bg-muted rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">TradingView Username</p>
                    {subscriber.tradingViewUsername ? (
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-medium text-primary">
                          {subscriber.tradingViewUsername}
                        </span>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6"
                          onClick={() => copyToClipboard(subscriber.tradingViewUsername)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    ) : (
                      <span className="text-amber-600 text-sm flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        Not set
                      </span>
                    )}
                  </div>
                  {subscriber.tradingViewUsername && (
                    <div className="flex flex-col gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => window.open(`https://www.tradingview.com/u/${subscriber.tradingViewUsername}/`, '_blank')}
                      >
                        <ExternalLink className="h-3 w-3 mr-1" />
                        View Profile
                      </Button>
                      {!isCancelled && !isPastDue && (
                        <Button 
                          variant="default" 
                          size="sm"
                          onClick={() => sendAccessEmail.mutate({ userId: subscriber.userId, tier: subscriber.tier })}
                          disabled={sendAccessEmail.isPending}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          {sendAccessEmail.isPending ? (
                            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                          ) : (
                            <Mail className="h-3 w-3 mr-1" />
                          )}
                          Send Access Email
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="mt-2 text-xs text-muted-foreground">
                {subscriber.currentPeriodEnd && (
                  <span>
                    {isExpiring || isCancelled ? 'Access until: ' : 'Renews: '}
                    {new Date(subscriber.currentPeriodEnd).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        <Link href="/admin/products">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Admin
          </Button>
        </Link>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Subscription Management</h1>
            <p className="text-muted-foreground">
              Manage TradingView access for your subscribers
            </p>
          </div>
          <Button onClick={handleRefresh} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Stats Cards */}
        {statsLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <Card>
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <Users className="w-8 h-8 text-muted-foreground" />
                  <div>
                    <p className="text-2xl font-bold">{stats.total}</p>
                    <p className="text-xs text-muted-foreground">Total</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-green-200">
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <UserCheck className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="text-2xl font-bold text-green-600">{stats.active}</p>
                    <p className="text-xs text-muted-foreground">Active</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-amber-200">
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-8 h-8 text-amber-600" />
                  <div>
                    <p className="text-2xl font-bold text-amber-600">{stats.pendingCancellation}</p>
                    <p className="text-xs text-muted-foreground">Cancelling</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-orange-200">
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-8 h-8 text-orange-600" />
                  <div>
                    <p className="text-2xl font-bold text-orange-600">{stats.pastDue}</p>
                    <p className="text-xs text-muted-foreground">Past Due</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-red-200">
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <UserX className="w-8 h-8 text-red-600" />
                  <div>
                    <p className="text-2xl font-bold text-red-600">{stats.cancelled}</p>
                    <p className="text-xs text-muted-foreground">Cancelled</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search by name, email, or TradingView username..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="active" className="space-y-6">
          <TabsList>
            <TabsTrigger value="active" className="flex items-center gap-2">
              <UserCheck className="h-4 w-4" />
              Active ({activeSubscribers?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="attention" className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Needs Attention ({expiredSubscribers?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="all" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              All ({allSubscribers?.length || 0})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <UserCheck className="h-5 w-5 text-green-600" />
                      Active Subscribers
                    </CardTitle>
                    <CardDescription>
                      These users should have TradingView access granted
                    </CardDescription>
                  </div>
                  <Button 
                    onClick={copyAllActiveUsernames}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <Copy className="h-4 w-4" />
                    Copy All Usernames
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {activeLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : filterSubscribers(activeSubscribers || []).length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No active subscribers found</p>
                ) : (
                  <div className="space-y-3">
                    {filterSubscribers(activeSubscribers || []).map((subscriber) => (
                      <SubscriberCard key={subscriber.subscriptionId} subscriber={subscriber} />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="attention">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  Needs Attention
                </CardTitle>
                <CardDescription>
                  These users have cancelled, are past due, or pending cancellation - consider removing TradingView access
                </CardDescription>
              </CardHeader>
              <CardContent>
                {expiredLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : filterSubscribers(expiredSubscribers || []).length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No subscribers need attention</p>
                ) : (
                  <div className="space-y-3">
                    {filterSubscribers(expiredSubscribers || []).map((subscriber) => (
                      <SubscriberCard key={subscriber.subscriptionId} subscriber={subscriber} showStatus />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="all">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  All Subscribers
                </CardTitle>
                <CardDescription>
                  Complete list of all subscription records
                </CardDescription>
              </CardHeader>
              <CardContent>
                {allLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : filterSubscribers(allSubscribers || []).length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No subscribers found</p>
                ) : (
                  <div className="space-y-3">
                    {filterSubscribers(allSubscribers || []).map((subscriber) => (
                      <SubscriberCard key={subscriber.subscriptionId} subscriber={subscriber} showStatus />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Instructions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Managing TradingView Access</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-green-600 mb-2">To Grant Access:</h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                  <li>Copy the user's TradingView username</li>
                  <li>Go to your TradingView script's settings</li>
                  <li>Add the username to the "Invite-only" access list</li>
                  <li>Save changes</li>
                </ol>
              </div>
              <div>
                <h4 className="font-semibold text-red-600 mb-2">To Remove Access:</h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                  <li>Check the "Needs Attention" tab for cancelled/expired users</li>
                  <li>Copy their TradingView username</li>
                  <li>Remove them from your script's access list</li>
                  <li>Save changes</li>
                </ol>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
