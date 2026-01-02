import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { 
  AlertTriangle,
  Eye,
  EyeOff,
  Bell,
  BellOff,
  Lock,
  Unlock,
  RefreshCw,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowRight,
  ExternalLink,
  Search,
  Settings,
  Clock,
  Mail,
  MessageSquare,
  ChevronDown,
  ChevronRight,
  Lightbulb,
  AlertCircle,
  Shield,
  ThumbsUp,
  ThumbsDown,
  X
} from "lucide-react";
import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface TroubleshootingItem {
  id: string;
  title: string;
  icon: React.ReactNode;
  iconColor: string;
  description: string;
  causes: string[];
  solutions: { step: string; detail: string }[];
  stillNeedHelp?: string;
  keywords: string[];
}

const troubleshootingItems: TroubleshootingItem[] = [
  {
    id: "indicator-not-showing",
    title: "Indicator Not Showing on Chart",
    icon: <EyeOff className="h-6 w-6" />,
    iconColor: "text-red-400",
    description: "You've added our indicator but it doesn't appear on your TradingView chart.",
    keywords: ["not showing", "invisible", "missing", "can't see", "disappeared", "hidden", "blank", "empty chart"],
    causes: [
      "Indicator access hasn't been granted yet",
      "Wrong TradingView username submitted",
      "Indicator is hidden or minimized",
      "Chart timeframe doesn't match indicator settings",
      "Indicator is applied to wrong chart pane"
    ],
    solutions: [
      {
        step: "Verify your subscription status",
        detail: "Log into your account and check that your subscription is active. Go to Profile > Subscription to verify."
      },
      {
        step: "Check your TradingView username",
        detail: "Ensure the username you submitted matches your TradingView account exactly (case-sensitive). Go to Profile to update if needed."
      },
      {
        step: "Wait for access to be granted",
        detail: "After submitting your username, it can take 24-48 hours for us to grant indicator access. Check your email for confirmation."
      },
      {
        step: "Look in 'Invite-Only Scripts'",
        detail: "Open the Indicators panel (press '/'), then click 'Invite-only scripts' in the left sidebar. Our indicators should appear there."
      },
      {
        step: "Check indicator visibility",
        detail: "Click the eye icon next to the indicator name in the top-left of your chart to toggle visibility. Make sure it's not hidden."
      },
      {
        step: "Refresh the page",
        detail: "Sometimes TradingView needs a refresh. Press Ctrl+Shift+R (or Cmd+Shift+R on Mac) to hard refresh the page."
      }
    ],
    stillNeedHelp: "If the indicator still doesn't show after 48 hours, contact our support with your TradingView username and subscription details."
  },
  {
    id: "alerts-not-firing",
    title: "Alerts Not Firing",
    icon: <BellOff className="h-6 w-6" />,
    iconColor: "text-amber-400",
    description: "You've set up alerts but they're not triggering when expected.",
    keywords: ["alerts", "notifications", "not firing", "not triggering", "no alerts", "alert not working", "push notification", "email alert"],
    causes: [
      "Alert condition not met",
      "Alert is paused or expired",
      "Notification settings disabled",
      "Reached alert limit on your TradingView plan",
      "Alert set on wrong timeframe or symbol"
    ],
    solutions: [
      {
        step: "Check alert status",
        detail: "Click the alarm clock icon in the right sidebar. Look for your alert and check if it shows 'Active' status. Paused alerts won't fire."
      },
      {
        step: "Verify alert hasn't expired",
        detail: "Free TradingView accounts have alerts that expire. Check the expiration date and recreate if needed."
      },
      {
        step: "Check notification settings",
        detail: "Go to TradingView Settings > Notifications. Ensure email, push, and/or SMS notifications are enabled."
      },
      {
        step: "Verify alert condition",
        detail: "Open the alert settings and confirm the condition matches what you expect. For our indicators, use conditions like 'Buy Signal' or 'Sell Signal'."
      },
      {
        step: "Check your alert limit",
        detail: "Free accounts only get 1 active alert. If you need more, consider upgrading your TradingView plan or removing unused alerts."
      },
      {
        step: "Test with a simple alert",
        detail: "Create a simple price crossing alert to verify notifications are working. If this fires but indicator alerts don't, the issue is with the alert condition."
      }
    ],
    stillNeedHelp: "If alerts still don't fire, try deleting and recreating the alert. Make sure to select the correct indicator from the dropdown."
  },
  {
    id: "access-denied",
    title: "Access Denied / Script Error",
    icon: <Lock className="h-6 w-6" />,
    iconColor: "text-purple-400",
    description: "You see 'Access Denied' or an error message when trying to use our indicator.",
    keywords: ["access denied", "script error", "permission", "unauthorized", "forbidden", "can't access", "error message", "not authorized"],
    causes: [
      "Subscription expired or cancelled",
      "TradingView username changed",
      "Access not yet granted",
      "Using a different TradingView account",
      "Indicator removed from your access list"
    ],
    solutions: [
      {
        step: "Check subscription status",
        detail: "Log into your account and verify your subscription is active. If expired, renew to restore access."
      },
      {
        step: "Verify TradingView account",
        detail: "Make sure you're logged into the same TradingView account that you submitted to us. Check the username in TradingView's top-right corner."
      },
      {
        step: "Re-submit your username",
        detail: "If you recently changed your TradingView username, update it in your Profile settings. We'll need to re-grant access."
      },
      {
        step: "Clear browser cache",
        detail: "Sometimes cached data causes issues. Clear your browser cache or try an incognito/private window."
      },
      {
        step: "Wait for processing",
        detail: "New subscriptions and username changes can take 24-48 hours to process. Check your email for access confirmation."
      }
    ],
    stillNeedHelp: "If you've verified your subscription and username but still see Access Denied, contact support with screenshots of the error."
  },
  {
    id: "indicator-wrong-values",
    title: "Indicator Showing Wrong Values",
    icon: <AlertCircle className="h-6 w-6" />,
    iconColor: "text-blue-400",
    description: "The indicator is displaying but the values or signals seem incorrect.",
    keywords: ["wrong values", "incorrect", "bad signals", "wrong data", "inaccurate", "different values", "not matching", "calculation error"],
    causes: [
      "Incorrect indicator settings",
      "Wrong timeframe selected",
      "Insufficient historical data",
      "Symbol not supported",
      "Settings reset to defaults"
    ],
    solutions: [
      {
        step: "Check indicator settings",
        detail: "Click the gear icon next to the indicator name to open settings. Verify all parameters match your intended configuration."
      },
      {
        step: "Verify the timeframe",
        detail: "Some indicators are optimized for specific timeframes. Check our documentation for recommended timeframes for each indicator."
      },
      {
        step: "Load more historical data",
        detail: "Scroll left on the chart to load more historical bars. Some indicators need a minimum amount of data to calculate properly."
      },
      {
        step: "Check symbol compatibility",
        detail: "Our indicators work best with liquid markets (major forex pairs, popular stocks, crypto). Exotic or low-volume symbols may produce unreliable signals."
      },
      {
        step: "Reset to default settings",
        detail: "In the indicator settings, click 'Defaults' to reset all parameters. Then reconfigure based on our recommended settings."
      }
    ],
    stillNeedHelp: "If values still seem wrong, take a screenshot showing the chart, timeframe, symbol, and indicator settings, then contact support."
  },
  {
    id: "slow-loading",
    title: "Indicator Loading Slowly",
    icon: <Clock className="h-6 w-6" />,
    iconColor: "text-orange-400",
    description: "The indicator takes a long time to load or causes TradingView to lag.",
    keywords: ["slow", "loading", "lag", "freeze", "performance", "stuck", "hanging", "unresponsive", "taking long"],
    causes: [
      "Too many indicators on chart",
      "Complex calculations on long history",
      "Slow internet connection",
      "Browser performance issues",
      "TradingView server load"
    ],
    solutions: [
      {
        step: "Reduce indicators",
        detail: "Remove unnecessary indicators from your chart. TradingView recommends no more than 5-10 indicators per chart for optimal performance."
      },
      {
        step: "Reduce visible bars",
        detail: "Zoom in on the chart to show fewer bars. This reduces the amount of data the indicator needs to process."
      },
      {
        step: "Use a faster browser",
        detail: "Chrome and Edge typically offer the best TradingView performance. Make sure your browser is up to date."
      },
      {
        step: "Clear browser cache",
        detail: "Accumulated cache can slow things down. Clear your browser cache and restart."
      },
      {
        step: "Try the desktop app",
        detail: "TradingView's desktop app often performs better than the web version. Download it from tradingview.com/desktop."
      },
      {
        step: "Check your internet",
        detail: "Run a speed test. TradingView works best with stable connections of 10+ Mbps."
      }
    ],
    stillNeedHelp: "If performance issues persist, try using the indicator on a fresh chart with no other indicators to isolate the issue."
  },
  {
    id: "cant-find-indicator",
    title: "Can't Find Indicator in Search",
    icon: <Search className="h-6 w-6" />,
    iconColor: "text-cyan-400",
    description: "You're searching for our indicator but can't find it in TradingView's indicator list.",
    keywords: ["can't find", "search", "not found", "where is", "looking for", "locate", "find indicator", "indicator list"],
    causes: [
      "Searching in wrong section",
      "Access not yet granted",
      "Searching with wrong name",
      "Indicator is invite-only (not public)"
    ],
    solutions: [
      {
        step: "Search in 'Invite-Only Scripts'",
        detail: "Our indicators are invite-only, not public. Open Indicators panel (press '/'), then click 'Invite-only scripts' in the left sidebar."
      },
      {
        step: "Use the correct name",
        detail: "Our indicators are named 'Tradehook.tech-MTMGBS-[IndicatorName]'. Search for 'Tradehook' or 'MTMGBS' to find them."
      },
      {
        step: "Verify access was granted",
        detail: "Check your email for an access confirmation. If you haven't received one within 48 hours, contact support."
      },
      {
        step: "Refresh the indicator list",
        detail: "Close and reopen the Indicators panel. Sometimes the list needs a refresh to show newly granted scripts."
      },
      {
        step: "Log out and back in",
        detail: "Sign out of TradingView completely, then sign back in. This refreshes your script access permissions."
      }
    ],
    stillNeedHelp: "If you still can't find the indicator after 48 hours, contact support with your TradingView username for verification."
  }
];

