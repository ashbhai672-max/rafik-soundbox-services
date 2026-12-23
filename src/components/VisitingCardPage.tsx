import React from 'react';
import { Download, ArrowLeft } from 'lucide-react';
import smartwebCardImg from '../assets/images/smartweb_makers_card_1797519804501.jpg';

export const VisitingCardPage: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-900 px-4 py-8 text-white">
      <div className="w-full max-w-2xl space-y-5">
        <div className="text-center">
          <h1 className="font-display text-xl font-extrabold text-white sm:text-2xl">
            SmartWeb Makers · Visiting Card
          </h1>
          <p className="mt-1 text-xs text-slate-300 sm:text-sm">
            Asif · +91 8112403868 · Lucknow, Uttar Pradesh
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/15 bg-white shadow-2xl">
          <img
            src={smartwebCardImg}
            alt="SmartWeb Makers Visiting Card - Asif"
            className="block h-auto w-full object-contain"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <a
            href={smartwebCardImg}
            download="SmartWeb-Makers-Asif-Visiting-Card.jpg"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#16a34a] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#15803d]"
          >
            <Download className="h-4 w-4" />
            <span>Visiting Card Download Karein</span>
          </a>

          <a
            href="/"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Website Par Wapas Jayein</span>
          </a>
        </div>
      </div>
    </div>
  );
};
