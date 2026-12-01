import React from 'react';
import Link from 'next/link';
import { Scale, ShieldCheck, Globe, FileText, ArrowRight } from 'lucide-react';

export default function LegalPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="space-y-3 border-b border-slate-200 dark:border-[#262f17] pb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 dark:bg-[#1f2614] text-brand-700 dark:text-brand-300 text-xs font-bold border border-brand-200 dark:border-[#2f391c]">
          <Scale className="w-3.5 h-3.5" />
          <span>Nubimart Legal Center</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          Legal Information
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Published April 17, 2026 &bull; by Nubimart
        </p>
      </div>

      <div className="prose prose-slate dark:prose-invert max-w-none space-y-6 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <p>
          Welcome to Nubimart’s Legal Center. This page outlines important legal information governing your access to and use of the Nubimart global multi-vendor marketplace platform, including cross-border escrow transactions, merchant verification compliance, intellectual property rights, and international trade regulations.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 not-prose pt-2">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#151a10] border border-slate-200 dark:border-[#262f17] space-y-2">
            <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 font-bold text-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>Escrow & Buyer Protection</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              All marketplace payments are held in secure escrow and released to merchants only upon verified carrier delivery confirmation or expiration of the 14-day inspection window.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#151a10] border border-slate-200 dark:border-[#262f17] space-y-2">
            <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 font-bold text-sm">
              <Globe className="w-4 h-4" />
              <span>Cross-Border Trade Compliance</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Independent sellers operating across our 38 supported countries must comply with local export laws, customs declarations, and consumer safety standards.
            </p>
          </div>
        </div>

        <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-4">
          Governing Policies
        </h2>
        <ul className="space-y-2 text-sm list-disc pl-5">
          <li>
            <Link href="/terms" className="text-[#BE6400] hover:underline font-semibold">
              Terms and Conditions &amp; 14-Day Return Policy
            </Link>
          </li>
          <li>
            <Link href="/privacy" className="text-[#BE6400] hover:underline font-semibold">
              Privacy Policy &amp; Data Protection
            </Link>
          </li>
          <li>
            <Link href="/contact" className="text-[#BE6400] hover:underline font-semibold">
              Dispute Resolution &amp; Legal Inquiries
            </Link>
          </li>
        </ul>
      </div>

      <div className="pt-6 border-t border-slate-200 dark:border-[#262f17] flex items-center justify-between">
        <Link
          href="/"
          className="text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-[#BE6400] flex items-center gap-1"
        >
          <span>&larr; Back to Home</span>
        </Link>
        <Link
          href="/terms"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#BE6400] hover:underline"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Read Full Terms &amp; Conditions</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
