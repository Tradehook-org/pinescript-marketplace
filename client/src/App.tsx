import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Link, Route, Switch, useLocation } from "wouter";
import { ShoppingCart, User, LogOut, CreditCard, Crown } from "lucide-react";
import { useState, useEffect } from "react";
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
  const { data: subscription } = trpc.subscriptions.getCurrent.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  useEffect(() => {
    updateCartCount();
    window.addEventListener('cartUpdated', updateCartCount);
    return () => window.removeEventListener('cartUpdated', updateCartCount);
  }, []);

  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCartCount(cart.length);
  };

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      toast.success("Logged out successfully");
      setLocation('/products');
    } catch (error) {
      toast.error("Failed to logout");
    }
  };

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/products">
              <span className="text-xl font-bold hover:text-primary transition-colors cursor-pointer">
                PineScript Market
              </span>
            </Link>
            <div className="hidden md:flex items-center gap-6">
              <Link href="/products">
                <span className="text-sm font-medium hover:text-primary transition-colors cursor-pointer">
                  Algorithms
                </span>
              </Link>
              <Link href="/indicators">
                <span className="text-sm font-medium hover:text-primary transition-colors cursor-pointer">
                  Indicators
                </span>
              </Link>
              <Link href="/pricing">
                <span className="text-sm font-medium hover:text-primary transition-colors cursor-pointer flex items-center gap-1">
                  <Crown className="h-4 w-4" />
                  Pricing
                </span>
              </Link>
              <Link href="/faq">
                <span className="text-sm font-medium hover:text-primary transition-colors cursor-pointer">
                  Help
                </span>
              </Link>
              <Link href="/compare">
                <span className="text-sm font-medium hover:text-primary transition-colors cursor-pointer">
                  Compare
                </span>
              </Link>
              {isAuthenticated && (
                <>
                  <Link href="/subscription">
                    <span className="text-sm font-medium hover:text-primary transition-colors cursor-pointer flex items-center gap-1">
                      <CreditCard className="h-4 w-4" />
                      {subscription ? 'My Plan' : 'Subscribe'}
                    </span>
                  </Link>
                  <Link href="/orders">
                    <span className="text-sm font-medium hover:text-primary transition-colors cursor-pointer">
                      My Orders
                    </span>
                  </Link>
                  <Link href="/referrals">
                    <span className="text-sm font-medium hover:text-primary transition-colors cursor-pointer">
                      Referrals
                    </span>
                  </Link>
                  <Link href="/leaderboard">
                    <span className="text-sm font-medium hover:text-primary transition-colors cursor-pointer">
                      Leaderboard
                    </span>
                  </Link>
                  <Link href="/wishlist">
                    <span className="text-sm font-medium hover:text-primary transition-colors cursor-pointer">
                      Wishlist
                    </span>
                  </Link>
                </>
              )}
              {user?.role === 'admin' && (
                <>
                  <Link href="/admin/products">
                    <span className="text-sm font-medium hover:text-primary transition-colors cursor-pointer">
                      Admin
                    </span>
                  </Link>
                  <Link href="/admin/coupons">
                    <span className="text-sm font-medium hover:text-primary transition-colors cursor-pointer">
                      Coupons
                    </span>
                  </Link>
                  <Link href="/admin/subscriptions">
                    <span className="text-sm font-medium hover:text-primary transition-colors cursor-pointer">
                      Subscribers
                    </span>
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Button>
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link href="/profile">
                  <Button variant="ghost" size="icon" title={user?.name || 'User'}>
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
        <Route path="/help" component={FAQ} />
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

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
