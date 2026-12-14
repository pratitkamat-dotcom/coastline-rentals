import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import HomePage from './HomePage';
import ExplorePage from './ExplorePage';
import VehicleDetailsPage from './VehicleDetailsPage';
import BookingPage from './BookingPage';
import BookingConfirmationPage from './BookingConfirmationPage';
import TrackBookingPage from './TrackBookingPage';
import { ForgotPasswordPage, LoginPage, MyBookingsPage, RegisterPage } from './AccountPages';
import TermsPage from './TermsPage';

interface PlaceholderPageProps {
  title: string;
  routeLabel: string;
  description: string;
}

function PlaceholderPage({ title, routeLabel, description }: PlaceholderPageProps) {
  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col justify-between">
      <header className="sticky top-0 z-40 bg-surface-card border-b border-border-subtle">
        <div className="max-w-[1440px] mx-auto px-page-mobile md:px-gutter-xl lg:px-page-desktop h-16 md:h-20 flex items-center justify-between gap-gutter-lg">
          <Link to="/" className="flex items-center gap-gutter-sm">
            <span className="w-8 h-8 md:w-9 md:h-9 bg-primary text-on-primary rounded flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-on-primary" aria-hidden="true">
                directions_car
              </span>
            </span>
            <span className="font-headline text-headline-sm text-on-surface tracking-tight">
              Coastline Rentals
            </span>
          </Link>

          <nav aria-label="Phase 1 route preview" className="hidden md:flex items-center gap-gutter-lg">
            <Link to="/" className="font-label text-label-md text-on-surface-muted hover:text-primary">
              Home
            </Link>
            <Link to="/explore" className="font-label text-label-md text-on-surface-muted hover:text-primary">
              Explore Vehicles
            </Link>
            <Link to="/track" className="font-label text-label-md text-on-surface-muted hover:text-primary">
              Track Booking
            </Link>
            <Link to="/login" className="font-label text-label-md text-on-surface-muted hover:text-primary">
              Login
            </Link>
            <Link to="/terms" className="font-label text-label-md text-on-surface-muted hover:text-primary">
              Terms
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 py-section-sm">
        <div className="max-w-[1440px] mx-auto px-page-mobile md:px-gutter-xl lg:px-page-desktop">
          <section className="max-w-3xl bg-surface-card border border-border-subtle rounded-md p-gutter-xl flex flex-col gap-gutter-md">
            <div className="inline-flex items-center gap-gutter-sm self-start bg-surface border border-border-subtle px-3 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-tertiary" />
              <span className="font-label text-label-sm text-primary uppercase tracking-wider">
                Phase 1 Foundation • {routeLabel}
              </span>
            </div>

            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              {title}
            </h1>

            <p className="font-body text-body-md text-on-surface-muted">{description}</p>

            <div className="pt-gutter-md border-t border-border-subtle flex flex-wrap gap-gutter-sm">
              <Link
                to="/"
                className="px-4 py-2 bg-primary hover:bg-primary-hover text-on-primary rounded font-label text-label-md transition-colors duration-state-change"
              >
                Home
              </Link>
              <Link
                to="/explore"
                className="px-4 py-2 bg-surface-secondary border border-border-subtle hover:border-secondary text-on-surface rounded font-label text-label-md transition-colors duration-state-change"
              >
                Explore Vehicles
              </Link>
              <Link
                to="/vehicles/royal-enfield-classic-350"
                className="px-4 py-2 bg-surface-secondary border border-border-subtle hover:border-secondary text-on-surface rounded font-label text-label-md transition-colors duration-state-change"
              >
                Vehicle Details
              </Link>
              <Link
                to="/booking"
                className="px-4 py-2 bg-surface-secondary border border-border-subtle hover:border-secondary text-on-surface rounded font-label text-label-md transition-colors duration-state-change"
              >
                Complete Booking
              </Link>
              <Link
                to="/track"
                className="px-4 py-2 bg-surface-secondary border border-border-subtle hover:border-secondary text-on-surface rounded font-label text-label-md transition-colors duration-state-change"
              >
                Track Booking
              </Link>
              <Link
                to="/my-bookings"
                className="px-4 py-2 bg-surface-secondary border border-border-subtle hover:border-secondary text-on-surface rounded font-label text-label-md transition-colors duration-state-change"
              >
                My Bookings
              </Link>
            </div>
          </section>
        </div>
      </main>

      <footer className="bg-surface-card border-t border-border-subtle py-gutter-xl">
        <div className="max-w-[1440px] mx-auto px-page-mobile md:px-gutter-xl lg:px-page-desktop flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <span className="font-body text-body-sm text-on-surface-muted">
            © 2026 Coastline Rentals, Malvan, Maharashtra.
          </span>
          <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
            +91 98234 56789 • rides@coastlinerentals.in
          </span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<HomePage />}
        />
        <Route
          path="/explore"
          element={<ExplorePage />}
        />
        <Route
          path="/vehicles/:slug"
          element={<VehicleDetailsPage />}
        />
        <Route
          path="/booking"
          element={<BookingPage />}
        />
        <Route
          path="/booking/confirmation/:ref"
          element={<BookingConfirmationPage />}
        />
        <Route
          path="/track"
          element={<TrackBookingPage />}
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/my-bookings" element={<MyBookingsPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route
          path="*"
          element={
            <PlaceholderPage
              title="Page Not Found"
              routeLabel="404"
              description="The requested route does not exist."
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
