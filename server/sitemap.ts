import { getAllProducts } from "./db";

const BASE_URL = "https://pinemarket-hrt8jhu7.manus.space";

// Trading style categories
const CATEGORIES = [
  "scalping",
  "swing-trading", 
  "trend-following",
  "mean-reversion",
  "breakout",
  "pattern-recognition"
];

// Static pages with their priorities and change frequencies
const STATIC_PAGES = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/products", priority: "0.9", changefreq: "daily" },
  { path: "/pricing", priority: "0.8", changefreq: "monthly" },
  { path: "/help", priority: "0.6", changefreq: "monthly" },
  { path: "/compare", priority: "0.7", changefreq: "weekly" },
];

export async function generateSitemap(): Promise<string> {
  const now = new Date().toISOString().split("T")[0]; // YYYY-MM-DD format
  
  // Get all products from database
  let products: Array<{ slug: string; updatedAt?: Date }> = [];
  try {
    products = await getAllProducts();
  } catch (error) {
    console.error("Error fetching products for sitemap:", error);
  }

  // Build XML
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
`;

  // Add static pages
  for (const page of STATIC_PAGES) {
    xml += `  <url>
    <loc>${BASE_URL}${page.path}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>
`;
  }

  // Add category pages
  for (const category of CATEGORIES) {
    xml += `  <url>
    <loc>${BASE_URL}/category/${category}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
`;
  }

  // Add product pages
  for (const product of products) {
    const lastmod = product.updatedAt 
      ? new Date(product.updatedAt).toISOString().split("T")[0]
      : now;
    
    xml += `  <url>
    <loc>${BASE_URL}/products/${product.slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
`;
  }

  xml += `</urlset>`;

  return xml;
}
