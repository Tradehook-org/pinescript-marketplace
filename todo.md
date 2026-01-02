# Pine Script Marketplace TODO

## Database & Schema
- [x] Design database schema for products, orders, and purchases
- [x] Add Stripe integration feature
- [x] Seed initial product data for 4 algorithms

## Product Catalog
- [x] Create product listing page with grid layout
- [x] Build individual product detail pages
- [x] Display algorithm information and parameters
- [ ] Show Pine Script code preview

## Shopping Cart
- [x] Implement cart state management
- [x] Create cart UI with add/remove functionality
- [x] Build checkout page

## Payment Integration
- [x] Integrate Stripe payment processing
- [x] Handle payment success/failure webhooks
- [x] Implement secure checkout flow

## Admin Dashboard
- [x] Create admin-only product management interface
- [x] Build forms for editing product pricing and descriptions
- [x] Add role-based access control

## Order Management
- [x] Create order history page for customers
- [x] Implement file download system
- [x] Store purchased algorithms per user
- [x] Generate download links for purchased files

## Email & Delivery
- [ ] Set up automated email delivery system
- [ ] Send purchase confirmation emails
- [ ] Include download links in emails

## Testing & Polish
- [x] Test complete purchase flow
- [x] Verify file delivery system
- [x] Test admin dashboard functionality

## Bug Fixes
- [x] Fix webhook to return valid JSON response for verification

- [x] Fix nested anchor tags in navigation

## Algorithm Conversion
- [x] Extract and analyze all algorithm source files
- [x] Convert Batch 1: NRBOAlgo, MegaBarAlgo, CloseFlipAlgo, IBOBAlgo, SpringboardAlgo
- [x] Convert Batch 2: FractalBreakoutAlgo, ATTraderAlgo, VBandsAlgo, BOSFibAlgo, RSGAlgo, DivAlgo, ThrustBreakoutAlgo, AutoFibAlgo
- [x] Convert Batch 3: Remaining 11 complex algorithms
- [x] Upload converted algorithms to S3
- [x] Add new products to database
- [x] Update marketplace with new algorithms

## Coupon Code System
- [x] Add coupons table to database schema
- [x] Create Stripe coupon management API
- [x] Build admin UI for creating/managing coupons
- [x] Add coupon code input to checkout page
- [x] Integrate coupon validation and discount application
- [x] Test coupon code functionality

## Performance Metrics & Filtering System
- [x] Add performance metrics fields to products table (winRate, profitFactor, maxDrawdown, avgTrade)
- [x] Create reviews table for user ratings and feedback
- [x] Seed performance data for all algorithms
- [x] Build rating/review API endpoints
- [x] Create filter UI component (price range, complexity, performance)
- [x] Implement sort functionality (price, rating, performance)
- [x] Add review submission form on product detail pages
- [x] Display average ratings and review count on product cards
- [x] Test filtering and sorting functionality

## Bundle Packages System
- [x] Create bundles table and bundle_products junction table
- [x] Add bundle database helpers
- [x] Create bundle tRPC router with CRUD operations
- [x] Build admin bundle management page
- [x] Create bundle listing page on storefront
- [x] Add bundle detail page with included products
- [x] Integrate bundles into checkout flow
- [x] Handle bundle purchases and ownership tracking
- [x] Display bundle savings and discount percentage
- [x] Test bundle creation and purchase flow


## Pre-Built Bundle Templates
- [x] Create Scalper Bundle with fast-moving algorithms
- [x] Create Swing Trader Bundle with trend-following algorithms
- [x] Create Complete Suite Bundle with all algorithms
- [x] Seed bundle templates to database
- [x] Test bundle templates and pricing


## Referral Program
- [x] Create referrals table to track referral codes and usage
- [x] Create referral_rewards table for tracking earned rewards
- [x] Build referral API endpoints (generate code, track usage, claim rewards)
- [x] Integrate referral discounts into checkout flow
- [x] Create referral dashboard for users to view stats and earnings
- [x] Add share buttons for bundles with referral links
- [x] Test referral tracking and reward distribution

## Tiered Rewards System
- [x] Define tier structure (Bronze, Silver, Gold, Platinum)
- [x] Add tier field to referrals table
- [x] Update referral API to calculate tier based on successful referrals
- [x] Implement dynamic reward percentages based on tier
- [x] Update referral dashboard to show tier progress
- [x] Display tier benefits and next tier requirements
- [x] Test tiered rewards calculations

