import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { trpc } from "@/lib/trpc";
import { Plus, Tag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function AdminCoupons() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    code: "",
    discountType: "percentage" as "percentage" | "fixed",
    discountValue: "",
    maxUses: "",
    expiresAt: "",
  });

  const { data: coupons, isLoading, refetch } = trpc.coupons.list.useQuery(undefined, {
    enabled: user?.role === "admin",
  });

  const createCoupon = trpc.coupons.create.useMutation({
    onSuccess: () => {
      toast.success("Coupon created successfully");
      setIsCreateDialogOpen(false);
      setFormData({
        code: "",
        discountType: "percentage",
        discountValue: "",
        maxUses: "",
        expiresAt: "",
      });
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const toggleActive = trpc.coupons.toggleActive.useMutation({
    onSuccess: () => {
      toast.success("Coupon status updated");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  if (loading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    setLocation("/");
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    createCoupon.mutate({
      code: formData.code,
      discountType: formData.discountType,
      discountValue: formData.discountValue,
      ...(formData.maxUses && { maxUses: parseInt(formData.maxUses) }),
      ...(formData.expiresAt && { expiresAt: new Date(formData.expiresAt) }),
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Coupon Management</h1>
            <p className="text-muted-foreground">Create and manage discount codes</p>
          </div>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Coupon
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Coupon</DialogTitle>
                <DialogDescription>
                  Create a discount code for customers to use at checkout
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="code">Coupon Code</Label>
                    <Input
                      id="code"
                      placeholder="SUMMER2024"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="discountType">Discount Type</Label>
                    <Select
                      value={formData.discountType}
                      onValueChange={(value: "percentage" | "fixed") => setFormData({ ...formData, discountType: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percentage">Percentage Off</SelectItem>
                        <SelectItem value="fixed">Fixed Amount Off</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="discountValue">
                      {formData.discountType === "percentage" ? "Percentage (%)" : "Amount ($)"}
                    </Label>
                    <Input
                      id="discountValue"
                      type="number"
                      step="0.01"
                      placeholder={formData.discountType === "percentage" ? "10" : "25.00"}
                      value={formData.discountValue}
                      onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="maxUses">Max Uses (Optional)</Label>
                    <Input
                      id="maxUses"
                      type="number"
                      placeholder="Leave empty for unlimited"
                      value={formData.maxUses}
                      onChange={(e) => setFormData({ ...formData, maxUses: e.target.value })}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="expiresAt">Expiration Date (Optional)</Label>
                    <Input
                      id="expiresAt"
                      type="datetime-local"
                      value={formData.expiresAt}
                      onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={createCoupon.isPending}>
                    {createCoupon.isPending ? "Creating..." : "Create Coupon"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-6">
          {coupons && coupons.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center">
                <Tag className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No coupons created yet</p>
                <Button className="mt-4" onClick={() => setIsCreateDialogOpen(true)}>
                  Create Your First Coupon
                </Button>
              </CardContent>
            </Card>
          )}

          {coupons?.map((coupon) => (
            <Card key={coupon.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <code className="text-2xl font-mono bg-muted px-3 py-1 rounded">
                        {coupon.code}
                      </code>
                      {!coupon.isActive && (
                        <span className="text-sm bg-destructive text-destructive-foreground px-2 py-1 rounded">
                          Inactive
                        </span>
                      )}
                    </CardTitle>
                    <CardDescription className="mt-2">
                      {coupon.discountType === "percentage"
                        ? `${coupon.discountValue}% off`
                        : `$${coupon.discountValue} off`}
                    </CardDescription>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Label htmlFor={`active-${coupon.id}`} className="text-sm">
                      Active
                    </Label>
                    <Switch
                      id={`active-${coupon.id}`}
                      checked={coupon.isActive}
                      onCheckedChange={(checked) => {
                        toggleActive.mutate({ id: coupon.id, isActive: checked });
                      }}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Used</p>
                    <p className="font-medium">
                      {coupon.usedCount} {coupon.maxUses ? `/ ${coupon.maxUses}` : ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Expires</p>
                    <p className="font-medium">
                      {coupon.expiresAt
                        ? new Date(coupon.expiresAt).toLocaleDateString()
                        : "Never"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Created</p>
                    <p className="font-medium">
                      {new Date(coupon.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Stripe ID</p>
                    <p className="font-mono text-xs truncate">
                      {coupon.stripeCouponId || "N/A"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
