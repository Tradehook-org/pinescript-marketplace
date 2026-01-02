import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Cookie, X, Settings, Shield } from "lucide-react";

const COOKIE_CONSENT_KEY = "cookie-consent";
const COOKIE_PREFERENCES_KEY = "cookie-preferences";

export type CookiePreferences = {
  essential: boolean; // Always true, required for site functionality
  analytics: boolean;
  marketing: boolean;
};

const defaultPreferences: CookiePreferences = {
  essential: true,
  analytics: false,
  marketing: false,
};

export function useCookieConsent() {
  const [hasConsented, setHasConsented] = useState<boolean | null>(null);
  const [preferences, setPreferences] = useState<CookiePreferences>(defaultPreferences);

  useEffect(() => {
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    const savedPreferences = localStorage.getItem(COOKIE_PREFERENCES_KEY);
    
    if (consent === "true") {
      setHasConsented(true);
      if (savedPreferences) {
        try {
          setPreferences(JSON.parse(savedPreferences));
        } catch {
          setPreferences(defaultPreferences);
        }
      }
    } else if (consent === "false") {
      setHasConsented(false);
    } else {
      setHasConsented(null);
    }
  }, []);

  const acceptAll = () => {
    const allAccepted: CookiePreferences = {
      essential: true,
      analytics: true,
      marketing: true,
    };
    localStorage.setItem(COOKIE_CONSENT_KEY, "true");
    localStorage.setItem(COOKIE_PREFERENCES_KEY, JSON.stringify(allAccepted));
    setHasConsented(true);
    setPreferences(allAccepted);
  };

  const rejectNonEssential = () => {
    const essentialOnly: CookiePreferences = {
      essential: true,
      analytics: false,
      marketing: false,
    };
    localStorage.setItem(COOKIE_CONSENT_KEY, "true");
    localStorage.setItem(COOKIE_PREFERENCES_KEY, JSON.stringify(essentialOnly));
    setHasConsented(true);
    setPreferences(essentialOnly);
  };

  const savePreferences = (prefs: CookiePreferences) => {
    localStorage.setItem(COOKIE_CONSENT_KEY, "true");
    localStorage.setItem(COOKIE_PREFERENCES_KEY, JSON.stringify(prefs));
    setHasConsented(true);
    setPreferences(prefs);
  };

  return {
    hasConsented,
    preferences,
    acceptAll,
    rejectNonEssential,
    savePreferences,
  };
}

export function CookieConsentBanner() {
  const { hasConsented, preferences, acceptAll, rejectNonEssential, savePreferences } = useCookieConsent();
  const [showCustomize, setShowCustomize] = useState(false);
  const [customPrefs, setCustomPrefs] = useState<CookiePreferences>(preferences);

  // Don't render if user has already consented
  if (hasConsented !== null) {
    return null;
  }

  const handleSaveCustom = () => {
    savePreferences(customPrefs);
    setShowCustomize(false);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-gray-900/95 backdrop-blur-sm border-t border-gray-700 shadow-lg">
      <div className="max-w-6xl mx-auto">
        {!showCustomize ? (
          // Main Banner
          <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
            <div className="flex items-start gap-3 flex-1">
              <div className="p-2 bg-emerald-500/10 rounded-lg flex-shrink-0">
                <Cookie className="h-6 w-6 text-emerald-500" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">We Value Your Privacy</h3>
                <p className="text-sm text-muted-foreground">
                  We use cookies to enhance your browsing experience, analyze site traffic, and personalize content. 
                  By clicking "Accept All", you consent to our use of cookies. Read our{" "}
                  <Link href="/privacy" className="text-emerald-500 hover:underline">
                    Privacy Policy
                  </Link>{" "}
                  for more information.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 w-full lg:w-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCustomize(true)}
                className="flex-1 lg:flex-none"
              >
                <Settings className="h-4 w-4 mr-2" />
                Customize
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={rejectNonEssential}
                className="flex-1 lg:flex-none"
              >
                Reject Non-Essential
              </Button>
              <Button
                size="sm"
                onClick={acceptAll}
                className="flex-1 lg:flex-none bg-emerald-600 hover:bg-emerald-700"
              >
                Accept All
              </Button>
            </div>
          </div>
        ) : (
          // Customize Panel
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-emerald-500" />
                <h3 className="font-semibold text-foreground">Cookie Preferences</h3>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCustomize(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="grid gap-4 md:grid-cols-3">
              {/* Essential Cookies */}
              <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-foreground">Essential</span>
                  <span className="text-xs text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded">Always Active</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Required for the website to function properly. Cannot be disabled.
                </p>
              </div>

              {/* Analytics Cookies */}
              <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-foreground">Analytics</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={customPrefs.analytics}
                      onChange={(e) => setCustomPrefs({ ...customPrefs, analytics: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-gray-600 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-emerald-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
                <p className="text-xs text-muted-foreground">
                  Help us understand how visitors interact with our website.
                </p>
              </div>

              {/* Marketing Cookies */}
              <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-foreground">Marketing</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={customPrefs.marketing}
                      onChange={(e) => setCustomPrefs({ ...customPrefs, marketing: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-gray-600 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-emerald-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
                <p className="text-xs text-muted-foreground">
                  Used to deliver personalized advertisements and track ad performance.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={rejectNonEssential}
              >
                Reject All Non-Essential
              </Button>
              <Button
                size="sm"
                onClick={handleSaveCustom}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                Save Preferences
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CookieConsentBanner;
