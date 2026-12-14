import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BookingSiteFooter, BookingSiteHeader } from './components/BookingSiteChrome';
import {
  PICKUP_LOCATIONS,
  VEHICLES,
  type Vehicle,
} from './data/vehicles';
import {
  getVehicleBookingSnapshot,
  isValidIndianMobile,
  saveBooking,
} from './services/bookingService';
import { getLocalDateKey } from './utils/date';

type BookingField =
  | 'vehicle'
  | 'name'
  | 'mobile'
  | 'email'
  | 'pickupDate'
  | 'returnDate'
  | 'pickupLocation'
  | 'terms';

type BookingErrors = Partial<Record<BookingField, string>>;

const currency = new Intl.NumberFormat('en-IN');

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

function formatDate(value: string) {
  if (!isValidDate(value)) return 'Select date';
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getVehicleRequirement(vehicle: Vehicle | undefined) {
  if (vehicle?.group === '2W') {
    return {
      title: 'Two-Wheeler Pickup Requirement',
      description:
        'Original two-wheeler driving licence and government photo ID required at pickup. Two ISI helmets included.',
    };
  }
  if (vehicle) {
    return {
      title: 'Four-Wheeler Pickup Requirement',
      description:
        'Original LMV four-wheeler driving licence and government photo ID required at pickup.',
    };
  }
  return {
    title: 'Pickup Requirements',
    description: 'Choose a vehicle to see the licence and pickup requirements for your rental.',
  };
}

export default function BookingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialVehicle = VEHICLES.find((item) => item.slug === searchParams.get('vehicle'));
  const [vehicleSlug, setVehicleSlug] = useState(initialVehicle?.slug ?? '');
  const [pickupLocation, setPickupLocation] = useState(
    () =>
      PICKUP_LOCATIONS.find((location) => location === searchParams.get('pickup_location')) ??
      initialVehicle?.pickupLocation ??
      PICKUP_LOCATIONS[0],
  );
  const [pickupDate, setPickupDate] = useState(() => {
    const value = searchParams.get('pickup_date') ?? '';
    return isValidDate(value) ? value : '';
  });
  const [returnDate, setReturnDate] = useState(() => {
    const value = searchParams.get('return_date') ?? '';
    return isValidDate(value) ? value : '';
  });
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [serviceError, setServiceError] = useState('');
  const today = getLocalDateKey();
  const vehicle = VEHICLES.find((item) => item.slug === vehicleSlug);
  const rentalDays = rentalDaysBetween(pickupDate, returnDate);
  const subtotal = vehicle ? vehicle.price * rentalDays : 0;
  const total = vehicle ? subtotal + vehicle.deposit : 0;
  const requirements = getVehicleRequirement(vehicle);
  const originalVehicleParam = searchParams.get('vehicle');
  const vehicleParamInvalid = Boolean(originalVehicleParam && !VEHICLES.some((item) => item.slug === originalVehicleParam));

  function updateBookingQuery(updates: Record<string, string>) {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setSearchParams(next, { replace: true });
  }

  function clearError(field: BookingField) {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function handleVehicleChange(slug: string) {
    const nextVehicle = VEHICLES.find((item) => item.slug === slug);
    setVehicleSlug(nextVehicle?.slug ?? '');
    clearError('vehicle');
    setServiceError('');
    const nextLocation = searchParams.has('pickup_location')
      ? pickupLocation
      : nextVehicle?.pickupLocation ?? pickupLocation;
    setPickupLocation(nextLocation);
    updateBookingQuery({ vehicle: nextVehicle?.slug ?? '', pickup_location: nextLocation });
  }

  function handlePickupDateChange(value: string) {
    const nextReturnDate = returnDate && value && returnDate < value ? '' : returnDate;
    setPickupDate(value);
    setReturnDate(nextReturnDate);
    clearError('pickupDate');
    clearError('returnDate');
    updateBookingQuery({ pickup_date: value, return_date: nextReturnDate });
  }

  function handleReturnDateChange(value: string) {
    setReturnDate(value);
    clearError('returnDate');
    updateBookingQuery({ return_date: value });
  }

  function validateBooking(): BookingErrors {
    const next: BookingErrors = {};
    if (!vehicle) next.vehicle = 'Choose a vehicle before submitting your request.';
    if (!name.trim()) next.name = 'Enter your full name.';
    if (!isValidIndianMobile(mobile)) {
      next.mobile = 'Enter a valid Indian mobile number with 10 digits.';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address or leave this field blank.';
    }
    if (!PICKUP_LOCATIONS.includes(pickupLocation as (typeof PICKUP_LOCATIONS)[number])) {
      next.pickupLocation = 'Choose a pickup location.';
    }
    if (!pickupDate || !isValidDate(pickupDate)) {
      next.pickupDate = 'Choose a valid pickup date.';
    } else if (pickupDate < today) {
      next.pickupDate = 'Pickup date must be today or later.';
    }
    if (!returnDate || !isValidDate(returnDate)) {
      next.returnDate = 'Choose a valid return date.';
    } else if (pickupDate && returnDate < pickupDate) {
      next.returnDate = 'Return date must be the same as or later than pickup.';
    }
    if (!termsAccepted) next.terms = 'Accept the rental terms to submit your request.';
    return next;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServiceError('');
    const validationErrors = validateBooking();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0 || !vehicle) return;

    const days = rentalDaysBetween(pickupDate, returnDate);
    try {
      const booking = saveBooking({
        customer: {
          name: name.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          specialRequests: specialRequests.trim(),
        },
        vehicle: getVehicleBookingSnapshot(vehicle),
        pickupLocation,
        pickupDate,
        returnDate,
        price: {
          dailyRate: vehicle.price,
          rentalDays: days,
          subtotal: vehicle.price * days,
          deposit: vehicle.deposit,
          total: vehicle.price * days + vehicle.deposit,
        },
        termsAccepted: true,
      });
      navigate(`/booking/confirmation/${encodeURIComponent(booking.reference)}`);
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Unknown local storage error.';
      setServiceError(`Your request could not be saved in this browser. ${detail}`);
    }
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <BookingSiteHeader />
      <main>
        <section className="border-b border-border-subtle bg-surface-card py-section-sm">
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-gutter-xl px-page-mobile md:px-gutter-xl lg:flex-row lg:items-center lg:px-page-desktop">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
                Complete Your Booking
              </h1>
              <p className="font-body text-body-lg text-on-surface-muted">
                You&apos;re just a few details away from your next journey.
              </p>
            </div>
            <nav aria-label="Booking progress" className="flex flex-wrap items-center gap-gutter-sm sm:gap-gutter-md">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-on-secondary">
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">check</span>
                </span>
                <span className="font-label text-label-sm text-secondary sm:text-label-md">Select Vehicle</span>
              </div>
              <span className="hidden h-px w-6 bg-border-subtle sm:block" />
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary font-label text-label-sm text-on-primary">2</span>
                <span className="font-label text-label-sm font-semibold text-primary sm:text-label-md">Your Details</span>
              </div>
              <span className="hidden h-px w-6 bg-border-subtle sm:block" />
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border-subtle bg-surface-secondary font-label text-label-sm text-on-surface-muted">3</span>
                <span className="font-label text-label-sm text-on-surface-muted sm:text-label-md">Confirmation</span>
              </div>
            </nav>
          </div>
        </section>

        <section className="py-section-sm">
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-start gap-gutter-xl px-page-mobile md:px-gutter-xl lg:grid-cols-12 lg:px-page-desktop">
            <aside className="flex flex-col gap-gutter-lg lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24">
              <section className="overflow-hidden rounded-md border border-border-subtle bg-surface-card">
                <div className="flex items-center justify-between gap-2 border-b border-border-subtle p-gutter-lg">
                  <span className="font-label text-label-sm uppercase text-secondary">Selected Vehicle</span>
                  {vehicle && (
                    <span className="rounded border border-border-subtle bg-surface px-2.5 py-1 font-label text-label-sm text-on-surface">
                      {vehicle.category} • {vehicle.group}
                    </span>
                  )}
                </div>
                {vehicle ? (
                  <div className="flex flex-col gap-gutter-md p-gutter-lg">
                    <div className="flex aspect-[16/10] items-center justify-center rounded border border-border-subtle bg-surface p-gutter-sm">
                      <img src={vehicle.image} alt={vehicle.imageAlt} className="h-full w-full object-contain" />
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-headline text-headline-sm text-on-surface">{vehicle.name}</h2>
                        <p className="font-body text-body-sm text-on-surface-muted">
                          {vehicle.engine ? `${vehicle.engine} • ` : ''}{vehicle.transmission} • {vehicle.fuel}
                        </p>
                      </div>
                      <span className="shrink-0 font-headline text-headline-sm tabular-nums text-primary">
                        {formatPrice(vehicle.price)}<span className="font-label text-label-sm text-on-surface-muted">/day</span>
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-gutter-sm p-gutter-xl text-center">
                    <span className="material-symbols-outlined text-3xl text-on-surface-muted" aria-hidden="true">directions_car</span>
                    <p className="font-body text-body-md text-on-surface-muted">
                      Select a vehicle to see its summary and estimate.
                    </p>
                    <Link to="/explore" className="font-label text-label-md text-primary hover:text-secondary">
                      Browse the fleet
                    </Link>
                  </div>
                )}
              </section>

              <section aria-labelledby="price-breakdown-heading" className="flex flex-col gap-gutter-md rounded-md border border-border-subtle bg-surface-card p-gutter-lg">
                <h2 id="price-breakdown-heading" className="border-b border-border-subtle pb-2 font-headline text-headline-sm text-on-surface">
                  Price Breakdown
                </h2>
                <dl className="flex flex-col gap-2 font-body text-body-md">
                  <div className="flex justify-between gap-3">
                    <dt className="text-on-surface-muted">Daily Rental Price</dt>
                    <dd className="tabular-nums text-on-surface">{vehicle ? formatPrice(vehicle.price) : '—'}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-on-surface-muted">Rental Duration</dt>
                    <dd className="tabular-nums text-on-surface">
                      {rentalDays ? `${rentalDays} ${rentalDays === 1 ? 'Day' : 'Days'}` : 'Select dates'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-border-subtle pt-2 font-semibold">
                    <dt className="text-on-surface">Rental Subtotal</dt>
                    <dd className="tabular-nums text-on-surface">
                      {vehicle && rentalDays ? formatPrice(subtotal) : '—'}
                    </dd>
                  </div>
                </dl>
                <div className="flex items-center justify-between gap-3 rounded border border-border-subtle bg-primary-tint p-gutter-md">
                  <div>
                    <span className="block font-label text-label-md text-primary">Refundable Deposit</span>
                    <span className="font-body text-body-sm text-on-surface-muted">Returned on safe return</span>
                  </div>
                  <span className="shrink-0 font-headline text-headline-sm tabular-nums text-primary">
                    {vehicle ? formatPrice(vehicle.deposit) : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-2">
                  <span className="font-headline text-headline-sm text-on-surface">Estimated Total</span>
                  <span className="font-headline text-headline-md tabular-nums text-primary">
                    {vehicle && rentalDays ? formatPrice(total) : '—'}
                  </span>
                </div>
                {vehicle && (
                  <dl className="grid grid-cols-1 gap-2 border-t border-border-subtle pt-gutter-md text-body-sm sm:grid-cols-2">
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-muted">Pickup</dt>
                      <dd className="font-label text-label-sm text-on-surface">{formatDate(pickupDate)}</dd>
                    </div>
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-muted">Return</dt>
                      <dd className="font-label text-label-sm text-on-surface">{formatDate(returnDate)}</dd>
                    </div>
                  </dl>
                )}
              </section>
            </aside>

            <form
              noValidate
              onSubmit={handleSubmit}
              className="flex flex-col gap-gutter-xl rounded-md border border-border-subtle bg-surface-card p-gutter-lg md:p-gutter-xl lg:col-span-7 lg:col-start-1 lg:row-start-1"
            >
              <div className="flex flex-col justify-between gap-gutter-sm border-b border-border-subtle pb-gutter-md sm:flex-row sm:items-center">
                <div>
                  <span className="font-label text-label-sm uppercase text-secondary">Step 2 of 3</span>
                  <h2 className="font-headline text-headline-md text-on-surface">Customer Details</h2>
                </div>
                <label className="flex items-center gap-2">
                  <span className="font-label text-label-sm uppercase text-on-surface-muted">Vehicle</span>
                  <select
                    required
                    value={vehicleSlug}
                    aria-label="Vehicle"
                    aria-invalid={Boolean(errors.vehicle)}
                    aria-describedby={errors.vehicle ? 'vehicle-error' : undefined}
                    onChange={(event) => handleVehicleChange(event.target.value)}
                    className="h-10 min-w-0 max-w-full rounded border border-border-subtle bg-surface px-2 font-label text-label-sm text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary sm:max-w-64"
                  >
                    <option value="">Select a vehicle</option>
                    {VEHICLES.map((item) => (
                      <option key={item.slug} value={item.slug}>
                        {item.name} ({item.category})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {vehicleParamInvalid && (
                <p role="alert" className="rounded border border-tertiary bg-surface p-gutter-md font-body text-body-sm text-on-surface">
                  The vehicle in this booking link could not be found. Select a vehicle from the list to continue.
                </p>
              )}
              {errors.vehicle && <p id="vehicle-error" className="font-body text-body-sm text-error">{errors.vehicle}</p>}

              <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
                <label className="flex flex-col gap-1.5 md:col-span-2">
                  <span className="font-label text-label-sm uppercase text-on-surface-muted">
                    Full Name <span className="text-error">*</span>
                  </span>
                  <input
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => { setName(event.target.value); clearError('name'); }}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    placeholder="e.g. Rahul Patil"
                    className="h-11 w-full rounded border border-border-subtle bg-surface px-3.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-secondary focus:ring-1 focus:ring-secondary"
                  />
                  {errors.name && <span id="name-error" className="font-body text-body-sm text-error">{errors.name}</span>}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase text-on-surface-muted">
                    Mobile Number <span className="text-error">*</span>
                  </span>
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={mobile}
                    onChange={(event) => { setMobile(event.target.value); clearError('mobile'); }}
                    aria-invalid={Boolean(errors.mobile)}
                    aria-describedby={errors.mobile ? 'mobile-error' : undefined}
                    placeholder="+91 98234 56789"
                    className="h-11 w-full rounded border border-border-subtle bg-surface px-3.5 font-body text-body-md tabular-nums text-on-surface placeholder:text-on-surface-muted focus:border-secondary focus:ring-1 focus:ring-secondary"
                  />
                  {errors.mobile && <span id="mobile-error" className="font-body text-body-sm text-error">{errors.mobile}</span>}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase text-on-surface-muted">Email Address (Optional)</span>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => { setEmail(event.target.value); clearError('email'); }}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded border border-border-subtle bg-surface px-3.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-secondary focus:ring-1 focus:ring-secondary"
                  />
                  {errors.email && <span id="email-error" className="font-body text-body-sm text-error">{errors.email}</span>}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase text-on-surface-muted">Pickup Location</span>
                  <select
                    value={pickupLocation}
                    onChange={(event) => {
                      setPickupLocation(event.target.value);
                      clearError('pickupLocation');
                      updateBookingQuery({ pickup_location: event.target.value });
                    }}
                    aria-invalid={Boolean(errors.pickupLocation)}
                    aria-describedby={errors.pickupLocation ? 'location-error' : undefined}
                    className="h-11 w-full rounded border border-border-subtle bg-surface px-3.5 font-body text-body-md text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary"
                  >
                    {PICKUP_LOCATIONS.map((location) => <option key={location} value={location}>{location}</option>)}
                  </select>
                  {errors.pickupLocation && <span id="location-error" className="font-body text-body-sm text-error">{errors.pickupLocation}</span>}
                </label>

                <div className="grid grid-cols-2 gap-gutter-sm">
                  <label className="flex min-w-0 flex-col gap-1.5">
                    <span className="font-label text-label-sm uppercase text-on-surface-muted">
                      Pickup Date <span className="text-error">*</span>
                    </span>
                    <input
                      type="date"
                      min={today}
                      value={pickupDate}
                      onChange={(event) => handlePickupDateChange(event.target.value)}
                      aria-invalid={Boolean(errors.pickupDate)}
                      aria-describedby={errors.pickupDate ? 'pickup-date-error' : undefined}
                      className="h-11 min-w-0 w-full rounded border border-border-subtle bg-surface px-2 font-body text-body-sm tabular-nums text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary"
                    />
                    {errors.pickupDate && <span id="pickup-date-error" className="font-body text-body-sm text-error">{errors.pickupDate}</span>}
                  </label>
                  <label className="flex min-w-0 flex-col gap-1.5">
                    <span className="font-label text-label-sm uppercase text-on-surface-muted">
                      Return Date <span className="text-error">*</span>
                    </span>
                    <input
                      type="date"
                      min={pickupDate || today}
                      value={returnDate}
                      onChange={(event) => handleReturnDateChange(event.target.value)}
                      aria-invalid={Boolean(errors.returnDate)}
                      aria-describedby={errors.returnDate ? 'return-date-error' : undefined}
                      className="h-11 min-w-0 w-full rounded border border-border-subtle bg-surface px-2 font-body text-body-sm tabular-nums text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary"
                    />
                    {errors.returnDate && <span id="return-date-error" className="font-body text-body-sm text-error">{errors.returnDate}</span>}
                  </label>
                </div>

                <label className="flex flex-col gap-1.5 md:col-span-2">
                  <span className="font-label text-label-sm uppercase text-on-surface-muted">Special Requests (Optional)</span>
                  <textarea
                    rows={3}
                    value={specialRequests}
                    onChange={(event) => setSpecialRequests(event.target.value)}
                    placeholder="e.g. Need two helmets or an early pickup near Malvan Jetty..."
                    className="w-full rounded border border-border-subtle bg-surface p-3.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-secondary focus:ring-1 focus:ring-secondary"
                  />
                </label>
              </div>

              <div className="flex items-start gap-3 rounded border border-border-subtle bg-surface p-gutter-md">
                <span className="material-symbols-outlined mt-0.5 shrink-0 text-secondary" aria-hidden="true">info</span>
                <div>
                  <h3 className="font-label text-label-md text-on-surface">{requirements.title}</h3>
                  <p className="font-body text-body-sm text-on-surface-muted">{requirements.description}</p>
                </div>
              </div>

              <div>
                <label className="flex cursor-pointer items-start gap-3 rounded border border-border-subtle bg-surface p-gutter-md">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(event) => { setTermsAccepted(event.target.checked); clearError('terms'); }}
                    aria-invalid={Boolean(errors.terms)}
                    aria-describedby={errors.terms ? 'terms-error' : undefined}
                    className="mt-1 h-4 w-4 rounded border-border-subtle text-primary focus:ring-secondary"
                  />
                  <span className="font-body text-body-sm text-on-surface">
                    I accept the <Link to="/terms" className="font-medium text-primary underline">Coastline Rentals terms and conditions</Link>, fuel/charge policy, and refundable security deposit terms.
                  </span>
                </label>
                {errors.terms && <p id="terms-error" className="mt-1 font-body text-body-sm text-error">{errors.terms}</p>}
              </div>

              {serviceError && (
                <p role="alert" className="rounded border border-error bg-surface p-gutter-md font-body text-body-sm text-error">
                  {serviceError}
                </p>
              )}

              <div className="flex flex-col gap-gutter-sm">
                <button
                  type="submit"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded bg-primary font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                >
                  Submit Booking Request
                  <span className="material-symbols-outlined text-on-primary" aria-hidden="true">arrow_forward</span>
                </button>
                <p className="text-center font-body text-body-sm text-on-surface-muted">
                  Your request will be reviewed by the rental shop. Your booking is not confirmed until approved.
                </p>
              </div>
            </form>
          </div>
        </section>
      </main>
      <BookingSiteFooter />
    </div>
  );
}
