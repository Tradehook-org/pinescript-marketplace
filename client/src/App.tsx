import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Link, Route, Switch, useLocation } from "wouter";
import { ShoppingCart, User, LogOut, CreditCard, Crown, ExternalLink, Sun, Moon } from "lucide-react";
import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { LoginDialog } from "@/components/LoginDialog";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider, useTheme } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import { LanguageSelector } from "./components/LanguageSelector";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Success from "./pages/Success";
import Orders from "./pages/Orders";
import AdminProducts from "./pages/AdminProducts";
import AdminCoupons from "./pages/AdminCoupons";
import AdminSubscriptions from "./pages/AdminSubscriptions";
import AdminPartnerInquiries from "./pages/AdminPartnerInquiries";
import Referrals from "./pages/Referrals";
import FAQ from "./pages/FAQ";
import Wishlist from "./pages/Wishlist";
import Compare from "./pages/Compare";
import Leaderboard from "./pages/Leaderboard";
import Pricing from "./pages/Pricing";
import Subscription from "./pages/Subscription";
import SubscriptionSuccess from "./pages/SubscriptionSuccess";
import NotFound from "./pages/NotFound";
import { Footer } from "./components/Footer";
import { CookieConsentBanner, CookieConsentProvider } from "./components/CookieConsent";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Contact from "./pages/Contact";
import Disclosures from "./pages/Disclosures";
import Converter from "./pages/Converter";
import Profile from "./pages/Profile";
import CategoryPage from "./pages/CategoryPage";
import Indicators from "./pages/Indicators";
import IndicatorDetail from "./pages/IndicatorDetail";
import NinjaTrader from "./pages/NinjaTrader";
import Kinetick from "./pages/Kinetick";
import TradingViewPartner from "./pages/TradingView";
import GettingStarted from "./pages/GettingStarted";
import Troubleshooting from "./pages/Troubleshooting";
import Partners from "./pages/Partners";

// Global Login Dialog Context
interface LoginDialogContextType {
  openLoginDialog: () => void;
  closeLoginDialog: () => void;
}

const LoginDialogContext = createContext<LoginDialogContextType | null>(null);

export function useLoginDialog() {
  const context = useContext(LoginDialogContext);
  if (!context) {
    throw new Error("useLoginDialog must be used within LoginDialogProvider");
  }
  return context;
}

// Login button component with dialog
function LoginButton() {
  const [showLogin, setShowLogin] = useState(false);
  
  return (
    <>
      <Button onClick={() => setShowLogin(true)}>
        Log In
      </Button>
      <LoginDialog
        open={showLogin}
        onOpenChange={setShowLogin}
        logo="/logo.png"
      />
    </>
  );
}