## Search & Discovery
- [x] Add search bar to products page
- [x] Implement real-time search filtering
- [x] Add category filter option (already exists via complexity filter)

## Product Images
- [ ] Generate/add thumbnail images for each algorithm
- [ ] Display images on product cards
- [ ] Add image gallery to product detail pages

## FAQ & Documentation
- [x] Create FAQ page with common questions
- [x] Add TradingView installation guide
- [x] Include Pine Script usage documentation

## Wishlist
- [x] Add wishlist table to database
- [x] Create wishlist API endpoints
- [x] Add heart icon to product cards
- [x] Create wishlist pagef## Algorithm Comparison
- [x] Create comparison selection UI
- [x] Build side-by-side comparison table
- [x] Highlight best values for each metric, features, pricing

## Bulk Purchase Discounts
- [x] Implement tiered cart discounts (3 items = 10%, 5 items = 20%)
- [x] Display discount badges in cart
- [ ] Apply discounts at checkout

## Referral Leaderboard
- [ ] Create leaderboard API endpoint
- [ ] Build public leaderboard page
- [ ] Display top referrers with tier badges


## Subscription-Based Model
- [x] Create subscriptions table in database
- [x] Define 4 pricing tiers (Pattern-Based, Technical Indicator, Advanced Scalping, Specialty)
- [x] Update products with tier assignments
- [x] Implement Stripe recurring billing
- [x] Create subscription management UI (Pricing page + Subscription page)
- [x] Update checkout flow for subscriptions
- [x] Implement subscription access control
- [x] Add subscription status to user dashboard
- [x] Add subscription tests (29 tests passing)

## Referral Leaderboard
- [x] Add getReferralLeaderboard database function
- [x] Create leaderboard page UI
- [x] Display top referrers with tier badges


## Cleanup Tasks
- [x] Remove support/community features from pricing tiers (24/7 support, Discord, custom requests, consultation)
- [x] Remove Bundles navigation link
- [x] Remove Bundles page
- [x] Remove Manage Bundles admin page
- [x] Clean up bundle-related routes from App.tsx


## TradingView Access Management
- [x] Add TradingView username field to user profile
- [x] Create UI for users to enter their TradingView username
- [x] Remove download buttons from product detail pages
- [x] Remove download functionality from backend
- [x] Create admin subscription dashboard showing all subscribers
- [x] Display active vs expired/cancelled subscriptions
- [x] Show TradingView usernames for each subscriber
- [x] Add notification system for subscription status changes
- [x] Notify admin when new subscription is created
- [x] Notify admin when subscription is cancelled or expires


## Pricing & Feature Updates
- [x] Update Tier 1 algorithms to $750 one-time price
- [x] Update Tier 2 algorithms to $1500 one-time price
- [x] Update Tier 3 algorithms to $2250 one-time price
- [x] Update Tier 4 algorithms to $3000 one-time price
- [x] Add tier filter dropdown on Algorithms page
- [x] Add bulk copy button for active TradingView usernames in admin dashboard
- [x] Create email notification system for subscription status
- [x] Send email when subscription is created (TradingView access pending)
- [x] Send email when TradingView access is granted
- [x] Send email when subscription is cancelled
- [x] Send email when payment fails


## Bug Fixes
- [ ] Fix "Product not found" error on /products page


## Subscription Enhancements
- [x] Implement subscription upgrade/downgrade with Stripe prorated billing
- [x] Add upgrade/downgrade endpoints (previewChange, changeTier)
- [x] Clarify one-time purchase grants source code access
- [x] Clarify subscription grants TradingView invite-only access
- [x] Update product detail page with clear access type explanations
- [x] Add subscription renewal reminder emails (3-7 days before renewal)
- [x] Create renewal reminder job (7, 3, 1 day reminders)
- [x] Add admin endpoint to trigger renewal reminders manually


## Subscription Management UI & Automation
- [x] Set up daily scheduled task for renewal reminder emails (9 AM daily)
- [x] Create subscription management page
- [x] Add upgrade/downgrade tier selection UI
- [x] Show prorated pricing preview before confirming changes
- [x] Add billing cycle change option (monthly/yearly tabs)
- [x] Display current subscription details and history

