'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface CountryEntry {
  name: string;
  slug: string;
  flag: string;
}

export const COUNTRIES: CountryEntry[] = [
  { name: 'Nigeria', slug: 'nigeria', flag: '/images/nubimart/flags/nigeria.png' },
  { name: 'China', slug: 'china', flag: '/images/nubimart/flags/china.png' },
  { name: 'USA', slug: 'usa', flag: '/images/nubimart/flags/usa.png' },
  { name: 'UK', slug: 'uk', flag: '/images/nubimart/flags/uk.png' },
  { name: 'UAE', slug: 'uae', flag: '/images/nubimart/flags/uae.png' },
  { name: 'India', slug: 'india', flag: '/images/nubimart/flags/india.png' },
  { name: 'Singapore', slug: 'singapore', flag: '/images/nubimart/flags/singapore.png' },
  { name: 'New Zealand', slug: 'new-zealand', flag: '/images/nubimart/flags/new-zealand.png' },
  { name: 'Japan', slug: 'japan', flag: '/images/nubimart/flags/japan.png' },
  { name: 'South Korea', slug: 'south-korea', flag: '/images/nubimart/flags/south-korea.png' },
  { name: 'Indonesia', slug: 'indonesia', flag: '/images/nubimart/flags/indonesia.png' },
  { name: 'Malaysia', slug: 'malaysia', flag: '/images/nubimart/flags/malaysia.png' },
  { name: 'Thailand', slug: 'thailand', flag: '/images/nubimart/flags/thailand.png' },
  { name: 'Vietnam', slug: 'vietnam', flag: '/images/nubimart/flags/vietnam.png' },
  { name: 'Saudi Arabia', slug: 'saudi-arabia', flag: '/images/nubimart/flags/saudi-arabia.png' },
  { name: 'Turkey', slug: 'turkey', flag: '/images/nubimart/flags/turkey.png' },
  { name: 'Qatar', slug: 'qatar', flag: '/images/nubimart/flags/qatar.png' },
  { name: 'Germany', slug: 'germany', flag: '/images/nubimart/flags/germany.png' },
  { name: 'Italy', slug: 'italy', flag: '/images/nubimart/flags/italy.png' },
  { name: 'France', slug: 'france', flag: '/images/nubimart/flags/france.png' },
  { name: 'Spain', slug: 'spain', flag: '/images/nubimart/flags/spain.png' },
  { name: 'Netherland', slug: 'netherland', flag: '/images/nubimart/flags/netherland.png' },
  { name: 'Sweden', slug: 'sweden', flag: '/images/nubimart/flags/sweden.png' },
  { name: 'Poland', slug: 'poland', flag: '/images/nubimart/flags/poland.png' },
  { name: 'Switzerland', slug: 'switzerland', flag: '/images/nubimart/flags/switzerland.png' },
  { name: 'Austria', slug: 'austria', flag: '/images/nubimart/flags/austria.png' },
  { name: 'Belgium', slug: 'belgium', flag: '/images/nubimart/flags/belgium.png' },
  { name: 'Denmark', slug: 'denmark', flag: '/images/nubimart/flags/denmark.png' },
  { name: 'Canada', slug: 'canada', flag: '/images/nubimart/flags/canada.png' },
  { name: 'Mexico', slug: 'mexico', flag: '/images/nubimart/flags/mexico.png' },
  { name: 'Brazil', slug: 'brazil', flag: '/images/nubimart/flags/brazil.png' },
  { name: 'Argentina', slug: 'argentina', flag: '/images/nubimart/flags/argentina.png' },
  { name: 'Chile', slug: 'chile', flag: '/images/nubimart/flags/chile.png' },
  { name: 'Colombia', slug: 'colombia', flag: '/images/nubimart/flags/colombia.png' },
  { name: 'South Africa', slug: 'south-africa', flag: '/images/nubimart/flags/south-africa.png' },
  { name: 'Kenya', slug: 'kenya', flag: '/images/nubimart/flags/kenya.png' },
  { name: 'Egypt', slug: 'egypt', flag: '/images/nubimart/flags/egypt.png' },
  { name: 'Australia', slug: 'australia', flag: '/images/nubimart/flags/australia.png' },
];

export function CountryCarousel() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, clientWidth } = scrollContainerRef.current;
    const scrollAmount = clientWidth * 0.75;
    scrollContainerRef.current.scrollTo({
      left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <div className="relative group/carousel">
      {/* Navigation Buttons */}
      <button
        onClick={() => scroll('left')}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 sm:-translate-x-5 z-20 w-10 h-10 rounded-full bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 shadow-md flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-navy-800 transition-all opacity-80 group-hover/carousel:opacity-100"
        aria-label="Previous countries"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={() => scroll('right')}
        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 sm:translate-x-5 z-20 w-10 h-10 rounded-full bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 shadow-md flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-navy-800 transition-all opacity-80 group-hover/carousel:opacity-100"
        aria-label="Next countries"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Carousel Track */}
      <div
        ref={scrollContainerRef}
        className="flex items-center gap-6 sm:gap-8 overflow-x-auto scrollbar-none py-4 px-2 scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {COUNTRIES.map((country) => (
          <Link
            key={country.name}
            href={`/shop?country=${encodeURIComponent(country.name)}`}
            className="flex-shrink-0 flex flex-col items-center group text-center focus:outline-none"
          >
            <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700/80 p-2 sm:p-2.5 flex items-center justify-center shadow-xs group-hover:shadow-md group-hover:scale-105 group-hover:border-[#BE6400]/50 transition-all duration-200">
              <div className="relative w-full h-full rounded-full overflow-hidden flex items-center justify-center">
                <Image
                  src={country.flag}
                  alt={country.name}
                  fill
                  sizes="(max-width: 640px) 80px, 112px"
                  className="object-contain"
                />
              </div>
            </div>
            <span className="mt-2.5 text-xs sm:text-sm font-semibold text-[#222222] dark:text-slate-200 group-hover:text-[#BE6400] transition-colors line-clamp-1">
              {country.name}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