function Navigation() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [cartCount, setCartCount] = useState(0);
  const logoutMutation = trpc.auth.logout.useMutation();
  const { theme, toggleTheme, switchable } = useTheme();
  
  // Check if user has active subscription
  const { data: subscription } = trpc.subscriptions.getCurrent.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const hasSubscription = subscription?.tier && subscription.tier !== 'free';

  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      try {
        const cart = JSON.parse(savedCart);
        setCartCount(cart.length);
      } catch {
        setCartCount(0);
      }
    }

    const handleStorageChange = () => {
      const savedCart = localStorage.getItem("cart");
      if (savedCart) {
        try {
          const cart = JSON.parse(savedCart);
          setCartCount(cart.length);
        } catch {
          setCartCount(0);
        }
      } else {
        setCartCount(0);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("cartUpdated", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("cartUpdated", handleStorageChange);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      toast.success("Logged out successfully");
      window.location.href = "/";
    } catch (error) {
      toast.error("Failed to logout");
    }
  };

  return (
    <>
      {/* Top Banner with Tradehook.org and PineTest links */}
      <div className="bg-gradient-to-r from-gray-900 via-slate-900 to-gray-900 text-gray-100 py-2.5 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center gap-4 flex-wrap">
          <span className="text-sm text-gray-300">
            <span className="font-semibold text-white">Tradehook</span> — Trading Automation Service
          </span>
          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <a 
                  href="https://tradehook.org" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-white px-4 py-1.5 rounded text-sm font-medium transition-colors shadow-sm"
                >
                  <img src="/partners/tradehook-logo.png" alt="" className="w-4 h-4" />
                  Tradehook.org
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-xs">
                <p className="font-semibold">Trading Automation Platform</p>
                <p className="text-xs text-muted-foreground">Automate your TradingView strategies with webhook-based order execution across multiple brokers.</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <a 
                  href="https://pinetest.manus.space" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-blue-500 hover:bg-blue-400 text-white px-4 py-1.5 rounded text-sm font-medium transition-colors shadow-sm"
                >
                  <img src="/partners/pinetest-logo.png" alt="" className="w-4 h-4" />
                  PineTest
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-xs">
                <p className="font-semibold">Pine Script Strategy Tester</p>
                <p className="text-xs text-muted-foreground">Validate and optimize your trading algorithms with multi-parameter testing and walk-forward analysis.</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <a 
                  href="https://ninjatraderus.pxf.io/MA4jPM?utm_source=pinescript-market&utm_medium=banner&utm_campaign=ninjatrader-partner" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-400 text-white px-4 py-1.5 rounded text-sm font-medium transition-colors shadow-sm"
                >
                  <img src="/partners/ninjatrader-logo.png" alt="" className="w-4 h-4" />
                  NinjaTrader
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-xs">
                <p className="font-semibold">Professional Trading Platform</p>
                <p className="text-xs text-muted-foreground">Award-winning platform for futures & forex trading. Get NinjaTrader FREE with advanced charting and automation.</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <a 
                  href="https://www.tradingview.com/?aff_id=160052&aff_sub=MTMGBS&source=Tradehook" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#2962FF] hover:bg-[#1E88E5] text-white px-4 py-1.5 rounded text-sm font-medium transition-colors shadow-sm"
                >
                  <img src="/partners/tradingview-logo.png" alt="" className="w-4 h-4" />
                  TradingView
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-xs">
                <p className="font-semibold">Advanced Charting Platform</p>
                <p className="text-xs text-muted-foreground">World's most popular charting platform with 50M+ traders. Run Pine Script algorithms with real-time data.</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
      <nav className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <Link href="/" className="flex items-center gap-2 text-xl font-bold text-white hover:text-gray-300">
                <img src="/logo.png" alt="PineScript Market" className="w-8 h-8" />
                <span className="hidden sm:inline">PineScript Market</span>
              </Link>
            <div className="hidden md:flex space-x-6">
              <Link href="/products" className="text-gray-300 hover:text-white">Algorithms</Link>
              <Link href="/indicators" className="text-gray-300 hover:text-white">Indicators</Link>
              <Link href="/pricing" className="flex items-center text-gray-300 hover:text-white">
                <CreditCard className="w-4 h-4 mr-1" />
                Pricing
              </Link>
              <Link href="/faq" className="text-gray-300 hover:text-white">Help</Link>
              <Link href="/compare" className="text-gray-300 hover:text-white">Compare</Link>
              <Link href="/converter" className="text-gray-300 hover:text-white">Converter</Link>
              <Link href="/partners" className="text-gray-300 hover:text-white">Partners</Link>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {/* Language Selector */}
            <LanguageSelector />
            {/* Theme Toggle Button */}
            {switchable && toggleTheme && (
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="text-gray-300 hover:text-white"
              >
                {theme === 'dark' ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )}
              </Button>
            )}
            <Link href="/cart" className="relative p-2 text-gray-300 hover:text-white">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            {isAuthenticated ? (
              <div className="flex items-center space-x-2">
                {hasSubscription && (
                  <Link href="/subscription">
                    <Button variant="ghost" size="sm" className="text-yellow-600">
                      <Crown className="w-4 h-4 mr-1" />
                      {subscription?.tier}
                    </Button>
                  </Link>
                )}
                <Link href="/profile">
                  <Button variant="ghost" size="icon" title="Profile">
                    <User className="w-5 h-5" />
                  </Button>
                </Link>
                <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
                  <LogOut className="w-5 h-5" />
                </Button>
              </div>
            ) : (
              <LoginButton />
            )}
          </div>
        </div>
      </div>
      </nav>
    </>
  );
}

