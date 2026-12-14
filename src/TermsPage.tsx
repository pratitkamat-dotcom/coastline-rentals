import { Link } from 'react-router-dom';
import { BookingSiteFooter, BookingSiteHeader } from './components/BookingSiteChrome';

const termsSections = [
  {
    title: 'Booking requests and availability',
    paragraphs: [
      'Submitting a booking creates a request, not a confirmed reservation. The rental desk must review availability and confirm the details before pickup.',
      'Vehicle availability and rates shown in this prototype are sample information and may change.',
    ],
  },
  {
    title: 'Rental price and refundable deposit',
    paragraphs: [
      'The estimate shows the daily rental amount and a separate refundable security deposit. The deposit is returned after the vehicle is safely returned, subject to the rental desk’s inspection and final terms.',
      'No online payment is collected by this demo.',
    ],
  },
  {
    title: 'Pickup requirements',
    paragraphs: [
      'The current demo indicates an original MCWG driving licence for two-wheelers, an original LMV driving licence for four-wheelers, and government photo ID for verification.',
      'Follow the pickup location and dates agreed with the rental desk. The displayed fuel or charge policy is to return the vehicle at the same level.',
    ],
  },
  {
    title: 'Cancellation and support',
    paragraphs: [
      'The site currently advertises 24-hour free cancellation. Contact the rental desk to confirm the applicable cancellation process for a specific request.',
      'For assistance, call +91 98234 56789 or email rides@coastlinerentals.in.',
    ],
  },
  {
    title: 'Browser-only demo and personal information',
    paragraphs: [
      'This prototype stores demo account and booking data in this browser. It does not send account recovery email or SMS, process payments, or contact a rental backend.',
      'Use demo information only. Do not enter passwords or sensitive personal information that you use elsewhere.',
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <BookingSiteHeader />
      <main className="py-section-sm">
        <div className="mx-auto flex max-w-4xl flex-col gap-gutter-lg px-page-mobile md:px-gutter-xl lg:px-page-desktop">
          <header className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm uppercase tracking-wider text-secondary">
              Coastline Rentals • Demo Information
            </span>
            <h1 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
              Rental Terms &amp; Policies
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              A summary of the rental information currently shown in this prototype.
            </p>
          </header>

          <p role="note" className="rounded border border-tertiary bg-surface-card p-gutter-md font-body text-body-sm text-on-surface">
            Demo summary only — this is not an approved rental agreement or legal advice. Coastline Rentals must
            provide and approve the full terms before real bookings are accepted.
          </p>

          <div className="flex flex-col gap-gutter-md">
            {termsSections.map((section) => (
              <section key={section.title} className="flex flex-col gap-gutter-sm rounded-md border border-border-subtle bg-surface-card p-gutter-lg">
                <h2 className="font-headline text-headline-sm text-on-surface">{section.title}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="font-body text-body-md leading-relaxed text-on-surface-muted">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <div className="flex flex-wrap gap-gutter-sm">
            <Link to="/booking" className="rounded bg-primary px-5 py-2.5 font-label text-label-md text-on-primary hover:bg-primary-hover">
              Continue to Booking
            </Link>
            <Link to="/" className="rounded border border-border-subtle bg-surface-card px-5 py-2.5 font-label text-label-md text-on-surface hover:border-secondary">
              Back to Home
            </Link>
          </div>
        </div>
      </main>
      <BookingSiteFooter />
    </div>
  );
}
