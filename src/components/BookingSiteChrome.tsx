import { useState } from 'react';
import { Link } from 'react-router-dom';

export function BookingSiteHeader() {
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
          <Link to="/explore" className="whitespace-nowrap font-label text-label-lg text-on-surface-muted hover:text-primary">
            Explore Vehicles
          </Link>
          <Link to="/track" className="whitespace-nowrap font-label text-label-lg text-on-surface-muted hover:text-primary">
            Track Booking
          </Link>
          <Link to="/#contact" className="whitespace-nowrap font-label text-label-lg text-on-surface-muted hover:text-primary">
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
              ['Track Booking', '/track'],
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

export function BookingSiteFooter() {
  return (
    <footer className="border-t border-border-subtle bg-surface-card py-gutter-xl">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-gutter-md px-page-mobile text-center sm:flex-row sm:text-left md:px-gutter-xl lg:px-page-desktop">
        <span className="font-body text-body-sm text-on-surface-muted">
          © 2026 Coastline Rentals, Malvan, Maharashtra.
        </span>
        <div className="flex flex-wrap items-center justify-center gap-x-gutter-md gap-y-1 font-body text-body-sm text-on-surface-muted">
          <a href="tel:+919823456789" className="hover:text-primary">+91 98234 56789</a>
          <a href="mailto:rides@coastlinerentals.in" className="hover:text-primary">rides@coastlinerentals.in</a>
        </div>
      </div>
    </footer>
  );
}
