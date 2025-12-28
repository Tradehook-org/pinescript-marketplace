import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "wouter";
import { Trash2, ArrowLeft, ShoppingBag, Gift } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";

interface CartItem {
  id: number;
  type?: 'product' | 'bundle';
  name: string;
  price: string;
  slug?: string;
}

export default function Cart() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [referralCode, setReferralCode] = useState("");
  const [appliedReferral, setAppliedReferral] = useState<any>(null);
  const { isAuthenticated } = useAuth();
  
  const validateCoupon = trpc.coupons.validate.useQuery(
    { code: couponCode },
    { enabled: false }
  );

  const validateReferral = trpc.referrals.validateCode.useQuery(
    { code: referralCode },
    { enabled: false }
  );

  useEffect(() => {
    loadCart();
    
    // Listen for cart updates
    const handleCartUpdate = () => loadCart();
    window.addEventListener('cartUpdated', handleCartUpdate);
    return () => window.removeEventListener('cartUpdated', handleCartUpdate);
  }, []);

  const loadCart = () => {
    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCart(savedCart);
  };

  const removeFromCart = (productId: number) => {
    const updatedCart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    setCart(updatedCart);
    toast.success("Removed from cart");
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const clearCart = () => {
    localStorage.setItem('cart', '[]');
    setCart([]);
    toast.success("Cart cleared");
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + parseFloat(item.price), 0).toFixed(2);
  };

  // Calculate bulk discount based on number of items
  const getBulkDiscount = () => {
    const productCount = cart.filter(item => item.type !== 'bundle').length;
    if (productCount >= 5) return { percent: 20, label: '20% Bulk Discount (5+ items)' };
    if (productCount >= 3) return { percent: 10, label: '10% Bulk Discount (3+ items)' };
    return null;
  };

  const bulkDiscount = getBulkDiscount();

  const getNextDiscountThreshold = () => {
    const productCount = cart.filter(item => item.type !== 'bundle').length;
    if (productCount < 3) return { needed: 3 - productCount, percent: 10 };
    if (productCount < 5) return { needed: 5 - productCount, percent: 20 };
    return null;
  };

  const nextThreshold = getNextDiscountThreshold();

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    
    try {
      const result = await validateCoupon.refetch();
      if (result.data) {
        setAppliedCoupon(result.data);
        toast.success(`Coupon ${result.data.code} applied!`);
      }
    } catch (error: any) {
      toast.error(error.message || "Invalid coupon code");
      setAppliedCoupon(null);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode("");
    setAppliedCoupon(null);
    toast.success("Coupon removed");
  };

  const handleApplyReferral = async () => {
    if (!referralCode.trim()) return;
    
    try {
      const result = await validateReferral.refetch();
      if (result.data?.valid) {
        setAppliedReferral(result.data);
        toast.success(result.data.message);
      } else {
        toast.error(result.data?.message || "Invalid referral code");
        setAppliedReferral(null);
      }
    } catch (error: any) {
      toast.error("Invalid referral code");
      setAppliedReferral(null);
    }
  };

  const handleRemoveReferral = () => {
    setReferralCode("");
    setAppliedReferral(null);
    toast.success("Referral code removed");
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.error("Please log in to continue");
      window.location.href = getLoginUrl();
      return;
    }
    
    // Store cart and coupon in localStorage for checkout page
    localStorage.setItem('checkoutCart', JSON.stringify(cart));
    if (appliedCoupon) {
      localStorage.setItem('checkoutCoupon', appliedCoupon.code);
    }
    if (appliedReferral) {
      localStorage.setItem('checkoutReferral', referralCode);
    } else {
      localStorage.removeItem('checkoutReferral');
    }
    // Store bulk discount
    if (bulkDiscount) {
      localStorage.setItem('checkoutBulkDiscount', JSON.stringify(bulkDiscount));
    } else {
      localStorage.removeItem('checkoutBulkDiscount');
    }
    window.location.href = '/checkout';
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-16">
          <div className="max-w-2xl mx-auto text-center">
            <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h1 className="text-3xl font-bold mb-4">Your cart is empty</h1>
            <p className="text-muted-foreground mb-8">
              Browse our collection of Pine Script algorithms to get started
            </p>
            <Link href="/products">
              <Button size="lg">
                Browse Products
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        <Link href="/products">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Continue Shopping
          </Button>
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <h1 className="text-3xl font-bold mb-6">Shopping Cart</h1>
            
            <div className="space-y-4">
              {cart.map((item, index) => (
                <Card key={`${item.type || 'product'}-${item.id}-${index}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <Link href={`/products/${item.slug}`}>
                          <h3 className="font-semibold text-lg hover:text-primary transition-colors">
                            {item.name}
                          </h3>
                        </Link>
                        <p className="text-muted-foreground text-sm mt-1">
                          Pine Script Algorithm
                        </p>
                      </div>
                      <div className="flex items-center gap-6">
                        <span className="text-2xl font-bold">${item.price}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFromCart(item.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="mt-6">
              <Button variant="outline" onClick={clearCart}>
                Clear Cart
              </Button>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="coupon">Coupon Code</Label>
                  <div className="flex gap-2">
                    <Input
                      id="coupon"
                      placeholder="Enter code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      disabled={!!appliedCoupon}
                    />
                    {appliedCoupon ? (
                      <Button
                        variant="outline"
                        onClick={handleRemoveCoupon}
                      >
                        Remove
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        onClick={handleApplyCoupon}
                        disabled={!couponCode.trim()}
                      >
                        Apply
                      </Button>
                    )}
                  </div>
                  {appliedCoupon && (
                    <p className="text-sm text-green-600">
                      ✓ {appliedCoupon.discountType === "percentage"
                        ? `${appliedCoupon.discountValue}% off`
                        : `$${appliedCoupon.discountValue} off`} applied
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="referral" className="flex items-center gap-2">
                    <Gift className="w-4 h-4" />
                    Referral Code
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="referral"
                      placeholder="Friend's code"
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                      disabled={!!appliedReferral}
                    />
                    {appliedReferral ? (
                      <Button
                        variant="outline"
                        onClick={handleRemoveReferral}
                      >
                        Remove
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        onClick={handleApplyReferral}
                        disabled={!referralCode.trim()}
                      >
                        Apply
                      </Button>
                    )}
                  </div>
                  {appliedReferral && (
                    <p className="text-sm text-green-600">
                      ✓ {appliedReferral.discount}% referral discount applied!
                    </p>
                  )}
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>${calculateTotal()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Items</span>
                    <span>{cart.length}</span>
                  </div>
                  {bulkDiscount && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>{bulkDiscount.label}</span>
                      <span>-{bulkDiscount.percent}%</span>
                    </div>
                  )}
                  {appliedCoupon && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Coupon Discount</span>
                      <span>
                        -{appliedCoupon.discountType === "percentage"
                          ? `${appliedCoupon.discountValue}%`
                          : `$${appliedCoupon.discountValue}`}
                      </span>
                    </div>
                  )}
                  {appliedReferral && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Referral Discount</span>
                      <span>-{appliedReferral.discount}%</span>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>${calculateTotal()}</span>
                </div>
                {appliedCoupon && (
                  <p className="text-xs text-muted-foreground">
                    Final discount will be calculated at checkout
                  </p>
                )}
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full" 
                  size="lg"
                  onClick={handleCheckout}
                >
                  Proceed to Checkout
                </Button>
              </CardFooter>
            </Card>

            {nextThreshold && (
              <div className="mt-6 p-4 bg-primary/10 border border-primary/20 rounded-lg">
                <h3 className="font-semibold mb-1 text-sm text-primary">Unlock More Savings!</h3>
                <p className="text-sm text-muted-foreground">
                  Add {nextThreshold.needed} more algorithm{nextThreshold.needed > 1 ? 's' : ''} to get <strong>{nextThreshold.percent}% off</strong> your order!
                </p>
              </div>
            )}

            <div className="mt-6 p-4 bg-muted/50 rounded-lg">
              <h3 className="font-semibold mb-2 text-sm">What you get:</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li key="download">✓ Instant download access</li>
                <li key="source">✓ Full Pine Script source code</li>
                <li key="lifetime">✓ Lifetime access</li>
                <li key="license">✓ Personal use license</li>
              </ul>
            </div>

            <div className="mt-4 p-4 bg-muted/50 rounded-lg">
              <h3 className="font-semibold mb-2 text-sm">Bulk Discounts:</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li key="discount-3" className={cart.filter(i => i.type !== 'bundle').length >= 3 ? 'text-green-600 font-medium' : ''}>• Buy 3+ algorithms: 10% off</li>
                <li key="discount-5" className={cart.filter(i => i.type !== 'bundle').length >= 5 ? 'text-green-600 font-medium' : ''}>• Buy 5+ algorithms: 20% off</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
