import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookOpen, Calendar, ArrowLeft, Globe, ShoppingBag } from 'lucide-react';

const ARTICLES: Record<
  string,
  {
    title: string;
    date: string;
    author: string;
    category: string;
    paragraphs: string[];
  }
> = {
  'why-global-shopping-is-the-future-of-e-commerce': {
    title: 'Why Global Shopping Is the Future of E-Commerce',
    date: 'April 17, 2026',
    author: 'by Nubimart',
    category: 'Global Commerce',
    paragraphs: [
      'E-commerce is evolving rapidly, and one of the biggest trends shaping its future is global shopping. Consumers today want more than just local inventory—they want direct access to authentic goods, specialized manufacturers, and competitive pricing across continents.',
      'With improved cross-border logistics, transparent currency conversion, and verified escrow payment gateways, purchasing from a verified merchant in Lagos, Tokyo, London, or Guangzhou is becoming just as seamless as ordering domestically.',
      'Nubimart connects shoppers and businesses across 38 countries in one unified storefront, combining localized currency pricing with automated international shipping and buyer protection.',
    ],
  },
  'top-global-online-marketplaces-you-should-know': {
    title: 'Top Global Online Marketplaces You Should Know',
    date: 'April 17, 2026',
    author: 'by Nubimart',
    category: 'Marketplaces',
    paragraphs: [
      'The global e-commerce space is driven by powerful online marketplaces that connect millions of buyers and sellers worldwide. Some of the most influential regional hubs span North America, Europe, Asia-Pacific, and Africa.',
      'Navigating regional marketplaces individually often involves language barriers, currency conversion fees, and complex freight forwarding. Cross-border aggregators and multi-vendor platforms like Nubimart simplify international discovery by bringing verified regional stores together under unified search, escrow security, and express courier logistics.',
      'Whether sourcing consumer electronics from East Asia, luxury apparel from Europe, or authentic artisan goods from West and East Africa, knowing the strengths of each regional corridor unlocks superior quality and value.',
    ],
  },
};

export default function BlogArticlePage({ params }: { params: { slug: string } }) {
  const article = ARTICLES[params.slug];
  if (!article) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-[#BE6400] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Home</span>
      </Link>

      <header className="space-y-4 border-b border-slate-200 dark:border-[#262f17] pb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 dark:bg-[#1f2614] text-brand-700 dark:text-brand-300 text-xs font-bold border border-brand-200 dark:border-[#2f391c]">
          <BookOpen className="w-3.5 h-3.5" />
          <span>{article.category}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
          {article.title}
        </h1>

        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Calendar className="w-3.5 h-3.5" />
          <span>{article.date}</span>
          <span>|</span>
          <span>{article.author}</span>
        </div>
      </header>

      <div className="space-y-5 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
        {article.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <div className="pt-8 border-t border-slate-200 dark:border-[#262f17] flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/blog"
          className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Explore All Journal Articles</span>
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#BE6400] hover:bg-[#a55600] text-white text-xs font-bold transition-colors"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Explore Global Catalog</span>
        </Link>
      </div>
    </div>
  );
}
