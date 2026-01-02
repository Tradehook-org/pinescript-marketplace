import { useEffect } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'product' | 'article';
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
  };
}

const BASE_URL = typeof window !== 'undefined' ? window.location.origin : '';
const SITE_NAME = 'Pine Script Algorithm Marketplace';
const DEFAULT_DESCRIPTION = 'Access 28+ professional Pine Script algorithms for TradingView. Scalping, swing trading, and trend-following strategies with proven backtested performance.';
const DEFAULT_IMAGE = '/og-image.png';

export function SEO({ 
  title, 
  description = DEFAULT_DESCRIPTION, 
  keywords,
  image = DEFAULT_IMAGE,
  url,
  type = 'website',
  product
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
      // Product schema
      const productSchema = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.description,
        image: product.image || fullImage,
        sku: product.sku || product.name.toLowerCase().replace(/\s+/g, '-'),
        category: product.category || 'Trading Algorithm',
        offers: {
          '@type': 'Offer',
          price: product.price,
          priceCurrency: product.currency || 'USD',
          availability: `https://schema.org/${product.availability || 'InStock'}`,
          url: fullUrl,
        },
        ...(product.rating && product.reviewCount && {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }),
      };
      scriptElement.textContent = JSON.stringify(productSchema);
    } else {
      // Organization/Website schema for non-product pages
      const orgSchema = {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: BASE_URL,
        description: DEFAULT_DESCRIPTION,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${BASE_URL}/products?search={search_term_string}`,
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
  }, [fullTitle, description, fullImage, fullUrl, type, product]);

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
    url: '/pricing',
  },
  help: {
    title: 'Help & Documentation',
    description: 'Get help with Pine Script algorithms, TradingView integration, and subscription management. FAQs and guides for all your trading needs.',
    url: '/help',
  },
  compare: {
    title: 'Compare Algorithms',
    description: 'Compare Pine Script trading algorithms side by side. Analyze win rates, profit factors, and performance metrics to make informed decisions.',
    url: '/compare',
  },
  category: (category: string) => ({
    title: `${category.charAt(0).toUpperCase() + category.slice(1).replace(/-/g, ' ')} Trading Algorithms`,
    description: `Discover professional ${category.replace(/-/g, ' ')} algorithms for TradingView. Proven strategies with detailed backtesting results and performance metrics.`,
    url: `/category/${category}`,
  }),
};

export default SEO;
