import { useState, useEffect, createContext, useContext, useCallback } from "react";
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

// Context for cookie consent
interface CookieConsentContextType {
  hasConsented: boolean | null;
  preferences: CookiePreferences;
  acceptAll: () => void;
  rejectNonEssential: () => void;
  savePreferences: (prefs: CookiePreferences) => void;
  openPreferences: () => void;
  isPreferencesOpen: boolean;
}

const CookieConsentContext = createContext<CookieConsentContextType | null>(null);

export function useCookieConsent() {
  const context = useContext(CookieConsentContext);
  if (!context) {
    // Return a fallback for when used outside provider (e.g., in footer)
    return {
      hasConsented: null,
      preferences: defaultPreferences,
      acceptAll: () => {},
      rejectNonEssential: () => {},
      savePreferences: () => {},
      openPreferences: () => {
        // Dispatch custom event to open preferences
        window.dispatchEvent(new CustomEvent('openCookiePreferences'));
      },
      isPreferencesOpen: false,
    };
  }
  return context;
}

export function CookieConsentProvider({ children }: { children: React.ReactNode }) {
  const [hasConsented, setHasConsented] = useState<boolean | null>(null);
  const [preferences, setPreferences] = useState<CookiePreferences>(defaultPreferences);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    const savedPreferences = localStorage.getItem(COOKIE_PREFERENCES_KEY);
    
    if (consent === "true") {
      setHasConsented(true);
      if (savedPreferences) {
        try {
          const prefs = JSON.parse(savedPreferences);
          setPreferences(prefs);
          // Initialize analytics if consented
          if (prefs.analytics) {
            initializeAnalytics();
          }
        } catch {
          setPreferences(defaultPreferences);
        }
      }
    } else if (consent === "false") {
      setHasConsented(false);
    } else {
      setHasConsented(null);
    }

    // Listen for open preferences event
    const handleOpenPreferences = () => setIsPreferencesOpen(true);
    window.addEventListener('openCookiePreferences', handleOpenPreferences);
    return () => window.removeEventListener('openCookiePreferences', handleOpenPreferences);
  }, []);

  const acceptAll = useCallback(() => {
    const allAccepted: CookiePreferences = {
      essential: true,
      analytics: true,
      marketing: true,
    };
    localStorage.setItem(COOKIE_CONSENT_KEY, "true");
    localStorage.setItem(COOKIE_PREFERENCES_KEY, JSON.stringify(allAccepted));
    setHasConsented(true);
    setPreferences(allAccepted);
    setIsPreferencesOpen(false);
    initializeAnalytics();
  }, []);

  const rejectNonEssential = useCallback(() => {
    const essentialOnly: CookiePreferences = {
      essential: true,
      analytics: false,
      marketing: false,
    };
    localStorage.setItem(COOKIE_CONSENT_KEY, "true");
    localStorage.setItem(COOKIE_PREFERENCES_KEY, JSON.stringify(essentialOnly));
    setHasConsented(true);
    setPreferences(essentialOnly);
    setIsPreferencesOpen(false);
    disableAnalytics();
  }, []);

  const savePreferences = useCallback((prefs: CookiePreferences) => {
    localStorage.setItem(COOKIE_CONSENT_KEY, "true");
    localStorage.setItem(COOKIE_PREFERENCES_KEY, JSON.stringify(prefs));
    setHasConsented(true);
    setPreferences(prefs);
    setIsPreferencesOpen(false);
    
    if (prefs.analytics) {
      initializeAnalytics();
    } else {
      disableAnalytics();
    }
  }, []);

  const openPreferences = useCallback(() => {
    setIsPreferencesOpen(true);
  }, []);

  return (
    <CookieConsentContext.Provider value={{
      hasConsented,
      preferences,
      acceptAll,
      rejectNonEssential,
      savePreferences,
      openPreferences,
      isPreferencesOpen,
    }}>
      {children}
    </CookieConsentContext.Provider>
  );
}

// Analytics integration functions
function initializeAnalytics() {
  // Check if analytics script is already loaded
  if (document.getElementById('manus-analytics-script')) {
    return;
  }

  // Get analytics config from environment
  const websiteId = import.meta.env.VITE_ANALYTICS_WEBSITE_ID;
  const analyticsEndpoint = import.meta.env.VITE_ANALYTICS_ENDPOINT;

  if (!websiteId || !analyticsEndpoint) {
    console.log('Analytics: Configuration not found, skipping initialization');
    return;
  }

  // Create and inject analytics script (using Umami-style analytics)
  const script = document.createElement('script');
  script.id = 'manus-analytics-script';
  script.async = true;
  script.defer = true;
  script.setAttribute('data-website-id', websiteId);
  script.src = analyticsEndpoint;
  
  document.head.appendChild(script);
  console.log('Analytics: Initialized with consent');
}

function disableAnalytics() {
  // Remove analytics script if it exists
  const script = document.getElementById('manus-analytics-script');
  if (script) {
    script.remove();
    console.log('Analytics: Disabled per user preference');
  }
  
  // Clear any analytics cookies
  document.cookie.split(';').forEach(cookie => {
    const name = cookie.split('=')[0].trim();
    if (name.startsWith('_ga') || name.startsWith('_gid') || name.startsWith('umami')) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    }
  });
}

export function CookieConsentBanner() {
  const { 
    hasConsented, 
    preferences, 
    acceptAll, 
    rejectNonEssential, 
    savePreferences,
    isPreferencesOpen 
  } = useCookieConsent();
  
  const [showCustomize, setShowCustomize] = useState(false);
  const [customPrefs, setCustomPrefs] = useState<CookiePreferences>(preferences);

  // Update customPrefs when preferences change
  useEffect(() => {
    setCustomPrefs(preferences);
  }, [preferences]);

  // Show banner if user hasn't consented OR if preferences dialog is explicitly opened
  const shouldShow = hasConsented === null || isPreferencesOpen;

  if (!shouldShow) {
    return null;
  }

  const handleSaveCustom = () => {
    savePreferences(customPrefs);
    setShowCustomize(false);
  };

  const handleClose = () => {
    if (hasConsented !== null) {
      // If already consented, just close without changing preferences
      window.dispatchEvent(new CustomEvent('closeCookiePreferences'));
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-gray-900/95 backdrop-blur-sm border-t border-gray-700 shadow-lg">
      <div className="max-w-6xl mx-auto">
        {!showCustomize && !isPreferencesOpen ? (
          // Main Banner (first time only)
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
          // Customize Panel (shown for customization or when reopening preferences)
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-emerald-500" />
                <h3 className="font-semibold text-foreground">
                  {isPreferencesOpen ? "Manage Cookie Preferences" : "Cookie Preferences"}
                </h3>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowCustomize(false);
                  if (isPreferencesOpen && hasConsented !== null) {
                    // Close the preferences dialog without saving
                    window.dispatchEvent(new CustomEvent('closeCookiePreferences'));
                  }
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {isPreferencesOpen && hasConsented !== null && (
              <p className="text-sm text-muted-foreground">
                You can update your cookie preferences at any time. Changes will take effect immediately.
              </p>
            )}
            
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

// Standalone button component for footer
export function ManageCookiesButton() {
  const handleClick = () => {
    window.dispatchEvent(new CustomEvent('openCookiePreferences'));
  };

  return (
    <button
      onClick={handleClick}
      className="text-gray-400 hover:text-emerald-400 transition-colors text-sm"
    >
      Manage Cookies
    </button>
  );
}

export default CookieConsentBanner;
