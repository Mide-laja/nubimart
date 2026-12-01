'use client';

import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface CountryEntry {
  name: string;
  code: string;
  flag: string;
}

export const COUNTRIES: CountryEntry[] = [
  { name: 'Nigeria', code: 'NG', flag: '/images/nubimart/flags/nigeria.png' },
  { name: 'China', code: 'CN', flag: '/images/nubimart/flags/china.png' },
  { name: 'USA', code: 'US', flag: '/images/nubimart/flags/usa.png' },
  { name: 'UK', code: 'GB', flag: '/images/nubimart/flags/uk.png' },
  { name: 'UAE', code: 'AE', flag: '/images/nubimart/flags/uae.png' },
  { name: 'India', code: 'IN', flag: '/images/nubimart/flags/india.png' },
  { name: 'Singapore', code: 'SG', flag: '/images/nubimart/flags/singapore.png' },
  { name: 'New Zealand', code: 'NZ', flag: '/images/nubimart/flags/new-zealand.png' },
  { name: 'Japan', code: 'JP', flag: '/images/nubimart/flags/japan.png' },
  { name: 'South Korea', code: 'KR', flag: '/images/nubimart/flags/south-korea.png' },
  { name: 'Indonesia', code: 'ID', flag: '/images/nubimart/flags/indonesia.png' },
  { name: 'Malaysia', code: 'MY', flag: '/images/nubimart/flags/malaysia.png' },
  { name: 'Thailand', code: 'TH', flag: '/images/nubimart/flags/thailand.png' },
  { name: 'Vietnam', code: 'VN', flag: '/images/nubimart/flags/vietnam.png' },
  { name: 'Saudi Arabia', code: 'SA', flag: '/images/nubimart/flags/saudi-arabia.png' },
  { name: 'Turkey', code: 'TR', flag: '/images/nubimart/flags/turkey.png' },
  { name: 'Qatar', code: 'QA', flag: '/images/nubimart/flags/qatar.png' },
  { name: 'Germany', code: 'DE', flag: '/images/nubimart/flags/germany.png' },
  { name: 'Italy', code: 'IT', flag: '/images/nubimart/flags/italy.png' },
  { name: 'France', code: 'FR', flag: '/images/nubimart/flags/france.png' },
  { name: 'Spain', code: 'ES', flag: '/images/nubimart/flags/spain.png' },
  { name: 'Netherlands', code: 'NL', flag: '/images/nubimart/flags/netherland.png' },
  { name: 'Sweden', code: 'SE', flag: '/images/nubimart/flags/sweden.png' },
  { name: 'Poland', code: 'PL', flag: '/images/nubimart/flags/poland.png' },
  { name: 'Switzerland', code: 'CH', flag: '/images/nubimart/flags/switzerland.png' },
  { name: 'Austria', code: 'AT', flag: '/images/nubimart/flags/austria.png' },
  { name: 'Belgium', code: 'BE', flag: '/images/nubimart/flags/belgium.png' },
  { name: 'Denmark', code: 'DK', flag: '/images/nubimart/flags/denmark.png' },
  { name: 'Canada', code: 'CA', flag: '/images/nubimart/flags/canada.png' },
  { name: 'Mexico', code: 'MX', flag: '/images/nubimart/flags/mexico.png' },
  { name: 'Brazil', code: 'BR', flag: '/images/nubimart/flags/brazil.png' },
  { name: 'Argentina', code: 'AR', flag: '/images/nubimart/flags/argentina.png' },
  { name: 'Chile', code: 'CL', flag: '/images/nubimart/flags/chile.png' },
  { name: 'Colombia', code: 'CO', flag: '/images/nubimart/flags/colombia.png' },
  { name: 'South Africa', code: 'ZA', flag: '/images/nubimart/flags/south-africa.png' },
  { name: 'Kenya', code: 'KE', flag: '/images/nubimart/flags/kenya.png' },
  { name: 'Egypt', code: 'EG', flag: '/images/nubimart/flags/egypt.png' },
  { name: 'Australia', code: 'AU', flag: '/images/nubimart/flags/australia.png' },
];

export function CountryCarousel() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const { scrollLeft, clientWidth, scrollWidth } = el;
    const step = Math.max(240, clientWidth * 0.65);

    if (direction === 'right') {
      if (scrollLeft + clientWidth >= scrollWidth - 16) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollTo({ left: scrollLeft + step, behavior: 'smooth' });
      }
    } else {
      if (scrollLeft <= 16) {
        el.scrollTo({ left: scrollWidth, behavior: 'smooth' });
      } else {
        el.scrollTo({ left: scrollLeft - step, behavior: 'smooth' });
      }
    }
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      scroll('right');
    }, 3500);
    return () => clearInterval(timer);
  }, [isPaused]);

  return (
    <div
      className="relative group/carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Navigation Buttons */}
      <button
        type="button"
        onClick={() => scroll('left')}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 sm:-translate-x-4 z-20 w-9 h-9 rounded-full bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 shadow-md flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-navy-800 transition-all opacity-90 sm:opacity-0 group-hover/carousel:opacity-100"
        aria-label="Previous countries"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => scroll('right')}
        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 sm:translate-x-4 z-20 w-9 h-9 rounded-full bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 shadow-md flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-navy-800 transition-all opacity-90 sm:opacity-0 group-hover/carousel:opacity-100"
        aria-label="Next countries"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Carousel Track */}
      <div
        ref={scrollContainerRef}
        className="flex items-center gap-6 sm:gap-10 overflow-x-auto py-4 px-2 scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {COUNTRIES.map((country) => (
          <Link
            key={country.name}
            href={`/shop?country=${country.code}`}
            className="flex-shrink-0 flex flex-col items-center group text-center focus:outline-none w-24 sm:w-28 md:w-32"
          >
            <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full bg-white dark:bg-navy-900 border border-slate-200/80 dark:border-navy-700/80 p-1.5 flex items-center justify-center shadow-xs group-hover:shadow-md group-hover:scale-105 group-hover:border-[#BE6400]/60 transition-all duration-200">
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
