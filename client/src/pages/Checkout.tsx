import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Link, useLocation } from "wouter";
import { Loader2, ArrowLeft, CreditCard, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

interface CartItem {
  id: number;
  type?: 'product' | 'bundle';
  name: string;
  price: string;
  slug?: string;
}

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasAcknowledgedDisclosures, setHasAcknowledgedDisclosures] = useState(false);
  
  const createSessionMutation = trpc.checkout.createSession.useMutation();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast.error("Please log in to checkout");
      window.dispatchEvent(new CustomEvent("openLoginDialog"));
      return;
    }

    // Load cart from localStorage
    const checkoutCart = JSON.parse(localStorage.getItem('checkoutCart') || '[]');
    if (checkoutCart.length === 0) {
      setLocation('/cart');
      return;
    }
    setCart(checkoutCart);
    
    // Load coupon from localStorage if exists
    const savedCoupon = localStorage.getItem('checkoutCoupon');
    if (savedCoupon) {
      setCouponCode(savedCoupon);
    }
  }, [authLoading, isAuthenticated, setLocation]);

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + parseFloat(item.price), 0).toFixed(2);
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      toast.error("Please log in to continue");
      window.dispatchEvent(new CustomEvent("openLoginDialog"));
      return;
    }

    if (!hasAcknowledgedDisclosures) {
      toast.error("Please acknowledge the risk disclosures before proceeding");
      return;
    }

    setIsProcessing(true);

    try {
      const items = cart.map(item => ({
        type: item.type || 'product',
        id: item.id
      }));
      const result = await createSessionMutation.mutateAsync({ 
        items,
        couponCode: couponCode || undefined
      });
      
      // Open Stripe Checkout in new tab
      window.open(result.checkoutUrl, '_blank');
      toast.success("Redirecting to checkout...");
      
      // Clear checkout cart and coupon after opening Stripe
      localStorage.removeItem('checkoutCart');
      localStorage.removeItem('checkoutCoupon');
    } catch (error: any) {
      toast.error(error.message || "Failed to create checkout session");
      setIsProcessing(false);
    }
  };

  if (authLoading || cart.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        <Link href="/cart">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Cart
          </Button>
        </Link>

        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Checkout</h1>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Order Summary */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {cart.map((item, index) => (
                    <div key={`${item.type || 'product'}-${item.id}-${index}`} className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-medium">{item.name}</h3>
                        <p className="text-sm text-muted-foreground">Pine Script Algorithm</p>
                      </div>
                      <span className="font-semibold">${item.price}</span>
                    </div>
                  ))}

                  <Separator />

                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>${calculateTotal()}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Payment Info */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Payment Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <div className="p-3 bg-muted rounded-md">
                      {user?.email || 'No email provided'}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Name</label>
                    <div className="p-3 bg-muted rounded-md">
                      {user?.name || 'No name provided'}
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3 text-sm text-muted-foreground">
                    <p key="secure">• Secure payment powered by Stripe</p>
                    <p key="instant">• Instant access after payment</p>
                    <p key="download">• Download links sent to your email</p>
                  </div>

                  {/* Risk Disclosure Acknowledgment */}
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
                      <div className="space-y-3">
                        <p className="text-sm text-amber-200 font-medium">
                          Important Risk Disclosure
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Trading involves substantial risk. Past performance is not indicative of future results. 
                          Please read our full disclosures before purchasing.
                        </p>
                        <div className="flex items-start space-x-2">
                          <Checkbox
                            id="disclosures"
                            checked={hasAcknowledgedDisclosures}
                            onCheckedChange={(checked) => setHasAcknowledgedDisclosures(checked === true)}
                            className="mt-0.5"
                          />
                          <label
                            htmlFor="disclosures"
                            className="text-sm leading-tight cursor-pointer"
                          >
                            I have read and understand the{" "}
                            <Link href="/disclosures" className="text-emerald-500 hover:text-emerald-400 underline">
                              Legal Disclosures
                            </Link>
                            , including the Risk Disclosure and Hypothetical Performance Disclosure.
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Button 
                    onClick={handleCheckout} 
                    className="w-full" 
                    size="lg"
                    disabled={isProcessing || createSessionMutation.isPending || !hasAcknowledgedDisclosures}
                  >
                    {isProcessing || createSessionMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4 mr-2" />
                        Pay ${calculateTotal()}
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    By completing your purchase, you agree to our{" "}
                    <Link href="/terms" className="text-emerald-500 hover:underline">Terms of Service</Link>
                    {" "}and{" "}
                    <Link href="/privacy" className="text-emerald-500 hover:underline">Privacy Policy</Link>
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
