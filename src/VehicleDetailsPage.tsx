import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import VehicleGallery from './components/VehicleGallery';
import {
  PICKUP_LOCATIONS,
  VEHICLES,
  type Vehicle,
} from './data/vehicles';
import { getLocalDateKey } from './utils/date';

const currency = new Intl.NumberFormat('en-IN');
const bookingFields = ['pickup_location', 'pickup_date', 'return_date'] as const;

function formatPrice(value: number) {
  return `₹${currency.format(value)}`;
}

function isValidDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function rentalDaysBetween(pickupDate: string, returnDate: string) {
  if (!isValidDate(pickupDate) || !isValidDate(returnDate) || returnDate < pickupDate) return 0;
  const [pickupYear, pickupMonth, pickupDay] = pickupDate.split('-').map(Number);
  const [returnYear, returnMonth, returnDay] = returnDate.split('-').map(Number);
  const pickup = Date.UTC(pickupYear, pickupMonth - 1, pickupDay);
  const returning = Date.UTC(returnYear, returnMonth - 1, returnDay);
  return Math.max(1, Math.ceil((returning - pickup) / 86_400_000));
}

function getBookingSearch(searchParams: URLSearchParams) {
  const bookingParams = new URLSearchParams();
  bookingFields.forEach((key) => {
    const value = searchParams.get(key);
    if (value) bookingParams.set(key, value);
  });
  return bookingParams.toString();
}

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface-card">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-gutter-lg px-page-mobile md:h-20 md:px-gutter-xl lg:px-page-desktop">
        <Link to="/" className="flex items-center gap-gutter-sm whitespace-nowrap">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-primary text-on-primary md:h-9 md:w-9">
            <span className="material-symbols-outlined" aria-hidden="true">directions_car</span>
          </span>
          <span className="font-headline text-headline-sm tracking-tight text-on-surface">Coastline Rentals</span>
        </Link>
        <nav aria-label="Primary navigation" className="hidden items-center gap-gutter-lg md:flex lg:gap-gutter-xl">
          <Link to="/" className="whitespace-nowrap font-label text-label-lg text-on-surface-muted hover:text-primary">
            Home
          </Link>
          <Link
            to="/explore"
            className="whitespace-nowrap font-label text-label-lg text-primary hover:text-primary"
          >
            Explore Vehicles
          </Link>
          <Link
            to="/#how-it-works"
            className="whitespace-nowrap font-label text-label-lg text-on-surface-muted hover:text-primary"
          >
            How It Works
          </Link>
          <Link
            to="/#contact"
            className="whitespace-nowrap font-label text-label-lg text-on-surface-muted hover:text-primary"
          >
            Contact
          </Link>
        </nav>
        <div className="flex items-center gap-gutter-md">
          <Link
            to="/explore"
            className="hidden whitespace-nowrap rounded bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover sm:inline-flex"
          >
            Explore Fleet
          </Link>
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex h-11 w-11 items-center justify-center rounded border border-border-subtle bg-surface-secondary text-on-surface md:hidden"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              {menuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="border-t border-border-subtle bg-surface-card px-page-mobile py-gutter-lg md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-gutter-sm">
            {[
              ['Home', '/'],
              ['Explore Vehicles', '/explore'],
              ['How It Works', '/#how-it-works'],
              ['Contact', '/#contact'],
            ].map(([label, to]) => (
              <Link
                key={to}
                to={to}
                onClick={closeMenu}
                className="border-b border-border-subtle py-2.5 font-label text-label-lg text-on-surface"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border-subtle bg-surface-card py-gutter-xl">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-gutter-md px-page-mobile text-center sm:flex-row sm:text-left md:px-gutter-xl lg:px-page-desktop">
        <span className="font-body text-body-sm text-on-surface-muted">
          © 2026 Coastline Rentals, Malvan, Maharashtra.
        </span>
        <span className="font-body text-body-sm tabular-nums text-on-surface-muted">
          +91 98234 56789 • rides@coastlinerentals.in
        </span>
      </div>
    </footer>
  );
}

function getSpecifications(vehicle: Vehicle) {
  if (vehicle.group === '2W') {
    return [
      { icon: 'speed', label: 'Engine Capacity', value: vehicle.engine ?? '—' },
      { icon: 'settings', label: 'Transmission', value: vehicle.transmission },
      { icon: 'local_gas_station', label: 'Fuel Type', value: vehicle.fuel },
      { icon: 'group', label: 'Seating', value: `${vehicle.seats ?? '2'} Riders` },
    ];
  }

  return [
    { icon: 'local_gas_station', label: 'Fuel Type', value: vehicle.fuel },
    { icon: 'settings', label: 'Transmission', value: vehicle.transmission },
    { icon: 'group', label: 'Seating', value: `${vehicle.seats ?? '5'} Seats` },
    ...(vehicle.climate
      ? [{ icon: 'ac_unit', label: 'Air Conditioning', value: vehicle.climate }]
      : []),
    ...(vehicle.luggage
      ? [{ icon: 'luggage', label: 'Luggage', value: vehicle.luggage }]
      : []),
  ];
}

function getRequirements(vehicle: Vehicle) {
  const deposit = formatPrice(vehicle.deposit);
  if (vehicle.group === '2W') {
    return [
      {
        icon: 'badge',
        title: 'Valid Two-Wheeler Licence',
        description: 'Original MCWG driving licence required at pickup.',
      },
      {
        icon: 'verified_user',
        title: 'Government Photo ID',
        description: 'Aadhaar, Passport, or Voter ID for verification.',
      },
      {
        icon: 'account_balance_wallet',
        title: 'Refundable Deposit',
        description: `${deposit} security deposit refunded upon safe return.`,
      },
      {
        icon: 'sports_motorsports',
        title: 'ISI Helmet Included',
        description: 'Two sanitized helmets provided with every booking.',
      },
    ];
  }

  return [
    {
      icon: 'badge',
      title: 'Valid LMV Driving Licence',
      description: 'Original four-wheeler licence required for the primary driver.',
    },
    {
      icon: 'verified_user',
      title: 'Government Photo ID',
      description: 'Aadhaar, Passport, or Voter ID for driver verification.',
    },
    {
      icon: 'account_balance_wallet',
      title: 'Refundable Deposit',
      description: `${deposit} security deposit refunded upon safe return.`,
    },
    {
      icon: 'event_seat',
      title: 'Seat Belts & Road Charges',
      description: 'Seat belts are mandatory; toll charges are settled on return.',
    },
  ];
}

function getSimilarVehicles(vehicle: Vehicle) {
  const remaining = VEHICLES.filter((item) => item.slug !== vehicle.slug);
  const first =
    remaining.find((item) => item.category === vehicle.category) ??
    remaining.find((item) => item.group === vehicle.group) ??
    remaining[0];
  if (!first) return [];

  const second =
    remaining.find((item) => item.slug !== first.slug && item.group !== vehicle.group) ??
    remaining.find((item) => item.slug !== first.slug);

  return second ? [first, second] : [first];
}

function VehicleNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-on-surface">
      <SiteHeader />
      <main className="flex flex-1 items-center py-section-sm">
        <div className="mx-auto w-full max-w-[1440px] px-page-mobile md:px-gutter-xl lg:px-page-desktop">
          <section className="flex max-w-2xl flex-col gap-gutter-md rounded-md border border-border-subtle bg-surface-card p-gutter-xl">
            <span className="font-label text-label-sm uppercase tracking-wider text-secondary">Vehicle unavailable</span>
            <h1 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
              Vehicle not found
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              This vehicle link may be incorrect or the listing is no longer available. Browse the fleet to choose a vehicle.
            </p>
            <Link
              to="/explore"
              className="inline-flex min-h-11 items-center justify-center self-start rounded bg-primary px-5 font-label text-label-md text-on-primary hover:bg-primary-hover"
            >
              Explore Vehicles
            </Link>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export default function VehicleDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const vehicle = VEHICLES.find((item) => item.slug === slug);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [availabilityMessage, setAvailabilityMessage] = useState('');
  const today = getLocalDateKey();

  if (!vehicle) return <VehicleNotFound />;
  const selectedVehicle = vehicle;

  const requestedLocation = searchParams.get('pickup_location');
  const pickupLocation =
    PICKUP_LOCATIONS.find((location) => location === requestedLocation) ?? vehicle.pickupLocation;
  const pickupDateParam = searchParams.get('pickup_date') ?? '';
  const returnDateParam = searchParams.get('return_date') ?? '';
  const pickupDate = isValidDate(pickupDateParam) ? pickupDateParam : '';
  const returnDate = isValidDate(returnDateParam) ? returnDateParam : '';
  const rentalDays = rentalDaysBetween(pickupDate, returnDate);
  const canBook = rentalDays > 0 && pickupDate >= today;
  const subtotal = rentalDays * vehicle.price;
  const total = subtotal + vehicle.deposit;
  const bookingSearch = getBookingSearch(searchParams);
  const exploreUrl = `/explore${bookingSearch ? `?${bookingSearch}` : ''}`;
  const similarVehicles = getSimilarVehicles(vehicle);
  const specs = getSpecifications(vehicle);
  const requirements = getRequirements(vehicle);

  function updateSearchParams(updates: Record<string, string>) {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setSearchParams(next, { replace: true });
    setAvailabilityMessage('');
  }

  function handlePickupDateChange(value: string) {
    const nextReturnDate = returnDate && value && returnDate < value ? '' : returnDate;
    updateSearchParams({ pickup_date: value, return_date: nextReturnDate });
  }

  function handleBookNow() {
    if (!canBook) return;
    const bookingParams = new URLSearchParams({
      vehicle: selectedVehicle.slug,
      pickup_location: pickupLocation,
      pickup_date: pickupDate,
      return_date: returnDate,
    });
    navigate(`/booking?${bookingParams.toString()}`);
  }

  function checkAvailability() {
    if (!canBook) return;
    setAvailabilityMessage(
      selectedVehicle.available
        ? 'This vehicle is listed as available. Your booking will be confirmed after owner review.'
        : 'This vehicle is marked as booked today. Availability for your selected dates will be confirmed by the owner.',
    );
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <SiteHeader />
      <main>
        <div className="mx-auto max-w-[1440px] px-page-mobile py-gutter-lg md:px-gutter-xl lg:px-page-desktop">
          <nav aria-label="Breadcrumb" className="mb-gutter-lg flex items-center gap-2 font-label text-label-sm text-on-surface-muted">
            <Link to="/" className="hover:text-primary">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to={exploreUrl} className="hover:text-primary">Explore Vehicles</Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-on-surface">{vehicle.name}</span>
          </nav>

          <div className="grid items-start gap-gutter-xl lg:grid-cols-12">
            <section className="flex flex-col gap-gutter-lg lg:col-span-7">
              <VehicleGallery key={vehicle.slug} vehicle={vehicle} />

              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-start justify-between gap-gutter-md">
                  <div className="min-w-0">
                    <span className="font-label text-label-sm uppercase tracking-wider text-secondary">
                      {vehicle.category} • {vehicle.group === '2W' ? 'Two-Wheeler' : 'Four-Wheeler'}
                    </span>
                    <h1 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
                      {vehicle.name}
                    </h1>
                    <p className="mt-1 flex items-center gap-1.5 font-body text-body-sm text-on-surface-muted">
                      <span className="material-symbols-outlined text-label-md text-primary" aria-hidden="true">
                        location_on
                      </span>
                      {vehicle.locationLabel} • Verified Coastal Fleet
                    </p>
                  </div>
                  <div className="shrink-0 rounded border border-border-subtle bg-surface-card px-3 py-2 text-right sm:px-4">
                    <span className="font-headline text-headline-md tabular-nums text-primary">
                      {formatPrice(vehicle.price)}
                    </span>
                    <span className="block font-label text-label-sm text-on-surface-muted">/day</span>
                  </div>
                </div>

                <section aria-labelledby="specifications-heading" className="flex flex-col gap-gutter-sm">
                  <h2 id="specifications-heading" className="font-headline text-headline-sm text-on-surface">
                    Key Specifications
                  </h2>
                  <div className="grid grid-cols-2 gap-gutter-sm sm:grid-cols-3 xl:grid-cols-4">
                    {specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex min-w-0 flex-col gap-1 rounded border border-border-subtle bg-surface-card p-gutter-md"
                      >
                        <span className="material-symbols-outlined text-primary" aria-hidden="true">{spec.icon}</span>
                        <span className="font-label text-label-sm text-on-surface-muted">{spec.label}</span>
                        <span className="break-words font-headline text-headline-sm text-on-surface">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="flex flex-col gap-gutter-xs border-t border-border-subtle pt-gutter-md">
                  <h2 className="font-headline text-headline-sm text-on-surface">About This Vehicle</h2>
                  <p className="font-body text-body-md leading-relaxed text-on-surface-muted">
                    {vehicle.description}
                  </p>
                </section>
              </div>
            </section>

            <aside
              aria-labelledby="booking-heading"
              className="flex h-fit flex-col gap-gutter-md rounded-md border border-border-subtle bg-surface-card p-gutter-lg shadow-[0_12px_32px_rgba(23,59,69,0.06)] md:p-gutter-xl lg:sticky lg:top-24 lg:col-span-5 lg:row-span-3"
            >
              <div className="flex items-center justify-between gap-3 border-b border-border-subtle pb-gutter-md">
                <div>
                  <span className="font-label text-label-sm uppercase tracking-wider text-secondary">Instant Estimate</span>
                  <h2 id="booking-heading" className="font-headline text-headline-md text-on-surface">
                    Reserve This Vehicle
                  </h2>
                </div>
                <div className="shrink-0 text-right">
                  <span className="font-headline text-headline-md tabular-nums text-primary">
                    {formatPrice(vehicle.price)}
                  </span>
                  <span className="block font-label text-label-sm text-on-surface-muted">per day</span>
                </div>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-on-surface-muted">Pickup Location</span>
                <span className="relative flex items-center">
                  <span className="material-symbols-outlined pointer-events-none absolute left-3 text-primary" aria-hidden="true">
                    location_on
                  </span>
                  <select
                    value={pickupLocation}
                    onChange={(event) => updateSearchParams({ pickup_location: event.target.value })}
                    className="h-11 w-full rounded border border-border-subtle bg-surface pl-10 pr-8 font-body text-body-md text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary"
                  >
                    {PICKUP_LOCATIONS.map((location) => (
                      <option key={location} value={location}>{location}</option>
                    ))}
                  </select>
                </span>
              </label>

              <div className="grid grid-cols-2 gap-gutter-sm md:gap-gutter-md">
                <label className="flex min-w-0 flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-muted">Pickup Date</span>
                  <input
                    type="date"
                    min={today}
                    value={pickupDate}
                    onChange={(event) => handlePickupDateChange(event.target.value)}
                    className="h-11 min-w-0 w-full rounded border border-border-subtle bg-surface px-2 font-body text-body-sm tabular-nums text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary sm:px-3 sm:text-body-md"
                  />
                </label>
                <label className="flex min-w-0 flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-muted">Return Date</span>
                  <input
                    type="date"
                    min={pickupDate || today}
                    value={returnDate}
                    onChange={(event) => updateSearchParams({ return_date: event.target.value })}
                    className="h-11 min-w-0 w-full rounded border border-border-subtle bg-surface px-2 font-body text-body-sm tabular-nums text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary sm:px-3 sm:text-body-md"
                  />
                </label>
              </div>

              <div className="flex flex-col gap-2.5 rounded border border-border-subtle bg-surface p-gutter-md">
                <div className="flex items-center justify-between gap-3 font-body text-body-sm sm:text-body-md">
                  <span className="text-on-surface-muted">Number of Rental Days</span>
                  <span className="font-semibold tabular-nums text-on-surface">
                    {rentalDays ? `${rentalDays} ${rentalDays === 1 ? 'Day' : 'Days'}` : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 font-body text-body-sm sm:text-body-md">
                  <span className="text-on-surface-muted">Daily Rental Price</span>
                  <span className="tabular-nums text-on-surface">{formatPrice(vehicle.price)}</span>
                </div>
                <div className="flex items-center justify-between gap-3 font-body text-body-sm sm:text-body-md">
                  <span className="text-on-surface-muted">Estimated Rental Amount</span>
                  <span className="font-semibold tabular-nums text-on-surface">
                    {rentalDays ? formatPrice(subtotal) : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-border-subtle pb-2 font-body text-body-sm sm:text-body-md">
                  <span className="text-on-surface-muted">Refundable Security Deposit</span>
                  <span className="tabular-nums text-on-surface">{formatPrice(vehicle.deposit)}</span>
                </div>
                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="font-headline text-headline-sm text-on-surface">Total at Pickup</span>
                  <span className="font-headline text-headline-md tabular-nums text-primary">
                    {rentalDays ? formatPrice(total) : '—'}
                  </span>
                </div>
              </div>

              {!pickupDate || !returnDate ? (
                <p className="font-body text-body-sm text-on-surface-muted">
                  Select pickup and return dates to calculate your rental and continue.
                </p>
              ) : !rentalDays ? (
                <p role="alert" className="font-body text-body-sm text-error">
                  Return date must be the same as or later than pickup.
                </p>
              ) : pickupDate < today ? (
                <p role="alert" className="font-body text-body-sm text-error">
                  Pickup date must be today or later.
                </p>
              ) : null}

              <div className="flex flex-col gap-gutter-sm pt-1">
                <button
                  type="button"
                  onClick={checkAvailability}
                  disabled={!canBook}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded border border-border-subtle bg-surface font-label text-label-md text-on-surface transition-colors hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-secondary" aria-hidden="true">event_available</span>
                  Check Availability
                </button>
                <button
                  type="button"
                  onClick={handleBookNow}
                  disabled={!canBook}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded bg-primary font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Book Now
                  <span className="material-symbols-outlined text-on-primary" aria-hidden="true">arrow_forward</span>
                </button>
              </div>
              {availabilityMessage && (
                <p role="status" className="rounded border border-border-subtle bg-surface px-3 py-2 font-body text-body-sm text-on-surface-muted">
                  {availabilityMessage}
                </p>
              )}
              <p className="text-center font-body text-body-sm text-on-surface-muted">
                No upfront online payment required. Booking is confirmed after owner review.
              </p>
            </aside>

            <section
              aria-labelledby="requirements-heading"
              className="flex flex-col gap-gutter-md rounded-md border border-border-subtle bg-surface-card p-gutter-lg md:p-gutter-xl lg:col-span-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="requirements-heading" className="font-headline text-headline-sm text-on-surface">
                  Rental Requirements
                </h2>
                <span className="rounded bg-primary-tint px-2.5 py-1 font-label text-label-sm text-primary">
                  {vehicle.group === '2W' ? 'Two-Wheeler Checklist' : 'Four-Wheeler Checklist'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
                {requirements.map((requirement) => (
                  <article
                    key={requirement.title}
                    className="flex items-start gap-3 rounded border border-border-subtle bg-surface p-gutter-md"
                  >
                    <span className="material-symbols-outlined shrink-0 text-secondary" aria-hidden="true">
                      {requirement.icon}
                    </span>
                    <div>
                      <h3 className="font-label text-label-md text-on-surface">{requirement.title}</h3>
                      <p className="font-body text-body-sm text-on-surface-muted">{requirement.description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section
              aria-labelledby="policies-heading"
              className="flex flex-col gap-gutter-md rounded-md border border-border-subtle bg-surface-card p-gutter-lg md:p-gutter-xl lg:col-span-7"
            >
              <h2 id="policies-heading" className="font-headline text-headline-sm text-on-surface">
                Rental Policies
              </h2>
              <div className="grid grid-cols-1 gap-gutter-sm md:grid-cols-3">
                {[
                  {
                    title: 'Cancellation Policy',
                    description: 'Free cancellation up to 24 hours before pickup. A 50% fee applies within 24 hours.',
                  },
                  {
                    title: 'Late Return Policy',
                    description: '60-minute grace period, followed by ₹150/hour or a pro-rated daily charge.',
                  },
                  {
                    title: 'Damage Policy',
                    description: 'Pre-ride inspection photos are logged. Major damage is assessed against the deposit.',
                  },
                ].map((policy) => (
                  <article key={policy.title} className="flex flex-col gap-1 rounded border border-border-subtle bg-surface p-gutter-md">
                    <h3 className="font-label text-label-md text-on-surface">{policy.title}</h3>
                    <p className="font-body text-body-sm text-on-surface-muted">{policy.description}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <section className="mt-section-sm flex flex-col gap-gutter-md border-t border-border-subtle pt-section-sm">
            <div className="flex flex-wrap items-end justify-between gap-gutter-sm">
              <div>
                <span className="font-label text-label-sm uppercase tracking-wider text-secondary">Keep exploring</span>
                <h2 className="font-headline text-headline-md text-on-surface">Similar Vehicles</h2>
              </div>
              <Link to={exploreUrl} className="font-label text-label-md text-primary hover:text-secondary">
                View all vehicles
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-gutter-md lg:grid-cols-2">
              {similarVehicles.map((similar) => {
                const similarUrl = `/vehicles/${similar.slug}${bookingSearch ? `?${bookingSearch}` : ''}`;
                return (
                  <article
                    key={similar.slug}
                    className="flex items-center gap-gutter-md rounded-md border border-border-subtle bg-surface-card p-gutter-md md:p-gutter-lg"
                  >
                    <Link
                      to={similarUrl}
                      aria-label={`View ${similar.name} details`}
                      className="flex h-24 w-28 shrink-0 items-center justify-center overflow-hidden rounded border border-border-subtle bg-surface p-2 sm:h-28 sm:w-36"
                    >
                      <img src={similar.image} alt={similar.imageAlt} loading="lazy" className="h-full w-full object-contain" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <span className="font-label text-label-sm uppercase text-secondary">
                        {similar.category} • {similar.group}
                      </span>
                      <h3 className="truncate font-headline text-headline-sm text-on-surface">{similar.name}</h3>
                      <span className="font-headline text-label-lg tabular-nums text-primary">
                        {formatPrice(similar.price)}<span className="font-label text-label-sm text-on-surface-muted">/day</span>
                      </span>
                    </div>
                    <Link
                      to={similarUrl}
                      className="shrink-0 rounded bg-primary px-3 py-2 font-label text-label-sm text-on-primary hover:bg-primary-hover"
                    >
                      View
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
