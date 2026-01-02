import { useState } from "react";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { 
  ArrowRight, 
  Code2, 
  Copy, 
  Check, 
  Download, 
  Loader2, 
  Lock, 
  Sparkles,
  AlertTriangle,
  FileCode,
  Zap
} from "lucide-react";
import { toast } from "sonner";

// Sample PineScript code for demonstration
const SAMPLE_PINESCRIPT = `//@version=5
indicator("Simple Moving Average Crossover", overlay=true)

// Input parameters
fastLength = input.int(9, "Fast MA Length", minval=1)
slowLength = input.int(21, "Slow MA Length", minval=1)

// Calculate moving averages
fastMA = ta.sma(close, fastLength)
slowMA = ta.sma(close, slowLength)

// Plot the moving averages
plot(fastMA, "Fast MA", color=color.blue, linewidth=2)
plot(slowMA, "Slow MA", color=color.red, linewidth=2)

// Detect crossovers
bullishCross = ta.crossover(fastMA, slowMA)
bearishCross = ta.crossunder(fastMA, slowMA)

// Plot signals
plotshape(bullishCross, "Buy Signal", shape.triangleup, location.belowbar, color.green, size=size.small)
plotshape(bearishCross, "Sell Signal", shape.triangledown, location.abovebar, color.red, size=size.small)

// Alert conditions
alertcondition(bullishCross, "Bullish Crossover", "Fast MA crossed above Slow MA")
alertcondition(bearishCross, "Bearish Crossover", "Fast MA crossed below Slow MA")`;

