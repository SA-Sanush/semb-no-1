import { useEffect, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import sembData from '../data/sembData.json';

interface LegalLayoutProps {
  title: string;
  metaDescription: string;
  updatedDate?: string;
  children: ReactNode;
}

const LEGAL_LINKS = [
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/privacy', label: 'Privacy' },
  { to: '/terms', label: 'Terms' },
  { to: '/refund', label: 'Refund' },
] as const;

export function LegalLayout({
  title,
  metaDescription,
  updatedDate = 'December 2026',
  children,
}: LegalLayoutProps) {
  const location = useLocation();

  useEffect(() => {
    document.title = `${title} — ${sembData.brand.name}`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute('content', metaDescription);
    }
  }, [title, metaDescription]);

  return (
    <article className="mx-auto w-full max-w-[760px] px-5 py-12 md:px-8 md:py-16">
      <div className="mb-8 border-b border-border pb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-secondary hover:text-action-upi whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to SEMB home</span>
        </Link>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-ink-primary md:text-4xl">
          {title}
        </h1>
        <p className="mt-3 text-sm text-ink-muted">
          Updated {updatedDate} — Concept disclosure page
        </p>

        <nav
          aria-label="Legal and policy pages"
          className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4"
        >
          {LEGAL_LINKS.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={
                  active
                    ? 'nav-active-pill text-sm font-medium whitespace-nowrap'
                    : 'text-sm font-medium text-ink-secondary hover:text-ink-primary whitespace-nowrap'
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-6 text-base leading-relaxed text-ink-secondary">
        {children}
      </div>

      <aside className="mt-12 border-t border-border pt-6 text-sm text-ink-muted">
        <p>{sembData.brand.conceptNote}</p>
        <p className="mt-2">
          Grievance Officer ({sembData.brand.grievanceOfficer.reference}):{' '}
          {sembData.brand.grievanceOfficer.name}, {sembData.brand.grievanceOfficer.email}, target
          response {sembData.brand.grievanceOfficer.responseHours} hours.
        </p>
      </aside>
    </article>
  );
}
