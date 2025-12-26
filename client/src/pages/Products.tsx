import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Loader2, TrendingUp, BarChart3 } from "lucide-react";

export default function Products() {
  const { data: products, isLoading } = trpc.products.list.useQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Hero Section */}
      <section className="bg-primary text-primary-foreground py-20">
        <div className="container">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-bold mb-4">Pine Script Algorithm Marketplace</h1>
            <p className="text-xl text-primary-foreground/90">
              Professional trading algorithms and indicators for TradingView. 
              Enhance your trading strategy with battle-tested Pine Script code.
            </p>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-16">
        <div className="container">
          <div className="mb-12">
            <h2 className="text-3xl font-bold mb-2">Available Algorithms</h2>
            <p className="text-muted-foreground">
              Choose from our collection of professional Pine Script algorithms
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products?.map((product) => (
              <Card key={product.id} className="flex flex-col hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      {product.category === "Strategies" ? (
                        <TrendingUp className="w-6 h-6 text-primary" />
                      ) : (
                        <BarChart3 className="w-6 h-6 text-primary" />
                      )}
                    </div>
                    <Badge variant={product.complexity === "low" ? "secondary" : product.complexity === "high" ? "destructive" : "default"}>
                      {product.complexity}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl">{product.name}</CardTitle>
                  <CardDescription className="line-clamp-2">{product.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-3xl font-bold">${product.price}</span>
                    <span className="text-muted-foreground">one-time</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="outline">{product.category}</Badge>
                  </div>
                </CardContent>
                <CardFooter>
                  <Link href={`/products/${product.slug}`} className="w-full">
                    <Button className="w-full" size="lg">
                      View Details
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-4">Why Choose Our Algorithms?</h2>
            <div className="grid md:grid-cols-3 gap-8 mt-12">
              <div>
                <div className="text-4xl mb-3">🎯</div>
                <h3 className="font-semibold mb-2">Battle-Tested</h3>
                <p className="text-sm text-muted-foreground">
                  Each algorithm has been thoroughly tested and refined
                </p>
              </div>
              <div>
                <div className="text-4xl mb-3">📊</div>
                <h3 className="font-semibold mb-2">Professional Grade</h3>
                <p className="text-sm text-muted-foreground">
                  Built with advanced risk management and confirmation systems
                </p>
              </div>
              <div>
                <div className="text-4xl mb-3">⚡</div>
                <h3 className="font-semibold mb-2">Instant Delivery</h3>
                <p className="text-sm text-muted-foreground">
                  Download immediately after purchase and start trading
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
