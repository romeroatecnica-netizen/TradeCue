import React, { useState } from 'react';
import { ChevronDown, ExternalLink, Package } from 'lucide-react';
import { AFFILIATE_PRODUCTS, buildAmazonEsAffiliateUrl } from '../config/affiliate';
import { TranslationBundle } from '../i18n/translations';

interface EditorialSeoSectionProps {
  t: TranslationBundle;
}

export const EditorialSeoSection: React.FC<EditorialSeoSectionProps> = ({ t }) => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-10 mt-10">
      {/* Contextual Amazon.es Affiliate Product Recommendations (Thumbnails + Indicative Prices + Legal Disclosure) */}
      <section className="no-print bg-white border border-[#E2E8F0] rounded-xl p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">{t.resourcesTitle}</h2>
          <p className="text-sm text-slate-600 mt-1">{t.resourcesSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {AFFILIATE_PRODUCTS.map((product) => {
            const title = t[product.titleKey];
            const desc = t[product.descKey];
            const href = buildAmazonEsAffiliateUrl(product.amazonEsQuery);
            const hasFailed = Boolean(failedImages[product.id]);

            return (
              <a
                key={product.id}
                href={href}
                target="_blank"
                rel="sponsored nofollow noopener"
                className="group flex flex-col justify-between overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#1E40AF]/45 hover:bg-white transition-colors"
              >
                <div>
                  <div className="aspect-[4/3] w-full bg-white border-b border-[#E2E8F0] overflow-hidden flex items-center justify-center">
                    {!hasFailed ? (
                      <img
                        src={product.imageSrc}
                        alt={title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, [product.id]: true }))}
                        className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-slate-400 bg-[#F8FAFC]">
                        <Package className="w-6 h-6" />
                        <span className="text-[11px] font-medium text-slate-500 px-3 text-center">{title}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <h3 className="text-sm font-semibold text-slate-900 group-hover:text-[#1E40AF] transition-colors">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{desc}</p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-[#E2E8F0]/70 flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-[11px] text-slate-500">{t.indicativePriceLabel}</span>
                    <span className="text-sm font-bold text-slate-900 tabular-nums-mono">
                      {product.indicativePrice}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E40AF] whitespace-nowrap shrink-0">
                    <span>{t.viewResource}</span>
                    <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>

        <p className="mt-4 pt-3 border-t border-[#E2E8F0] text-[11px] leading-relaxed text-slate-500">
          {t.affiliateDisclosure}
        </p>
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

      {/* Transparent Educational Disclaimer & Footer */}
      <footer className="border-t border-[#E2E8F0] pt-6 pb-8 text-xs text-slate-600 space-y-2">
        <p className="leading-relaxed text-slate-700 font-medium">{t.disclaimerBanner}</p>
        <p className="text-slate-500">{t.footerNote}</p>
      </footer>
    </div>
  );
};
