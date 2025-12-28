import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  HelpCircle, 
  Download, 
  Code, 
  Settings, 
  CreditCard, 
  RefreshCw, 
  Shield, 
  Mail,
  ExternalLink,
  ChevronRight,
  BookOpen,
  Zap,
  AlertCircle
} from "lucide-react";

export default function FAQ() {
  const installationSteps = [
    {
      step: 1,
      title: "Purchase and Download",
      description: "After completing your purchase, go to 'My Orders' and click the download button to get your .pine file."
    },
    {
      step: 2,
      title: "Open TradingView",
      description: "Log into your TradingView account and open any chart where you want to apply the algorithm."
    },
    {
      step: 3,
      title: "Open Pine Script Editor",
      description: "Click on 'Pine Editor' at the bottom of the chart, or press Alt+P (Cmd+P on Mac)."
    },
    {
      step: 4,
      title: "Create New Script",
      description: "Click the 'Open' dropdown and select 'New blank indicator' or 'New blank strategy'."
    },
    {
      step: 5,
      title: "Paste the Code",
      description: "Open your downloaded .pine file in a text editor, copy all the code, and paste it into the Pine Editor."
    },
    {
      step: 6,
      title: "Save and Add to Chart",
      description: "Click 'Save' (Ctrl+S), name your script, then click 'Add to Chart' to apply it."
    }
  ];

  const faqs = [
    {
      category: "Purchasing",
      icon: CreditCard,
      questions: [
        {
          q: "What payment methods do you accept?",
          a: "We accept all major credit cards (Visa, Mastercard, American Express) through our secure Stripe payment system. All transactions are encrypted and PCI-compliant."
        },
        {
          q: "Can I get a refund?",
          a: "Due to the digital nature of our products, we generally don't offer refunds once the code has been downloaded. However, if you experience technical issues, please contact us and we'll work to resolve them."
        },
        {
          q: "Do you offer discounts for multiple purchases?",
          a: "Yes! We offer bulk purchase discounts: Buy 3+ algorithms and get 10% off, buy 5+ and get 20% off. We also have bundle packages that offer significant savings."
        },
        {
          q: "Are there any recurring fees?",
          a: "No, all purchases are one-time payments. Once you buy an algorithm, it's yours forever with no subscription fees."
        }
      ]
    },
    {
      category: "Installation & Setup",
      icon: Download,
      questions: [
        {
          q: "What TradingView plan do I need?",
          a: "Our indicators work with any TradingView plan, including the free tier. However, strategies that use backtesting features may require a paid plan for full functionality."
        },
        {
          q: "Can I use the algorithms on multiple charts?",
          a: "Yes! Once added to your TradingView account, you can apply the algorithm to any chart and any number of charts simultaneously."
        },
        {
          q: "Will the algorithms work on any market?",
          a: "Most of our algorithms are designed to work across different markets (stocks, forex, crypto, futures). Check each product description for specific market recommendations."
        },
        {
          q: "How do I update to a newer version?",
          a: "If we release updates, you'll receive an email notification. Simply download the new version from 'My Orders' and replace the code in your Pine Editor."
        }
      ]
    },
    {
      category: "Technical Support",
      icon: Settings,
      questions: [
        {
          q: "The algorithm isn't showing signals. What should I do?",
          a: "First, ensure you're using the correct timeframe (check product description). Also verify the algorithm is enabled on your chart and that your chart has enough historical data loaded."
        },
        {
          q: "Can I modify the algorithm parameters?",
          a: "Yes! All our algorithms have adjustable input parameters. Click the settings gear icon on the algorithm in your chart to access and modify these settings."
        },
        {
          q: "The code shows an error when I paste it. Help!",
          a: "Make sure you're copying the entire code including all lines. Also ensure you're using 'New blank indicator' or 'New blank strategy' (not 'New script') in Pine Editor."
        },
        {
          q: "Can I use these algorithms for automated trading?",
          a: "Our algorithms provide signals and analysis. For automated execution, you'll need to connect TradingView to a broker that supports automated trading via webhooks or alerts."
        }
      ]
    },
    {
      category: "Account & Orders",
      icon: RefreshCw,
      questions: [
        {
          q: "How do I access my purchased algorithms?",
          a: "Log into your account and go to 'My Orders'. All your purchased algorithms will be listed there with download buttons."
        },
        {
          q: "I lost my downloaded file. Can I re-download?",
          a: "Yes! Your purchases are permanently linked to your account. Simply go to 'My Orders' and download again anytime."
        },
        {
          q: "Can I share my purchased algorithms?",
          a: "No, each purchase is licensed for personal use only. Sharing or redistributing the code violates our terms of service."
        },
        {
          q: "How does the referral program work?",
          a: "Share your unique referral code with friends. When they make a purchase using your code, they get a discount and you earn credit towards future purchases. Check the 'Referrals' page for your code and stats."
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Hero Section */}
      <section className="bg-primary text-primary-foreground py-16">
        <div className="container">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-4">
              <BookOpen className="h-10 w-10" />
              <Badge variant="secondary" className="text-sm">Help Center</Badge>
            </div>
            <h1 className="text-4xl font-bold mb-4">FAQ & Documentation</h1>
            <p className="text-xl text-primary-foreground/90">
              Everything you need to know about purchasing, installing, and using our Pine Script algorithms.
            </p>
          </div>
        </div>
      </section>

      <div className="container py-12">
        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => document.getElementById('installation')?.scrollIntoView({ behavior: 'smooth' })}>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Download className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Installation Guide</h3>
                <p className="text-sm text-muted-foreground">Step-by-step setup</p>
              </div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' })}>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-green-500/10 rounded-lg">
                <HelpCircle className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <h3 className="font-semibold">FAQs</h3>
                <p className="text-sm text-muted-foreground">Common questions</p>
              </div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => document.getElementById('tips')?.scrollIntoView({ behavior: 'smooth' })}>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-amber-500/10 rounded-lg">
                <Zap className="h-6 w-6 text-amber-500" />
              </div>
              <div>
                <h3 className="font-semibold">Pro Tips</h3>
                <p className="text-sm text-muted-foreground">Get the most value</p>
              </div>
            </CardContent>
          </Card>
          <a href="mailto:support@pinescriptmarket.com">
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 bg-blue-500/10 rounded-lg">
                  <Mail className="h-6 w-6 text-blue-500" />
                </div>
                <div>
                  <h3 className="font-semibold">Contact Support</h3>
                  <p className="text-sm text-muted-foreground">Get help</p>
                </div>
              </CardContent>
            </Card>
          </a>
        </div>

        {/* Installation Guide */}
        <section id="installation" className="mb-16">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Code className="h-6 w-6 text-primary" />
                How to Install Pine Script Algorithms in TradingView
              </CardTitle>
              <CardDescription>
                Follow these simple steps to get your algorithms running on TradingView
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6">
                {installationSteps.map((step, index) => (
                  <div key={step.step} className="flex gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                        {step.step}
                      </div>
                      {index < installationSteps.length - 1 && (
                        <div className="w-0.5 h-full bg-border ml-5 mt-2" />
                      )}
                    </div>
                    <div className="pb-6">
                      <h3 className="font-semibold text-lg mb-1">{step.title}</h3>
                      <p className="text-muted-foreground">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-amber-700 dark:text-amber-400">Important Note</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Make sure to save your script with a unique name. If you're replacing an existing script, 
                      TradingView will ask if you want to overwrite it. Always keep a backup of your original files.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-4">
                <a href="https://www.tradingview.com/pine-script-docs/" target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="gap-2">
                    <ExternalLink className="h-4 w-4" />
                    TradingView Pine Script Docs
                  </Button>
                </a>
                <Link href="/products">
                  <Button className="gap-2">
                    Browse Algorithms
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="mb-16">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <HelpCircle className="h-6 w-6 text-primary" />
            Frequently Asked Questions
          </h2>
          
          <div className="grid gap-6">
            {faqs.map((category) => (
              <Card key={category.category}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <category.icon className="h-5 w-5 text-primary" />
                    {category.category}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    {category.questions.map((faq, index) => (
                      <AccordionItem key={index} value={`${category.category}-${index}`}>
                        <AccordionTrigger className="text-left">
                          {faq.q}
                        </AccordionTrigger>
                        <AccordionContent className="text-muted-foreground">
                          {faq.a}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Pro Tips Section */}
        <section id="tips" className="mb-16">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Zap className="h-6 w-6 text-amber-500" />
            Pro Tips for Maximum Value
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-3">🎯 Match Algorithm to Your Style</h3>
                <p className="text-muted-foreground">
                  Scalping algorithms work best on 1-5 minute charts, while swing trading algorithms 
                  are designed for 4H-Daily timeframes. Check the product description for recommended settings.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-3">📊 Backtest Before Live Trading</h3>
                <p className="text-muted-foreground">
                  Use TradingView's strategy tester to backtest algorithms on historical data. 
                  This helps you understand performance and optimize parameters for your market.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-3">🔔 Set Up Alerts</h3>
                <p className="text-muted-foreground">
                  Most algorithms support TradingView alerts. Right-click on the indicator and 
                  select "Add Alert" to get notified of trading signals via email, SMS, or push notification.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-3">💰 Use Bundle Discounts</h3>
                <p className="text-muted-foreground">
                  Our bundles offer 20-50% savings compared to individual purchases. 
                  Check out the Scalper Bundle, Swing Trader Bundle, or Complete Suite for best value.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Still Need Help */}
        <Card className="bg-primary text-primary-foreground">
          <CardContent className="p-8 text-center">
            <Shield className="h-12 w-12 mx-auto mb-4 opacity-90" />
            <h2 className="text-2xl font-bold mb-2">Still Need Help?</h2>
            <p className="text-primary-foreground/90 mb-6 max-w-xl mx-auto">
              Our support team is here to help you get the most out of your algorithms. 
              Don't hesitate to reach out with any questions.
            </p>
            <div className="flex justify-center gap-4">
              <a href="mailto:support@pinescriptmarket.com">
                <Button variant="secondary" className="gap-2">
                  <Mail className="h-4 w-4" />
                  Email Support
                </Button>
              </a>
              <Link href="/products">
                <Button variant="outline" className="gap-2 bg-transparent border-primary-foreground/30 hover:bg-primary-foreground/10">
                  Browse Products
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
