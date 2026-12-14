import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import VehicleCard from './components/VehicleCard';
import VehicleFilters, {
  type CategoryFilter,
  type TransmissionFilter,
} from './components/VehicleFilters';
import {
  FUEL_TYPES,
  PICKUP_LOCATIONS,
  VEHICLE_CATEGORIES,
  VEHICLES,
  type FuelType,
  type VehicleCategory,
} from './data/vehicles';
import { getLocalDateKey } from './utils/date';

function isCategory(value: string | null): value is VehicleCategory {
  return VEHICLE_CATEGORIES.some((category) => category === value);
}

function isPickupLocation(value: string | null): value is (typeof PICKUP_LOCATIONS)[number] {
  return PICKUP_LOCATIONS.some((location) => location === value);
}

function getMaxPrice(value: string | null) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return 3000;
  return Math.min(3000, Math.max(500, Math.round(parsed / 100) * 100));
}

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface-card">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-gutter-lg px-page-mobile md:h-20 md:px-gutter-xl lg:px-page-desktop">
        <Link
          to="/"
          className="flex items-center gap-gutter-sm whitespace-nowrap rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-primary text-on-primary md:h-9 md:w-9">
            <span className="material-symbols-outlined" aria-hidden="true">
              directions_car
            </span>
          </span>
          <span className="font-headline text-headline-sm tracking-tight text-on-surface">Coastline Rentals</span>
        </Link>
        <nav aria-label="Primary navigation" className="hidden items-center gap-gutter-lg lg:gap-gutter-xl md:flex">
          <Link to="/" className="whitespace-nowrap font-label text-label-lg text-on-surface-muted hover:text-primary">
            Home
          </Link>
          <Link
            to="/explore"
            aria-current="page"
            className="whitespace-nowrap border-b-2 border-secondary pb-1 font-label text-label-lg text-primary"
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
            to="/#booking-panel"
            className="hidden whitespace-nowrap rounded bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover sm:inline-flex"
          >
            Book a Vehicle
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
            <Link
              to="/#booking-panel"
              onClick={closeMenu}
              className="mt-2 inline-flex w-full items-center justify-center rounded bg-primary py-3.5 font-label text-label-lg text-on-primary"
            >
              Book a Vehicle
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border-subtle bg-surface-card py-section-sm">
      <div className="mx-auto max-w-[1440px] px-page-mobile md:px-gutter-xl lg:px-page-desktop">
        <div className="grid grid-cols-1 gap-gutter-xl border-b border-border-subtle pb-gutter-xl md:grid-cols-2 lg:grid-cols-12">
          <div className="flex flex-col gap-gutter-md lg:col-span-4">
            <Link to="/" className="flex items-center gap-gutter-sm">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-primary text-on-primary">
                <span className="material-symbols-outlined" aria-hidden="true">
                  directions_car
                </span>
              </span>
              <span className="font-headline text-headline-sm text-on-surface">Coastline Rentals</span>
            </Link>
            <p className="max-w-sm font-body text-body-sm text-on-surface-muted">
              Malvan&apos;s vehicle rental platform offering scooters, motorcycles, electric cars, SUVs, and hatchbacks
              for coastal travel.
            </p>
          </div>
          <div className="flex flex-col gap-gutter-sm lg:col-span-2">
            <span className="mb-1 font-label text-label-sm uppercase tracking-wider text-on-surface">Categories</span>
            {VEHICLE_CATEGORIES.map((category) => (
              <Link
                key={category}
                to={`/explore?category=${encodeURIComponent(category)}`}
                className="font-body text-body-sm text-on-surface-muted hover:text-primary"
              >
                {category}
              </Link>
            ))}
          </div>
          <div className="flex flex-col gap-gutter-sm lg:col-span-3">
            <span className="mb-1 font-label text-label-sm uppercase tracking-wider text-on-surface">Rental Policies</span>
            <span className="font-body text-body-sm text-on-surface-muted">Valid Driving Licence Required</span>
            <span className="font-body text-body-sm text-on-surface-muted">Refundable Security Deposit</span>
            <span className="font-body text-body-sm text-on-surface-muted">Same-Level Fuel / Charge Policy</span>
            <span className="font-body text-body-sm text-on-surface-muted">24-Hour Free Cancellation</span>
          </div>
          <div className="flex flex-col gap-gutter-sm lg:col-span-3">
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
        <div className="flex flex-col items-center justify-between gap-gutter-sm pt-gutter-md text-center sm:flex-row sm:text-left">
          <span className="font-body text-body-sm text-on-surface-muted">© 2026 Coastline Rentals, Malvan.</span>
          <span className="font-label text-label-sm text-on-surface-muted">Sample demo rates shown.</span>
        </div>
      </div>
    </footer>
  );
}

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');
  const category: CategoryFilter = isCategory(categoryParam) ? categoryParam : 'all';
  const maxPrice = getMaxPrice(searchParams.get('max_price'));
  const transmissionParam = searchParams.get('transmission');
  const transmission: TransmissionFilter =
    transmissionParam === 'Automatic' || transmissionParam === 'Manual' ? transmissionParam : 'all';
  const fuelParams = searchParams.getAll('fuel');
  const fuels: FuelType[] =
    fuelParams.length === 0
      ? [...FUEL_TYPES]
      : fuelParams.includes('none')
        ? []
        : FUEL_TYPES.filter((fuel) => fuelParams.includes(fuel));
  const availableOnly = searchParams.get('available') === 'true';
  const pickupLocationParam = searchParams.get('pickup_location');
  const pickupLocation = isPickupLocation(pickupLocationParam) ? pickupLocationParam : PICKUP_LOCATIONS[0];
  const activePickupLocation = isPickupLocation(pickupLocationParam) ? pickupLocationParam : null;
  const pickupDateParam = searchParams.get('pickup_date') ?? '';
  const returnDateParam = searchParams.get('return_date') ?? '';
  const searchTerm = searchParams.get('q') ?? '';
  const availableVehicleCount = VEHICLES.filter((vehicle) => vehicle.available).length;
  const [searchCategory, setSearchCategory] = useState<CategoryFilter>(category);
  const [searchLocation, setSearchLocation] = useState(pickupLocation);
  const [searchPickupDate, setSearchPickupDate] = useState(pickupDateParam);
  const [searchReturnDate, setSearchReturnDate] = useState(returnDateParam);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const today = getLocalDateKey();

  useEffect(() => {
    setSearchCategory(category);
  }, [category]);

  useEffect(() => {
    setSearchLocation(pickupLocation);
    setSearchPickupDate(pickupDateParam);
    setSearchReturnDate(returnDateParam);
  }, [pickupDateParam, pickupLocation, returnDateParam]);

  function updateParams(updates: Record<string, string | null>, replace = true) {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === '') next.delete(key);
      else next.set(key, value);
    });
    setSearchParams(next, { replace });
  }

  function updateCategory(value: CategoryFilter) {
    updateParams({ category: value === 'all' ? null : value });
    setSearchCategory(value);
  }

  function updateFuels(fuel: FuelType) {
    const nextFuels = fuels.includes(fuel) ? fuels.filter((item) => item !== fuel) : [...fuels, fuel];
    const next = new URLSearchParams(searchParams);
    next.delete('fuel');
    if (nextFuels.length === 0) next.set('fuel', 'none');
    else if (nextFuels.length !== FUEL_TYPES.length) nextFuels.forEach((item) => next.append('fuel', item));
    setSearchParams(next, { replace: true });
  }

  function resetFilters() {
    updateParams({
      category: null,
      max_price: null,
      transmission: null,
      fuel: null,
      available: null,
      q: null,
    });
    setSearchCategory('all');
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (searchCategory === 'all') next.delete('category');
    else next.set('category', searchCategory);
    next.set('pickup_location', searchLocation);
    if (searchPickupDate) next.set('pickup_date', searchPickupDate);
    else next.delete('pickup_date');
    if (searchReturnDate) next.set('return_date', searchReturnDate);
    else next.delete('return_date');
    setSearchParams(next);
  }

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: VEHICLES.length,
      Scooters: 0,
      Bikes: 0,
      'Electric Cars': 0,
      SUVs: 0,
      'Normal Cars': 0,
    };
    VEHICLES.forEach((vehicle) => {
      counts[vehicle.category] += 1;
    });
    return counts;
  }, []);

  const filteredVehicles = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLocaleLowerCase();
    return VEHICLES.filter((vehicle) => {
      if (category !== 'all' && vehicle.category !== category) return false;
      if (vehicle.price > maxPrice) return false;
      if (transmission !== 'all' && vehicle.transmission !== transmission) return false;
      if (!fuels.includes(vehicle.fuel)) return false;
      if (availableOnly && !vehicle.available) return false;
      if (activePickupLocation && vehicle.pickupLocation !== activePickupLocation) return false;
      if (
        normalizedSearch &&
        !`${vehicle.name} ${vehicle.category} ${vehicle.fuel}`.toLocaleLowerCase().includes(normalizedSearch)
      ) {
        return false;
      }
      return true;
    });
  }, [activePickupLocation, availableOnly, category, fuels, maxPrice, searchTerm, transmission]);

  const filterProps = {
    category,
    categoryCounts,
    maxPrice,
    transmission,
    fuels,
    availableOnly,
    onCategoryChange: updateCategory,
    onMaxPriceChange: (price: number) => updateParams({ max_price: price >= 3000 ? null : String(price) }),
    onTransmissionChange: (value: TransmissionFilter) =>
      updateParams({ transmission: value === 'all' ? null : value }),
    onFuelToggle: updateFuels,
    onAvailableChange: (value: boolean) => updateParams({ available: value ? 'true' : null }),
    onReset: resetFilters,
  };

  const bookingParams = new URLSearchParams();
  for (const key of ['pickup_location', 'pickup_date', 'return_date']) {
    const value = searchParams.get(key);
    if (value) bookingParams.set(key, value);
  }
  const bookingSearch = bookingParams.toString();

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <SiteHeader />
      <main>
        <section id="explore-vehicles" className="border-b border-border-subtle py-section-sm">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-gutter-lg px-page-mobile md:px-gutter-xl lg:px-page-desktop">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm uppercase tracking-wider text-secondary">
                Malvan Fleet • Two-Wheelers &amp; Four-Wheelers
              </span>
              <h1 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
                Explore Our Vehicles
              </h1>
              <p className="font-body text-body-md text-on-surface-muted">
                Find a vehicle that fits your journey, comfort and budget.
              </p>
              <div className="mt-gutter-sm flex items-center gap-gutter-sm font-label text-label-md text-secondary">
                <span className="material-symbols-outlined" aria-hidden="true">
                  verified
                </span>
                <span>
                  {availableVehicleCount} {availableVehicleCount === 1 ? 'vehicle' : 'vehicles'} currently listed as available across Malvan hubs
                </span>
              </div>
            </div>

            <form
              onSubmit={submitSearch}
              className="grid grid-cols-1 items-end gap-gutter-md rounded-md border border-border-subtle bg-surface p-gutter-md md:grid-cols-2 md:p-gutter-lg lg:grid-cols-12"
            >
              <label className="flex flex-col gap-gutter-xs lg:col-span-3">
                <span className="font-label text-label-sm uppercase text-on-surface-muted">Vehicle Category</span>
                <select
                  value={searchCategory}
                  onChange={(event) => setSearchCategory(event.target.value as CategoryFilter)}
                  className="h-11 w-full rounded border border-border-subtle bg-surface-card px-3 font-body text-body-md text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary"
                >
                  <option value="all">All Vehicles</option>
                  {VEHICLE_CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs lg:col-span-3">
                <span className="font-label text-label-sm uppercase text-on-surface-muted">Pickup Location</span>
                <select
                  value={searchLocation}
                  onChange={(event) => {
                    if (isPickupLocation(event.target.value)) setSearchLocation(event.target.value);
                  }}
                  className="h-11 w-full rounded border border-border-subtle bg-surface-card px-3 font-body text-body-md text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary"
                >
                  {PICKUP_LOCATIONS.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs lg:col-span-2">
                <span className="font-label text-label-sm uppercase text-on-surface-muted">Pickup Date</span>
                <input
                  type="date"
                  min={today}
                  value={searchPickupDate}
                  onChange={(event) => setSearchPickupDate(event.target.value)}
                  className="h-11 w-full rounded border border-border-subtle bg-surface-card px-3 font-body text-body-md tabular-nums text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs lg:col-span-2">
                <span className="font-label text-label-sm uppercase text-on-surface-muted">Return Date</span>
                <input
                  type="date"
                  min={searchPickupDate || today}
                  value={searchReturnDate}
                  onChange={(event) => setSearchReturnDate(event.target.value)}
                  className="h-11 w-full rounded border border-border-subtle bg-surface-card px-3 font-body text-body-md tabular-nums text-on-surface focus:border-secondary focus:ring-1 focus:ring-secondary"
                />
              </label>
              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded bg-primary font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary lg:col-span-2"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  search
                </span>
                Search
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="Filter by vehicle category">
              {[
                { value: 'all' as const, label: 'All Vehicles' },
                ...VEHICLE_CATEGORIES.map((value) => ({ value, label: value })),
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={category === item.value}
                  onClick={() => updateCategory(item.value)}
                  className={`rounded border px-3 py-2 font-label text-label-sm transition-colors md:px-4 md:text-label-md ${
                    category === item.value
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-border-subtle bg-surface text-on-surface hover:border-secondary'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-gutter-md sm:flex-row sm:items-center sm:justify-between">
              <span className="font-body text-body-sm tabular-nums text-on-surface-muted">
                Showing {filteredVehicles.length} vehicle{filteredVehicles.length === 1 ? '' : 's'}
              </span>
              <div className="flex items-center gap-gutter-sm">
                <label className="flex min-w-0 flex-1 items-center gap-2 rounded border border-border-subtle bg-surface-card px-3 sm:w-64 sm:flex-none">
                  <span className="material-symbols-outlined text-primary" aria-hidden="true">
                    search
                  </span>
                  <input
                    type="search"
                    aria-label="Search vehicles"
                    placeholder="Search vehicles"
                    value={searchTerm}
                    onChange={(event) => updateParams({ q: event.target.value })}
                    className="h-10 min-w-0 w-full border-0 bg-transparent p-0 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:ring-0"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="inline-flex shrink-0 items-center gap-2 rounded border border-border-subtle bg-surface-card px-4 py-2 font-label text-label-md text-on-surface lg:hidden"
                >
                  <span className="material-symbols-outlined text-primary" aria-hidden="true">
                    tune
                  </span>
                  Filters
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
              <aside
                aria-label="Filter vehicles"
                className="sticky top-24 hidden flex-col rounded-md border border-border-subtle bg-surface-card p-gutter-lg lg:col-span-3 lg:flex"
              >
                <VehicleFilters mode="desktop" {...filterProps} />
              </aside>
              <div className="flex flex-col gap-gutter-lg lg:col-span-9">
                {filteredVehicles.length > 0 ? (
                  <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 xl:grid-cols-3">
                    {filteredVehicles.map((vehicle) => (
                      <VehicleCard key={vehicle.slug} vehicle={vehicle} bookingSearch={bookingSearch} />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-gutter-md rounded-md border border-border-subtle bg-surface-card p-section-sm text-center">
                    <span className="material-symbols-outlined text-4xl text-on-surface-muted" aria-hidden="true">
                      search_off
                    </span>
                    <h2 className="font-headline text-headline-md text-on-surface">
                      No vehicles match your filters
                    </h2>
                    <p className="max-w-md font-body text-body-md text-on-surface-muted">
                      Try increasing your daily price range or resetting the transmission and fuel filters.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="rounded bg-primary px-5 py-2.5 font-label text-label-md text-on-primary"
                    >
                      Reset Filters
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex items-end lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
            className="absolute inset-0 bg-on-surface/50"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter vehicles"
            className="relative max-h-[85vh] w-full overflow-y-auto rounded-t-lg border-t border-border-subtle bg-surface-card p-gutter-lg"
          >
            <div className="mb-gutter-md flex items-center justify-between border-b border-border-subtle pb-gutter-sm">
              <h2 className="font-headline text-headline-sm text-on-surface">Filter Vehicles</h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded bg-surface-secondary text-on-surface"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <VehicleFilters mode="mobile" {...filterProps} />
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-gutter-sm w-full rounded bg-primary py-3 font-label text-label-md text-on-primary"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
