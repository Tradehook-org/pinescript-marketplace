import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Edit, Trash2, Package } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminBundles() {
  const { data: bundles, isLoading, refetch } = trpc.bundles.list.useQuery();
  const { data: products } = trpc.products.list.useQuery();
  const createMutation = trpc.bundles.create.useMutation();
  const updateMutation = trpc.bundles.update.useMutation();
  const deleteMutation = trpc.bundles.delete.useMutation();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingBundle, setEditingBundle] = useState<any>(null);

  // Form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [longDescription, setLongDescription] = useState("");
  const [discountPercentage, setDiscountPercentage] = useState(20);
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>([]);

  const resetForm = () => {
    setName("");
    setSlug("");
    setDescription("");
    setLongDescription("");
    setDiscountPercentage(20);
    setSelectedProductIds([]);
  };

  const calculatePrices = () => {
    if (!products || selectedProductIds.length === 0) {
      return { originalPrice: 0, bundlePrice: 0 };
    }

    const selectedProducts = products.filter(p => selectedProductIds.includes(p.id));
    const originalPrice = selectedProducts.reduce((sum, p) => sum + parseFloat(p.price), 0);
    const bundlePrice = originalPrice * (1 - discountPercentage / 100);

    return { originalPrice, bundlePrice };
  };

  const handleCreate = async () => {
    if (!name || !slug || !description || selectedProductIds.length === 0) {
      toast.error("Please fill in all required fields and select at least one product");
      return;
    }

    const { originalPrice, bundlePrice } = calculatePrices();

    try {
      await createMutation.mutateAsync({
        name,
        slug,
        description,
        longDescription: longDescription || undefined,
        price: bundlePrice,
        originalPrice,
        discountPercentage,
        productIds: selectedProductIds,
      });

      toast.success("Bundle created successfully!");
      setIsCreateDialogOpen(false);
      resetForm();
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to create bundle");
    }
  };

  const handleEdit = (bundle: any) => {
    setEditingBundle(bundle);
    setName(bundle.name);
    setSlug(bundle.slug);
    setDescription(bundle.description);
    setLongDescription(bundle.longDescription || "");
    setDiscountPercentage(bundle.discountPercentage);
    setSelectedProductIds(bundle.products.map((p: any) => p.id));
    setIsEditDialogOpen(true);
  };

  const handleUpdate = async () => {
    if (!editingBundle) return;

    const { originalPrice, bundlePrice } = calculatePrices();

    try {
      await updateMutation.mutateAsync({
        id: editingBundle.id,
        name,
        description,
        longDescription: longDescription || undefined,
        price: bundlePrice,
        originalPrice,
        discountPercentage,
        productIds: selectedProductIds,
      });

      toast.success("Bundle updated successfully!");
      setIsEditDialogOpen(false);
      resetForm();
      setEditingBundle(null);
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to update bundle");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this bundle?")) return;

    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Bundle deleted successfully!");
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete bundle");
    }
  };

  const toggleProduct = (productId: number) => {
    setSelectedProductIds(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const { originalPrice, bundlePrice } = calculatePrices();

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Bundle Management</h1>
            <p className="text-muted-foreground">Create and manage algorithm bundles with discounts</p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="w-4 h-4 mr-2" />
                Create Bundle
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Bundle</DialogTitle>
                <DialogDescription>
                  Group multiple algorithms together and offer them at a discounted price
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Bundle Name *</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Scalper Pro Bundle"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slug">URL Slug *</Label>
                  <Input
                    id="slug"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="e.g., scalper-pro-bundle"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Short Description *</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description of the bundle"
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="longDescription">Long Description</Label>
                  <Textarea
                    id="longDescription"
                    value={longDescription}
                    onChange={(e) => setLongDescription(e.target.value)}
                    placeholder="Detailed description of what's included"
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="discount">Discount Percentage: {discountPercentage}%</Label>
                  <Input
                    id="discount"
                    type="number"
                    min="1"
                    max="99"
                    value={discountPercentage}
                    onChange={(e) => setDiscountPercentage(parseInt(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Select Products * ({selectedProductIds.length} selected)</Label>
                  <div className="border rounded-lg p-4 max-h-60 overflow-y-auto space-y-2">
                    {products?.map((product) => (
                      <div key={product.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`product-${product.id}`}
                          checked={selectedProductIds.includes(product.id)}
                          onCheckedChange={() => toggleProduct(product.id)}
                        />
                        <label
                          htmlFor={`product-${product.id}`}
                          className="flex-1 text-sm cursor-pointer"
                        >
                          {product.name} - ${product.price}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                {selectedProductIds.length > 0 && (
                  <Card>
                    <CardContent className="pt-6">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Original Price:</span>
                          <span className="line-through text-muted-foreground">${originalPrice.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-lg">
                          <span>Bundle Price:</span>
                          <span className="text-green-600">${bundlePrice.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>You Save:</span>
                          <span>${(originalPrice - bundlePrice).toFixed(2)} ({discountPercentage}%)</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
              <DialogFooter>
                <Button
                  onClick={handleCreate}
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Bundle"
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bundles?.map((bundle) => (
            <Card key={bundle.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <Package className="w-8 h-8 text-primary" />
                  <Badge variant="secondary">{bundle.discountPercentage}% OFF</Badge>
                </div>
                <CardTitle>{bundle.name}</CardTitle>
                <CardDescription>{bundle.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-muted-foreground line-through">
                      ${parseFloat(bundle.originalPrice).toFixed(2)}
                    </div>
                    <div className="text-2xl font-bold text-green-600">
                      ${parseFloat(bundle.price).toFixed(2)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Save ${(parseFloat(bundle.originalPrice) - parseFloat(bundle.price)).toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium mb-2">Includes {bundle.products.length} algorithms:</div>
                    <div className="space-y-1">
                      {bundle.products.map((product: any) => (
                        <div key={product.id} className="text-xs text-muted-foreground">
                          • {product.name}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEdit(bundle)}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(bundle.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {bundles?.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No bundles created yet. Create your first bundle to get started!</p>
            </CardContent>
          </Card>
        )}

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Bundle</DialogTitle>
              <DialogDescription>
                Update bundle details and included products
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Bundle Name *</Label>
                <Input
                  id="edit-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-description">Short Description *</Label>
                <Textarea
                  id="edit-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-longDescription">Long Description</Label>
                <Textarea
                  id="edit-longDescription"
                  value={longDescription}
                  onChange={(e) => setLongDescription(e.target.value)}
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-discount">Discount Percentage: {discountPercentage}%</Label>
                <Input
                  id="edit-discount"
                  type="number"
                  min="1"
                  max="99"
                  value={discountPercentage}
                  onChange={(e) => setDiscountPercentage(parseInt(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-2">
                <Label>Select Products * ({selectedProductIds.length} selected)</Label>
                <div className="border rounded-lg p-4 max-h-60 overflow-y-auto space-y-2">
                  {products?.map((product) => (
                    <div key={product.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`edit-product-${product.id}`}
                        checked={selectedProductIds.includes(product.id)}
                        onCheckedChange={() => toggleProduct(product.id)}
                      />
                      <label
                        htmlFor={`edit-product-${product.id}`}
                        className="flex-1 text-sm cursor-pointer"
                      >
                        {product.name} - ${product.price}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              {selectedProductIds.length > 0 && (
                <Card>
                  <CardContent className="pt-6">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Original Price:</span>
                        <span className="line-through text-muted-foreground">${originalPrice.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg">
                        <span>Bundle Price:</span>
                        <span className="text-green-600">${bundlePrice.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>You Save:</span>
                        <span>${(originalPrice - bundlePrice).toFixed(2)} ({discountPercentage}%)</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
            <DialogFooter>
              <Button
                onClick={handleUpdate}
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update Bundle"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
