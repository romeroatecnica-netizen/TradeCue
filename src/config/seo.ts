import { LanguageCode } from '../types/trading';

// Single Source of Truth for Canonical URLs, Hreflang, OpenGraph, and JSON-LD.
// NEVER use window.location.origin, old subdomains, or query parameters.
export const CANONICAL_URL = 'https://bastelar.com/g/tradecue/';
export const CATALOG_ORIGIN = 'https://bastelar.com/';
export const PRIVACY_URL = 'https://bastelar.com/privacy/';
export const CONTACT_EMAIL = 'contacto@bastelar.com';

export const SUPPORTED_LANGUAGES: { code: LanguageCode; label: string; nativeName: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'en', label: 'EN', nativeName: 'English', dir: 'ltr' },
  { code: 'es', label: 'ES', nativeName: 'Español', dir: 'ltr' },
  { code: 'fr', label: 'FR', nativeName: 'Français', dir: 'ltr' },
  { code: 'de', label: 'DE', nativeName: 'Deutsch', dir: 'ltr' },
  { code: 'pt', label: 'PT', nativeName: 'Português', dir: 'ltr' },
  { code: 'ar', label: 'AR', nativeName: 'العربية', dir: 'rtl' },
  { code: 'hi', label: 'HI', nativeName: 'हिन्दी', dir: 'ltr' },
  { code: 'ru', label: 'RU', nativeName: 'Русский', dir: 'ltr' },
  { code: 'zh', label: 'ZH', nativeName: '中文', dir: 'ltr' },
  { code: 'ja', label: 'JA', nativeName: '日本語', dir: 'ltr' },
];

export function getCanonicalUrl(): string {
  return CANONICAL_URL;
}

export function detectInitialLanguage(): LanguageCode {
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem('tradecue_lang') as LanguageCode | null;
      if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
        return saved;
      }
    } catch {
      // Ignore storage access restrictions
    }

    const navLangs = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const raw of navLangs) {
      const prefix = raw?.toLowerCase().split('-')[0] as LanguageCode | undefined;
      if (prefix && SUPPORTED_LANGUAGES.some((l) => l.code === prefix)) {
        return prefix;
      }
    }
  }
  return 'en';
}

export interface SEOUpdatePayload {
  title: string;
  description: string;
  howToTitle: string;
  howToSteps: { name: string; text: string }[];
  faqs: { q: string; a: string }[];
}

export function updateDocumentSEO(lang: LanguageCode, seo: SEOUpdatePayload): void {
  if (typeof document === 'undefined') return;

  const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === lang) ?? SUPPORTED_LANGUAGES[0];
  const canonicalUrl = getCanonicalUrl();

  document.documentElement.lang = lang;
  document.documentElement.dir = langMeta.dir;
  document.title = seo.title;

  const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', 'name', 'description', seo.description);
  setMeta('meta[property="og:title"]', 'property', 'og:title', seo.title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', seo.description);
  setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', seo.title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', seo.description);

  let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.rel = 'canonical';
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.href = canonicalUrl;

  // Keep hreflang clean without query parameters — always pointing to the fixed canonical URL
  const existingAlternates = document.querySelectorAll('link[rel="alternate"][hreflang]');
  existingAlternates.forEach((node) => node.remove());

  const addAlternate = (hreflang: string, href: string) => {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = hreflang;
    link.href = href;
    document.head.appendChild(link);
  };

  addAlternate('x-default', canonicalUrl);
  addAlternate('en', canonicalUrl);

  // Update JSON-LD (WebApplication + HowTo + FAQPage) with fixed canonical @id, url, mainEntityOfPage
  const jsonLdScript = document.getElementById('tradecue-jsonld');
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${canonicalUrl}#webapp`,
        name: 'TradeCue',
        url: canonicalUrl,
        mainEntityOfPage: canonicalUrl,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'All',
        inLanguage: lang,
        description: seo.description,
        publisher: {
          '@type': 'Organization',
          name: 'bastelar.com',
          url: CATALOG_ORIGIN,
          email: CONTACT_EMAIL,
        },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'HowTo',
        '@id': `${canonicalUrl}#howto`,
        url: canonicalUrl,
        mainEntityOfPage: canonicalUrl,
        name: seo.howToTitle,
        inLanguage: lang,
        step: seo.howToSteps.map((s) => ({
          '@type': 'HowToStep',
          name: s.name,
          text: s.text,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        url: canonicalUrl,
        mainEntityOfPage: canonicalUrl,
        inLanguage: lang,
        mainEntity: seo.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.a,
          },
        })),
      },
    ],
  };

  if (jsonLdScript) {
    jsonLdScript.textContent = JSON.stringify(structuredData);
  }
}
