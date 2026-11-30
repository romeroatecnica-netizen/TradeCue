export const AMAZON_AFFILIATE_TAG = 'bastelar-21';
export const AMAZON_ES_ORIGIN = 'https://www.amazon.es';

/**
 * Forces every Amazon product or search link to target https://www.amazon.es
 * and include the Amazon Spain Associate tag=bastelar-21.
 */
export function buildAmazonEsAffiliateUrl(urlOrSearchQuery: string): string {
  const trimmed = urlOrSearchQuery.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const enforced = new URL(parsed.pathname + parsed.search + parsed.hash, AMAZON_ES_ORIGIN);
      enforced.searchParams.set('tag', AMAZON_AFFILIATE_TAG);
      return enforced.toString();
    } catch {
      // Fallback to search query if URL is malformed
    }
  }

  const searchUrl = new URL('/s', AMAZON_ES_ORIGIN);
  searchUrl.searchParams.set('k', trimmed);
  searchUrl.searchParams.set('tag', AMAZON_AFFILIATE_TAG);
  return searchUrl.toString();
}

export interface AffiliateProductItem {
  id: 'mouse' | 'monitor' | 'headphones' | 'book';
  imageSrc: string;
  indicativePrice: string;
  amazonEsQuery: string;
  titleKey: 'resMouseTitle' | 'resMonitorTitle' | 'resHeadphonesTitle' | 'resBookTitle';
  descKey: 'resMouseDesc' | 'resMonitorDesc' | 'resHeadphonesDesc' | 'resBookDesc';
}

export const AFFILIATE_PRODUCTS: AffiliateProductItem[] = [
  {
    id: 'mouse',
    imageSrc: '/src/assets/images/prod_ergo_mouse_1796037936224.jpg',
    indicativePrice: '~89,99 €',
    amazonEsQuery: 'Logitech MX Master 3S raton inalambrico',
    titleKey: 'resMouseTitle',
    descKey: 'resMouseDesc',
  },
  {
    id: 'monitor',
    imageSrc: '/src/assets/images/prod_qhd_monitor_1796037938364.jpg',
    indicativePrice: '~229,00 €',
    amazonEsQuery: 'monitor 27 pulgadas QHD IPS',
    titleKey: 'resMonitorTitle',
    descKey: 'resMonitorDesc',
  },
  {
    id: 'headphones',
    imageSrc: '/src/assets/images/prod_anc_headphones_1796037937176.jpg',
    indicativePrice: '~219,00 €',
    amazonEsQuery: 'Sony WH-1000XM4 auriculares cancelacion ruido',
    titleKey: 'resHeadphonesTitle',
    descKey: 'resHeadphonesDesc',
  },
  {
    id: 'book',
    imageSrc: '/src/assets/images/prod_analysis_book_1796037937397.jpg',
    indicativePrice: '~47,45 €',
    amazonEsQuery: 'Analisis Tecnico de los Mercados Financieros John Murphy',
    titleKey: 'resBookTitle',
    descKey: 'resBookDesc',
  },
];