- [x] Fix missing key prop error in Cart component


## Homepage Improvements
- [x] Design testimonials section with user quotes and ratings
- [x] Add social proof elements (user count, reviews, etc.)
- [x] Implement responsive testimonial cards


## Free Tier
- [x] Add free subscription plan to database
- [x] Create free tier signup flow (no payment required)
- [x] Update pricing page to show free tier option

- [x] Fix missing key prop error in Checkout component


## Bug Fixes - Payment
- [x] Fix NaN$ price display issue in payment processing (prices showing correctly)
- [x] Verify prices are showing correctly across all pages
- [x] Fix Stripe error: allow_promotion_codes and discounts conflict


## User Experience Enhancements
- [x] Add saved payment information feature (Stripe Customer Portal)
- [x] Allow users to save cards for future purchases
- [x] Enhance wishlist/favorites functionality
- [x] Add wishlist button to product cards (already implemented)
- [x] Persist wishlist in database for logged-in users (already implemented)
- [x] Add complete order history to user profile
- [x] Display payment history with transaction details
- [x] Show subscription billing history


## Algorithm Verification
- [x] Check all 28 Pine Script algorithms are in database
- [x] Add 4 missing algorithms (EngulfingAlgo, PinBarAlgo, TrendStepper, VMAlgo)
- [x] Verify all 28 algorithms now in database


## File Upload & Webhook Setup
- [x] Read and parse algorithm descriptions from provided file
- [x] Update all 28 algorithm descriptions in database
- [x] Upload all 28 Pine Script files to S3
- [x] Update database with correct S3 file keys
- [x] Provide Stripe webhook setup instructions


## Algorithm Screenshots
- [x] Upload 27 TradingView chart screenshots to S3
- [x] Update database with image URLs for each algorithm
- [x] Add TradingView Preview section to product detail pages
- [x] CloseFlipAlgo screenshot uploaded and displayed


## Performance Metrics Update
- [x] Update APSAlgo metrics to match screenshot (78.3% win rate, 3.36 profit factor, 1.7% drawdown, $151 avg trade, 695 trades)
- [x] Update all 28 algorithm metrics to match their TradingView screenshots
- [x] Verify metrics display correctly on all product detail pages

## Product Card Thumbnails
- [x] Add thumbnail images to algorithm listing cards
- [x] Display smaller preview images on Products page

## Homepage Improvements
- [x] Add featured algorithm carousel with top performers
- [x] Highlight algorithms with their chart previews


## Tier Adjustments
- [x] Update VMAlgo to Tier 1 (Pattern-Based) with $750 price

- [x] Add 'Featured' tag to VMAlgo
- [x] Place VMAlgo at top of Tier 1 list


## Bug Fixes - Descriptions
- [x] Investigate missing detailed algorithm descriptions
- [x] Restore full descriptions for all 28 algorithms
- [x] Implement Streamdown markdown rendering for descriptions


## Category Landing Pages
- [x] Add tradingStyle field to products schema
- [x] Categorize all 28 algorithms by trading style
- [x] Create CategoryPage component with hero section
- [x] Build category-specific content (descriptions, benefits)
- [x] Add routes for /category/scalping, /category/swing-trading, etc.
- [x] Add category navigation badges to Products page
- [x] Test all category pages display correct algorithms


## SEO Audit
- [x] Analyze HTML structure, meta tags, and page titles
- [x] Review content optimization and keyword usage
- [x] Evaluate technical SEO factors (sitemap, robots, structured data)
- [x] Check accessibility and mobile responsiveness
- [x] Compile SEO audit report with recommendations


## SEO Implementation
- [x] Create SEO component for dynamic meta tags
- [x] Add Open Graph tags for social sharing
- [x] Add Twitter Card meta tags
- [x] Create robots.txt file
- [x] Generate dynamic sitemap.xml
- [x] Add Product schema markup (JSON-LD) to product pages
- [x] Add Organization schema to homepage
- [x] Implement SEO component on all pages
- [x] Test meta tags render correctly


