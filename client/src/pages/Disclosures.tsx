import { SEO } from "@/components/SEO";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, BarChart3, Users, MessageSquare, Shield, Printer } from "lucide-react";

export default function Disclosures() {
  const currentYear = new Date().getFullYear();

  return (
    <>
      <SEO 
        title="Legal Disclosures" 
        description="Important legal disclosures, risk warnings, and regulatory information for PineScript Market trading algorithms and indicators."
      />
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <div className="bg-gradient-to-b from-gray-900 to-background border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center">
              <Shield className="h-16 w-16 text-emerald-500 mx-auto mb-6" />
              <h1 className="text-4xl font-bold text-foreground mb-4">Legal Disclosures</h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Important information about trading risks, hypothetical performance, and regulatory disclosures.
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Copyright Notice */}
          <div className="text-center mb-12 p-6 bg-card rounded-lg border border-border">
            <p className="text-lg text-foreground font-semibold mb-4">
              © {currentYear} TradeHook by MTM Global Solutions LLC. All rights reserved.
            </p>
            <Button 
              variant="outline" 
              onClick={() => window.print()}
              className="no-print"
            >
              <Printer className="h-4 w-4 mr-2" />
              Print This Page
            </Button>
          </div>

          <div className="space-y-8">
            {/* Risk Disclosure */}
            <Card className="bg-card border-border">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-500/10 rounded-lg">
                    <AlertTriangle className="h-6 w-6 text-red-500" />
                  </div>
                  <CardTitle className="text-xl">Risk Disclosure</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Futures, foreign currency and options trading contains substantial risk and is not for every investor. 
                  An investor could potentially lose all or more than the initial investment. Risk capital is money that 
                  can be lost without jeopardizing ones' financial security or lifestyle. Only risk capital should be used 
                  for trading and only those with sufficient risk capital should consider trading. Past performance is not 
                  necessarily indicative of future results.
                </p>
              </CardContent>
            </Card>

            {/* Hypothetical Performance Disclosure */}
            <Card className="bg-card border-border">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-500/10 rounded-lg">
                    <BarChart3 className="h-6 w-6 text-amber-500" />
                  </div>
                  <CardTitle className="text-xl">Hypothetical Performance Disclosure</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Hypothetical performance results have many inherent limitations, some of which are described below. 
                  No representation is being made that any account will or is likely to achieve profits or losses similar 
                  to those shown; in fact, there are frequently sharp differences between hypothetical performance results 
                  and the actual results subsequently achieved by any particular trading program.
                </p>
                <p className="text-muted-foreground leading-relaxed mt-4">
                  One of the limitations of hypothetical performance results is that they are generally prepared with the 
                  benefit of hindsight. In addition, hypothetical trading does not involve financial risk, and no hypothetical 
                  trading record can completely account for the impact of financial risk of actual trading.
                </p>
                <p className="text-muted-foreground leading-relaxed mt-4">
                  For example, the ability to withstand losses or to adhere to a particular trading program in spite of 
                  trading losses are material points which can also adversely affect actual trading results. There are 
                  numerous other factors related to the markets in general or to the implementation of any specific trading 
                  program which cannot be fully accounted for in the preparation of hypothetical performance results and 
                  all which can adversely affect trading results.
                </p>
              </CardContent>
            </Card>

            {/* Live Trade Room Disclosure */}
            <Card className="bg-card border-border">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <Users className="h-6 w-6 text-blue-500" />
                  </div>
                  <CardTitle className="text-xl">Live Trade Room Disclosure</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  This presentation is for educational purposes only and the opinions expressed are those of the presenter 
                  only. All trades presented should be considered hypothetical and should not be expected to be replicated 
                  in a live trading account.
                </p>
              </CardContent>
            </Card>

            {/* Testimonial Disclosure */}
            <Card className="bg-card border-border">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/10 rounded-lg">
                    <MessageSquare className="h-6 w-6 text-purple-500" />
                  </div>
                  <CardTitle className="text-xl">Testimonial Disclosure</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Testimonials appearing on this website may not be representative of other clients or customers and is 
                  not a guarantee of future performance or success.
                </p>
              </CardContent>
            </Card>

            {/* Trademark Notice */}
            <Card className="bg-card border-border">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-500/10 rounded-lg">
                    <Shield className="h-6 w-6 text-gray-500" />
                  </div>
                  <CardTitle className="text-xl">Trademark Notice</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  NinjaTrader® is a registered trademark of NinjaTrader Group, LLC. No NinjaTrader company has any 
                  affiliation with the owner, developer, or provider of the products or services described herein, or 
                  any interest, ownership or otherwise, in any such product or service, or endorses, recommends or 
                  approves any such product or service.
                </p>
              </CardContent>
            </Card>

            {/* Additional Information */}
            <div className="bg-gray-800/50 rounded-lg p-6 border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Questions About Our Disclosures?</h3>
              <p className="text-muted-foreground mb-4">
                If you have any questions about these disclosures or need additional information, please don't hesitate 
                to contact us.
              </p>
              <a 
                href="/contact" 
                className="inline-flex items-center text-emerald-500 hover:text-emerald-400 font-medium"
              >
                Contact Us →
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
