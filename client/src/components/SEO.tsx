import { useEffect } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'product' | 'article';
  lang?: string; // Current language code
  // Product-specific props
  product?: {
    name: string;
    description: string;
    price: number;
    currency?: string;
    image?: string;
    rating?: number;
    reviewCount?: number;
    availability?: 'InStock' | 'OutOfStock' | 'PreOrder';
    sku?: string;
    category?: string;
    tradingStyle?: string;
    complexity?: string;
    winRate?: number;
    profitFactor?: number;
  };
}

const BASE_URL = typeof window !== 'undefined' ? window.location.origin : '';
const SITE_NAME = 'Pine Script Algorithm Marketplace';
const DEFAULT_DESCRIPTION = 'Access 28+ professional Pine Script algorithms for TradingView. Scalping, swing trading, and trend-following strategies with proven backtested performance.';
const DEFAULT_IMAGE = '/og-image.png';

// Organization/Brand info for structured data
const ORGANIZATION = {
  name: 'Pine Script Algorithm Marketplace',
  url: 'https://pinemarket-hrt8jhu7.manus.space',
  logo: 'https://pinemarket-hrt8jhu7.manus.space/logo.png',
};

// Supported languages for hreflang
const SUPPORTED_LANGUAGES = ['en', 'es', 'fr', 'de', 'it', 'ko', 'pt', 'ru'];

export function SEO({ 
  title, 
  description = DEFAULT_DESCRIPTION, 
  keywords,
  image = DEFAULT_IMAGE,
  url,
  type = 'website',
  product,
  lang = 'en'
}: SEOProps) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  const fullUrl = url ? `${BASE_URL}${url}` : (typeof window !== 'undefined' ? window.location.href : '');
  const fullImage = image.startsWith('http') ? image : `${BASE_URL}${image}`;

  useEffect(() => {
    // Update document title
    document.title = fullTitle;

    // Helper to update or create meta tag
    const setMetaTag = (name: string, content: string, isProperty = false) => {
      const attr = isProperty ? 'property' : 'name';
      let element = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement;
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, name);
        document.head.appendChild(element);
      }
      element.content = content;
    };

    // Helper to update or create link tag
    const setLinkTag = (rel: string, href: string) => {
      let element = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement;
      if (!element) {
        element = document.createElement('link');
        element.rel = rel;
        document.head.appendChild(element);
      }
      element.href = href;
    };

    // Basic meta tags
    setMetaTag('description', description);
    if (keywords) {
      setMetaTag('keywords', keywords);
    }
    setLinkTag('canonical', fullUrl);
    
    // Set html lang attribute
    document.documentElement.lang = lang;
    
    // Add hreflang tags for all supported languages
    // Remove existing hreflang links first
    document.querySelectorAll('link[hreflang]').forEach(el => el.remove());
    
    // Add hreflang for each supported language
    SUPPORTED_LANGUAGES.forEach(langCode => {
      const hreflangLink = document.createElement('link');
      hreflangLink.rel = 'alternate';
      hreflangLink.hreflang = langCode;
      // URL stays the same, language is handled client-side
      hreflangLink.href = fullUrl;
      document.head.appendChild(hreflangLink);
    });
    
    // Add x-default hreflang
    const defaultLink = document.createElement('link');
    defaultLink.rel = 'alternate';
    defaultLink.hreflang = 'x-default';
    defaultLink.href = fullUrl;
    document.head.appendChild(defaultLink);

    // Open Graph tags
    setMetaTag('og:title', fullTitle, true);
    setMetaTag('og:description', description, true);
    setMetaTag('og:image', fullImage, true);
    setMetaTag('og:url', fullUrl, true);
    setMetaTag('og:type', type === 'product' ? 'product' : 'website', true);
    setMetaTag('og:site_name', SITE_NAME, true);

    // Twitter Card tags
    setMetaTag('twitter:card', 'summary_large_image');
    setMetaTag('twitter:title', fullTitle);
    setMetaTag('twitter:description', description);
    setMetaTag('twitter:image', fullImage);

    // Product-specific meta tags
    if (product) {
      setMetaTag('product:price:amount', product.price.toString(), true);
      setMetaTag('product:price:currency', product.currency || 'USD', true);
      if (product.category) {
        setMetaTag('product:category', product.category, true);
      }
    }

    // Add/update JSON-LD structured data
    let scriptElement = document.querySelector('script[data-seo="structured-data"]') as HTMLScriptElement;
    if (!scriptElement) {
      scriptElement = document.createElement('script');
      scriptElement.type = 'application/ld+json';
      scriptElement.setAttribute('data-seo', 'structured-data');
      document.head.appendChild(scriptElement);
    }

    if (product) {
      // Enhanced Product schema with SoftwareApplication
      const productSchema = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.description,
        image: product.image || fullImage,
        sku: product.sku || product.name.toLowerCase().replace(/\s+/g, '-'),
        mpn: product.sku || product.name.toLowerCase().replace(/\s+/g, '-'),
        category: product.category || 'Trading Algorithm',
        brand: {
          '@type': 'Brand',
          name: ORGANIZATION.name,
        },
        manufacturer: {
          '@type': 'Organization',
          name: ORGANIZATION.name,
          url: ORGANIZATION.url,
          logo: ORGANIZATION.logo,
        },
        offers: {
          '@type': 'Offer',
          price: product.price,
          priceCurrency: product.currency || 'USD',
          availability: `https://schema.org/${product.availability || 'InStock'}`,
          url: fullUrl,
          seller: {
            '@type': 'Organization',
            name: ORGANIZATION.name,
            url: ORGANIZATION.url,
          },
          priceValidUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        },
        ...(product.rating && product.reviewCount && {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating.toFixed(1),
            reviewCount: product.reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }),
        // Additional product attributes
        additionalProperty: [
          ...(product.tradingStyle ? [{
            '@type': 'PropertyValue',
            name: 'Trading Style',
            value: product.tradingStyle,
          }] : []),
          ...(product.complexity ? [{
            '@type': 'PropertyValue',
            name: 'Complexity Level',
            value: product.complexity,
          }] : []),
          ...(product.winRate ? [{
            '@type': 'PropertyValue',
            name: 'Win Rate',
            value: `${product.winRate}%`,
          }] : []),
          ...(product.profitFactor ? [{
            '@type': 'PropertyValue',
            name: 'Profit Factor',
            value: product.profitFactor.toString(),
          }] : []),
        ],
      };

      // Also add SoftwareApplication schema for trading algorithms
      const softwareSchema = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: product.name,
        description: product.description,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'TradingView',
        offers: {
          '@type': 'Offer',
          price: product.price,
          priceCurrency: product.currency || 'USD',
        },
        ...(product.rating && product.reviewCount && {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating.toFixed(1),
            reviewCount: product.reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }),
      };

      // Combine both schemas
      const combinedSchema = [productSchema, softwareSchema];
      scriptElement.textContent = JSON.stringify(combinedSchema);
    } else {
      // Organization/Website schema for non-product pages
      const orgSchema = {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: BASE_URL || ORGANIZATION.url,
        description: DEFAULT_DESCRIPTION,
        publisher: {
          '@type': 'Organization',
          name: ORGANIZATION.name,
          url: ORGANIZATION.url,
          logo: {
            '@type': 'ImageObject',
            url: ORGANIZATION.logo,
          },
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${BASE_URL || ORGANIZATION.url}/products?search={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      };
      scriptElement.textContent = JSON.stringify(orgSchema);
    }

    // Cleanup function
    return () => {
      // We don't remove meta tags on unmount as they should persist
      // until the next page sets them
    };
  }, [fullTitle, description, fullImage, fullUrl, type, product, keywords]);

  return null; // This component doesn't render anything visible
}

