import React, { useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, X } from 'lucide-react';
import { CATALOG_ORIGIN, CONTACT_EMAIL, PRIVACY_URL } from '../config/seo';
import { getEditorialManual } from '../data/editorialContent';
import { TranslationBundle } from '../i18n/translations';
import { LanguageCode } from '../types/trading';

interface EditorialSeoSectionProps {
  lang: LanguageCode;
  t: TranslationBundle;
}

export const EditorialSeoSection: React.FC<EditorialSeoSectionProps> = ({ lang, t }) => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [activeLegalModal, setActiveLegalModal] = useState<'cookies' | 'legal' | null>(null);
  const manual = getEditorialManual(lang);

  return (
    <div className="space-y-8 mt-10">
      {/* Comprehensive Field Manual & Practical Guides (Visible in initial DOM, no clicks required) */}
      <section id="guide" className="bg-white border border-[#E2E8F0] rounded-xl p-6 md:p-8 print-card space-y-8">
        <div className="max-w-4xl">
          <p className="text-xs font-semibold text-[#1E40AF]">{manual.manualEyebrow}</p>
          <h2 className="mt-1 text-2xl md:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            {manual.manualTitle}
          </h2>
          <p className="mt-3 text-sm md:text-base leading-relaxed text-slate-600">{manual.manualLead}</p>
        </div>

        {/* What It Solves */}
        <article className="pt-6 border-t border-[#E2E8F0] max-w-4xl space-y-3">
          <h2 className="text-xl font-semibold text-slate-900">{manual.whatItSolvesTitle}</h2>
          {manual.whatItSolvesParas.map((para) => (
            <p key={para.slice(0, 28)} className="text-sm leading-relaxed text-slate-600">
              {para}
            </p>
          ))}
        </article>

        {/* Step-by-Step Operating Manual */}
        <article className="pt-6 border-t border-[#E2E8F0]">
          <h2 className="text-xl font-semibold text-slate-900 mb-5">{manual.stepsTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {manual.steps.map((step) => (
              <div key={step.num} className="pt-3 border-t border-[#E2E8F0]">
                <h3 className="text-sm font-semibold text-slate-900">
                  <span className="tabular-nums-mono text-[#1E40AF] me-2">{step.num}.</span>
                  {step.title}
                </h3>
                <p className="mt-2 text-xs md:text-sm leading-relaxed text-slate-600">{step.body}</p>
              </div>
            ))}
          </div>
        </article>

        {/* Original Core Concise Overview */}
        <div className="pt-6 border-t border-[#E2E8F0] grid grid-cols-1 md:grid-cols-2 gap-6">
          <article className="pt-3 border-t border-[#E2E8F0]">
            <h3 className="text-base font-semibold text-slate-900">{t.guideSec1Title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.guideSec1Body}</p>
          </article>
          <article className="pt-3 border-t border-[#E2E8F0]">
            <h3 className="text-base font-semibold text-slate-900">{t.guideSec2Title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.guideSec2Body}</p>
          </article>
          <article className="pt-3 border-t border-[#E2E8F0]">
            <h3 className="text-base font-semibold text-slate-900">{t.guideSec3Title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.guideSec3Body}</p>
          </article>
          <article className="pt-3 border-t border-[#E2E8F0]">
            <h3 className="text-base font-semibold text-slate-900">{t.guideSec4Title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.guideSec4Body}</p>
          </article>
        </div>
      </section>

      {/* Candlestick Anatomy & Volume Confirmation Reference Table */}
      <section id="manual-candles" className="bg-white border border-[#E2E8F0] rounded-xl p-6 md:p-8 print-card">
        <h2 className="text-xl font-semibold text-slate-900">{manual.candlesTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 max-w-4xl">{manual.candlesIntro}</p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-xs md:text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#CBD5E1] text-slate-700">
                <th className="py-2.5 pe-4 text-start font-semibold whitespace-nowrap">{manual.candlesCols.pattern}</th>
                <th className="py-2.5 pe-4 text-start font-semibold">{manual.candlesCols.structure}</th>
                <th className="py-2.5 pe-4 text-start font-semibold">{manual.candlesCols.volume}</th>
                <th className="py-2.5 pe-4 text-start font-semibold">{manual.candlesCols.interpretation}</th>
                <th className="py-2.5 text-start font-semibold">{manual.candlesCols.invalidation}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {manual.candleRows.map((row) => (
                <tr key={row.pattern} className="align-top">
                  <td className="py-3 pe-4 font-semibold text-slate-900 whitespace-nowrap">{row.pattern}</td>
                  <td className="py-3 pe-4 text-slate-600 leading-relaxed">{row.structure}</td>
                  <td className="py-3 pe-4 text-slate-600 leading-relaxed">{row.volumeCue}</td>
                  <td className="py-3 pe-4 text-slate-600 leading-relaxed">{row.interpretation}</td>
                  <td className="py-3 text-slate-700 leading-relaxed">{row.invalidations}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Technical Indicators Reference Manual */}
      <section id="manual-indicators" className="bg-white border border-[#E2E8F0] rounded-xl p-6 md:p-8 print-card">
        <h2 className="text-xl font-semibold text-slate-900">{manual.indicatorsTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 max-w-4xl">{manual.indicatorsIntro}</p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-xs md:text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#CBD5E1] text-slate-700">
                <th className="py-2.5 pe-4 text-start font-semibold whitespace-nowrap">{manual.indicatorCols.indicator}</th>
                <th className="py-2.5 pe-4 text-start font-semibold whitespace-nowrap">{manual.indicatorCols.params}</th>
                <th className="py-2.5 pe-4 text-start font-semibold">{manual.indicatorCols.mechanics}</th>
                <th className="py-2.5 pe-4 text-start font-semibold">{manual.indicatorCols.regime}</th>
                <th className="py-2.5 text-start font-semibold">{manual.indicatorCols.pitfall}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {manual.indicatorRows.map((row) => (
                <tr key={row.name} className="align-top">
                  <td className="py-3 pe-4 font-semibold text-slate-900 whitespace-nowrap">{row.name}</td>
                  <td className="py-3 pe-4 tabular-nums-mono text-[#1E40AF] whitespace-nowrap">{row.params}</td>
                  <td className="py-3 pe-4 text-slate-600 leading-relaxed">{row.formulaSummary}</td>
                  <td className="py-3 pe-4 text-slate-600 leading-relaxed">{row.bestRegime}</td>
                  <td className="py-3 text-slate-700 leading-relaxed">{row.commonPitfall}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Practical Worked Examples */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 md:p-8 print-card">
        <h2 className="text-xl font-semibold text-slate-900 mb-5">{manual.examplesTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {manual.workedExamples.map((ex) => (
            <article key={ex.title} className="pt-4 border-t border-[#E2E8F0] space-y-2">
              <h3 className="text-base font-semibold text-slate-900">{ex.title}</h3>
              <p className="text-xs md:text-sm text-slate-600 leading-relaxed">{ex.context}</p>
              <p className="text-xs md:text-sm text-slate-700 leading-relaxed">{ex.setup}</p>
              <p className="text-xs md:text-sm text-slate-600 leading-relaxed">{ex.riskPlan}</p>
              <p className="text-xs font-medium text-[#1E40AF] leading-relaxed">{ex.takeaway}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Risk Management, Drawdown Recovery Table, Checklist & Common Mistakes */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 md:p-8 print-card space-y-8">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">{manual.riskTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 max-w-4xl">{manual.riskIntro}</p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-xs md:text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#CBD5E1] text-slate-700">
                  <th className="py-2 pe-4 text-start font-semibold">{manual.drawdownCols.loss}</th>
                  <th className="py-2 pe-4 text-start font-semibold">{manual.drawdownCols.recovery}</th>
                  <th className="py-2 text-start font-semibold">{manual.drawdownCols.note}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {manual.drawdownRows.map((row) => (
                  <tr key={row.lossPct}>
                    <td className="py-2.5 pe-4 tabular-nums-mono font-semibold text-[#DC2626]">{row.lossPct}</td>
                    <td className="py-2.5 pe-4 tabular-nums-mono font-semibold text-[#059669]">{row.gainNeededPct}</td>
                    <td className="py-2.5 text-slate-600">{row.lessons}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6 border-t border-[#E2E8F0]">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 mb-3">{manual.checklistTitle}</h3>
            <ul className="space-y-2.5">
              {manual.checklistItems.map((item) => (
                <li key={item.slice(0, 20)} className="flex items-start gap-2.5 text-xs md:text-sm text-slate-700 leading-relaxed">
                  <Check className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-slate-900 mb-3">{manual.mistakesTitle}</h3>
            <div className="space-y-4">
              {manual.mistakes.map((m) => (
                <div key={m.title}>
                  <h4 className="text-sm font-semibold text-slate-900">{m.title}</h4>
                  <p className="mt-1 text-xs md:text-sm text-slate-600 leading-relaxed">{m.body}</p>
                </div>
              ))}
            </div>
          </div>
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

      {/* Related Tools Block (3 exact canonical links under https://bastelar.com/g/...) */}
      <section id="related-tools" className="bg-white border border-[#E2E8F0] rounded-xl p-6 md:p-8 no-print">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-900">{manual.relatedTitle}</h2>
          <p className="text-xs md:text-sm text-slate-600 mt-1">{manual.relatedSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {manual.relatedTools.map((tool) => (
            <a
              key={tool.id}
              href={tool.url}
              className="group flex flex-col justify-between p-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#1E40AF]/45 hover:bg-white transition-colors"
            >
              <div>
                <h3 className="text-sm font-semibold text-slate-900 group-hover:text-[#1E40AF] transition-colors">
                  {tool.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{tool.description}</p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#1E40AF]">
                <span>{tool.linkLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* About Us & Trust Footer */}
      <footer className="bg-white border border-[#E2E8F0] rounded-xl p-6 md:p-8 space-y-6 text-xs text-slate-600">
        <div id="about" className="max-w-4xl space-y-2.5">
          <h2 className="text-base font-semibold text-slate-900">{manual.aboutTitle}</h2>
          {manual.aboutParas.map((p) => (
            <p key={p.slice(0, 24)} className="text-xs md:text-sm leading-relaxed text-slate-600">
              {p}
            </p>
          ))}
        </div>

        <div className="pt-5 border-t border-[#E2E8F0] flex flex-wrap items-center gap-x-6 gap-y-2.5 font-medium text-slate-700">
          <a href={CATALOG_ORIGIN} className="hover:text-[#1E40AF] hover:underline">
            {manual.legalLinks.catalog}
          </a>
          <a href={PRIVACY_URL} className="hover:text-[#1E40AF] hover:underline">
            {manual.legalLinks.privacy}
          </a>
          <a
            href="#cookies"
            onClick={(e) => {
              e.preventDefault();
              setActiveLegalModal('cookies');
            }}
            className="hover:text-[#1E40AF] hover:underline"
          >
            {manual.legalLinks.cookies}
          </a>
          <a
            href="#legal"
            onClick={(e) => {
              e.preventDefault();
              setActiveLegalModal('legal');
            }}
            className="hover:text-[#1E40AF] hover:underline"
          >
            {manual.legalLinks.legalNotice}
          </a>
          <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-[#1E40AF] hover:underline">
            {manual.legalLinks.contact}: {CONTACT_EMAIL}
          </a>
        </div>

        <div className="pt-4 border-t border-[#E2E8F0] space-y-1.5">
          <p className="leading-relaxed text-slate-700 font-medium">{t.disclaimerBanner}</p>
          <p className="text-slate-500">{t.footerNote}</p>
        </div>
      </footer>

      {/* Cookies / Local Storage Policy Modal */}
      {activeLegalModal === 'cookies' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookies-modal-title"
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4 no-print"
        >
          <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-2xl w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4">
              <h3 id="cookies-modal-title" className="text-lg font-semibold text-slate-900">
                {manual.cookiesModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setActiveLegalModal(null)}
                aria-label={manual.closeLabel}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {manual.cookiesModalParas.map((p) => (
              <p key={p.slice(0, 20)} className="text-sm text-slate-600 leading-relaxed">
                {p}
              </p>
            ))}
            <div className="overflow-x-auto pt-2">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#CBD5E1] text-slate-700">
                    <th className="py-2 pe-3 text-start font-semibold">Key</th>
                    <th className="py-2 pe-3 text-start font-semibold">Purpose</th>
                    <th className="py-2 text-start font-semibold">Retention</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {manual.cookiesTable.map((row) => (
                    <tr key={row.key}>
                      <td className="py-2 pe-3 tabular-nums-mono font-medium text-slate-900">{row.key}</td>
                      <td className="py-2 pe-3 text-slate-600">{row.purpose}</td>
                      <td className="py-2 text-slate-600 whitespace-nowrap">{row.retention}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setActiveLegalModal(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-lg"
              >
                {manual.closeLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Legal Notice Modal */}
      {activeLegalModal === 'legal' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4 no-print"
        >
          <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 id="legal-modal-title" className="text-lg font-semibold text-slate-900">
                {manual.legalModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setActiveLegalModal(null)}
                aria-label={manual.closeLabel}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {manual.legalModalParas.map((p) => (
              <p key={p.slice(0, 20)} className="text-sm text-slate-600 leading-relaxed">
                {p}
              </p>
            ))}
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setActiveLegalModal(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-lg"
              >
                {manual.closeLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
