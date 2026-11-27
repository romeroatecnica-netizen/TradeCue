import React, { useState } from 'react';
import { BookOpen, Calculator, ChevronDown, ExternalLink, FileSpreadsheet, Monitor } from 'lucide-react';
import { TranslationBundle } from '../i18n/translations';

interface EditorialSeoSectionProps {
  t: TranslationBundle;
}

export const EditorialSeoSection: React.FC<EditorialSeoSectionProps> = ({ t }) => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const affiliateItems = [
    {
      icon: BookOpen,
      title: t.resBookTitle,
      desc: t.resBookDesc,
      href: 'https://www.amazon.com/s?k=technical+analysis+candlestick+trading+books',
    },
    {
      icon: FileSpreadsheet,
      title: t.resJournalTitle,
      desc: t.resJournalDesc,
      href: 'https://www.amazon.com/s?k=trading+journal+logbook+notebook',
    },
    {
      icon: Monitor,
      title: t.resMonitorTitle,
      desc: t.resMonitorDesc,
      href: 'https://www.amazon.com/s?k=qhd+monitor+desk+mount+stand',
    },
    {
      icon: Calculator,
      title: t.resCalcTitle,
      desc: t.resCalcDesc,
      href: 'https://www.amazon.com/s?k=financial+desktop+calculator+study+timer',
    },
  ];

  return (
    <div className="space-y-10 mt-10">
      {/* =====================================================================
          MEDIA.NET AD SLOT 1 (TOP EDITORIAL PLACEMENT)
          Reserved min-height prevents Cumulative Layout Shift (CLS).
          Hidden automatically in @media print and never overlaps charts/controls.
          Replace inner placeholder comment with your Media.net <div id="..."> + script.
         ===================================================================== */}
      <aside
        aria-label={t.adLabel}
        className="ad-slot-container print:hidden bg-white border border-[#E2E8F0] rounded-xl p-4 min-h-[108px] flex flex-col items-center justify-center text-center"
      >
        <span className="text-[11px] font-medium text-slate-400 mb-1">{t.adLabel}</span>
        {/* Media.net Responsive Unit 1 (e.g., 728x90 / 970x90 / 320x100) */}
        <div
          id="medianet-slot-tradecue-mid"
          data-ad-slot="medianet-mid"
          className="w-full max-w-[970px] min-h-[72px] flex items-center justify-center rounded-lg bg-[#F8FAFC] border border-dashed border-[#CBD5E1] text-xs text-slate-400"
        >
          Media.net · 728×90 / Responsive Study Placement
        </div>
      </aside>

      {/* Contextual Affiliate Resources (Discreet, rel="sponsored nofollow noopener", print-hidden) */}
      <section className="no-print bg-white border border-[#E2E8F0] rounded-xl p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">{t.resourcesTitle}</h2>
          <p className="text-sm text-slate-600 mt-1">{t.resourcesSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {affiliateItems.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.title}
                href={item.href}
                target="_blank"
                rel="sponsored nofollow noopener"
                className="group flex flex-col justify-between p-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#1E40AF]/40 hover:bg-white transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2 text-[#1E40AF] mb-2">
                    <Icon className="w-4 h-4 shrink-0" />
                    <h3 className="text-sm font-semibold text-slate-900 group-hover:text-[#1E40AF] transition-colors">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">{item.desc}</p>
                </div>
                <div className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#1E40AF]">
                  <span>{t.viewResource}</span>
                  <ExternalLink className="w-3 h-3" />
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Practical Educational SEO Guide */}
      <section id="guide" className="bg-white border border-[#E2E8F0] rounded-xl p-6 md:p-8 print-card">
        <h2 className="text-xl md:text-2xl font-semibold text-slate-900 text-balance">{t.guideTitle}</h2>
        <p className="mt-3 text-sm md:text-base leading-relaxed text-slate-600 max-w-4xl">{t.guideIntro}</p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <article className="pt-4 border-t border-[#E2E8F0]">
            <h3 className="text-base font-semibold text-slate-900">{t.guideSec1Title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.guideSec1Body}</p>
          </article>
          <article className="pt-4 border-t border-[#E2E8F0]">
            <h3 className="text-base font-semibold text-slate-900">{t.guideSec2Title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.guideSec2Body}</p>
          </article>
          <article className="pt-4 border-t border-[#E2E8F0]">
            <h3 className="text-base font-semibold text-slate-900">{t.guideSec3Title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.guideSec3Body}</p>
          </article>
          <article className="pt-4 border-t border-[#E2E8F0]">
            <h3 className="text-base font-semibold text-slate-900">{t.guideSec4Title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.guideSec4Body}</p>
          </article>
        </div>
      </section>

      {/* Interactive Accordion FAQ */}
      <section id="faq" className="bg-white border border-[#E2E8F0] rounded-xl p-6 md:p-8 print-card">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">{t.faqTitle}</h2>
        <div className="divide-y divide-[#E2E8F0]">
          {t.faqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={faq.q} className="py-3.5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-start text-sm md:text-base font-medium text-slate-900 hover:text-[#1E40AF] transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && <p className="mt-2 text-sm leading-relaxed text-slate-600">{faq.a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          MEDIA.NET AD SLOT 2 (FOOTER PLACEMENT)
          Reserved min-height prevents CLS. Hidden in @media print.
         ===================================================================== */}
      <aside
        aria-label={t.adLabel}
        className="ad-slot-container print:hidden bg-white border border-[#E2E8F0] rounded-xl p-4 min-h-[108px] flex flex-col items-center justify-center text-center"
      >
        <span className="text-[11px] font-medium text-slate-400 mb-1">{t.adLabel}</span>
        {/* Media.net Responsive Unit 2 (Footer Leaderboard / Display) */}
        <div
          id="medianet-slot-tradecue-footer"
          data-ad-slot="medianet-footer"
          className="w-full max-w-[970px] min-h-[72px] flex items-center justify-center rounded-lg bg-[#F8FAFC] border border-dashed border-[#CBD5E1] text-xs text-slate-400"
        >
          Media.net · Footer Display Placement
        </div>
      </aside>

      {/* Transparent Educational Disclaimer & Footer */}
      <footer className="border-t border-[#E2E8F0] pt-6 pb-8 text-xs text-slate-600 space-y-2">
        <p className="leading-relaxed text-slate-700 font-medium">{t.disclaimerBanner}</p>
        <p className="text-slate-500">{t.footerNote}</p>
      </footer>
    </div>
  );
};
