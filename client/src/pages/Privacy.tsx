import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { Cookie, Shield, BarChart3, Megaphone, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Privacy() {
  const openCookiePreferences = () => {
    window.dispatchEvent(new CustomEvent('openCookiePreferences'));
  };

  return (
    <>
      <SEO 
        title="Privacy Policy" 
        description="Learn how PineScript Market collects, uses, and protects your personal information. Read our privacy policy for details on data handling, cookies, and your rights."
      />
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h1 className="text-4xl font-bold text-foreground mb-8">Privacy Policy</h1>
          
          <div className="prose prose-invert max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">1. Information We Collect</h2>
              <p className="text-muted-foreground">
                We collect information you provide directly to us, including your name, email address, 
                TradingView username, and payment information. We also collect usage data to improve our services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">2. How We Use Your Information</h2>
              <p className="text-muted-foreground">
                We use your information to provide and maintain our Service, process payments, grant TradingView 
                indicator access, communicate with you about your account, and improve our algorithms and services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">3. Information Sharing</h2>
              <p className="text-muted-foreground">
                We do not sell your personal information. We may share your information with third-party service 
                providers (such as payment processors) who assist us in operating our Service. Your TradingView 
                username is used solely to grant indicator access.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">4. Data Security</h2>
              <p className="text-muted-foreground">
                We implement appropriate security measures to protect your personal information. However, no method 
                of transmission over the Internet is 100% secure, and we cannot guarantee absolute security.
              </p>
            </section>

            {/* Expanded Cookie Policy Section */}
            <section id="cookies" className="scroll-mt-20">
              <h2 className="text-2xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <Cookie className="h-6 w-6 text-emerald-500" />
                5. Cookie Policy
              </h2>
              
              <p className="text-muted-foreground mb-6">
                This section explains how we use cookies and similar technologies on our website. We are committed 
                to being transparent about the technologies we use and giving you control over your preferences.
              </p>

              {/* What are cookies */}
              <div className="bg-gray-800/30 rounded-lg p-6 mb-6 border border-gray-700">
                <h3 className="text-lg font-semibold text-foreground mb-3">What Are Cookies?</h3>
                <p className="text-muted-foreground text-sm">
                  Cookies are small text files that are stored on your device when you visit a website. They help 
                  websites remember your preferences, understand how you use the site, and provide personalized 
                  experiences. Cookies can be "session" cookies (deleted when you close your browser) or "persistent" 
                  cookies (remain on your device for a set period).
                </p>
              </div>

              {/* Cookie Types */}
              <h3 className="text-lg font-semibold text-foreground mb-4">Types of Cookies We Use</h3>
              
              <div className="space-y-4 mb-6">
                {/* Essential Cookies */}
                <div className="bg-gray-800/30 rounded-lg p-5 border border-gray-700">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-emerald-500/10 rounded-lg flex-shrink-0">
                      <Shield className="h-5 w-5 text-emerald-500" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-foreground">Essential Cookies</h4>
                        <span className="text-xs text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">Always Active</span>
                      </div>
                      <p className="text-muted-foreground text-sm mb-3">
                        These cookies are necessary for the website to function properly and cannot be disabled. 
                        They enable core functionality such as security, authentication, and session management.
                      </p>
                      <div className="bg-gray-900/50 rounded p-3">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-left text-gray-400">
                              <th className="pb-2">Cookie Name</th>
                              <th className="pb-2">Purpose</th>
                              <th className="pb-2">Duration</th>
                            </tr>
                          </thead>
                          <tbody className="text-muted-foreground">
                            <tr>
                              <td className="py-1 font-mono text-xs">session_token</td>
                              <td className="py-1">User authentication</td>
                              <td className="py-1">Session</td>
                            </tr>
                            <tr>
                              <td className="py-1 font-mono text-xs">cookie-consent</td>
                              <td className="py-1">Stores your cookie preferences</td>
                              <td className="py-1">1 year</td>
                            </tr>
                            <tr>
                              <td className="py-1 font-mono text-xs">cookie-preferences</td>
                              <td className="py-1">Detailed cookie settings</td>
                              <td className="py-1">1 year</td>
                            </tr>
                            <tr>
                              <td className="py-1 font-mono text-xs">csrf_token</td>
                              <td className="py-1">Security protection</td>
                              <td className="py-1">Session</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Analytics Cookies */}
                <div className="bg-gray-800/30 rounded-lg p-5 border border-gray-700">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg flex-shrink-0">
                      <BarChart3 className="h-5 w-5 text-blue-500" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-foreground">Analytics Cookies</h4>
                        <span className="text-xs text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded">Optional</span>
                      </div>
                      <p className="text-muted-foreground text-sm mb-3">
                        These cookies help us understand how visitors interact with our website by collecting 
                        and reporting information anonymously. This helps us improve our services and user experience.
                      </p>
                      <div className="bg-gray-900/50 rounded p-3">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-left text-gray-400">
                              <th className="pb-2">Cookie Name</th>
                              <th className="pb-2">Purpose</th>
                              <th className="pb-2">Duration</th>
                            </tr>
                          </thead>
                          <tbody className="text-muted-foreground">
                            <tr>
                              <td className="py-1 font-mono text-xs">_analytics_id</td>
                              <td className="py-1">Distinguishes unique visitors</td>
                              <td className="py-1">1 year</td>
                            </tr>
                            <tr>
                              <td className="py-1 font-mono text-xs">_analytics_session</td>
                              <td className="py-1">Tracks page views in a session</td>
                              <td className="py-1">30 minutes</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      <p className="text-muted-foreground text-xs mt-3">
                        We use privacy-focused analytics that do not track you across websites and respect 
                        Do Not Track settings.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Marketing Cookies */}
                <div className="bg-gray-800/30 rounded-lg p-5 border border-gray-700">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-purple-500/10 rounded-lg flex-shrink-0">
                      <Megaphone className="h-5 w-5 text-purple-500" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-foreground">Marketing Cookies</h4>
                        <span className="text-xs text-purple-500 bg-purple-500/10 px-2 py-0.5 rounded">Optional</span>
                      </div>
                      <p className="text-muted-foreground text-sm mb-3">
                        These cookies may be set by our advertising partners to build a profile of your interests 
                        and show you relevant advertisements on other sites. They do not directly store personal 
                        information but are based on uniquely identifying your browser and device.
                      </p>
                      <div className="bg-gray-900/50 rounded p-3">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-left text-gray-400">
                              <th className="pb-2">Cookie Name</th>
                              <th className="pb-2">Purpose</th>
                              <th className="pb-2">Duration</th>
                            </tr>
                          </thead>
                          <tbody className="text-muted-foreground">
                            <tr>
                              <td className="py-1 font-mono text-xs">_fbp</td>
                              <td className="py-1">Facebook advertising</td>
                              <td className="py-1">3 months</td>
                            </tr>
                            <tr>
                              <td className="py-1 font-mono text-xs">_gcl_au</td>
                              <td className="py-1">Google Ads conversion tracking</td>
                              <td className="py-1">3 months</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      <p className="text-muted-foreground text-xs mt-3">
                        Marketing cookies are only loaded if you give explicit consent.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Managing Cookies */}
              <div className="bg-emerald-500/5 rounded-lg p-6 border border-emerald-500/20 mb-6">
                <div className="flex items-start gap-3">
                  <Settings className="h-6 w-6 text-emerald-500 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Managing Your Cookie Preferences</h3>
                    <p className="text-muted-foreground text-sm mb-4">
                      You can change your cookie preferences at any time. When you first visit our website, 
                      you'll see a cookie consent banner where you can accept all cookies, reject non-essential 
                      cookies, or customize your preferences.
                    </p>
                    <Button 
                      onClick={openCookiePreferences}
                      className="bg-emerald-600 hover:bg-emerald-700"
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      Manage Cookie Preferences
                    </Button>
                  </div>
                </div>
              </div>

              {/* Browser Controls */}
              <h3 className="text-lg font-semibold text-foreground mb-3">Browser Cookie Controls</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Most web browsers allow you to control cookies through their settings. You can typically:
              </p>
              <ul className="list-disc list-inside text-muted-foreground text-sm space-y-2 mb-6">
                <li>View what cookies are stored on your device</li>
                <li>Delete all or specific cookies</li>
                <li>Block third-party cookies</li>
                <li>Block cookies from specific sites</li>
                <li>Block all cookies (note: this may affect website functionality)</li>
                <li>Delete all cookies when you close your browser</li>
              </ul>
              <p className="text-muted-foreground text-sm">
                Please note that blocking essential cookies may prevent you from using certain features of our 
                website, such as logging in or making purchases.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">6. Your Rights</h2>
              <p className="text-muted-foreground mb-4">
                Under GDPR, CCPA, and other privacy regulations, you have the following rights regarding your personal data:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li><strong>Right to Access:</strong> Request a copy of the personal data we hold about you</li>
                <li><strong>Right to Rectification:</strong> Request correction of inaccurate personal data</li>
                <li><strong>Right to Erasure:</strong> Request deletion of your personal data ("right to be forgotten")</li>
                <li><strong>Right to Restrict Processing:</strong> Request limitation of how we use your data</li>
                <li><strong>Right to Data Portability:</strong> Receive your data in a structured, machine-readable format</li>
                <li><strong>Right to Object:</strong> Object to processing of your personal data for certain purposes</li>
                <li><strong>Right to Withdraw Consent:</strong> Withdraw consent for data processing at any time</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                To exercise any of these rights, please contact us through our{" "}
                <Link href="/contact" className="text-emerald-500 hover:underline">Contact page</Link>.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">7. Data Retention</h2>
              <p className="text-muted-foreground">
                We retain your information for as long as your account is active or as needed to provide services. 
                We may retain certain information as required by law or for legitimate business purposes. Cookie 
                data is retained according to the durations specified in the cookie tables above.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">8. International Data Transfers</h2>
              <p className="text-muted-foreground">
                Your information may be transferred to and processed in countries other than your country of 
                residence. We ensure appropriate safeguards are in place to protect your data in accordance 
                with applicable data protection laws.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">9. Children's Privacy</h2>
              <p className="text-muted-foreground">
                Our Service is not intended for users under 18 years of age. We do not knowingly collect 
                personal information from children.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">10. Changes to This Policy</h2>
              <p className="text-muted-foreground">
                We may update this Privacy Policy from time to time. We will notify you of any changes by 
                posting the new policy on this page and updating the "Last updated" date. Material changes 
                will be communicated via email or prominent notice on our website.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">11. Contact Us</h2>
              <p className="text-muted-foreground">
                If you have questions about this Privacy Policy or our data practices, please contact us at{" "}
                <a href="mailto:mtmgbs@tradehook.tech" className="text-emerald-500 hover:underline">
                  mtmgbs@tradehook.tech
                </a>{" "}
                or through our{" "}
                <Link href="/contact" className="text-emerald-500 hover:underline">Contact page</Link>.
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
