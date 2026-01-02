import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
  X,
  Send
} from "lucide-react";
import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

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
    description: "Your indicator doesn't appear on the chart after adding it",
    causes: [
      "You haven't been granted access to the invite-only script",
      "The indicator is applied to an incompatible chart type or timeframe",
      "TradingView has a display issue or cache problem",
      "The indicator requires specific market data that isn't available"
    ],
    solutions: [
      {
        step: "Verify Access Permission",
        detail: "Go to your Profile page and ensure your TradingView username is correctly entered. We need to grant you access to the invite-only script."
      },
      {
        step: "Check Chart Compatibility",
        detail: "Some indicators only work on specific chart types (candlestick, Heikin Ashi) or timeframes. Try switching to a daily candlestick chart."
      },
      {
        step: "Refresh TradingView",
        detail: "Press Ctrl+Shift+R (or Cmd+Shift+R on Mac) to hard refresh TradingView, clearing the cache."
      },
      {
        step: "Re-add the Indicator",
        detail: "Remove the indicator from your chart, then add it again from Indicators > Invite-Only Scripts."
      }
    ],
    stillNeedHelp: "If the indicator still doesn't show after trying all steps, please contact us with your TradingView username and a screenshot of your chart.",
    keywords: ["not showing", "invisible", "can't see", "doesn't appear", "missing", "blank"]
  },
  {
    id: "alerts-not-firing",
    title: "Alerts Not Firing",
    icon: <BellOff className="h-6 w-6" />,
    iconColor: "text-amber-400",
    description: "You've set up alerts but they're not triggering when expected",
    causes: [
      "Alert conditions haven't been met yet",
      "You've reached your TradingView alert limit",
      "The alert was set on a different timeframe than expected",
      "TradingView notification settings are disabled"
    ],
    solutions: [
      {
        step: "Check Alert Conditions",
        detail: "Review the alert condition you set. Make sure the price/indicator values need to cross the threshold, not just be above/below it."
      },
      {
        step: "Verify Alert Limit",
        detail: "Free TradingView accounts have limited alerts. Go to Alerts panel and check if you've hit your limit. Consider upgrading your TradingView plan."
      },
      {
        step: "Match Timeframes",
        detail: "Alerts trigger based on the timeframe they were created on. If you set an alert on the 1H chart, it won't fire on 15M movements."
      },
      {
        step: "Check Notification Settings",
        detail: "In TradingView, go to Settings > Notifications and ensure all notification methods (popup, email, app) are enabled."
      }
    ],
    stillNeedHelp: "If alerts still aren't working, send us your alert configuration and we'll help diagnose the issue.",
    keywords: ["alerts", "notifications", "not firing", "not triggering", "no alert", "silent"]
  },
  {
    id: "access-denied",
    title: "Access Denied / Script Not Found",
    icon: <Lock className="h-6 w-6" />,
    iconColor: "text-purple-400",
    description: "You see 'Access Denied' or can't find the indicator in your list",
    causes: [
      "Your TradingView username hasn't been added to the access list",
      "There's a typo in your TradingView username",
      "You're logged into a different TradingView account",
      "The access grant is still being processed"
    ],
    solutions: [
      {
        step: "Verify Your Username",
        detail: "Double-check your TradingView username on your Profile page. It's case-sensitive and should match exactly what appears on TradingView."
      },
      {
        step: "Check TradingView Account",
        detail: "Make sure you're logged into the correct TradingView account. Click your profile icon on TradingView to verify."
      },
      {
        step: "Wait for Processing",
        detail: "Access grants can take up to 24 hours to process. If you just subscribed, please wait and try again later."
      },
      {
        step: "Look in Invite-Only Scripts",
        detail: "In TradingView, go to Indicators > Invite-Only Scripts tab. Our indicators won't appear in the public search."
      }
    ],
    stillNeedHelp: "If you still can't access the indicator after 24 hours, contact us with your TradingView username and subscription details.",
    keywords: ["access denied", "permission", "can't access", "not found", "locked", "unauthorized"]
  },
  {
    id: "wrong-values",
    title: "Indicator Showing Wrong Values",
    icon: <AlertCircle className="h-6 w-6" />,
    iconColor: "text-orange-400",
    description: "The indicator values don't match what you expect or seem incorrect",
    causes: [
      "Indicator settings don't match your trading strategy",
      "The chart symbol or exchange has different data",
      "Historical data is being calculated differently",
      "Timezone differences affecting calculations"
    ],
    solutions: [
      {
        step: "Review Indicator Settings",
        detail: "Click the gear icon on the indicator and review all settings. Default values may not match your specific strategy requirements."
      },
      {
        step: "Check Symbol and Exchange",
        detail: "Different exchanges can have different price data. Make sure you're viewing the correct symbol (e.g., BTCUSD vs BTCUSDT)."
      },
      {
        step: "Compare with Documentation",
        detail: "Review the indicator documentation to understand how values are calculated. Some indicators use specific formulas that may differ from expectations."
      },
      {
        step: "Test on Multiple Timeframes",
        detail: "Try the indicator on different timeframes to see if the issue persists. Some calculations are timeframe-dependent."
      }
    ],
    stillNeedHelp: "Share a screenshot showing the unexpected values and your settings, and we'll help identify the issue.",
    keywords: ["wrong", "incorrect", "inaccurate", "different", "not matching", "values"]
  },
  {
    id: "slow-loading",
    title: "Indicator Loading Slowly",
    icon: <Clock className="h-6 w-6" />,
    iconColor: "text-blue-400",
    description: "The indicator takes a long time to load or causes TradingView to lag",
    causes: [
      "Too many indicators on the chart at once",
      "Complex calculations on lower timeframes",
      "Browser performance issues",
      "Slow internet connection"
    ],
    solutions: [
      {
        step: "Reduce Indicator Count",
        detail: "Try removing other indicators from your chart. TradingView has limits on how many indicators can run simultaneously."
      },
      {
        step: "Use Higher Timeframes",
        detail: "Lower timeframes (1m, 5m) require more data processing. Try using 15m or higher timeframes for better performance."
      },
      {
        step: "Clear Browser Cache",
        detail: "Clear your browser cache and cookies, then restart the browser. This can resolve many performance issues."
      },
      {
        step: "Try a Different Browser",
        detail: "Chrome typically offers the best TradingView performance. Try switching browsers if you're experiencing lag."
      }
    ],
    stillNeedHelp: "If performance issues persist, let us know your browser, operating system, and how many indicators you're using.",
    keywords: ["slow", "loading", "lag", "performance", "freeze", "stuck"]
  },
  {
    id: "cant-find-indicator",
    title: "Can't Find Indicator in Search",
    icon: <Search className="h-6 w-6" />,
    iconColor: "text-cyan-400",
    description: "You can't find our indicator when searching in TradingView",
    causes: [
      "Searching in the wrong section (public vs invite-only)",
      "Using incorrect search terms",
      "Access hasn't been granted yet",
      "TradingView search index hasn't updated"
    ],
    solutions: [
      {
        step: "Search in Invite-Only Scripts",
        detail: "Our indicators are invite-only. In TradingView, click Indicators > then select the 'Invite-Only Scripts' tab at the top."
      },
      {
        step: "Use Exact Name",
        detail: "Search for the exact indicator name as shown in your purchase confirmation. Partial names may not return results."
      },
      {
        step: "Check Favorites",
        detail: "If you've previously added the indicator, it may be in your Favorites. Check the star icon in the Indicators panel."
      },
      {
        step: "Refresh Indicator List",
        detail: "Log out of TradingView completely, clear cache, and log back in. This refreshes your indicator access list."
      }
    ],
    stillNeedHelp: "Contact us with your TradingView username and we'll verify your access and provide the exact indicator name to search for.",
    keywords: ["find", "search", "locate", "where", "can't find", "not in list"]
  }
];

