import { SEO } from "@/components/SEO";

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
          
          <div className="prose prose-invert max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">1. Acceptance of Terms</h2>
              <p className="text-muted-foreground">
                By accessing and using PineScript Market ("the Service"), you agree to be bound by these Terms of Service. 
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
              <h2 className="text-2xl font-semibold text-foreground mb-4">5. Risk Disclaimer</h2>
              <p className="text-muted-foreground">
                Trading involves substantial risk of loss and is not suitable for all investors. Past performance 
                is not indicative of future results. Our algorithms and indicators are tools to assist in trading 
                decisions and do not guarantee profits. You are solely responsible for your trading decisions.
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
                PineScript Market shall not be liable for any direct, indirect, incidental, special, or consequential 
                damages resulting from the use or inability to use our Service, including but not limited to trading losses.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">8. Changes to Terms</h2>
              <p className="text-muted-foreground">
                We reserve the right to modify these terms at any time. Continued use of the Service after changes 
                constitutes acceptance of the new terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">9. Contact</h2>
              <p className="text-muted-foreground">
                For questions about these Terms of Service, please contact us through our Contact page.
              </p>
            </section>
          </div>

          <p className="text-sm text-muted-foreground mt-12">
            Last updated: January 2, 2026
          </p>
        </div>
      </div>
    </>
  );
}
