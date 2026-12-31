import { FAQS } from '../data/faqs';

const DEMO_ORIGIN = 'https://sa-sanush.github.io/semb-no-1';
const SCRIPT_ID = 'semb-json-ld';

const ROUTE_LABELS: Record<string, string> = {
  '/': 'Home',
  '/about': 'About',
  '/contact': 'Contact',
  '/pricing': 'Pricing & Shipping',
  '/privacy': 'Privacy Policy',
  '/terms': 'Terms of Service',
  '/refund': 'Refund Policy',
};

/**
 * Generates Organization, Product (no fake ratings), FAQPage, and BreadcrumbList JSON-LD.
 * Injected via script.textContent — never dangerouslySetInnerHTML.
 */
export function buildJsonLdGraph(pathname: string) {
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const canonicalUrl = `${DEMO_ORIGIN}${cleanPath}`;

  const breadcrumbItems = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${DEMO_ORIGIN}/`,
    },
  ];

  if (cleanPath !== '/' && ROUTE_LABELS[cleanPath]) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: ROUTE_LABELS[cleanPath],
      item: canonicalUrl,
    });
  }

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${DEMO_ORIGIN}/#organization`,
      name: 'SEMB (Concept Demo)',
      url: `${DEMO_ORIGIN}/`,
      founder: {
        '@type': 'Person',
        name: 'S A Sanush',
      },
      knowsAbout: [
        'South Indian brass filter coffee brewers',
        'Tin-lined kalai food-contact vessels',
        'UPI-first D2C checkout design',
        'Anti-RTO e-commerce UX',
      ],
      sameAs: ['https://sa-sanush.github.io/My-portfolio/'],
      makesOffer: {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Product',
          name: 'Semb No. 1 Brass Brewer',
        },
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: breadcrumbItems,
    },
  ];

  if (cleanPath === '/') {
    graph.push(
      {
        '@type': 'Product',
        '@id': `${DEMO_ORIGIN}/#product`,
        name: 'Semb No. 1 Brass Brewer',
        sku: 'SMB-01',
        description:
          'Concept 1.4 mm spun brass, tin-lined South Indian filter coffee brewer with transparent UPI-first checkout pricing.',
        brand: {
          '@type': 'Brand',
          name: 'SEMB (Concept Demo)',
        },
        material: 'Spun brass with hand-tinned kalai food-contact interior',
        image: [`${DEMO_ORIGIN}/frames/hero-assembled.webp`],
        offers: [
          {
            '@type': 'Offer',
            sku: 'SMB-01-200ML',
            priceCurrency: 'INR',
            price: '2490',
            url: `${DEMO_ORIGIN}/`,
            availability: 'https://schema.org/PreOrder',
          },
          {
            '@type': 'Offer',
            sku: 'SMB-01-350ML',
            priceCurrency: 'INR',
            price: '3190',
            url: `${DEMO_ORIGIN}/`,
            availability: 'https://schema.org/PreOrder',
          },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${DEMO_ORIGIN}/#faq`,
        mainEntity: FAQS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    );
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function injectJsonLd(pathname: string) {
  if (typeof document === 'undefined') return;
  let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(buildJsonLdGraph(pathname));

  const canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (canonical) {
    canonical.href = `${DEMO_ORIGIN}${pathname === '/' ? '/' : pathname}`;
  }
}
