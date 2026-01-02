import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Link, Route, Switch, useLocation } from "wouter";
import { ShoppingCart, User, LogOut, CreditCard, Crown } from "lucide-react";
import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { LoginDialog } from "@/components/LoginDialog";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Success from "./pages/Success";
import Orders from "./pages/Orders";
import AdminProducts from "./pages/AdminProducts";
import AdminCoupons from "./pages/AdminCoupons";
import AdminSubscriptions from "./pages/AdminSubscriptions";
import Referrals from "./pages/Referrals";
import FAQ from "./pages/FAQ";
import Wishlist from "./pages/Wishlist";
import Compare from "./pages/Compare";
import Leaderboard from "./pages/Leaderboard";
import Pricing from "./pages/Pricing";
import Subscription from "./pages/Subscription";
import SubscriptionSuccess from "./pages/SubscriptionSuccess";
import NotFound from "./pages/NotFound";
import Profile from "./pages/Profile";
import CategoryPage from "./pages/CategoryPage";
import Indicators from "./pages/Indicators";
import IndicatorDetail from "./pages/IndicatorDetail";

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
  
  // Check if user has active subscription
  const hasSubscription = user?.subscriptionTier && user.subscriptionTier !== 'free';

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
    <nav className="bg-white border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link href="/">
              <a className="text-xl font-bold text-gray-900 hover:text-gray-700">
                PineScript Market
              </a>
            </Link>
            <div className="hidden md:flex space-x-6">
              <Link href="/products">
                <a className="text-gray-600 hover:text-gray-900">Algorithms</a>
              </Link>
              <Link href="/indicators">
                <a className="text-gray-600 hover:text-gray-900">Indicators</a>
              </Link>
              <Link href="/pricing">
                <a className="flex items-center text-gray-600 hover:text-gray-900">
                  <CreditCard className="w-4 h-4 mr-1" />
                  Pricing
                </a>
              </Link>
              <Link href="/faq">
                <a className="text-gray-600 hover:text-gray-900">Help</a>
              </Link>
              <Link href="/compare">
                <a className="text-gray-600 hover:text-gray-900">Compare</a>
              </Link>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/cart">
              <a className="relative p-2 text-gray-600 hover:text-gray-900">
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </a>
            </Link>
            {isAuthenticated ? (
              <div className="flex items-center space-x-2">
                {hasSubscription && (
                  <Link href="/subscription">
                    <Button variant="ghost" size="sm" className="text-yellow-600">
                      <Crown className="w-4 h-4 mr-1" />
                      {user?.subscriptionTier}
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
        <Route path="/profile" component={Profile} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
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
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <GlobalLoginDialogProvider>
            <Toaster />
            <Router />
          </GlobalLoginDialogProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