// Pre-defined SEO configurations for common pages
export const SEOConfigs = {
  home: {
    title: 'Professional TradingView Indicators & Algorithms',
    description: 'Access 28+ professional Pine Script trading algorithms for TradingView with proven backtested performance metrics.',
    keywords: 'Pine Script, TradingView, trading algorithms, automated trading, scalping, swing trading, trend following, technical indicators, backtesting, trading strategies',
    url: '/',
  },
  products: {
    title: 'Trading Algorithms',
    description: 'Browse our collection of 28 professional Pine Script algorithms. Filter by trading style, complexity, and performance metrics to find your perfect strategy.',
    keywords: 'Pine Script, TradingView, trading algorithms, automated trading, scalping, swing trading, trend following, technical indicators, backtesting, trading strategies, forex algorithms, stock trading, crypto trading',
    url: '/products',
  },
  pricing: {
    title: 'Subscription Plans & Pricing',
    description: 'Choose from flexible subscription tiers to access professional Pine Script algorithms. From free browsing to full access with all 28 algorithms.',
    keywords: 'Pine Script subscription, TradingView indicators pricing, trading algorithm plans, algorithm marketplace pricing',
    url: '/pricing',
  },
  help: {
    title: 'Help & Documentation',
    description: 'Get help with Pine Script algorithms, TradingView integration, and subscription management. FAQs and guides for all your trading needs.',
    keywords: 'Pine Script help, TradingView setup, trading algorithm support, indicator installation guide',
    url: '/help',
  },
  compare: {
    title: 'Compare Algorithms',
    description: 'Compare Pine Script trading algorithms side by side. Analyze win rates, profit factors, and performance metrics to make informed decisions.',
    keywords: 'compare trading algorithms, algorithm comparison, Pine Script comparison, trading strategy comparison',
    url: '/compare',
  },
  indicators: {
    title: 'TradingView Indicators',
    description: 'Professional TradingView indicators built with Pine Script. Technical analysis tools for scalping, swing trading, and trend following.',
    keywords: 'TradingView indicators, Pine Script indicators, technical indicators, trading indicators, chart indicators',
    url: '/indicators',
  },
  leaderboard: {
    title: 'Algorithm Leaderboard',
    description: 'See the top performing Pine Script algorithms ranked by win rate, profit factor, and user ratings.',
    keywords: 'best trading algorithms, top Pine Script indicators, algorithm rankings, trading strategy leaderboard',
    url: '/leaderboard',
  },
  category: (category: string) => ({
    title: `${category.charAt(0).toUpperCase() + category.slice(1).replace(/-/g, ' ')} Trading Algorithms`,
    description: `Discover professional ${category.replace(/-/g, ' ')} algorithms for TradingView. Proven strategies with detailed backtesting results and performance metrics.`,
    keywords: `${category.replace(/-/g, ' ')} algorithms, ${category.replace(/-/g, ' ')} trading, Pine Script ${category.replace(/-/g, ' ')}, TradingView ${category.replace(/-/g, ' ')}`,
    url: `/category/${category}`,
  }),
};

export default SEO;
