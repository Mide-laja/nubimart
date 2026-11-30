import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/db/prisma';
import { ProductCard } from '@/components/product/ProductCard';
import { CountryCarousel } from '@/components/home/CountryCarousel';
import {
  Globe,
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';

export const revalidate = 0; // Dynamic data for development

const CATEGORIES = [
  {
    title: 'Agriculture & Farm Supplies',
    slug: 'agriculture-farm-supplies',
    icon: '/images/nubimart/cat-agriculture.png',
  },
  {
    title: 'Automotive & Transportation',
    slug: 'automotive-transportation',
    icon: '/images/nubimart/cat-automotive.png',
  },
  {
    title: 'Construction, Tools & Home Improvement',
    slug: 'construction-tools-home-improvement',
    icon: '/images/nubimart/cat-construction.png',
  },
  {
    title: 'Digital Services & Payments',
    slug: 'digital-services-payments',
    icon: '/images/nubimart/cat-digital-services.png',
  },
  {
    title: 'Education, Books & Training',
    slug: 'education-books-training',
    icon: '/images/nubimart/cat-books.png',
  },
  {
    title: 'Electronics & Technology',
    slug: 'electronics-technology',
    icon: '/images/nubimart/cat-electronics.png',
  },
  {
    title: 'Events, Entertainment & Lifestyle',
    slug: 'events-entertainment-lifestyle',
    icon: '/images/nubimart/cat-events.png',
  },
  {
    title: 'Fashion, Clothing & Accessories',
    slug: 'fashion-clothing-accessories',
    icon: '/images/nubimart/cat-fashion.png',
  },
  {
    title: 'Groceries & Food',
    slug: 'groceries-food',
    icon: '/images/nubimart/cat-groceries.png',
  },
  {
    title: 'Health & Medical Services',
    slug: 'health-medical-services',
    icon: '/images/nubimart/cat-health-medical.png',
  },
  {
    title: 'Health, Beauty & Personal Care',
    slug: 'health-beauty-personal-care',
    icon: '/images/nubimart/cat-personal-care.png',
  },
  {
    title: 'Home, Furniture & Kitchen',
    slug: 'home-furniture-kitchen',
    icon: '/images/nubimart/cat-home-furniture.png',
  },
  {
    title: 'Hotels, Travel & Tourism',
    slug: 'hotels-travel-tourism',
    icon: '/images/nubimart/cat-hotels-travel.png',
  },
  {
    title: 'Household & Cleaning',
    slug: 'household-cleaning',
    icon: '/images/nubimart/cat-household-cleaning.png',
  },
  {
    title: 'Jobs, Business & Professional Services',
    slug: 'jobs-business-professional-services',
    icon: '/images/nubimart/cat-job-business.png',
  },
  {
    title: 'Real Estate & Properties',
    slug: 'real-estate-properties',
    icon: '/images/nubimart/cat-realestate.png',
  },
];

const LATEST_NEWS = [
  {
    title: 'Legal',
    date: 'April 17, 2026',
    author: 'by Nubimart',
    excerpt:
      'Legal Information. Welcome to Nubimart’s Legal Center. This page outlines important legal information governing your access to and use of our global marketplace platform.',
    href: '/legal',
  },
  {
    title: 'Why Global Shopping Is the Future of E-Commerce',
    date: 'April 17, 2026',
    author: 'by Nubimart',
    excerpt:
      'E-commerce is evolving rapidly, and one of the biggest trends shaping its future is global shopping. Consumers today want more choices, better prices, and international reach.',
    href: '/blog/why-global-shopping-is-the-future-of-e-commerce',
  },
  {
    title: 'Top Global Online Marketplaces You Should Know',
    date: 'April 17, 2026',
    author: 'by Nubimart',
    excerpt:
      'The global e-commerce space is driven by powerful online marketplaces that connect millions of buyers and sellers worldwide. Discover the platforms leading international trade.',
    href: '/blog/top-global-online-marketplaces-you-should-know',
  },
];

export default async function HomePage() {
  let featuredProducts: any[] = [];

  try {
    featuredProducts = await prisma.product.findMany({
      where: { status: 'APPROVED' },
      take: 8,
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        store: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { rating: 'desc' },
    });
  } catch (error) {
    console.error('HomePage database query error:', error);
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#0c0e0a] text-[#222222] dark:text-slate-100">
      {/* ========================================================= */}
      {/* 1. Hero Section (Exact Replica of WordPress Banner 46c1a50) */}
      {/* ========================================================= */}
      <section className="relative min-h-[480px] lg:min-h-[540px] flex items-center overflow-hidden bg-[#222222]">
        {/* Authentic Background Banner Image with Dark 50% Overlay */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/nubimart/banner.png"
            alt="Shop The World Across Different Countries"
            fill
            priority
            quality={90}
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#222222]/55 pointer-events-none" />
        </div>

        {/* Content Container (60% width on desktop matching Elementor 257ae2d) */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 w-full py-16 sm:py-20 lg:py-24">
          <div className="w-full lg:w-[60%] space-y-5 text-left">
            <h1 className="text-3xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight leading-[1.08] text-white uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)]">
              SHOP THE WORLD <br />
              <span className="block mt-1">ACROSS DIFFERENT COUNTRIES</span>
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-white/95 font-normal leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)] max-w-xl">
              Discover global stores, compare prices, and shop across continents
            </p>

            <div className="pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-[#BE6400] hover:bg-[#a55600] text-white font-bold text-sm tracking-wide shadow-lg hover:shadow-xl transition-all duration-200"
              >
                Explore All Countries
              </Link>
            </div>

            <p className="text-sm sm:text-base font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)] pt-1">
              Start Shopping Globally Today
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. Shop by Country (Exact Replica of WordPress 3b9b3f8)     */}
      {/* ========================================================= */}
      <section className="bg-white dark:bg-[#0c0e0a] py-12 sm:py-16 border-b border-slate-100 dark:border-navy-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#222222] dark:text-white tracking-tight">
              Shop by Country
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 font-normal">
              Discover unique products from trusted sellers around the world.
            </p>
          </div>

          {/* 38-Country Carousel with Authentic Flag Graphics */}
          <CountryCarousel />
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. Shop by Category (Exact Replica of WordPress f1e4026)    */}
      {/* ========================================================= */}
      <section className="bg-[#F1F1F1] dark:bg-[#151a10] py-14 sm:py-20 border-b border-slate-200 dark:border-navy-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 sm:mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#222222] dark:text-white tracking-tight">
              Shop by Category
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 font-normal">
              Find exactly what you need, from anywhere in the world
            </p>
          </div>

          {/* 16 Category Cards (Matching WooCommerce Category Grid) */}
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/shop?category=${cat.slug}`}
                className="group bg-white dark:bg-[#1b2314] rounded-2xl border border-slate-200/80 dark:border-[#2f391c] overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col items-center text-center p-6 hover:-translate-y-1"
              >
                <div className="w-20 h-20 sm:w-24 sm:h-24 relative mb-4 p-2 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                  <Image
                    src={cat.icon}
                    alt={cat.title}
                    fill
                    sizes="(max-width: 640px) 80px, 96px"
                    className="object-contain"
                  />
                </div>
                <div className="w-full pt-2">
                  <h3 className="text-sm sm:text-base font-semibold text-[#222222] dark:text-slate-100 group-hover:text-[#BE6400] transition-colors leading-snug line-clamp-2">
                    {cat.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. Featured Products (Marketplace Catalog)                 */}
      {/* ========================================================= */}
      {featuredProducts.length > 0 && (
        <section className="bg-white dark:bg-[#0c0e0a] py-14 sm:py-20 border-b border-slate-100 dark:border-navy-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#222222] dark:text-white tracking-tight">
                  Featured Products
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 font-normal">
                  Authentic products from verified global merchants.
                </p>
              </div>

              <Link
                href="/shop"
                className="text-sm font-bold text-[#BE6400] hover:text-[#a55600] flex items-center gap-1 group self-start sm:self-auto"
              >
                <span>Explore All Products</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {featuredProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  id={p.id}
                  name={p.name}
                  slug={p.slug}
                  brand={p.brand}
                  basePrice={p.basePrice}
                  salePrice={p.salePrice}
                  imageUrl={p.images[0]?.url}
                  rating={p.rating}
                  reviewCount={p.reviewCount}
                  storeId={p.store.id}
                  storeName={p.store.name}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* 5. Latest News (Exact Replica of WordPress a70be7d)         */}
      {/* ========================================================= */}
      <section className="bg-white dark:bg-[#0c0e0a] py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 sm:mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#222222] dark:text-white tracking-tight">
              Latest News
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {LATEST_NEWS.map((post) => (
              <article
                key={post.title}
                className="bg-white dark:bg-[#151a10] rounded-2xl border border-slate-200/80 dark:border-[#262f17] p-7 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#222222] dark:text-white leading-snug">
                    <Link href={post.href} className="hover:text-[#BE6400] transition-colors">
                      {post.title}
                    </Link>
                  </h3>

                  <div className="text-xs text-slate-400 dark:text-slate-500 mt-2 font-medium flex items-center gap-1.5">
                    <span>{post.date}</span>
                    <span>|</span>
                    <span>{post.author}</span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-3.5 leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-[#262f17]">
                  <Link
                    href={post.href}
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#BE6400] hover:text-[#a55600] group"
                  >
                    <span>Read More</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 6. 4-Pillars Guarantee Strip (Exact WordPress Replica)      */}
      {/* ========================================================= */}
      <section className="bg-slate-50 dark:bg-[#11160a] border-t border-slate-200 dark:border-navy-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* 1. Worldwide Delivery */}
            <div className="flex items-start gap-4 p-4 rounded-xl bg-white dark:bg-[#1a2313] border border-slate-200/70 dark:border-[#263016] shadow-2xs">
              <div className="p-3 rounded-lg bg-slate-100 dark:bg-[#253018] text-[#BE6400] shrink-0">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#222222] dark:text-white">
                  Worldwide Delivery
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Across all countries and regions worldwide
                </p>
              </div>
            </div>

            {/* 2. Secure Payment */}
            <div className="flex items-start gap-4 p-4 rounded-xl bg-white dark:bg-[#1a2313] border border-slate-200/70 dark:border-[#263016] shadow-2xs">
              <div className="p-3 rounded-lg bg-slate-100 dark:bg-[#253018] text-[#008000] shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#222222] dark:text-white">
                  Secure Payment
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Pay with popular and secure payment methods
                </p>
              </div>
            </div>

            {/* 3. 14-day Return Policy */}
            <div className="flex items-start gap-4 p-4 rounded-xl bg-white dark:bg-[#1a2313] border border-slate-200/70 dark:border-[#263016] shadow-2xs">
              <div className="p-3 rounded-lg bg-slate-100 dark:bg-[#253018] text-[#BE6400] shrink-0">
                <RotateCcw className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#222222] dark:text-white">
                  14-day Return Policy
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Return requests must be made within 7–14 days
                </p>
              </div>
            </div>

            {/* 4. 24/7 Help Center */}
            <div className="flex items-start gap-4 p-4 rounded-xl bg-white dark:bg-[#1a2313] border border-slate-200/70 dark:border-[#263016] shadow-2xs">
              <div className="p-3 rounded-lg bg-slate-100 dark:bg-[#253018] text-blue-600 dark:text-blue-400 shrink-0">
                <Headphones className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#222222] dark:text-white">
                  24/7 Help Center
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  We'll respond to you within 24 hours
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
