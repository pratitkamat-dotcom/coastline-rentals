import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { VEHICLES, VEHICLE_CATEGORIES, type VehicleCategory } from './data/vehicles';
import { getLocalDateKey } from './utils/date';

const categoryLabels: Record<VehicleCategory, string> = {
  Scooters: 'Scooter',
  Bikes: 'Bike',
  'Electric Cars': 'Electric Car',
  SUVs: 'SUV',
  'Normal Cars': 'Normal Car',
};

const currency = new Intl.NumberFormat('en-IN');

const categories = VEHICLE_CATEGORIES.map((name) => {
  const firstVehicle = VEHICLES.find((vehicle) => vehicle.category === name);
  return {
    name,
    type: firstVehicle?.group === '2W' ? 'Two-Wheeler' : 'Four-Wheeler',
    image: firstVehicle?.image ?? VEHICLES[0].image,
  };
});

const vehicles = VEHICLES.map((vehicle) => ({
  name: vehicle.name,
  category: categoryLabels[vehicle.category],
  group: vehicle.group,
  details: [
    vehicle.transmission,
    vehicle.fuel,
    vehicle.group === '2W' ? vehicle.engine ?? `${vehicle.seats ?? '2'} Riders` : `${vehicle.seats ?? '5'} Seats`,
  ].join(' • '),
  price: `₹${currency.format(vehicle.price)}`,
  slug: vehicle.slug,
  image: vehicle.image,
  imageAlt: vehicle.imageAlt,
}));

const vehicleTypes = VEHICLE_CATEGORIES;

const processSteps = [
  {
    icon: 'directions_car',
    title: 'Choose Your Vehicle',
    description: 'Compare scooters, motorcycles, EVs, hatchbacks, and SUVs suited for your trip.',
  },
  {
    icon: 'event_available',
    title: 'Submit Your Booking',
    description: 'Select your pickup hub and dates in Malvan and send your booking request online.',
  },
  {
    icon: 'explore',
    title: 'Pick Up and Enjoy Your Journey',
    description: 'Verify your licence at our Malvan desk, collect your keys, and explore the Konkan coast.',
  },
];

const reasons = [
  {
    icon: 'payments',
    title: 'Transparent Pricing',
    description: 'Clear daily ₹ rates and refundable deposits with zero hidden fees.',
  },
  {
    icon: 'garage',
    title: 'Multiple Vehicle Options',
    description: 'Choose from scooters, touring bikes, EVs, hatchbacks, and family SUVs.',
  },
  {
    icon: 'bolt',
    title: 'Easy Booking',
    description: 'Fast online booking requests with quick owner confirmation.',
  },
  {
    icon: 'support_agent',
    title: 'Reliable Local Support',
    description: 'Direct phone and WhatsApp assistance across Malvan, Tarkarli, and Sindhudurg.',
  },
];

const locations = ['Malvan Jetty Hub', 'Tarkarli Beach Road', 'Kudal Railway Station'];

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col gap-gutter-xs">
      <span className="font-label text-label-sm uppercase text-secondary tracking-wider">{eyebrow}</span>
      <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">{title}</h2>
      {description && <p className="font-body text-body-md text-on-surface-muted">{description}</p>}
    </div>
  );
}

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link
      to="/"
      className="flex items-center gap-gutter-sm rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-primary text-on-primary md:h-9 md:w-9">
        <span className="material-symbols-outlined" aria-hidden="true">
          directions_car
        </span>
      </span>
      <span
        className={`whitespace-nowrap font-headline text-headline-sm tracking-tight ${
          light ? 'text-on-primary' : 'text-on-surface'
        }`}
      >
        Coastline Rentals
      </span>
    </Link>
  );
}

