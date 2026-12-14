import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import BookingSummaryCard from './components/BookingSummaryCard';
import { BookingSiteFooter, BookingSiteHeader } from './components/BookingSiteChrome';
import { getBookingByReference } from './services/bookingService';

function getConfirmationLookup(reference: string | undefined) {
  if (!reference) return { booking: null, error: '' };
  try {
    return { booking: getBookingByReference(reference), error: '' };
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'Unknown local storage error.';
    return { booking: null, error: `Saved booking data could not be loaded. ${detail}` };
  }
}

export default function BookingConfirmationPage() {
  const { ref } = useParams<{ ref: string }>();
  const lookup = useMemo(() => getConfirmationLookup(ref), [ref]);
  const [copyMessage, setCopyMessage] = useState('');
  const booking = lookup.booking;

  async function copyReference() {
    if (!booking) return;
    try {
      await navigator.clipboard.writeText(booking.reference);
      setCopyMessage('Booking reference copied.');
    } catch {
      setCopyMessage('Copy is unavailable here. Select the reference above to copy it manually.');
    }
  }

  const trackingUrl = booking ? `/track?ref=${encodeURIComponent(booking.reference)}` : '/track';

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <BookingSiteHeader />
      <main>
        <section className="border-b border-border-subtle bg-surface-card py-section-sm">
          <div className="mx-auto max-w-[1440px] px-page-mobile md:px-gutter-xl lg:px-page-desktop">
            {booking ? (
              <div className="mx-auto flex max-w-4xl flex-col items-center gap-gutter-lg rounded-md border border-border-subtle bg-surface-card p-gutter-lg text-center md:p-gutter-xl">
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-secondary/30 bg-primary-tint text-secondary">
                  <span className="material-symbols-outlined text-3xl" aria-hidden="true">task_alt</span>
                </span>
                <div className="flex max-w-2xl flex-col items-center gap-gutter-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-tertiary px-3 py-1 font-label text-label-sm uppercase tracking-wider text-on-tertiary">
                    <span className="h-2 w-2 rounded-full bg-on-tertiary" />
                    Pending Approval
                  </span>
                  <h1 className="mt-2 font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
                    Your Booking Request Has Been Received!
                  </h1>
                  <p className="font-body text-body-lg text-on-surface-muted">
                    The rental shop will review your request and update your booking status.
                  </p>
                </div>
                <div className="flex w-full flex-col items-center gap-gutter-md rounded-md border border-border-subtle bg-surface px-gutter-md py-gutter-md sm:w-auto sm:flex-row sm:px-gutter-xl">
                  <div className="text-center sm:text-left">
                    <span className="block font-label text-label-sm uppercase tracking-wider text-on-surface-muted">
                      Booking Reference
                    </span>
                    <span className="font-headline text-headline-md tabular-nums tracking-tight text-primary sm:text-headline-lg">
                      {booking.reference}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={copyReference}
                    className="inline-flex items-center gap-1.5 rounded border border-border-subtle bg-surface-card px-3 py-2 font-label text-label-sm text-on-surface transition-colors hover:border-secondary"
                  >
                    <span className="material-symbols-outlined text-sm text-secondary" aria-hidden="true">content_copy</span>
                    Copy Reference
                  </button>
                </div>
                {copyMessage && <p role="status" className="font-body text-body-sm text-on-surface-muted">{copyMessage}</p>}
              </div>
            ) : (
              <section className="mx-auto flex max-w-3xl flex-col items-center gap-gutter-md rounded-md border border-border-subtle bg-surface-card p-gutter-xl text-center">
                <span className="material-symbols-outlined text-4xl text-tertiary" aria-hidden="true">search_off</span>
                <h1 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
                  Booking request not found
                </h1>
                <p role={lookup.error ? 'alert' : undefined} className="font-body text-body-md text-on-surface-muted">
                  {lookup.error || 'This reference has no saved booking in this browser. Submit a request or look up an existing booking.'}
                </p>
                <div className="flex flex-wrap justify-center gap-gutter-sm">
                  <Link to="/booking" className="rounded bg-primary px-5 py-3 font-label text-label-md text-on-primary">
                    Start a Booking
                  </Link>
                  <Link to={trackingUrl} className="rounded border border-border-subtle px-5 py-3 font-label text-label-md text-on-surface">
                    Track a Booking
                  </Link>
                </div>
              </section>
            )}
          </div>
        </section>

        {booking && (
          <section className="py-section-sm">
            <div className="mx-auto flex max-w-[1440px] flex-col gap-gutter-xl px-page-mobile md:px-gutter-xl lg:px-page-desktop">
              <BookingSummaryCard booking={booking} />

              <section className="rounded-md border border-border-subtle bg-surface-card p-gutter-lg md:p-gutter-xl">
                <h2 className="mb-gutter-md font-headline text-headline-sm text-on-surface">Next Steps</h2>
                <ol className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
                  {[
                    ['Request Submitted', 'Your request is saved and waiting for review.'],
                    ['Shop Reviews Request', 'The Malvan rental desk will confirm availability and details.'],
                    ['Status Update', 'Check your booking status with the reference and registered mobile number.'],
                  ].map(([title, description], index) => (
                    <li key={title} className="flex items-start gap-3 rounded border border-border-subtle bg-surface p-gutter-md">
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-label text-label-sm ${
                        index === 0 ? 'bg-secondary text-on-secondary' : 'border border-border-subtle bg-surface-secondary text-on-surface-muted'
                      }`}>
                        {index + 1}
                      </span>
                      <div>
                        <h3 className="font-label text-label-md text-on-surface">{title}</h3>
                        <p className="font-body text-body-sm text-on-surface-muted">{description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <div className="flex flex-col justify-center gap-gutter-sm sm:flex-row">
                <Link
                  to={trackingUrl}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded bg-primary px-gutter-xl font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover"
                >
                  Check Booking Status
                  <span className="material-symbols-outlined text-on-primary" aria-hidden="true">arrow_forward</span>
                </Link>
                <Link
                  to="/"
                  className="inline-flex min-h-12 items-center justify-center rounded border border-border-subtle bg-surface-card px-gutter-xl font-label text-label-lg text-on-surface hover:border-secondary"
                >
                  Back to Home
                </Link>
                <Link
                  to="/explore"
                  className="inline-flex min-h-12 items-center justify-center rounded border border-border-subtle bg-surface-card px-gutter-xl font-label text-label-lg text-on-surface hover:border-secondary"
                >
                  Explore Vehicles
                </Link>
              </div>
              <p className="text-center font-body text-body-sm text-on-surface-muted">
                No payment has been taken. This is a booking request only, pending rental shop approval.
              </p>
            </div>
          </section>
        )}
      </main>
      <BookingSiteFooter />
    </div>
  );
}