function highlightText(text: string, searchQuery: string): React.ReactNode {
  if (!searchQuery.trim()) return text;
  
  const regex = new RegExp(`(${searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  
  return parts.map((part, index) => 
    regex.test(part) ? (
      <mark key={index} className="bg-emerald-500/30 text-emerald-300 px-0.5 rounded">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

function TroubleshootingCard({ 
  item, 
  searchQuery,
  isExpanded,
  onToggle
}: { 
  item: TroubleshootingItem; 
  searchQuery: string;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const [feedbackGiven, setFeedbackGiven] = useState<'helpful' | 'not-helpful' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const submitFeedback = trpc.troubleshooting.submitFeedback.useMutation({
    onSuccess: () => {
      toast.success("Thank you for your feedback!");
    },
    onError: () => {
      toast.error("Failed to submit feedback. Please try again.");
      setFeedbackGiven(null);
    }
  });

  const handleFeedback = async (helpful: boolean) => {
    if (feedbackGiven || isSubmitting) return;
    
    setIsSubmitting(true);
    setFeedbackGiven(helpful ? 'helpful' : 'not-helpful');
    
    try {
      await submitFeedback.mutateAsync({
        issueId: item.id,
        helpful
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="bg-card border-border" id={item.id}>
      <CardHeader 
        className="cursor-pointer hover:bg-muted/30 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 bg-muted rounded-lg flex items-center justify-center flex-shrink-0 ${item.iconColor}`}>
              {item.icon}
            </div>
            <div>
              <CardTitle className="text-xl mb-2">
                {highlightText(item.title, searchQuery)}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {highlightText(item.description, searchQuery)}
              </p>
            </div>
          </div>
          <div className="flex-shrink-0 mt-1">
            {isExpanded ? (
              <ChevronDown className="h-5 w-5 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            )}
          </div>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="pt-0">
          {/* Common Causes */}
          <div className="mb-6">
            <h4 className="font-semibold mb-3 flex items-center gap-2 text-amber-400">
              <AlertTriangle className="h-4 w-4" />
              Common Causes
            </h4>
            <ul className="space-y-2">
              {item.causes.map((cause, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <XCircle className="h-4 w-4 text-red-400 mt-0.5 flex-shrink-0" />
                  {highlightText(cause, searchQuery)}
                </li>
              ))}
            </ul>
          </div>
          
          {/* Solutions */}
          <div className="mb-6">
            <h4 className="font-semibold mb-3 flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              Step-by-Step Solutions
            </h4>
            <div className="space-y-4">
              {item.solutions.map((solution, index) => (
                <div key={index} className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg border-l-4 border-emerald-500">
                  <div className="w-8 h-8 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0 text-emerald-400 font-semibold text-sm">
                    {index + 1}
                  </div>
                  <div>
                    <h5 className="font-semibold mb-1">{highlightText(solution.step, searchQuery)}</h5>
                    <p className="text-sm text-muted-foreground">{highlightText(solution.detail, searchQuery)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Was This Helpful? */}
          <div className="mb-6 p-4 bg-muted/20 rounded-lg border border-border">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium">Was this helpful?</span>
              </div>
              {feedbackGiven ? (
                <div className="flex items-center gap-2 text-sm">
                  {feedbackGiven === 'helpful' ? (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <ThumbsUp className="h-4 w-4" />
                      Thanks for your feedback!
                    </span>
                  ) : (
                    <span className="text-amber-400 flex items-center gap-1">
                      <ThumbsDown className="h-4 w-4" />
                      We'll work to improve this. <Link href="/contact" className="underline hover:text-amber-300">Contact us</Link> for more help.
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1 hover:bg-emerald-500/20 hover:border-emerald-500 hover:text-emerald-400"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFeedback(true);
                    }}
                    disabled={isSubmitting}
                  >
                    <ThumbsUp className="h-4 w-4" />
                    Yes
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1 hover:bg-red-500/20 hover:border-red-500 hover:text-red-400"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFeedback(false);
                    }}
                    disabled={isSubmitting}
                  >
                    <ThumbsDown className="h-4 w-4" />
                    No
                  </Button>
                </div>
              )}
            </div>
          </div>
          
          {/* Still Need Help */}
          {item.stillNeedHelp && (
            <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <h4 className="font-semibold mb-2 flex items-center gap-2 text-blue-400">
                <HelpCircle className="h-4 w-4" />
                Still Need Help?
              </h4>
              <p className="text-sm text-muted-foreground mb-3">{item.stillNeedHelp}</p>
              <Link href="/contact">
                <Button size="sm" variant="outline" className="gap-2">
                  <Mail className="h-4 w-4" />
                  Contact Support
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}

export default function Troubleshooting() {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return troubleshootingItems;
    
    const query = searchQuery.toLowerCase();
    return troubleshootingItems.filter(item => {
      // Search in title, description, keywords, causes, and solutions
      const searchableText = [
        item.title,
        item.description,
        ...item.keywords,
        ...item.causes,
        ...item.solutions.map(s => `${s.step} ${s.detail}`)
      ].join(' ').toLowerCase();
      
      return searchableText.includes(query);
    });
  }, [searchQuery]);

  const toggleItem = (id: string) => {
    setExpandedItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const expandAll = () => {
    setExpandedItems(new Set(filteredItems.map(item => item.id)));
  };

  const collapseAll = () => {
    setExpandedItems(new Set());
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title="Troubleshooting Guide | Pine Script Algorithm Marketplace"
        description="Solutions for common TradingView issues including indicators not showing, alerts not firing, and access denied errors."
      />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-amber-900/20 via-background to-background py-16 border-b border-border">
        <div className="container">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-amber-400 mb-4">
              <AlertTriangle className="h-5 w-5" />
              <span className="text-sm font-medium uppercase tracking-wider">Help Center</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Troubleshooting
              <span className="text-amber-400 block mt-2">Guide</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Having issues with our indicators on TradingView? Find solutions to common problems below. 
              Click on any issue to see step-by-step solutions.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/getting-started">
                <Button size="lg" variant="outline" className="gap-2">
                  <ArrowRight className="h-4 w-4" />
                  Getting Started Guide
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="gap-2">
                  <Mail className="h-4 w-4" />
                  Contact Support
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="py-8 bg-muted/30 border-b border-border sticky top-0 z-10">
        <div className="container">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="relative flex-1 max-w-xl">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search issues... (e.g., 'alerts not firing', 'access denied')"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-10 bg-background"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                {filteredItems.length} {filteredItems.length === 1 ? 'issue' : 'issues'} found
              </span>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={expandAll}>
                  Expand All
                </Button>
                <Button size="sm" variant="ghost" onClick={collapseAll}>
                  Collapse All
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Links */}
      {!searchQuery && (
        <section className="py-6 bg-background border-b border-border">
          <div className="container">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span className="text-muted-foreground font-medium">Jump to:</span>
              {troubleshootingItems.map((item, index) => (
                <span key={item.id} className="flex items-center gap-2">
                  {index > 0 && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                  <a href={`#${item.id}`} className="text-emerald-400 hover:text-emerald-300 transition-colors">
                    {item.title.split(' ').slice(0, 2).join(' ')}
                  </a>
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Quick Tips */}
      <section className="py-12 bg-background">
        <div className="container">
          <Card className="bg-emerald-500/10 border-emerald-500/30">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Lightbulb className="h-5 w-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-emerald-400 mb-2">Quick Tips Before You Start</h3>
                  <div className="grid md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                    <div className="flex items-start gap-2">
                      <RefreshCw className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                      <span><strong>Try refreshing first</strong> - Many issues are solved by pressing Ctrl+Shift+R (Cmd+Shift+R on Mac)</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                      <span><strong>Allow 24-48 hours</strong> - New subscriptions and username changes take time to process</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Eye className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                      <span><strong>Check 'Invite-Only Scripts'</strong> - Our indicators won't appear in public search results</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Shield className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                      <span><strong>Verify your username</strong> - TradingView usernames are case-sensitive</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Troubleshooting Items */}
      <section className="py-12 bg-background">
        <div className="container">
          {filteredItems.length === 0 ? (
            <Card className="bg-card border-border">
              <CardContent className="py-12 text-center">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No matching issues found</h3>
                <p className="text-muted-foreground mb-4">
                  Try different keywords or browse all issues below.
                </p>
                <Button variant="outline" onClick={() => setSearchQuery("")}>
                  Clear Search
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {filteredItems.map((item) => (
                <TroubleshootingCard 
                  key={item.id} 
                  item={item} 
                  searchQuery={searchQuery}
                  isExpanded={expandedItems.has(item.id)}
                  onToggle={() => toggleItem(item.id)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Still Need Help Section */}
      <section className="py-16 bg-gradient-to-r from-emerald-900/30 to-background">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <div className="w-20 h-20 bg-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageSquare className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold mb-4">Can't Find Your Answer?</h2>
            <p className="text-xl text-muted-foreground mb-8">
              Our support team is here to help. Contact us with details about your issue 
              and we'll get back to you as soon as possible.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/contact">
                <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 gap-2">
                  <Mail className="h-4 w-4" />
                  Contact Support
                </Button>
              </Link>
              <Link href="/faq">
                <Button size="lg" variant="outline" className="gap-2">
                  <HelpCircle className="h-4 w-4" />
                  View FAQ
                </Button>
              </Link>
              <a href="https://www.tradingview.com/support/" target="_blank" rel="noopener noreferrer">
                <Button size="lg" variant="outline" className="gap-2">
                  TradingView Help
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Related Resources */}
      <section className="py-12 bg-background border-t border-border">
        <div className="container">
          <h3 className="text-xl font-semibold mb-6">Related Resources</h3>
          <div className="grid md:grid-cols-4 gap-6">
            <Link href="/getting-started">
              <Card className="bg-card border-border hover:border-emerald-500/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6">
                  <h4 className="font-semibold mb-2">Getting Started Guide</h4>
                  <p className="text-sm text-muted-foreground">
                    Step-by-step tutorial for setting up TradingView and adding our indicators.
                  </p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/tradingview">
              <Card className="bg-card border-border hover:border-emerald-500/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6">
                  <h4 className="font-semibold mb-2">TradingView Partner Page</h4>
                  <p className="text-sm text-muted-foreground">
                    Learn more about TradingView features and create your free account.
                  </p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/faq">
              <Card className="bg-card border-border hover:border-emerald-500/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6">
                  <h4 className="font-semibold mb-2">Frequently Asked Questions</h4>
                  <p className="text-sm text-muted-foreground">
                    Find answers to common questions about our indicators and services.
                  </p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/pricing">
              <Card className="bg-card border-border hover:border-emerald-500/50 transition-colors cursor-pointer h-full">
                <CardContent className="pt-6">
                  <h4 className="font-semibold mb-2">Subscription Plans</h4>
                  <p className="text-sm text-muted-foreground">
                    Compare our subscription tiers and find the right plan for you.
                  </p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