function MapIllustration() {
  return (
    <svg
      viewBox="0 0 800 400"
      className="h-full min-h-[300px] w-full"
      role="img"
      aria-label="Map of Malvan, Maharashtra showing Coastline Rentals Hub"
    >
      <rect width="800" height="400" fill="#F5F6F2" />
      <path
        d="M0 0h280c-30 80-45 145-15 220 25 65-5 125-55 180H0z"
        fill="#E1ECEB"
      />
      <path
        d="M280 0c-30 80-45 145-15 220 25 65-5 125-55 180"
        fill="none"
        stroke="#247C78"
        strokeOpacity=".35"
        strokeWidth="3"
      />
      <path
        d="m350 0 30 130 55 70-25 105-70 95M265 200l170 0 185-35 180-15"
        fill="none"
        stroke="#E1E6E3"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="m355 185 80 15-25 105-55 70"
        fill="none"
        stroke="#247C78"
        strokeWidth="3"
        strokeDasharray="6 6"
      />
      <circle cx="355" cy="185" r="18" fill="#E9A23B" fillOpacity=".25" />
      <circle cx="355" cy="185" r="9" fill="#173B45" stroke="#E9A23B" strokeWidth="2.5" />
      <rect x="375" y="162" width="176" height="44" rx="4" fill="#fff" stroke="#E1E6E3" />
      <text x="387" y="181" fill="#202B30" fontFamily="Manrope, sans-serif" fontSize="13" fontWeight="700">
        Coastline Rentals Hub
      </text>
      <text x="387" y="197" fill="#247C78" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="600">
        Malvan Jetty Road
      </text>
    </svg>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Scooters');
  const [pickupLocation, setPickupLocation] = useState(locations[0]);
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [fleetFilter, setFleetFilter] = useState('all');
  const today = getLocalDateKey();
  const visibleVehicles = vehicles.filter(
    (vehicle) => fleetFilter === 'all' || vehicle.group === fleetFilter,
  );

  function renderVehicleTypeButton(type: string) {
    return (
      <button
        key={type}
        type="button"
        aria-pressed={selectedCategory === type}
        onClick={() => setSelectedCategory(type)}
        className={`rounded border px-3 py-1.5 font-label text-label-md transition-colors ${
          selectedCategory === type
            ? 'border-primary bg-primary text-on-primary'
            : 'border-border-subtle bg-surface-secondary text-on-surface hover:border-secondary'
        }`}
      >
        {type}
      </button>
    );
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams({
      category: selectedCategory,
      pickup_location: pickupLocation,
      pickup_date: pickupDate,
      return_date: returnDate,
    });
    navigate(`/explore?${params.toString()}`);
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface-card">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-gutter-lg px-page-mobile md:h-20 md:px-gutter-xl lg:px-page-desktop">
          <Brand />
          <nav aria-label="Primary navigation" className="hidden items-center gap-gutter-lg lg:gap-gutter-xl md:flex">
            <a href="#home" className="whitespace-nowrap border-b-2 border-secondary pb-1 font-label text-label-lg text-primary">
              Home
            </a>
            <a
              href="#explore-vehicles"
              className="whitespace-nowrap font-label text-label-lg text-on-surface-muted transition-colors duration-state-change hover:text-primary"
            >
              Explore Vehicles
            </a>
            <a
              href="#how-it-works"
              className="whitespace-nowrap font-label text-label-lg text-on-surface-muted transition-colors duration-state-change hover:text-primary"
            >
              How It Works
            </a>
            <a
              href="#contact"
              className="whitespace-nowrap font-label text-label-lg text-on-surface-muted transition-colors duration-state-change hover:text-primary"
            >
              Contact
            </a>
          </nav>
          <div className="flex items-center gap-gutter-md">
            <a
              href="#booking-panel"
              className="hidden items-center justify-center whitespace-nowrap rounded bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary transition-colors duration-state-change hover:bg-primary-hover sm:inline-flex"
            >
              Book a Vehicle
            </a>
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
                ['Home', '#home'],
                ['Explore Vehicles', '#explore-vehicles'],
                ['How It Works', '#how-it-works'],
                ['Contact', '#contact'],
              ].map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  onClick={closeMenu}
                  className="border-b border-border-subtle py-2.5 font-label text-label-lg text-on-surface"
                >
                  {label}
                </a>
              ))}
              <a
                href="#booking-panel"
                onClick={closeMenu}
                className="mt-2 inline-flex w-full items-center justify-center rounded bg-primary py-3.5 font-label text-label-lg text-on-primary"
              >
                Book a Vehicle
              </a>
            </nav>
          </div>
        )}
      </header>

      <main>
        <section id="home" className="overflow-hidden border-b border-border-subtle pb-section-sm md:pb-0">
          <div className="relative mx-auto flex max-w-[1440px] flex-col md:min-h-[660px] md:justify-between md:px-gutter-xl md:pb-section-sm md:pt-section-sm lg:min-h-[720px] lg:px-page-desktop lg:pb-section-sm lg:pt-section-lg">
            <div className="absolute inset-0 hidden bg-surface-secondary md:block" aria-hidden="true">
              <img
                src="/images/tata-nexon-ev.png"
                alt=""
                className="absolute bottom-0 right-[4%] h-[62%] w-[48%] mix-blend-multiply object-contain object-bottom"
              />
            </div>
            <div className="relative h-56 overflow-hidden border-b border-border-subtle bg-surface-secondary md:hidden">
              <img
                src="/images/tata-nexon-ev.png"
                alt=""
                className="h-full w-full mix-blend-multiply object-contain object-center"
              />
              <div className="absolute bottom-3 left-5 inline-flex items-center gap-gutter-sm rounded-full border border-border-subtle bg-surface-card px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-tertiary" />
                <span className="font-label text-label-sm uppercase text-primary">Malvan, Maharashtra</span>
              </div>
            </div>

            <div className="relative z-10 flex max-w-2xl flex-col gap-gutter-md px-page-mobile pt-gutter-lg md:px-0 md:pt-gutter-sm">
              <div className="hidden items-center gap-gutter-sm self-start rounded-full border border-border-subtle bg-surface-card px-3 py-1.5 md:inline-flex">
                <span className="h-2 w-2 rounded-full bg-tertiary" />
                <span className="font-label text-label-sm uppercase tracking-wider text-primary">
                  Malvan, Maharashtra • 2W &amp; 4W Fleet
                </span>
              </div>
              <h1 className="font-headline text-display-lg-mobile text-on-surface md:text-display-lg">
                Find Your Ride. Make Every Journey Count.
              </h1>
              <p className="max-w-prose font-body text-body-md text-on-surface-muted md:text-body-lg md:text-on-surface">
                From everyday scooters to comfortable SUVs, find the perfect vehicle for your next journey.
              </p>
            </div>

            <div
              id="booking-panel"
              className="relative z-10 mx-page-mobile mt-gutter-lg rounded-lg border border-border-subtle bg-surface-card p-gutter-md shadow-[0_12px_28px_rgba(23,59,69,0.08)] md:mx-0 md:mt-section-sm md:p-gutter-lg"
            >
              <form onSubmit={submitSearch} className="flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-border-subtle pb-gutter-md">
                  <div className="flex flex-wrap items-center gap-gutter-sm md:hidden">
                    <span className="mr-1 font-label text-label-sm uppercase text-on-surface-muted">
                      Vehicle Type
                    </span>
                    {vehicleTypes.map(renderVehicleTypeButton)}
                  </div>
                  <div className="hidden flex-wrap items-center justify-between gap-gutter-md md:flex">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <span className="mr-1 font-label text-label-sm uppercase text-on-surface-muted">
                        Two-Wheelers:
                      </span>
                      {vehicleTypes.slice(0, 2).map(renderVehicleTypeButton)}
                    </div>
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <span className="mr-1 font-label text-label-sm uppercase text-on-surface-muted">
                        Four-Wheelers:
                      </span>
                      {vehicleTypes.slice(2).map(renderVehicleTypeButton)}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 items-end gap-gutter-md md:grid-cols-2 lg:grid-cols-12">
                  <label className="flex flex-col gap-gutter-xs lg:col-span-3">
                    <span className="font-label text-label-sm uppercase text-on-surface-muted">Pickup Location</span>
                    <span className="flex items-center rounded border border-border-subtle bg-surface-secondary focus-within:border-secondary">
                      <span className="material-symbols-outlined pl-3 text-primary" aria-hidden="true">
                        location_on
                      </span>
                      <select
                        name="pickup_location"
                        value={pickupLocation}
                        onChange={(event) => setPickupLocation(event.target.value)}
                        className="w-full border-0 bg-transparent py-3 pl-2 pr-8 font-label text-label-lg text-on-surface focus:ring-0"
                      >
                        {locations.map((location) => (
                          <option key={location} value={location}>
                            {location}
                          </option>
                        ))}
                      </select>
                    </span>
                  </label>
                  <label className="flex flex-col gap-gutter-xs lg:col-span-3">
                    <span className="font-label text-label-sm uppercase text-on-surface-muted">Pickup Date</span>
                    <span className="flex items-center rounded border border-border-subtle bg-surface-secondary focus-within:border-secondary">
                      <span className="material-symbols-outlined pl-3 text-primary" aria-hidden="true">
                        calendar_today
                      </span>
                      <input
                        required
                        type="date"
                        name="pickup_date"
                        min={today}
                        value={pickupDate}
                        onChange={(event) => setPickupDate(event.target.value)}
                        className="w-full border-0 bg-transparent py-3 pl-2 pr-3 font-label text-label-lg text-on-surface focus:ring-0"
                      />
                    </span>
                  </label>
                  <label className="flex flex-col gap-gutter-xs lg:col-span-3">
                    <span className="font-label text-label-sm uppercase text-on-surface-muted">Return Date</span>
                    <span className="flex items-center rounded border border-border-subtle bg-surface-secondary focus-within:border-secondary">
                      <span className="material-symbols-outlined pl-3 text-primary" aria-hidden="true">
                        event
                      </span>
                      <input
                        required
                        type="date"
                        name="return_date"
                        min={pickupDate || today}
                        value={returnDate}
                        onChange={(event) => setReturnDate(event.target.value)}
                        className="w-full border-0 bg-transparent py-3 pl-2 pr-3 font-label text-label-lg text-on-surface focus:ring-0"
                      />
                    </span>
                  </label>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-gutter-sm rounded bg-primary py-3.5 font-label text-label-lg text-on-primary transition-colors duration-state-change hover:bg-primary-hover lg:col-span-3"
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">
                      search
                    </span>
                    Search Vehicles
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>

        <section className="border-b border-border-subtle py-section-sm lg:py-section-lg">
          <div className="mx-auto max-w-[1440px] px-page-mobile md:px-gutter-xl lg:px-page-desktop">
            <div className="mb-gutter-lg flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase tracking-wider text-secondary">
                <span className="md:hidden">Browse Fleet</span>
                <span className="hidden md:inline">Browse by Category</span>
              </span>
              <h2 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
                Vehicle Categories
              </h2>
              <p className="font-body text-body-md text-on-surface-muted">
                Two-wheelers for coastal lanes and four-wheelers for family road trips.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-gutter-sm md:grid-cols-3 md:gap-gutter-md lg:grid-cols-5 lg:gap-gutter-lg">
              {categories.map((category) => (
                <Link
                  key={category.name}
                  to={`/explore?category=${encodeURIComponent(category.name)}`}
                  className="group flex flex-col gap-gutter-sm rounded-md border border-border-subtle bg-surface-card p-3 transition-colors duration-state-change hover:border-secondary md:gap-gutter-md md:p-gutter-md"
                >
                  <span className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-surface-card">
                    <img
                      src={category.image}
                      alt={`${category.name} rental category`}
                      loading="lazy"
                      className="h-full w-full object-contain transition-transform duration-state-change group-hover:scale-105"
                    />
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="font-headline text-headline-sm text-on-surface">{category.name}</span>
                    <span className="font-body text-body-sm text-on-surface-muted">{category.type}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section id="explore-vehicles" className="border-b border-border-subtle py-section-sm lg:py-section-lg">
          <div className="mx-auto max-w-[1440px] px-page-mobile md:px-gutter-xl lg:px-page-desktop">
            <div className="mb-gutter-xl flex flex-col gap-gutter-lg md:flex-row md:items-end md:justify-between">
              <SectionHeading eyebrow="Sample Demo Listings • Illustrative Rates" title="Featured Vehicles" />
              <div className="flex flex-wrap items-center gap-gutter-xs" aria-label="Filter featured vehicles">
                {[
                  ['all', `All (${vehicles.length})`],
                  ['2W', 'Two-Wheelers'],
                  ['4W', 'Four-Wheelers'],
                ].map(([filter, label]) => (
                  <button
                    key={filter}
                    type="button"
                    aria-pressed={fleetFilter === filter}
                    onClick={() => setFleetFilter(filter)}
                    className={`rounded border px-3.5 py-2 font-label text-label-md transition-colors ${
                      fleetFilter === filter
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-border-subtle bg-surface-card text-on-surface-muted hover:text-primary'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
              {visibleVehicles.map((vehicle) => (
                <article
                  key={vehicle.slug}
                  className="flex h-full flex-col justify-between overflow-hidden rounded-md border border-border-subtle bg-surface-card transition-colors hover:border-secondary"
                >
                  <Link
                    to={`/vehicles/${vehicle.slug}`}
                    aria-label={`View ${vehicle.name} details`}
                    className="flex aspect-[4/3] w-full items-center justify-center border-b border-border-subtle bg-surface-card p-gutter-md"
                  >
                    <img
                      src={vehicle.image}
                      alt={vehicle.imageAlt}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between gap-gutter-md p-gutter-lg">
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-sm uppercase text-secondary">{vehicle.category}</span>
                        <span className="rounded-sm bg-primary-tint px-2 py-0.5 font-label text-label-sm text-primary">
                          Sample Rate
                        </span>
                      </div>
                      <h3 className="font-headline text-headline-sm text-on-surface">{vehicle.name}</h3>
                      <p className="font-body text-body-sm text-on-surface-muted">{vehicle.details}</p>
                    </div>
                    <div className="flex items-center justify-between gap-gutter-md border-t border-border-subtle pt-gutter-md">
                      <div className="flex items-baseline gap-1 tabular-nums">
                        <span className="font-headline text-headline-sm text-primary">{vehicle.price}</span>
                        <span className="font-label text-label-md text-on-surface-muted">/day</span>
                      </div>
                      <Link
                        to={`/vehicles/${vehicle.slug}`}
                        className="whitespace-nowrap rounded border border-border-subtle bg-surface-secondary px-4 py-2 font-label text-label-md text-on-surface transition-colors hover:bg-primary hover:text-on-primary"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-b border-border-subtle bg-surface-card py-section-sm lg:py-section-lg">
          <div className="mx-auto max-w-[1440px] px-page-mobile md:px-gutter-xl lg:px-page-desktop">
            <div className="mb-gutter-xl">
              <SectionHeading eyebrow="Simple Process" title="How It Works" />
            </div>
            <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
              {processSteps.map((step, index) => (
                <article
                  key={step.title}
                  className="flex h-full flex-col gap-gutter-md rounded-md border border-border-subtle bg-surface p-gutter-xl"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded border border-border-subtle bg-primary-tint">
                    <span className="material-symbols-outlined text-primary" aria-hidden="true">
                      {step.icon}
                    </span>
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm uppercase text-secondary">Step {index + 1}</span>
                    <h3 className="font-headline text-headline-sm text-on-surface md:text-headline-md">
                      {step.title}
                    </h3>
                    <p className="font-body text-body-md text-on-surface-muted">{step.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-border-subtle py-section-sm lg:py-section-lg">
          <div className="mx-auto max-w-[1440px] px-page-mobile md:px-gutter-xl lg:px-page-desktop">
            <div className="mb-gutter-xl">
              <SectionHeading
                eyebrow="Why Coastline"
                title="Why Choose Us"
                description="Dependable two-wheelers and four-wheelers backed by transparent pricing and Malvan-based support."
              />
            </div>
            <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
              {reasons.map((reason) => (
                <article
                  key={reason.title}
                  className="flex flex-col gap-gutter-md rounded-md border border-border-subtle bg-surface-card p-gutter-lg"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded border border-border-subtle bg-primary-tint">
                    <span className="material-symbols-outlined text-primary" aria-hidden="true">
                      {reason.icon}
                    </span>
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-headline text-headline-sm text-on-surface">{reason.title}</h3>
                    <p className="font-body text-body-md text-on-surface-muted">{reason.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="border-b border-border-subtle py-section-sm lg:py-section-lg">
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-stretch gap-gutter-xl px-page-mobile md:px-gutter-xl lg:grid-cols-12 lg:px-page-desktop">
            <div className="flex flex-col justify-between gap-gutter-xl rounded-md border border-border-subtle bg-surface-card p-gutter-xl lg:col-span-5">
              <div className="flex flex-col gap-gutter-md">
                <SectionHeading eyebrow="Visit Our Hub" title="Malvan, Maharashtra" />
                <p className="font-body text-body-md text-on-surface-muted">
                  Bharadi Devi Road, Near Malvan Jetty, Malvan, Sindhudurg, Maharashtra 416606
                </p>
                <div className="flex flex-col gap-gutter-md border-t border-border-subtle pt-gutter-md">
                  <div className="flex items-center gap-gutter-md">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-border-subtle bg-primary-tint">
                      <span className="material-symbols-outlined text-primary" aria-hidden="true">
                        call
                      </span>
                    </span>
                    <div className="flex flex-col">
                      <span className="font-label text-label-sm uppercase text-on-surface-muted">Phone</span>
                      <a
                        href="tel:+919823456789"
                        className="font-headline text-headline-sm tabular-nums text-on-surface transition-colors hover:text-secondary"
                      >
                        +91 98234 56789
                      </a>
                    </div>
                  </div>
                </div>
              </div>
              <a
                href="https://wa.me/919823456789"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-gutter-sm rounded bg-secondary px-gutter-lg py-3.5 font-label text-label-lg text-on-secondary transition-colors duration-state-change hover:bg-primary"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  chat
                </span>
                Chat on WhatsApp
              </a>
            </div>
            <div className="flex flex-col overflow-hidden rounded-md border border-border-subtle bg-surface-card lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-border-subtle px-gutter-lg py-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-primary" aria-hidden="true">
                    map
                  </span>
                  <span className="font-label text-label-lg text-on-surface">Malvan Coastal Route Map</span>
                </div>
                <span className="font-label text-label-sm uppercase text-secondary">16.0586° N, 73.4694° E</span>
              </div>
              <div className="relative flex-1 bg-surface-secondary">
                <MapIllustration />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-surface-card">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-gutter-xl px-page-mobile py-section-sm sm:grid-cols-2 md:px-gutter-xl lg:grid-cols-4 lg:px-page-desktop">
          <div className="flex flex-col gap-gutter-md">
            <Brand />
            <p className="max-w-sm font-body text-body-sm text-on-surface-muted">
              Malvan&apos;s vehicle rental platform offering scooters, motorcycles, electric cars, SUVs, and hatchbacks
              for coastal travel.
            </p>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <span className="mb-1 font-label text-label-sm uppercase tracking-wider text-on-surface">Categories</span>
            {categories.map((category) => (
              <Link
                key={category.name}
                to={`/explore?category=${encodeURIComponent(category.name)}`}
                className="font-body text-body-sm text-on-surface-muted transition-colors hover:text-primary"
              >
                {category.name}
              </Link>
            ))}
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <span className="mb-1 font-label text-label-sm uppercase tracking-wider text-on-surface">Rental Policies</span>
            <span className="font-body text-body-sm text-on-surface-muted">Valid Driving Licence Required</span>
            <span className="font-body text-body-sm text-on-surface-muted">Refundable Security Deposit</span>
            <span className="font-body text-body-sm text-on-surface-muted">Same-Level Fuel / Charge Policy</span>
            <span className="font-body text-body-sm text-on-surface-muted">24-Hour Free Cancellation</span>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <span className="mb-1 font-label text-label-sm uppercase tracking-wider text-on-surface">Contact Details</span>
            <span className="font-body text-body-sm text-on-surface-muted">Bharadi Devi Road, Malvan, MH 416606</span>
            <a href="tel:+919823456789" className="font-body text-body-sm text-on-surface-muted hover:text-primary">
              +91 98234 56789
            </a>
            <a
              href="mailto:rides@coastlinerentals.in"
              className="font-body text-body-sm text-on-surface-muted hover:text-primary"
            >
              rides@coastlinerentals.in
            </a>
            <span className="font-body text-body-sm text-on-surface-muted">7:00 AM – 9:00 PM Daily</span>
          </div>
        </div>
        <div className="border-t border-border-subtle">
          <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-gutter-sm px-page-mobile py-gutter-md text-center sm:flex-row sm:text-left md:px-gutter-xl lg:px-page-desktop">
            <span className="font-body text-body-sm text-on-surface-muted">
              © 2026 Coastline Rentals, Malvan.
            </span>
            <span className="font-label text-label-sm text-on-surface-muted">Sample demo rates shown.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