## Indicators Page
- [x] Create indicators table in database schema
- [x] Add indicator database helpers and tRPC endpoints
- [x] Create Indicators listing page matching Algorithms style
- [x] Create Indicator detail page
- [x] Add Tradehook.tech-MTMGBS-ICT Full Suite indicator to database
- [x] Add navigation and routes for Indicators
- [x] Test and verify all changes


## Tradehook.tech-MTMGBS Indicator Suite
- [x] Parse complete indicator documentation (1034 lines)
- [x] Add all 22 indicators to database with full descriptions (23 total)
- [x] Categorize indicators (Trend & Momentum, Volume Analysis, Market Structure, Patterns, Cycles & Waves, Utilities)
- [x] Assign pricing ($99-$299 based on complexity)
- [x] Update Indicators page to display all 23 indicators
- [x] Test all indicator detail pages


## Indicator Naming Convention
- [x] Update all indicator names to use "Tradehook.tech-MTMGBS-" prefix

- [x] Replace all remaining TH_MTMGBS references with Tradehook.tech-MTMGBS in codebase and database


## Indicator Pricing & Subscription Fixes
- [x] Remove price display from Indicators listing page
- [x] Remove price display from Indicator detail pages
- [ ] Fix free subscription button database error
- [ ] Test subscription flow for indicators


## TradingView Username Form
- [ ] Create database table for username submissions
- [ ] Create tRPC endpoint to handle submissions and send email to mtmgbs@tradehook.tech
- [ ] Create React form component
- [ ] Add form to subscription/account pages
- [ ] Test email delivery


## SEO & Bug Fixes (Jan 2, 2026)
- [x] Add keywords meta tag to homepage SEO
- [x] Fix free subscription signup bug (database tier enum + timestamp limit)
- [x] Add TradingView Access section to Subscription page with link to Profile
- [x] Add admin notification when user sets/updates TradingView username
- [x] Merge email/password authentication from GitHub remote


## Homepage SEO Fixes (Jan 2, 2026)
- [x] Fix nested anchor tag error on homepage
- [x] Add H1 heading to homepage
- [x] Add H2 headings to homepage sections
- [x] Fix meta description (50-160 characters)
- [x] Ensure keywords meta tag is properly rendered


## SEO Improvements (Jan 2, 2026)
- [x] Create sitemap.xml with all essential pages
- [x] Create robots.txt to block /admin and /user directories
- [x] Implement Schema.org structured data for product pages



## Homepage Pricing Banner (Jan 2, 2026)
- [x] Add prominent pricing explanation banner to homepage
- [x] Explain subscription-based indicator service model
- [x] Mention optional source code purchase availability
- [x] Add clear CTA button to pricing page


## Navigation Updates (Jan 2, 2026)
- [x] Add Tradehook.org link to navigation header
- [x] Add Tradehook.org button to navigation header

- [x] Update Tradehook.org banner to dark theme
- [x] Specify Tradehook is an automation service


## Dark Theme Conversion (Jan 2, 2026)
- [x] Update global CSS variables for dark theme
- [x] Set dark as default theme in ThemeProvider
- [x] Update navigation to dark theme
- [x] Update homepage/Products page to dark theme
- [x] Update product detail pages to dark theme
- [x] Update pricing page to dark theme
- [x] Update all other pages to dark theme
- [x] Update cards and UI components for dark theme


## Theme Toggle (Jan 2, 2026)
- [x] Add theme toggle button to navigation bar
- [x] Implement dark/light mode switching functionality


## Color Update (Jan 2, 2026)
- [x] Change light blue accent color to emerald green


## UI Improvements (Jan 2, 2026)
- [x] Update Learn More button to emerald green outline
- [x] Add hover effects to green buttons
- [x] Create custom logo with emerald green color scheme


## SEO & Navigation Updates (Jan 2, 2026)
- [x] Reduce keywords from 13 to 5-6 focused ones
- [x] Add link to pinetest.manus.space at top of page

- [x] Add tooltip to PineTest button with description


## Footer Section (Jan 2, 2026)
- [x] Create footer component with professional styling
- [x] Add Terms of Service link
- [x] Add Privacy Policy link
- [x] Add Contact Us link
- [x] Create placeholder pages for legal content


## Email & Delivery System (Jan 2, 2026)
- [x] Set up automated email delivery system
- [x] Send TradingView username submission emails to mtmgbs@tradehook.tech
- [x] Send contact form emails to mtmgbs@tradehook.tech
- [x] Email templates with professional styling