export default function Converter() {
  const { user, isLoading: authLoading } = useAuth();
  const [pineScript, setPineScript] = useState("");
  const [ninjaScript, setNinjaScript] = useState("");
  const [copied, setCopied] = useState(false);

  // Get user's subscription status
  const { data: subscription, isLoading: subLoading } = trpc.subscriptions.getCurrent.useQuery(
    undefined,
    { enabled: !!user }
  );

  const convertMutation = trpc.converter.convert.useMutation({
    onSuccess: (data) => {
      setNinjaScript(data.ninjaScript);
      toast.success("Conversion complete!", {
        description: "Your PineScript has been converted to NinjaScript."
      });
    },
    onError: (error) => {
      toast.error("Conversion failed", {
        description: error.message
      });
    }
  });

  const hasActiveSubscription = subscription?.status === 'active';
  const isLoading = authLoading || subLoading;

  const handleConvert = () => {
    if (!pineScript.trim()) {
      toast.error("Please enter PineScript code to convert");
      return;
    }
    convertMutation.mutate({ pineScript });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ninjaScript);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (_) {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleDownload = () => {
    const blob = new Blob([ninjaScript], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ConvertedIndicator.cs";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Downloaded ConvertedIndicator.cs");
  };

  const loadSample = () => {
    setPineScript(SAMPLE_PINESCRIPT);
    setNinjaScript("");
    toast.info("Sample PineScript loaded", {
      description: "Click 'Convert to NinjaScript' to see the conversion."
    });
  };

  return (
    <>
      <SEO 
        title="PineScript to NinjaScript Converter" 
        description="Convert your TradingView PineScript indicators to NinjaTrader 8 NinjaScript with our AI-powered converter. Subscription required."
      />
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-emerald-900/30 via-background to-blue-900/20 border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-emerald-500/10 rounded-xl">
                <Code2 className="h-8 w-8 text-emerald-500" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">PineScript to NinjaScript Converter</h1>
                <p className="text-muted-foreground">AI-powered code conversion for TradingView to NinjaTrader</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
              <div className="flex items-center gap-3 bg-card/50 rounded-lg p-4 border border-border">
                <Sparkles className="h-5 w-5 text-amber-500" />
                <div>
                  <p className="font-medium text-foreground">AI-Powered</p>
                  <p className="text-sm text-muted-foreground">Intelligent code analysis</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-card/50 rounded-lg p-4 border border-border">
                <FileCode className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="font-medium text-foreground">Complete Output</p>
                  <p className="text-sm text-muted-foreground">Ready-to-compile C# code</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-card/50 rounded-lg p-4 border border-border">
                <Zap className="h-5 w-5 text-emerald-500" />
                <div>
                  <p className="font-medium text-foreground">Instant Results</p>
                  <p className="text-sm text-muted-foreground">Convert in seconds</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Subscription Gate */}
          {!isLoading && !hasActiveSubscription && (
            <Card className="mb-8 border-amber-500/50 bg-amber-500/5">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="p-3 bg-amber-500/10 rounded-full">
                  <Lock className="h-6 w-6 text-amber-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">Subscription Required</h3>
                  <p className="text-muted-foreground text-sm">
                    The PineScript to NinjaScript converter is available exclusively for subscribers. 
                    Subscribe to any plan to unlock this powerful tool.
                  </p>
                </div>
                <Link href="/pricing">
                  <Button className="bg-emerald-600 hover:bg-emerald-700">
                    View Plans
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Not logged in */}
          {!isLoading && !user && (
            <Card className="mb-8 border-blue-500/50 bg-blue-500/5">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="p-3 bg-blue-500/10 rounded-full">
                  <Lock className="h-6 w-6 text-blue-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">Sign In Required</h3>
                  <p className="text-muted-foreground text-sm">
                    Please sign in to access the converter. You'll need an active subscription to use this feature.
                  </p>
                </div>
                <Link href="/pricing">
                  <Button variant="outline">
                    Get Started
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Converter Interface */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Panel */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <img 
                        src="https://www.tradingview.com/static/images/logo-preview.png" 
                        alt="TradingView" 
                        className="h-5 w-5 rounded"
                      />
                      PineScript v5
                    </CardTitle>
                    <CardDescription>Paste your TradingView indicator code</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={loadSample}>
                    Load Sample
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder={`//@version=5
indicator("My Indicator", overlay=true)

// Your PineScript code here...`}
                  className="min-h-[400px] font-mono text-sm bg-gray-900 border-gray-700"
                  value={pineScript}
                  onChange={(e) => setPineScript(e.target.value)}
                  disabled={!hasActiveSubscription}
                />
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    {pineScript.length.toLocaleString()} characters
                  </p>
                  <Button 
                    onClick={handleConvert}
                    disabled={!hasActiveSubscription || !pineScript.trim() || convertMutation.isPending}
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    {convertMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Converting...
                      </>
                    ) : (
                      <>
                        Convert to NinjaScript
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Output Panel */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <img 
                        src="https://ninjatrader.com/favicon.ico" 
                        alt="NinjaTrader" 
                        className="h-5 w-5"
                      />
                      NinjaScript (C#)
                    </CardTitle>
                    <CardDescription>Converted NinjaTrader 8 code</CardDescription>
                  </div>
                  {ninjaScript && (
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={handleCopy}>
                        {copied ? (
                          <Check className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                      <Button variant="outline" size="sm" onClick={handleDownload}>
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Converted NinjaScript code will appear here..."
                  className="min-h-[400px] font-mono text-sm bg-gray-900 border-gray-700"
                  value={ninjaScript}
                  readOnly
                />
                {ninjaScript && (
                  <p className="mt-4 text-xs text-muted-foreground">
                    {ninjaScript.length.toLocaleString()} characters • Ready to use in NinjaTrader 8
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Conversion Notes */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Important Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-muted-foreground">
                <div>
                  <h4 className="font-semibold text-foreground mb-2">What Gets Converted</h4>
                  <ul className="space-y-1 list-disc list-inside">
                    <li>Indicator declarations and properties</li>
                    <li>Input parameters with validation</li>
                    <li>Technical analysis functions (SMA, EMA, RSI, MACD, etc.)</li>
                    <li>Plot statements and colors</li>
                    <li>Crossover/crossunder logic</li>
                    <li>Basic mathematical operations</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-2">Manual Review Recommended</h4>
                  <ul className="space-y-1 list-disc list-inside">
                    <li>Complex conditional logic may need adjustment</li>
                    <li>Custom functions require verification</li>
                    <li>Multi-timeframe features need testing</li>
                    <li>Drawing objects may need manual tweaking</li>
                    <li>Always test in NinjaTrader before live trading</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Function Reference */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Function Mapping Reference</CardTitle>
              <CardDescription>Common PineScript to NinjaScript function conversions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-4 text-muted-foreground font-medium">PineScript v5</th>
                      <th className="text-left py-2 px-4 text-muted-foreground font-medium">NinjaScript</th>
                      <th className="text-left py-2 px-4 text-muted-foreground font-medium">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono text-xs">
                    <tr className="border-b border-border/50">
                      <td className="py-2 px-4 text-blue-400">ta.sma(close, 20)</td>
                      <td className="py-2 px-4 text-emerald-400">SMA(Close, 20)[0]</td>
                      <td className="py-2 px-4 text-muted-foreground font-sans">Explicit series access</td>
                    </tr>
                    <tr className="border-b border-border/50">
                      <td className="py-2 px-4 text-blue-400">ta.ema(src, len)</td>
                      <td className="py-2 px-4 text-emerald-400">EMA(input, period)[0]</td>
                      <td className="py-2 px-4 text-muted-foreground font-sans"></td>
                    </tr>
                    <tr className="border-b border-border/50">
                      <td className="py-2 px-4 text-blue-400">ta.rsi(close, 14)</td>
                      <td className="py-2 px-4 text-emerald-400">RSI(14, 3)[0]</td>
                      <td className="py-2 px-4 text-muted-foreground font-sans">Has smoothing parameter</td>
                    </tr>
                    <tr className="border-b border-border/50">
                      <td className="py-2 px-4 text-blue-400">ta.crossover(a, b)</td>
                      <td className="py-2 px-4 text-emerald-400">CrossAbove(a, b, 1)</td>
                      <td className="py-2 px-4 text-muted-foreground font-sans">Requires lookback param</td>
                    </tr>
                    <tr className="border-b border-border/50">
                      <td className="py-2 px-4 text-blue-400">ta.crossunder(a, b)</td>
                      <td className="py-2 px-4 text-emerald-400">CrossBelow(a, b, 1)</td>
                      <td className="py-2 px-4 text-muted-foreground font-sans"></td>
                    </tr>
                    <tr className="border-b border-border/50">
                      <td className="py-2 px-4 text-blue-400">ta.highest(high, 20)</td>
                      <td className="py-2 px-4 text-emerald-400">MAX(High, 20)[0]</td>
                      <td className="py-2 px-4 text-muted-foreground font-sans"></td>
                    </tr>
                    <tr className="border-b border-border/50">
                      <td className="py-2 px-4 text-blue-400">ta.lowest(low, 20)</td>
                      <td className="py-2 px-4 text-emerald-400">MIN(Low, 20)[0]</td>
                      <td className="py-2 px-4 text-muted-foreground font-sans"></td>
                    </tr>
                    <tr>
                      <td className="py-2 px-4 text-blue-400">na</td>
                      <td className="py-2 px-4 text-emerald-400">double.NaN</td>
                      <td className="py-2 px-4 text-muted-foreground font-sans">Undefined value</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
