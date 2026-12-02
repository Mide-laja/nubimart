'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCarouselScroll } from './useCarouselScroll';

export interface CategoryEntry {
  title: string;
  slug: string;
  icon: string;
}

export const CATEGORIES: CategoryEntry[] = [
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

export function CategoryCarousel() {
  const { scrollContainerRef, scroll, pauseHandlers } = useCarouselScroll({
    autoPlayDelayMs: 4000,
    minStepPx: 260,
  });

  return (
    <div className="relative group/carousel" {...pauseHandlers}>
      {/* Frosted Glass Navigation Buttons */}
      <button
        type="button"
        onClick={() => scroll('left')}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 sm:-translate-x-4 z-20 w-10 h-10 rounded-full backdrop-blur-xl bg-white/75 dark:bg-white/15 border border-white/80 dark:border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.1)] flex items-center justify-center text-slate-800 dark:text-white hover:bg-white/95 dark:hover:bg-white/25 transition-all opacity-90 sm:opacity-0 group-hover/carousel:opacity-100"
        aria-label="Previous categories"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => scroll('right')}
        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 sm:translate-x-4 z-20 w-10 h-10 rounded-full backdrop-blur-xl bg-white/75 dark:bg-white/15 border border-white/80 dark:border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.1)] flex items-center justify-center text-slate-800 dark:text-white hover:bg-white/95 dark:hover:bg-white/25 transition-all opacity-90 sm:opacity-0 group-hover/carousel:opacity-100"
        aria-label="Next categories"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Scrollable Horizontal Track */}
      <div
        ref={scrollContainerRef}
        className="flex items-stretch gap-5 overflow-x-auto py-4 px-2 scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.slug}
            href={`/shop?category=${cat.slug}`}
            className="group relative flex-shrink-0 w-[195px] sm:w-[235px] lg:w-[265px] rounded-3xl backdrop-blur-xl backdrop-saturate-150 bg-white/55 dark:bg-white/[0.08] border border-white/80 dark:border-white/15 shadow-[0_8px_32px_rgba(15,23,42,0.06),inset_0_1px_1px_rgba(255,255,255,0.85)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.35),inset_0_1px_1px_rgba(255,255,255,0.12)] hover:bg-white/75 dark:hover:bg-white/[0.14] hover:shadow-[0_14px_38px_rgba(75,83,32,0.14),inset_0_1px_1px_rgba(255,255,255,0.95)] hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-between text-center p-6 overflow-hidden focus:outline-none"
          >
            {/* iOS Specular Top-Left Glass Sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-br from-white/70 via-white/15 to-transparent dark:from-white/15 dark:via-transparent dark:to-transparent opacity-80"
            />

            <div className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 mb-4 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
              <Image
                src={cat.icon}
                alt={cat.title}
                fill
                sizes="(max-width: 640px) 96px, 112px"
                className="object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.08)]"
              />
            </div>

            <div className="relative z-10 w-full pt-1">
              <h3 className="text-sm sm:text-base font-semibold text-[#222222] dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors leading-snug line-clamp-2">
                {cat.title}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
