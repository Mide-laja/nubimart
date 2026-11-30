'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export function AnnouncementBar() {
  return (
    <div className="bg-brand-700 dark:bg-[#202610] text-white text-[11px] sm:text-xs py-2 px-4 border-b border-brand-800/40 dark:border-[#1a1f0d]">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Clean, focused message */}
        <div className="flex items-center gap-2 mx-auto md:mx-0">
          <Sparkles className="w-3.5 h-3.5 text-gold-300 shrink-0" />
          <p className="text-brand-50 truncate font-medium">
            <span className="font-bold text-white">Global Cross-Border Marketplace:</span> Connecting 38 Countries &bull; 100% Escrow Protection &bull; Express Door-to-Door Delivery
          </p>
        </div>

        {/* Quiet utility links */}
        <div className="hidden md:flex items-center gap-4 text-brand-100 text-[11px] shrink-0">
          <Link href="/track-your-order" className="hover:text-white transition-colors">
            Track Order
          </Link>
          <span className="text-brand-400/40">•</span>
          <Link href="/logistics" className="hover:text-white transition-colors">
            Logistics
          </Link>
          <span className="text-brand-400/40">•</span>
          <Link href="/become-seller" className="hover:text-gold-300 transition-colors font-semibold">
            Sell on Nubimart
          </Link>
        </div>
      </div>
    </div>
  );
}