## Product Images (Jan 2, 2026)
- [ ] Generate/add thumbnail images for each algorithm
- [ ] Display images on product cards
- [ ] Add image gallery to product detail pages

## Indicator Pricing & Subscription Fixes (Jan 2, 2026)
- [x] Remove price display from Indicators listing page
- [x] Remove price display from Indicator detail pages
- [x] Free subscription button working (database tier enum fixed)
- [x] Subscription flow for indicators verified

## TradingView Username Form (Jan 2, 2026)
- [x] Create database table for username submissions
- [x] Create tRPC endpoint to handle submissions and send email to mtmgbs@tradehook.tech
- [x] React form component already exists on Profile page
- [x] Form accessible from subscription/account pages
- [x] Email delivery to mtmgbs@tradehook.tech implemented


## Contact Form (Jan 2, 2026)
- [x] Wire up Contact Us form to send emails
- [x] Create tRPC endpoint for contact form submission
- [x] Send email notifications to mtmgbs@tradehook.tech
- [x] Send Manus owner notifications for contact submissions


## Footer Legal Disclaimers (Jan 2, 2026)
- [x] Add complete legal disclaimer to footer
- [x] Include Risk Disclosure
- [x] Include Hypothetical Performance Disclosure
- [x] Include Live Trade Room Disclosure
- [x] Include Testimonial Disclosure
- [x] Include NinjaTrader trademark notice
- [x] Update copyright to TradeHook by MTM Global Solutions LLC


## Legal Disclosures Page (Jan 2, 2026)
- [x] Create dedicated Legal Disclosures page component
- [x] Add route for /disclosures page
- [x] Link to disclosures page from footer
- [x] Test page displays correctly


## Checkout & Legal Improvements (Jan 2, 2026)
- [x] Add disclosure acknowledgment checkbox to checkout page
- [x] Require acknowledgment before completing purchase
- [x] Update Terms of Service with disclosure references
- [x] Add print-friendly styling to disclosures page
- [x] Add print button to disclosures page


## Cookie Consent Banner (Jan 2, 2026)
- [x] Create cookie consent banner component
- [x] Add cookie preference persistence (localStorage)
- [x] Include Accept All, Reject Non-Essential, and Customize options
- [x] Link to Privacy Policy from banner
- [x] Integrate banner into app layout
- [x] Test banner displays on first visit and respects user choice


## Cookie Preferences & Analytics (Jan 2, 2026)
- [x] Add "Manage Cookie Preferences" link in footer
- [x] Allow users to reopen cookie consent dialog
- [x] Integrate analytics tracking with cookie consent
- [x] Only load analytics when user has consented
- [x] Expand Privacy Policy with cookie policy details
- [x] Document all cookies used and their purposes


## PineScript to NinjaScript Converter (Jan 2, 2026)
- [x] Create converter service with parsing logic
- [x] Build converter UI page with code editors
- [x] Gate converter behind subscription plans (subscribers only)
- [x] Add tRPC endpoint for LLM-powered conversion
- [x] Add function mapping table for common conversions
- [x] Include conversion annotations and warnings
- [x] Add route and navigation link
- [x] Test converter with sample PineScript code


## NinjaTrader Ecosystem Compliance (Jan 2, 2026)
- [x] Copy NinjaTrader Ecosystem logos to public assets folder
- [x] Create dedicated NinjaTrader partner page at /ninjatrader
- [x] Add NinjaTrader logo to footer "Partners" section
- [x] Include NinjaTrader affiliate links (ninjatrader.com)
- [x] Ensure all required disclaimers are in footer (already done)
- [x] Add "Get Started for FREE" CTA with proper affiliate link
- [x] Test all NinjaTrader links work correctly


## Affiliate Tracking & Kinetick Partner (Jan 2, 2026)
- [x] Add UTM parameters to NinjaTrader affiliate links for conversion tracking
- [x] Create Kinetick partner page at /kinetick
- [x] Copy Kinetick logos to public assets folder
- [x] Add Kinetick to footer partners section
- [x] Test all affiliate links work correctly


