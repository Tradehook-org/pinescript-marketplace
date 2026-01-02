import { Link } from "wouter";
import { ManageCookiesButton } from "./CookieConsent";

export function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-gray-900 border-t border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <img src="/logo.png" alt="PineScript Market" className="h-8 w-8" />
              <span className="text-xl font-bold text-white">PineScript Market</span>
            </div>
            <p className="text-gray-400 text-sm max-w-md">
              Professional trading algorithms and indicators for TradingView. 
              Enhance your trading strategy with battle-tested Pine Script code.
            </p>
            <div className="flex items-center gap-4 mt-4">
              <a 
                href="https://tradehook.org" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-emerald-400 transition-colors text-sm"
              >
                Tradehook.org
              </a>
              <span className="text-gray-600">•</span>
              <a 
                href="https://pinetest.manus.space" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-blue-400 transition-colors text-sm"
              >
                PineTest
              </a>
            </div>
          </div>
          
          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/products" className="text-gray-400 hover:text-emerald-400 transition-colors text-sm">
                  Algorithms
                </Link>
              </li>
              <li>
                <Link href="/indicators" className="text-gray-400 hover:text-emerald-400 transition-colors text-sm">
                  Indicators
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="text-gray-400 hover:text-emerald-400 transition-colors text-sm">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-gray-400 hover:text-emerald-400 transition-colors text-sm">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/getting-started" className="text-gray-400 hover:text-emerald-400 transition-colors text-sm">
                  Getting Started
                </Link>
              </li>
              <li>
                <Link href="/troubleshooting" className="text-gray-400 hover:text-emerald-400 transition-colors text-sm">
                  Troubleshooting
                </Link>
              </li>
              <li>
                <Link href="/converter" className="text-gray-400 hover:text-emerald-400 transition-colors text-sm">
                  Code Converter
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Legal Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Legal</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/terms" className="text-gray-400 hover:text-emerald-400 transition-colors text-sm">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-gray-400 hover:text-emerald-400 transition-colors text-sm">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-gray-400 hover:text-emerald-400 transition-colors text-sm">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/disclosures" className="text-gray-400 hover:text-emerald-400 transition-colors text-sm">
                  Legal Disclosures
                </Link>
              </li>
              <li>
                <ManageCookiesButton />
              </li>
            </ul>
          </div>
        </div>
        
        {/* Partner Section */}
        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
            <div className="flex items-center gap-6">
              <span className="text-gray-400 text-sm">Proud Partners</span>
              <a 
                href="/ninjatrader" 
                className="hover:opacity-80 transition-opacity"
              >
                <img 
                  src="/partners/ninjatrader-ecosystem-white.png" 
                  alt="NinjaTrader Ecosystem" 
                  className="h-8"
                />
              </a>
              <a 
                href="/kinetick" 
                className="hover:opacity-80 transition-opacity"
              >
                <img 
                  src="/partners/kinetick-logo.png" 
                  alt="Kinetick" 
                  className="h-8"
                />
              </a>
              <a 
                href="/tradingview" 
                className="hover:opacity-80 transition-opacity"
              >
                <img 
                  src="/partners/tradingview-logo.png" 
                  alt="TradingView" 
                  className="h-8"
                />
              </a>
            </div>
            <a 
              href="https://ninjatraderus.pxf.io/MA4jPM?utm_source=pinescript-market&utm_medium=footer&utm_campaign=ninjatrader-partner" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#ff5500] hover:bg-[#e64d00] text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Get NinjaTrader FREE
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>
          </div>
        </div>
        
        {/* Copyright Bar */}
        <div className="border-t border-gray-800 pt-8">
          <p className="text-gray-400 text-sm text-center mb-6">
            © {currentYear} TradeHook by MTM Global Solutions LLC. All rights reserved.
          </p>
        </div>
        
        {/* Legal Disclaimers */}
        <div className="space-y-6 text-gray-500 text-xs leading-relaxed">
          {/* Risk Disclosure */}
          <div>
            <h4 className="text-gray-400 font-semibold mb-2">Risk Disclosure:</h4>
            <p>
              Futures, foreign currency and options trading contains substantial risk and is not for every investor. 
              An investor could potentially lose all or more than the initial investment. Risk capital is money that 
              can be lost without jeopardizing ones' financial security or lifestyle. Only risk capital should be used 
              for trading and only those with sufficient risk capital should consider trading. Past performance is not 
              necessarily indicative of future results.
            </p>
          </div>
          
          {/* Hypothetical Performance Disclosure */}
          <div>
            <h4 className="text-gray-400 font-semibold mb-2">Hypothetical Performance Disclosure:</h4>
            <p>
              Hypothetical performance results have many inherent limitations, some of which are described below. 
              No representation is being made that any account will or is likely to achieve profits or losses similar 
              to those shown; in fact, there are frequently sharp differences between hypothetical performance results 
              and the actual results subsequently achieved by any particular trading program. One of the limitations of 
              hypothetical performance results is that they are generally prepared with the benefit of hindsight. In 
              addition, hypothetical trading does not involve financial risk, and no hypothetical trading record can 
              completely account for the impact of financial risk of actual trading. For example, the ability to withstand 
              losses or to adhere to a particular trading program in spite of trading losses are material points which can 
              also adversely affect actual trading results. There are numerous other factors related to the markets in 
              general or to the implementation of any specific trading program which cannot be fully accounted for in the 
              preparation of hypothetical performance results and all which can adversely affect trading results.
            </p>
          </div>
          
          {/* Live Trade Room Disclosure */}
          <div>
            <h4 className="text-gray-400 font-semibold mb-2">Live Trade Room Disclosure:</h4>
            <p>
              This presentation is for educational purposes only and the opinions expressed are those of the presenter only. 
              All trades presented should be considered hypothetical and should not be expected to be replicated in a live 
              trading account.
            </p>
          </div>
          
          {/* Testimonial Disclosure */}
          <div>
            <h4 className="text-gray-400 font-semibold mb-2">Testimonial Disclosure:</h4>
            <p>
              Testimonials appearing on this website may not be representative of other clients or customers and is not a 
              guarantee of future performance or success.
            </p>
          </div>
          
          {/* NinjaTrader Trademark */}
          <div>
            <p>
              NinjaTrader® is a registered trademark of NinjaTrader Group, LLC. No NinjaTrader company has any affiliation 
              with the owner, developer, or provider of the products or services described herein, or any interest, ownership 
              or otherwise, in any such product or service, or endorses, recommends or approves any such product or service.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
