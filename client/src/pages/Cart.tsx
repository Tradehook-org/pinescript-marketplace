import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "wouter";
import { Trash2, ArrowLeft, ShoppingBag, Gift, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";

interface CartItem {
  id: number;
  type: 'product';
  name: string;
  price: string;
  slug: string;
}

export default function Cart() {
  const [cartIds, setCartIds] = useState<number[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [referralCode, setReferralCode] = useState("");
  const [appliedReferral, setAppliedReferral] = useState<any>(null);
  const { isAuthenticated } = useAuth();
  
  // Fetch all products to get details for cart items
  const { data: allProducts, isLoading: productsLoading } = trpc.products.list.useQuery();
  
  const validateCoupon = trpc.coupons.validate.useQuery(
    { code: couponCode },
    { enabled: false }
  );

  const validateReferral = trpc.referrals.validateCode.useQuery(
    { code: referralCode },
    { enabled: false }
  );

  useEffect(() => {
    loadCartIds();
    
    // Listen for cart updates
    const handleCartUpdate = () => loadCartIds();
    window.addEventListener('cartUpdated', handleCartUpdate);
    return () => window.removeEventListener('cartUpdated', handleCartUpdate);
  }, []);

  // When cart IDs or products change, build the cart items
  useEffect(() => {
    if (allProducts && cartIds.length > 0) {
      const items: CartItem[] = [];
      cartIds.forEach(id => {
        const product = allProducts.find(p => p.id === id);
        if (product) {
          items.push({
            id: product.id,
            type: 'product',
            name: product.name,
            price: product.price,
            slug: product.slug
          });
        }
      });
      setCartItems(items);
    } else {
      setCartItems([]);
    }
  }, [allProducts, cartIds]);

  const loadCartIds = () => {
    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    // Handle both old format (just IDs) and new format (objects)
    const ids = savedCart.map((item: number | { id: number }) => 
      typeof item === 'number' ? item : item.id
    );
    setCartIds(ids);
  };

  const removeFromCart = (productId: number) => {
    const updatedIds = cartIds.filter(id => id !== productId);
    localStorage.setItem('cart', JSON.stringify(updatedIds));
    setCartIds(updatedIds);
    toast.success("Removed from cart");
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const clearCart = () => {
    localStorage.setItem('cart', '[]');
    setCartIds([]);
    setCartItems([]);
    toast.success("Cart cleared");
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => sum + parseFloat(item.price), 0).toFixed(2);
  };

  // Calculate bulk discount based on number of items
  const getBulkDiscount = () => {
    const productCount = cartItems.length;
    if (productCount >= 5) return { percent: 20, label: '20% Bulk Discount (5+ items)' };
    if (productCount >= 3) return { percent: 10, label: '10% Bulk Discount (3+ items)' };
    return null;
  };

  const bulkDiscount = getBulkDiscount();

  const getNextDiscountThreshold = () => {
    const productCount = cartItems.length;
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
      window.dispatchEvent(new CustomEvent("openLoginDialog"));
      return;
    }
    
    // Store cart items (with full details) in localStorage for checkout page
    localStorage.setItem('checkoutCart', JSON.stringify(cartItems));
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

  if (productsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (cartItems.length === 0 && cartIds.length === 0) {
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
              {cartItems.map((item, index) => (
                <Card key={`product-${item.id}-${index}`}>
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
                      ✓ {appliedReferral.discountPercent}% referral discount applied
                    </p>
                  )}
                </div>

                <Separator />

                {/* Bulk Discount Info */}
                {bulkDiscount && (
                  <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                    <p className="text-sm font-medium text-green-700 dark:text-green-300">
                      🎉 {bulkDiscount.label}
                    </p>
                  </div>
                )}

                {nextThreshold && cartItems.length > 0 && (
                  <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Add {nextThreshold.needed} more item{nextThreshold.needed > 1 ? 's' : ''} to unlock {nextThreshold.percent}% bulk discount!
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal ({cartItems.length} item{cartItems.length !== 1 ? 's' : ''})</span>
                    <span>${calculateTotal()}</span>
                  </div>
                  {bulkDiscount && (
                    <div key="bulk-discount" className="flex justify-between text-green-600">
                      <span>Bulk Discount ({bulkDiscount.percent}%)</span>
                      <span>-${(parseFloat(calculateTotal()) * bulkDiscount.percent / 100).toFixed(2)}</span>
                    </div>
                  )}
                  {appliedCoupon && (
                    <div key="coupon-discount" className="flex justify-between text-green-600">
                      <span>Coupon ({appliedCoupon.code})</span>
                      <span>
                        -{appliedCoupon.discountType === "percentage"
                          ? `${appliedCoupon.discountValue}%`
                          : `$${appliedCoupon.discountValue}`}
                      </span>
                    </div>
                  )}
                  {appliedReferral && (
                    <div key="referral-discount" className="flex justify-between text-green-600">
                      <span>Referral Discount</span>
                      <span>-{appliedReferral.discountPercent}%</span>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>${calculateTotal()}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Final discounts calculated at checkout
                </p>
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
          </div>
        </div>
      </div>
    </div>
  );
}