// Highlight matching text in search results
function highlightText(text: string, query: string) {
  if (!query.trim()) return text;
  
  const parts = text.split(new RegExp(`(${query})`, 'gi'));
  return parts.map((part, index) => 
    part.toLowerCase() === query.toLowerCase() 
      ? <mark key={index} className="bg-emerald-500/30 text-emerald-300 px-0.5 rounded">{part}</mark>
      : part
  );
}

// Contact Support Form Component
function ContactSupportForm({ 
  issueTitle, 
  onClose 
}: { 
  issueTitle: string; 
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const contactMutation = trpc.contact.submit.useMutation({
    onSuccess: () => {
      toast.success(t('contact.success'));
      onClose();
    },
    onError: () => {
      toast.error(t('contact.error'));
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      toast.error("Please fill in all fields");
      return;
    }
    
    setIsSubmitting(true);
    try {
      await contactMutation.mutateAsync({
        name,
        email,
        subject: `Troubleshooting Help: ${issueTitle}`,
        message: `Issue: ${issueTitle}\n\n${message}`
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-4 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold flex items-center gap-2 text-amber-400">
          <Mail className="h-4 w-4" />
          {t('troubleshooting.contactSupport')}
        </h4>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onClose}
          className="h-8 w-8 p-0"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      <p className="text-sm text-muted-foreground mb-4">
        {t('contact.describeProblem')}
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="support-name">{t('contact.name')}</Label>
            <Input
              id="support-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="mt-1"
              required
            />
          </div>
          <div>
            <Label htmlFor="support-email">{t('contact.email')}</Label>
            <Input
              id="support-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="mt-1"
              required
            />
          </div>
        </div>
        <div>
          <Label htmlFor="support-message">{t('contact.message')}</Label>
          <Textarea
            id="support-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your issue in detail..."
            className="mt-1 min-h-[100px]"
            required
          />
        </div>
        <Button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full bg-amber-600 hover:bg-amber-500"
        >
          {isSubmitting ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              {t('contact.sending')}
            </>
          ) : (
            <>
              <Send className="h-4 w-4 mr-2" />
              {t('contact.send')}
            </>
          )}
        </Button>
      </form>
    </div>
  );
}

// Individual Troubleshooting Item Component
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
  const { t } = useLanguage();
  const [feedbackGiven, setFeedbackGiven] = useState<'helpful' | 'not-helpful' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);
  
  const submitFeedback = trpc.system.notifyOwner.useMutation({
    onSuccess: () => {
      toast.success(t('troubleshooting.thankYou'));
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
        title: `Troubleshooting Feedback: ${item.title}`,
        content: `User found this ${helpful ? 'helpful' : 'not helpful'}`
      });
      
      // Show contact form if not helpful
      if (!helpful) {
        setShowContactForm(true);
      }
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
                <span className="font-medium">{t('troubleshooting.wasHelpful')}</span>
              </div>
              {feedbackGiven ? (
                <div className="flex items-center gap-2 text-sm">
                  {feedbackGiven === 'helpful' ? (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <ThumbsUp className="h-4 w-4" />
                      {t('troubleshooting.thankYou')}
                    </span>
                  ) : (
                    <span className="text-amber-400 flex items-center gap-1">
                      <ThumbsDown className="h-4 w-4" />
                      We'll work to improve this.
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
                    {t('troubleshooting.yes')}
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
                    {t('troubleshooting.no')}
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Contact Support Form (appears when user clicks No) */}
          {showContactForm && (
            <ContactSupportForm 
              issueTitle={item.title}
              onClose={() => setShowContactForm(false)}
            />
          )}
          
          {/* Still Need Help */}
          {item.stillNeedHelp && !showContactForm && (
            <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <h4 className="font-semibold mb-2 flex items-center gap-2 text-blue-400">
                <HelpCircle className="h-4 w-4" />
                {t('troubleshooting.stillNeedHelp')}
              </h4>
              <p className="text-sm text-muted-foreground mb-3">{item.stillNeedHelp}</p>
              <Link href="/contact">
                <Button size="sm" variant="outline" className="gap-2 border-blue-500/50 text-blue-400 hover:bg-blue-500/20">
                  <Mail className="h-4 w-4" />
                  {t('troubleshooting.contactSupport')}
                  <ArrowRight className="h-4 w-4" />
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
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  // Filter items based on search query
  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return troubleshootingItems;
    
    const query = searchQuery.toLowerCase();
    return troubleshootingItems.filter(item => 
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.causes.some(cause => cause.toLowerCase().includes(query)) ||
      item.solutions.some(sol => 
        sol.step.toLowerCase().includes(query) || 
        sol.detail.toLowerCase().includes(query)
      ) ||
      item.keywords.some(kw => kw.toLowerCase().includes(query))
    );
  }, [searchQuery]);

  const toggleItem = (id: string) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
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
        title="Troubleshooting Guide | PineScript Market"
        description="Find solutions to common issues with TradingView indicators. Step-by-step troubleshooting for access problems, alerts, and more."
      />
      
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-amber-900/20 to-background py-16">
        <div className="container max-w-4xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-500/20 rounded-full mb-6">
              <Lightbulb className="h-8 w-8 text-amber-400" />
            </div>
            <h1 className="text-4xl font-bold mb-4">{t('troubleshooting.title')}</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              {t('troubleshooting.subtitle')}
            </p>
          </div>
          
          {/* Search Bar */}
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder={t('troubleshooting.search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-14 text-lg bg-card border-border"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 -translate-y-1/2"
                onClick={() => setSearchQuery('')}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Quick Jump Links & Controls */}
      <div className="container max-w-4xl py-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {filteredItems.map(item => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="text-xs px-3 py-1.5 bg-muted rounded-full hover:bg-muted/80 transition-colors"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' });
                  if (!expandedItems.has(item.id)) {
                    toggleItem(item.id);
                  }
                }}
              >
                {item.title.split(' ').slice(0, 3).join(' ')}...
              </a>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={expandAll}>
              {t('troubleshooting.expandAll')}
            </Button>
            <Button variant="outline" size="sm" onClick={collapseAll}>
              {t('troubleshooting.collapseAll')}
            </Button>
          </div>
        </div>

        {/* Results Count */}
        {searchQuery && (
          <p className="text-sm text-muted-foreground mb-4">
            Found {filteredItems.length} {filteredItems.length === 1 ? 'result' : 'results'} for "{searchQuery}"
          </p>
        )}

        {/* Troubleshooting Items */}
        <div className="space-y-4">
          {filteredItems.length > 0 ? (
            filteredItems.map(item => (
              <TroubleshootingCard
                key={item.id}
                item={item}
                searchQuery={searchQuery}
                isExpanded={expandedItems.has(item.id)}
                onToggle={() => toggleItem(item.id)}
              />
            ))
          ) : (
            <Card className="bg-card border-border">
              <CardContent className="py-12 text-center">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No results found</h3>
                <p className="text-muted-foreground mb-4">
                  We couldn't find any troubleshooting articles matching "{searchQuery}"
                </p>
                <Link href="/contact">
                  <Button variant="outline" className="gap-2">
                    <Mail className="h-4 w-4" />
                    {t('troubleshooting.contactSupport')}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>

        {/* General Help Section */}
        <div className="mt-12 p-6 bg-gradient-to-r from-emerald-500/10 to-blue-500/10 rounded-xl border border-emerald-500/20">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-shrink-0">
              <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center">
                <MessageSquare className="h-8 w-8 text-emerald-400" />
              </div>
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-xl font-semibold mb-2">{t('troubleshooting.stillNeedHelp')}</h3>
              <p className="text-muted-foreground">
                Can't find what you're looking for? Our support team is here to help you get the most out of your indicators.
              </p>
            </div>
            <div className="flex gap-3">
              <Link href="/contact">
                <Button className="gap-2 bg-emerald-600 hover:bg-emerald-500">
                  <Mail className="h-4 w-4" />
                  {t('troubleshooting.contactSupport')}
                </Button>
              </Link>
              <Link href="/getting-started">
                <Button variant="outline" className="gap-2">
                  <ExternalLink className="h-4 w-4" />
                  {t('common.getStarted')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
