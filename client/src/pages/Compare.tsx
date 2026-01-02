import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";
import { 
  Loader2, 
  BarChart3, 
  Star, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingCart, 
  X, 
  Plus,
  ArrowRight,
  Scale
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Compare() {
  const { data: products, isLoading } = trpc.products.list.useQuery();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const selectedProducts = products?.filter(p => selectedIds.includes(p.id)) || [];

  const addProduct = (id: number) => {
    if (selectedIds.length >= 3) {
      toast.error("Maximum 3 algorithms can be compared at once");
      return;
    }
    if (selectedIds.includes(id)) {
      toast.info("Already selected");
      return;
    }
    setSelectedIds([...selectedIds, id]);
  };

  const removeProduct = (id: number) => {
    setSelectedIds(selectedIds.filter(i => i !== id));
  };

  const addToCart = (productId: number) => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    if (!cart.includes(productId)) {
      cart.push(productId);
      localStorage.setItem("cart", JSON.stringify(cart));
      window.dispatchEvent(new Event('cartUpdated'));
      toast.success("Added to cart!");
    } else {
      toast.info("Already in cart");
    }
  };

  const addAllToCart = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    let added = 0;
    selectedIds.forEach(id => {
      if (!cart.includes(id)) {
        cart.push(id);
        added++;
      }
    });
    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
    if (added > 0) {
      toast.success(`Added ${added} algorithm(s) to cart!`);
    } else {
      toast.info("All selected algorithms already in cart");
    }
  };

  const availableProducts = products?.filter(p => !selectedIds.includes(p.id)) || [];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Helper function to get the best value for a metric
  const getBestValue = (metric: 'winRate' | 'profitFactor' | 'maxDrawdown' | 'avgTrade' | 'price') => {
    if (selectedProducts.length === 0) return null;
    
    if (metric === 'maxDrawdown') {
      // Lower is better for drawdown
      return Math.min(...selectedProducts.map(p => parseFloat(p[metric] || "100")));
    } else if (metric === 'price') {
      // Lower is better for price
      return Math.min(...selectedProducts.map(p => parseFloat(p[metric])));
    } else {
      // Higher is better for other metrics
      return Math.max(...selectedProducts.map(p => parseFloat(p[metric] || "0")));
    }
  };

  const isBestValue = (product: any, metric: 'winRate' | 'profitFactor' | 'maxDrawdown' | 'avgTrade' | 'price') => {
    const best = getBestValue(metric);
    if (best === null) return false;
    
    const value = parseFloat(product[metric] || (metric === 'maxDrawdown' ? "100" : "0"));
    
    if (metric === 'maxDrawdown' || metric === 'price') {
      return value === best && value < 100;
    }
    return value === best && value > 0;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Hero Section */}
      <section className="bg-primary text-primary-foreground py-12">
        <div className="container">
          <div className="flex items-center gap-3 mb-2">
            <Scale className="h-8 w-8" />
            <Badge variant="secondary">Compare Algorithms</Badge>
          </div>
          <h1 className="text-3xl font-bold">Side-by-Side Comparison</h1>
          <p className="text-primary-foreground/80 mt-2">
            Select up to 3 algorithms to compare their features, performance, and pricing
          </p>
        </div>
      </section>

      <div className="container py-8">
        {/* Selection Area */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Select Algorithms to Compare
            </CardTitle>
            <CardDescription>
              Choose up to 3 algorithms from the dropdown below
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4 items-center">
              <Select onValueChange={(value) => addProduct(parseInt(value))}>
                <SelectTrigger className="w-[300px]">
                  <SelectValue placeholder="Add an algorithm..." />
                </SelectTrigger>
                <SelectContent>
                  {availableProducts.map((product) => (
                    <SelectItem key={product.id} value={product.id.toString()}>
                      {product.name} - ${product.price}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedProducts.map((product) => (
                <Badge 
                  key={product.id} 
                  variant="secondary" 
                  className="text-sm py-2 px-3 flex items-center gap-2"
                >
                  {product.name}
                  <button 
                    onClick={() => removeProduct(product.id)}
                    className="hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </Badge>
              ))}

              {selectedIds.length > 0 && (
                <Button variant="outline" size="sm" onClick={() => setSelectedIds([])}>
                  Clear All
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Comparison Table */}
        {selectedProducts.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="text-left p-4 bg-muted font-semibold w-48">Feature</th>
                    {selectedProducts.map((product) => (
                      <th key={product.id} className="text-center p-4 bg-muted min-w-[200px]">
                        <div className="flex flex-col items-center gap-2">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <BarChart3 className="w-6 h-6 text-primary" />
                          </div>
                          <span className="font-bold">{product.name}</span>
                          <Badge variant={product.complexity === "high" ? "destructive" : product.complexity === "medium" ? "default" : "secondary"}>
                            {product.complexity}
                          </Badge>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {/* Price */}
                  <tr className="border-b">
                    <td className="p-4 font-medium flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-green-600" />
                      Price
                    </td>
                    {selectedProducts.map((product) => (
                      <td key={product.id} className="p-4 text-center">
                        <span className={`text-2xl font-bold ${isBestValue(product, 'price') ? 'text-green-600' : ''}`}>
                          ${product.price}
                        </span>
                        {isBestValue(product, 'price') && (
                          <Badge variant="outline" className="ml-2 text-green-600 border-green-600">Best Value</Badge>
                        )}
                      </td>
                    ))}
                  </tr>

                  {/* Win Rate */}
                  <tr className="border-b bg-muted/30">
                    <td className="p-4 font-medium flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-green-600" />
                      Win Rate
                    </td>
                    {selectedProducts.map((product) => (
                      <td key={product.id} className="p-4 text-center">
                        <span className={`text-xl font-semibold ${isBestValue(product, 'winRate') ? 'text-green-600' : ''}`}>
                          {product.winRate ? `${parseFloat(product.winRate).toFixed(1)}%` : 'N/A'}
                        </span>
                        {isBestValue(product, 'winRate') && product.winRate && (
                          <Badge variant="outline" className="ml-2 text-green-600 border-green-600">Best</Badge>
                        )}
                      </td>
                    ))}
                  </tr>

                  {/* Profit Factor */}
                  <tr className="border-b">
                    <td className="p-4 font-medium flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-blue-600" />
                      Profit Factor
                    </td>
                    {selectedProducts.map((product) => (
                      <td key={product.id} className="p-4 text-center">
                        <span className={`text-xl font-semibold ${isBestValue(product, 'profitFactor') ? 'text-blue-600' : ''}`}>
                          {product.profitFactor ? parseFloat(product.profitFactor).toFixed(2) : 'N/A'}
                        </span>
                        {isBestValue(product, 'profitFactor') && product.profitFactor && (
                          <Badge variant="outline" className="ml-2 text-blue-600 border-blue-600">Best</Badge>
                        )}
                      </td>
                    ))}
                  </tr>

                  {/* Max Drawdown */}
                  <tr className="border-b bg-muted/30">
                    <td className="p-4 font-medium flex items-center gap-2">
                      <TrendingDown className="h-4 w-4 text-red-600" />
                      Max Drawdown
                    </td>
                    {selectedProducts.map((product) => (
                      <td key={product.id} className="p-4 text-center">
                        <span className={`text-xl font-semibold ${isBestValue(product, 'maxDrawdown') ? 'text-green-600' : 'text-red-600'}`}>
                          {product.maxDrawdown ? `${parseFloat(product.maxDrawdown).toFixed(1)}%` : 'N/A'}
                        </span>
                        {isBestValue(product, 'maxDrawdown') && product.maxDrawdown && (
                          <Badge variant="outline" className="ml-2 text-green-600 border-green-600">Lowest</Badge>
                        )}
                      </td>
                    ))}
                  </tr>

                  {/* Avg Trade */}
                  <tr className="border-b">
                    <td className="p-4 font-medium flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-green-600" />
                      Avg Trade
                    </td>
                    {selectedProducts.map((product) => (
                      <td key={product.id} className="p-4 text-center">
                        <span className={`text-xl font-semibold ${isBestValue(product, 'avgTrade') ? 'text-green-600' : ''}`}>
                          {product.avgTrade ? `$${parseFloat(product.avgTrade).toFixed(0)}` : 'N/A'}
                        </span>
                        {isBestValue(product, 'avgTrade') && product.avgTrade && (
                          <Badge variant="outline" className="ml-2 text-green-600 border-green-600">Best</Badge>
                        )}
                      </td>
                    ))}
                  </tr>

                  {/* Rating */}
                  <tr className="border-b bg-muted/30">
                    <td className="p-4 font-medium flex items-center gap-2">
                      <Star className="h-4 w-4 text-amber-500" />
                      Rating
                    </td>
                    {selectedProducts.map((product) => (
                      <td key={product.id} className="p-4 text-center">
                        {product.reviewCount > 0 ? (
                          <div className="flex items-center justify-center gap-1">
                            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                            <span className="text-xl font-semibold">
                              {parseFloat(product.averageRating || "0").toFixed(1)}
                            </span>
                            <span className="text-muted-foreground">({product.reviewCount})</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">No reviews</span>
                        )}
                      </td>
                    ))}
                  </tr>

                  {/* Total Trades */}
                  <tr className="border-b">
                    <td className="p-4 font-medium flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-purple-600" />
                      Total Trades (Backtest)
                    </td>
                    {selectedProducts.map((product) => (
                      <td key={product.id} className="p-4 text-center">
                        <span className="text-xl font-semibold">
                          {product.totalTrades || 'N/A'}
                        </span>
                      </td>
                    ))}
                  </tr>

                  {/* Actions */}
                  <tr>
                    <td className="p-4 font-medium">Actions</td>
                    {selectedProducts.map((product) => (
                      <td key={product.id} className="p-4 text-center">
                        <div className="flex flex-col gap-2">
                          <Link href={`/products/${product.slug}`}>
                            <Button variant="outline" className="w-full">
                              View Details
                            </Button>
                          </Link>
                          <Button onClick={() => addToCart(product.id)} className="w-full gap-2">
                            <ShoppingCart className="h-4 w-4" />
                            Add to Cart
                          </Button>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Summary Card */}
            <Card className="mt-8 bg-primary/5 border-primary/20">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-lg">
                      Total for {selectedProducts.length} algorithm{selectedProducts.length > 1 ? 's' : ''}
                    </h3>
                    <p className="text-3xl font-bold text-primary">
                      ${selectedProducts.reduce((sum, p) => sum + parseFloat(p.price), 0).toFixed(2)}
                    </p>
                    {selectedProducts.length >= 3 && (
                      <p className="text-sm text-green-600 font-medium mt-1">
                        Buy 3+ and get 10% off at checkout!
                      </p>
                    )}
                  </div>
                  <div className="flex gap-3">
                    <Button variant="outline" onClick={addAllToCart} className="gap-2">
                      <ShoppingCart className="h-4 w-4" />
                      Add All to Cart
                    </Button>
                    <Link href="/bundles">
                      <Button className="gap-2">
                        View Bundles
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <Card className="text-center py-16">
            <CardContent>
              <Scale className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-2xl font-bold mb-2">No Algorithms Selected</h2>
              <p className="text-muted-foreground mb-6">
                Use the dropdown above to select algorithms for comparison, or browse our catalog first.
              </p>
              <Link href="/products">
                <Button>Browse Algorithms</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
