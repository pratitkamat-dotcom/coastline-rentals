import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BookingSummaryCard from './components/BookingSummaryCard';
import { BookingSiteFooter, BookingSiteHeader } from './components/BookingSiteChrome';
import {
  getBookingByReferenceAndMobile,
  isValidIndianMobile,
  type RentalBooking,
} from './services/bookingService';

const timeline = [
  { title: 'Request Submitted', description: 'Saved with the Malvan rental desk.' },
  { title: 'Under Review', description: 'The rental desk is verifying your request.' },
  { title: 'Booking Confirmed', description: 'Ready for pickup after approval.' },
  { title: 'Rental Completed', description: 'Vehicle returned and booking closed.' },
];

export default function TrackBookingPage() {
  const [searchParams] = useSearchParams();
  const [reference, setReference] = useState(() => searchParams.get('ref') ?? '');
  const [mobile, setMobile] = useState('');
  const [errors, setErrors] = useState<{ reference?: string; mobile?: string }>({});
  const [booking, setBooking] = useState<RentalBooking | null>(null);
  const [lookupComplete, setLookupComplete] = useState(false);
  const [serviceError, setServiceError] = useState('');

  useEffect(() => {
    setReference(searchParams.get('ref') ?? '');
    setBooking(null);
    setLookupComplete(false);
  }, [searchParams]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServiceError('');
    const nextErrors: { reference?: string; mobile?: string } = {};
    if (!reference.trim()) nextErrors.reference = 'Enter your booking reference.';
    if (!isValidIndianMobile(mobile)) nextErrors.mobile = 'Enter the registered 10-digit Indian mobile number.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      const match = getBookingByReferenceAndMobile(reference, mobile);
      setBooking(match);
      setLookupComplete(true);
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Unknown local storage error.';
      setServiceError(`Saved booking data could not be checked. ${detail}`);
      setBooking(null);
      setLookupComplete(false);
    }
  }

  function clearError(field: 'reference' | 'mobile') {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setBooking(null);
    setLookupComplete(false);
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <BookingSiteHeader />
      <main>
        <section className="border-b border-border-subtle bg-surface-card py-section-sm">
          <div className="mx-auto max-w-[1440px] px-page-mobile md:px-gutter-xl lg:px-page-desktop">
            <div className="mx-auto flex max-w-4xl flex-col items-center gap-gutter-lg text-center">
              <div>
                <h1 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
                  Track Your Booking
                </h1>
                <p className="mt-1 font-body text-body-lg text-on-surface-muted">
                  Check the latest update on your vehicle rental request.
                </p>
              </div>

              <form
                noValidate
                onSubmit={handleSubmit}
                className="grid w-full grid-cols-1 items-end gap-gutter-md rounded-md border border-border-subtle bg-surface p-gutter-md text-left md:grid-cols-12 md:p-gutter-lg"
              >
                <label className="flex flex-col gap-1 md:col-span-5">
                  <span className="font-label text-label-sm uppercase text-on-surface-muted">Booking Reference</span>
                  <input
                    value={reference}
                    onChange={(event) => { setReference(event.target.value); clearError('reference'); }}
                    aria-invalid={Boolean(errors.reference)}
                    aria-describedby={errors.reference ? 'tracking-reference-error' : undefined}
                    placeholder="CR-2026-00001"
                    autoComplete="off"
                    className="h-11 w-full rounded border border-border-subtle bg-surface-card px-3.5 font-body text-body-md tabular-nums text-on-surface placeholder:text-on-surface-muted focus:border-secondary focus:ring-1 focus:ring-secondary"
                  />
                  {errors.reference && (
                    <span id="tracking-reference-error" className="font-body text-body-sm text-error">{errors.reference}</span>
                  )}
                </label>
                <label className="flex flex-col gap-1 md:col-span-4">
                  <span className="font-label text-label-sm uppercase text-on-surface-muted">Registered Mobile Number</span>
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={mobile}
                    onChange={(event) => { setMobile(event.target.value); clearError('mobile'); }}
                    aria-invalid={Boolean(errors.mobile)}
                    aria-describedby={errors.mobile ? 'tracking-mobile-error' : undefined}
                    placeholder="+91 98234 56789"
                    className="h-11 w-full rounded border border-border-subtle bg-surface-card px-3.5 font-body text-body-md tabular-nums text-on-surface placeholder:text-on-surface-muted focus:border-secondary focus:ring-1 focus:ring-secondary"
                  />
                  {errors.mobile && (
                    <span id="tracking-mobile-error" className="font-body text-body-sm text-error">{errors.mobile}</span>
                  )}
                </label>
                <button
                  type="submit"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded bg-primary font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover md:col-span-3"
                >
                  <span className="material-symbols-outlined text-on-primary" aria-hidden="true">search</span>
                  Track Booking
                </button>
              </form>

              {serviceError && (
                <p role="alert" className="w-full rounded border border-error bg-surface p-gutter-md text-left font-body text-body-sm text-error">
                  {serviceError}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="py-section-sm">
          <div className="mx-auto flex max-w-5xl flex-col gap-gutter-xl px-page-mobile md:px-gutter-xl lg:px-page-desktop">
            {booking && (
              <>
                <BookingSummaryCard booking={booking} />
                <section aria-labelledby="tracking-timeline-heading" className="rounded-md border border-border-subtle bg-surface-card p-gutter-lg md:p-gutter-xl">
                  <div className="mb-gutter-md flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-label text-label-sm uppercase text-secondary">Current Status</span>
                      <h2 id="tracking-timeline-heading" className="font-headline text-headline-sm text-on-surface">
                        Request Progress
                      </h2>
                    </div>
                    <span className="rounded bg-tertiary px-3 py-1.5 font-label text-label-sm text-on-tertiary">
                      Pending Approval
                    </span>
                  </div>
                  <ol className="grid grid-cols-1 gap-gutter-sm md:grid-cols-4">
                    {timeline.map((step, index) => {
                      const complete = index === 0;
                      const current = index === 1;
                      return (
                        <li
                          key={step.title}
                          className={`flex flex-col gap-2 rounded border p-gutter-md ${
                            complete
                              ? 'border-secondary/40 bg-surface'
                              : current
                                ? 'border-tertiary bg-surface'
                                : 'border-border-subtle bg-surface'
                          }`}
                        >
                          <span className={`flex h-8 w-8 items-center justify-center rounded-full font-label text-label-sm ${
                            complete
                              ? 'bg-secondary text-on-secondary'
                              : current
                                ? 'bg-tertiary text-on-tertiary'
                                : 'border border-border-subtle bg-surface-secondary text-on-surface-muted'
                          }`}>
                            {complete ? <span className="material-symbols-outlined text-sm" aria-hidden="true">check</span> : index + 1}
                          </span>
                          <h3 className={`font-label text-label-md ${index < 2 ? 'text-on-surface' : 'text-on-surface-muted'}`}>
                            {step.title}
                          </h3>
                          <p className="font-body text-body-sm text-on-surface-muted">{step.description}</p>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              </>
            )}

            {lookupComplete && !booking && (
              <section className="flex flex-col items-center gap-gutter-md rounded-md border border-border-subtle bg-surface-card p-section-sm text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-border-subtle bg-surface-secondary">
                  <span className="material-symbols-outlined text-3xl text-on-surface-muted" aria-hidden="true">search_off</span>
                </span>
                <h2 className="font-headline text-headline-md text-on-surface">Booking Not Found</h2>
                <p className="max-w-md font-body text-body-md text-on-surface-muted">
                  No vehicle rental matched that reference and registered mobile number. Check your details or contact the Malvan desk.
                </p>
                <Link to="/booking" className="rounded bg-primary px-5 py-2.5 font-label text-label-md text-on-primary">
                  Start a Booking
                </Link>
              </section>
            )}

            <section className="rounded-md border border-border-subtle bg-surface-card p-gutter-lg md:p-gutter-xl">
              <div className="mb-gutter-md">
                <span className="font-label text-label-sm uppercase text-secondary">Need Assistance?</span>
                <h2 className="font-headline text-headline-sm text-on-surface">Contact Support</h2>
              </div>
              <div className="grid grid-cols-1 gap-gutter-sm md:grid-cols-3">
                <a href="tel:+919823456789" className="flex items-center gap-3 rounded border border-border-subtle bg-surface p-gutter-md hover:border-secondary">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-primary-tint text-primary">
                    <span className="material-symbols-outlined" aria-hidden="true">call</span>
                  </span>
                  <span>
                    <span className="block font-label text-label-sm uppercase text-on-surface-muted">Call Rental Shop</span>
                    <span className="font-label text-label-md tabular-nums text-on-surface">+91 98234 56789</span>
                  </span>
                </a>
                <a
                  href="https://wa.me/919823456789"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded border border-border-subtle bg-surface p-gutter-md hover:border-secondary"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-secondary text-on-secondary">
                    <span className="material-symbols-outlined" aria-hidden="true">chat</span>
                  </span>
                  <span>
                    <span className="block font-label text-label-sm uppercase text-on-surface-muted">WhatsApp Assistance</span>
                    <span className="font-label text-label-md text-on-surface">Chat with Malvan Desk</span>
                  </span>
                </a>
                <div className="flex items-center gap-3 rounded border border-border-subtle bg-surface p-gutter-md">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-primary-tint text-primary">
                    <span className="material-symbols-outlined" aria-hidden="true">location_on</span>
                  </span>
                  <span>
                    <span className="block font-label text-label-sm uppercase text-on-surface-muted">Shop Location</span>
                    <span className="font-label text-label-md text-on-surface">Bharadi Devi Rd, Malvan</span>
                  </span>
                </div>
              </div>
            </section>
          </div>
        </section>
      </main>
      <BookingSiteFooter />
    </div>
  );
}