function Router() {
  return (
    <>
      <Navigation />
      <Switch>
        <Route path="/" component={Products} />
        <Route path="/products" component={Products} />
        <Route path="/products/:slug" component={ProductDetail} />
        <Route path="/category/:category" component={CategoryPage} />
        <Route path="/indicators" component={Indicators} />
        <Route path="/indicators/:slug" component={IndicatorDetail} />
        <Route path="/pricing" component={Pricing} />
        <Route path="/subscription" component={Subscription} />
        <Route path="/subscription/success" component={SubscriptionSuccess} />
        <Route path="/cart" component={Cart} />
        <Route path="/checkout" component={Checkout} />
        <Route path="/success" component={Success} />
        <Route path="/orders" component={Orders} />
        <Route path="/referrals" component={Referrals} />
        <Route path="/faq" component={FAQ} />
        <Route path="/wishlist" component={Wishlist} />
        <Route path="/compare" component={Compare} />
        <Route path="/leaderboard" component={Leaderboard} />
        <Route path="/admin/products" component={AdminProducts} />
        <Route path="/admin/coupons" component={AdminCoupons} />
        <Route path="/admin/subscriptions" component={AdminSubscriptions} />
        <Route path="/admin/partners" component={AdminPartnerInquiries} />
        <Route path="/profile" component={Profile} />
        <Route path="/terms" component={Terms} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/contact" component={Contact} />
        <Route path="/disclosures" component={Disclosures} />
        <Route path="/converter" component={Converter} />
        <Route path="/ninjatrader" component={NinjaTrader} />
        <Route path="/kinetick" component={Kinetick} />
        <Route path="/tradingview" component={TradingViewPartner} />
        <Route path="/getting-started" component={GettingStarted} />
        <Route path="/troubleshooting" component={Troubleshooting} />
        <Route path="/partners" component={Partners} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
      <Footer />
      <CookieConsentBanner />
    </>
  );
}

// Global Login Dialog Provider
function GlobalLoginDialogProvider({ children }: { children: ReactNode }) {
  const [showGlobalLogin, setShowGlobalLogin] = useState(false);

  // Listen for hash changes to trigger login dialog
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === "#login") {
        setShowGlobalLogin(true);
        // Clear the hash without triggering another hashchange
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    };

    // Check on mount
    handleHashChange();

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // Listen for custom login event
  useEffect(() => {
    const handleLoginEvent = () => setShowGlobalLogin(true);
    window.addEventListener("openLoginDialog", handleLoginEvent);
    return () => window.removeEventListener("openLoginDialog", handleLoginEvent);
  }, []);

  const contextValue: LoginDialogContextType = {
    openLoginDialog: () => setShowGlobalLogin(true),
    closeLoginDialog: () => setShowGlobalLogin(false),
  };

  return (
    <LoginDialogContext.Provider value={contextValue}>
      {children}
      <LoginDialog
        open={showGlobalLogin}
        onOpenChange={setShowGlobalLogin}
        logo="/logo.png"
        onSuccess={() => {
          setShowGlobalLogin(false);
          window.location.reload();
        }}
      />
    </LoginDialogContext.Provider>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark" switchable={true}>
        <LanguageProvider>
          <CookieConsentProvider>
            <TooltipProvider>
              <GlobalLoginDialogProvider>
                <Toaster />
                <Router />
              </GlobalLoginDialogProvider>
            </TooltipProvider>
          </CookieConsentProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
