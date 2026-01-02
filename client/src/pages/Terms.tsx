import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { AlertTriangle, ExternalLink } from "lucide-react";

export default function Terms() {
  return (
    <>
      <SEO 
        title="Terms of Service" 
        description="Read the Terms of Service for PineScript Market. Learn about subscription terms, TradingView access, risk disclaimers, and intellectual property rights."
      />
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h1 className="text-4xl font-bold text-foreground mb-8">Terms of Service</h1>
          
          {/* Important Disclosures Banner */}
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 mb-8">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-amber-200 font-medium mb-2">
                  Important: Please Read Our Legal Disclosures
                </p>
                <p className="text-xs text-muted-foreground mb-3">
                  Before using our services, you must read and understand our comprehensive legal disclosures, 
                  including risk warnings and hypothetical performance limitations.
                </p>
                <Link 
                  href="/disclosures" 
                  className="inline-flex items-center text-emerald-500 hover:text-emerald-400 text-sm font-medium"
                >
                  View Legal Disclosures <ExternalLink className="h-3 w-3 ml-1" />
                </Link>
              </div>
            </div>
          </div>
          
          <div className="prose prose-invert max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">1. Acceptance of Terms</h2>
              <p className="text-muted-foreground">
                By accessing and using PineScript Market ("the Service"), operated by TradeHook by MTM Global Solutions LLC, 
                you agree to be bound by these Terms of Service and our{" "}
                <Link href="/disclosures" className="text-emerald-500 hover:underline">Legal Disclosures</Link>. 
                If you do not agree to these terms, please do not use our Service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">2. Description of Service</h2>
              <p className="text-muted-foreground">
                PineScript Market provides access to trading algorithms and indicators for TradingView through a subscription-based model. 
                Access to indicators is granted through TradingView's invite-only system within 24 hours of subscription activation.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">3. Subscription and Payments</h2>
              <p className="text-muted-foreground">
                Subscriptions are billed on a monthly or yearly basis. You may cancel your subscription at any time, 
                and you will continue to have access until the end of your current billing period. Refunds are handled 
                on a case-by-case basis.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">4. TradingView Access</h2>
              <p className="text-muted-foreground">
                Access to our indicators requires a valid TradingView account. You must provide your TradingView username 
                to receive indicator access. We are not affiliated with TradingView and are not responsible for any 
                changes to TradingView's platform or policies.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">5. Risk Disclaimer and Disclosures</h2>
              <p className="text-muted-foreground mb-4">
                Trading involves substantial risk of loss and is not suitable for all investors. By using our Service, 
                you acknowledge that you have read, understood, and agree to our comprehensive{" "}
                <Link href="/disclosures" className="text-emerald-500 hover:underline">Legal Disclosures</Link>, which include:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li><strong>Risk Disclosure:</strong> Futures, foreign currency, and options trading contains substantial risk and is not for every investor.</li>
                <li><strong>Hypothetical Performance Disclosure:</strong> Hypothetical performance results have many inherent limitations and should not be relied upon as indicative of future results.</li>
                <li><strong>Live Trade Room Disclosure:</strong> All presentations are for educational purposes only.</li>
                <li><strong>Testimonial Disclosure:</strong> Testimonials may not be representative of all clients.</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                Our algorithms and indicators are tools to assist in trading decisions and do not guarantee profits. 
                You are solely responsible for your trading decisions. Past performance is not indicative of future results.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">6. Intellectual Property</h2>
              <p className="text-muted-foreground">
                All algorithms, indicators, and source code provided through our Service are protected by intellectual 
                property laws. Subscription grants you a personal, non-transferable license to use the indicators. 
                Redistribution, resale, or sharing of access is strictly prohibited.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">7. Limitation of Liability</h2>
              <p className="text-muted-foreground">
                PineScript Market and TradeHook by MTM Global Solutions LLC shall not be liable for any direct, indirect, 
                incidental, special, or consequential damages resulting from the use or inability to use our Service, 
                including but not limited to trading losses. This limitation applies to the fullest extent permitted by law.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">8. Trademark Notice</h2>
              <p className="text-muted-foreground">
                NinjaTrader® is a registered trademark of NinjaTrader Group, LLC. No NinjaTrader company has any 
                affiliation with the owner, developer, or provider of the products or services described herein.
                TradingView is a trademark of TradingView Inc. We are not affiliated with TradingView Inc.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">9. Changes to Terms</h2>
              <p className="text-muted-foreground">
                We reserve the right to modify these terms at any time. Continued use of the Service after changes 
                constitutes acceptance of the new terms. We will notify users of material changes via email or 
                prominent notice on our website.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">10. Contact</h2>
              <p className="text-muted-foreground">
                For questions about these Terms of Service, please contact us at{" "}
                <a href="mailto:mtmgbs@tradehook.tech" className="text-emerald-500 hover:underline">mtmgbs@tradehook.tech</a>{" "}
                or through our{" "}
                <Link href="/contact" className="text-emerald-500 hover:underline">Contact page</Link>.
              </p>
            </section>
          </div>

          {/* Related Documents */}
          <div className="mt-12 p-6 bg-card rounded-lg border border-border">
            <h3 className="text-lg font-semibold text-foreground mb-4">Related Documents</h3>
            <div className="flex flex-wrap gap-4">
              <Link 
                href="/disclosures" 
                className="text-emerald-500 hover:text-emerald-400 text-sm font-medium"
              >
                Legal Disclosures →
              </Link>
              <Link 
                href="/privacy" 
                className="text-emerald-500 hover:text-emerald-400 text-sm font-medium"
              >
                Privacy Policy →
              </Link>
              <Link 
                href="/contact" 
                className="text-emerald-500 hover:text-emerald-400 text-sm font-medium"
              >
                Contact Us →
              </Link>
            </div>
          </div>

          <p className="text-sm text-muted-foreground mt-8">
            © {new Date().getFullYear()} TradeHook by MTM Global Solutions LLC. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Last updated: January 2, 2026
          </p>
        </div>
      </div>
    </>
  );
}