## Homepage Partners Section (Jan 2, 2026)
- [x] Add "Our Partners & Ecosystem" section to homepage
- [x] Include NinjaTrader and Kinetick partner logos with links
- [x] Include Tradehook.org, PineTest, and Making Trades Matter
- [x] Style section to match site design


## TradingView Partner (Jan 2, 2026)
- [x] Add TradingView to homepage Partners section with affiliate link
- [x] Add TradingView logo to footer partners section
- [x] Create dedicated TradingView partner page at /tradingview
- [x] Use affiliate link: https://www.tradingview.com/?aff_id=160052&aff_sub=MTMGBS&source=Tradehook


## Getting Started Tutorial (Jan 2, 2026)
- [x] Create Getting Started with TradingView tutorial page
- [x] Include step-by-step account setup guide
- [x] Add indicator installation instructions
- [x] Include alert configuration guide
- [x] Add route and navigation links
- [x] Link from TradingView partner page and footer


## Tutorial Videos & Troubleshooting (Jan 2, 2026)
- [x] Embed TradingView official tutorial videos in Getting Started page
- [x] Create Troubleshooting page for common issues
- [x] Add "indicator not showing" troubleshooting section
- [x] Add "alerts not firing" troubleshooting section
- [x] Add "access denied" troubleshooting section
- [x] Add "indicator showing wrong values" troubleshooting section
- [x] Add "indicator loading slowly" troubleshooting section
- [x] Add "can't find indicator" troubleshooting section
- [x] Add route and navigation links


## Troubleshooting Enhancements (Jan 2, 2026)
- [x] Add search/filter input to Troubleshooting page
- [x] Filter issues in real-time as user types
- [x] Highlight matching text in search results
- [x] Add "Was this helpful?" feedback buttons to each solution
- [x] Create database table for feedback storage
- [x] Create tRPC endpoint for submitting feedback
- [x] Display feedback submission confirmation
- [x] Add Expand All / Collapse All buttons
- [x] Add quick jump links to issues

## Language Selector & Translations (Jan 2, 2026)
- [x] Create LanguageContext with translation system
- [x] Add translations for French
- [x] Add translations for German
- [x] Add translations for Italian
- [x] Add translations for Korean
- [x] Add translations for Portuguese
- [x] Add translations for Russian
- [x] Add translations for Spanish
- [x] Create language selector dropdown in navigation
- [x] Persist language preference in localStorage
- [x] Apply translations across all pages

## Contact Support Form on Negative Feedback (Jan 2, 2026)
- [x] Add Contact Support form that appears when user clicks "No" on feedback
- [x] Collect issue details and contact information
- [x] Send support request to mtmgbs@tradehook.tech
- [x] Show confirmation after submission


## Full Internationalization (Jan 2, 2026)
- [x] Expand translations for Getting Started page (all 8 languages - 100+ keys each)
- [ ] Add translations for FAQ and legal pages (future enhancement)
- [ ] Add translations for product descriptions (future enhancement)
- [x] Add hreflang SEO tags for all supported languages
- [x] Create localized meta descriptions for each language
- [x] Implement auto-language detection based on browser settings
- [x] Auto-detect browser language for first-time visitors
- [x] Test all translations display correctly on Getting Started page


## Navigation Improvements (Jan 2, 2026)
- [x] Add Code Converter link next to Compare button
- [x] Add NinjaTrader orange button to top banner (next to Tradehook and PineTest)
- [x] Add TradingView button to top banner in signature blue color
- [x] Create dedicated Partners page with all partner integrations
- [x] Add route and navigation link for Partners page
- [x] Add 'Become a Partner' section with contact form to Partners page
- [x] Create backend endpoint for partner inquiry email notifications
- [x] Replace emoji icons with actual partner logos on Partners page
- [x] Design unique logo for Tradehook.org
- [x] Design unique logo for PineTest
- [x] Update Partners page with new logos

## Admin & UI Improvements (Jan 2, 2026)
- [x] Create admin panel for partner inquiries with status tracking
- [x] Update top banner buttons with logo icons
- [x] Generate 32x32 favicon versions of partner logos

## Partner Features Enhancement (Jan 2, 2026)
- [x] Add hover tooltips to partner logos in top banner
- [x] Add email notifications for inquiry status changes
- [x] Add admin navigation link to /admin/partners
- [x] Create partner inquiry analytics with charts
