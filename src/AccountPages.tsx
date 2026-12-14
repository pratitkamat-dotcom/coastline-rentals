import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import BookingSummaryCard from './components/BookingSummaryCard';
import { BookingSiteFooter } from './components/BookingSiteChrome';
import {
  getBookingsForCustomer,
  isValidIndianMobile,
  normalizeIndianMobile,
  type RentalBooking,
} from './services/bookingService';
import {
  getCurrentDemoAccount,
  isValidAccountIdentifier,
  registerDemoAccount,
  requestDemoPasswordRecovery,
  signInDemoAccount,
  signOutDemoAccount,
  type DemoAccount,
} from './services/accountService';

function AccountHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    ['Home', '/'],
    ['Explore Vehicles', '/explore'],
    ['Track Booking', '/track'],
    ['My Bookings', '/my-bookings'],
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface-card">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-gutter-lg px-page-mobile md:h-20 md:px-gutter-xl lg:px-page-desktop">
        <Link to="/" className="flex items-center gap-gutter-sm whitespace-nowrap">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-primary text-on-primary md:h-9 md:w-9">
            <span className="material-symbols-outlined" aria-hidden="true">directions_car</span>
          </span>
          <span className="font-headline text-headline-sm tracking-tight text-on-surface">Coastline Rentals</span>
        </Link>

        <nav aria-label="Account navigation" className="hidden items-center gap-gutter-lg md:flex lg:gap-gutter-xl">
          {links.map(([label, to]) => (
            <Link key={to} to={to} className="whitespace-nowrap font-label text-label-md text-on-surface-muted hover:text-primary">
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-gutter-sm">
          <Link
            to="/login"
            className="hidden whitespace-nowrap rounded bg-primary px-gutter-md py-2.5 font-label text-label-md text-on-primary transition-colors hover:bg-primary-hover sm:inline-flex"
          >
            Sign In
          </Link>
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex h-11 w-11 items-center justify-center rounded border border-border-subtle bg-surface-secondary text-on-surface md:hidden"
          >
            <span className="material-symbols-outlined" aria-hidden="true">{menuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="border-t border-border-subtle bg-surface-card px-page-mobile py-gutter-lg md:hidden">
          <nav aria-label="Mobile account navigation" className="flex flex-col gap-gutter-sm">
            {[...links, ['Sign In', '/login'], ['Create Account', '/register']].map(([label, to]) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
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

function AccountPageFrame({ children, mainClassName = 'flex-1 py-section-sm' }: { children: ReactNode; mainClassName?: string }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-on-surface">
      <AccountHeader />
      <main className={mainClassName}>{children}</main>
      <BookingSiteFooter />
    </div>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded border border-error bg-surface p-gutter-md">
      <span className="material-symbols-outlined shrink-0 text-error" aria-hidden="true">error</span>
      <p className="font-body text-body-sm text-error">{message}</p>
    </div>
  );
}

function FormLabel({ children, htmlFor }: { children: ReactNode; htmlFor: string }) {
  return (
    <label htmlFor={htmlFor} className="flex flex-col gap-1.5">
      <span className="font-label text-label-sm uppercase text-on-surface-muted">{children}</span>
    </label>
  );
}

function inputClassName(hasError = false) {
  return `h-11 w-full rounded border bg-surface px-3.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-secondary focus:ring-1 focus:ring-secondary ${
    hasError ? 'border-error' : 'border-border-subtle'
  }`;
}

function getReturnPath(searchParams: URLSearchParams) {
  const requestedPath = searchParams.get('redirect');
  if (requestedPath?.startsWith('/') && !requestedPath.startsWith('//') && !requestedPath.includes('\\')) {
    return requestedPath;
  }
  return '/my-bookings';
}

function LoginContextPanel() {
  return (
    <section className="flex flex-col justify-between gap-gutter-xl rounded-md border border-border-subtle bg-surface-card p-gutter-lg md:p-gutter-xl lg:col-span-5">
      <div className="flex flex-col gap-gutter-md">
        <span className="inline-flex items-center gap-gutter-sm self-start rounded-full border border-border-subtle bg-surface px-3 py-1 font-label text-label-sm uppercase tracking-wider text-primary">
          <span className="h-2 w-2 rounded-full bg-tertiary" />
          Malvan Customer Portal
        </span>
        <h2 className="font-headline text-headline-md text-on-surface">Continue Your Booking in Seconds</h2>
        <p className="font-body text-body-md text-on-surface-muted">
          Browse our two-wheeler and four-wheeler fleet anytime. Sign in to manage your reservations and follow your trip.
        </p>
        <div className="mt-2 flex items-center gap-gutter-md rounded border border-border-subtle bg-surface p-gutter-md">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded bg-primary-tint text-primary">
            <span className="material-symbols-outlined" aria-hidden="true">location_on</span>
          </span>
          <div>
            <span className="block font-label text-label-sm uppercase text-on-surface-muted">Local rental desk</span>
            <span className="font-label text-label-md text-on-surface">Malvan, Maharashtra</span>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-gutter-sm border-t border-border-subtle pt-gutter-md">
        <Link to="/explore" className="rounded bg-primary px-4 py-2.5 font-label text-label-md text-on-primary hover:bg-primary-hover">
          Explore the Fleet
        </Link>
        <Link to="/track" className="rounded border border-border-subtle bg-surface px-4 py-2.5 font-label text-label-md text-on-surface hover:border-secondary">
          Track a Booking
        </Link>
      </div>
    </section>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ identifier?: string; password?: string }>({});
  const [serviceError, setServiceError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const returnPath = getReturnPath(searchParams);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServiceError('');
    const nextErrors: { identifier?: string; password?: string } = {};
    if (!isValidAccountIdentifier(identifier)) {
      nextErrors.identifier = 'Enter a valid email address or 10-digit Indian mobile number.';
    }
    if (password.length < 8) nextErrors.password = 'Password must be at least 8 characters.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await signInDemoAccount(identifier, password, rememberMe);
      navigate(returnPath, { replace: true });
    } catch (error) {
      setServiceError(error instanceof Error ? error.message : 'Sign in failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AccountPageFrame>
      <div className="mx-auto grid max-w-5xl grid-cols-1 items-stretch gap-gutter-lg px-page-mobile md:px-gutter-xl lg:grid-cols-12 lg:gap-gutter-xl lg:px-page-desktop">
        <LoginContextPanel />
        <section className="flex flex-col gap-gutter-lg rounded-md border border-border-subtle bg-surface-card p-gutter-lg md:p-gutter-xl lg:col-span-7">
          <div>
            <h1 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">Welcome back</h1>
            <p className="mt-1 font-body text-body-md text-on-surface-muted">
              Sign in with your registered email address or mobile number to continue.
            </p>
          </div>

          {serviceError && <ErrorBanner message={serviceError} />}

          <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <div>
              <FormLabel htmlFor="login-identifier">
                Email or Mobile Number <span className="text-error">*</span>
              </FormLabel>
              <input
                id="login-identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(event) => {
                  setIdentifier(event.target.value);
                  setErrors((current) => ({ ...current, identifier: undefined }));
                }}
                aria-invalid={Boolean(errors.identifier)}
                aria-describedby={errors.identifier ? 'login-identifier-error' : undefined}
                placeholder="e.g. rahul@example.com or +91 98234 56789"
                className={inputClassName(Boolean(errors.identifier))}
              />
              {errors.identifier && <p id="login-identifier-error" className="mt-1 font-body text-body-sm text-error">{errors.identifier}</p>}
            </div>

            <div>
              <FormLabel htmlFor="login-password">Password <span className="text-error">*</span></FormLabel>
              <div className="relative flex items-center">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setErrors((current) => ({ ...current, password: undefined }));
                  }}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'login-password-error' : undefined}
                  placeholder="Enter your password"
                  className={`${inputClassName(Boolean(errors.password))} pr-12`}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-2 inline-flex h-9 w-9 items-center justify-center rounded text-on-surface-muted hover:text-primary"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {errors.password && <p id="login-password-error" className="mt-1 font-body text-body-sm text-error">{errors.password}</p>}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <label className="flex cursor-pointer items-center gap-2 font-body text-body-sm text-on-surface">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                  className="h-4 w-4 rounded border-border-subtle text-primary focus:ring-secondary"
                />
                Remember me
              </label>
              <Link to="/forgot-password" className="font-label text-label-md text-secondary underline hover:text-primary">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded bg-primary font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70"
            >
              <span>{submitting ? 'Signing in…' : 'Login & Continue'}</span>
              <span className="material-symbols-outlined text-on-primary" aria-hidden="true">arrow_forward</span>
            </button>
          </form>

          <div className="flex flex-col items-center justify-between gap-gutter-sm border-t border-border-subtle pt-gutter-md sm:flex-row">
            <p className="font-body text-body-sm text-on-surface-muted">
              New to Coastline Rentals?
              <Link to={`/register?redirect=${encodeURIComponent(returnPath)}`} className="ml-1 font-label text-label-md text-primary underline">
                Create Account
              </Link>
            </p>
            <Link to="/" className="font-label text-label-sm text-on-surface-muted hover:text-primary">Return to Homepage</Link>
          </div>
          <p className="font-body text-body-sm text-on-surface-muted">
            Demo accounts are stored in this browser only. Do not use a password you use elsewhere.
          </p>
        </section>
      </div>
    </AccountPageFrame>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serviceError, setServiceError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const returnPath = getReturnPath(searchParams);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServiceError('');
    const nextErrors: Record<string, string> = {};
    if (fullName.trim().length < 2) nextErrors.fullName = 'Enter your full name.';
    if (!isValidIndianMobile(mobile)) nextErrors.mobile = 'Enter a valid 10-digit Indian mobile number.';
    if (!isValidAccountIdentifier(email) || !email.includes('@')) nextErrors.email = 'Enter a valid email address.';
    if (password.length < 8) nextErrors.password = 'Password must be at least 8 characters.';
    if (confirmPassword !== password) nextErrors.confirmPassword = 'Passwords do not match.';
    if (!termsAccepted) nextErrors.terms = 'Accept the terms and conditions to create an account.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await registerDemoAccount({
        fullName,
        mobile: `+91 ${normalizeIndianMobile(mobile)}`,
        email,
        password,
      });
      navigate(returnPath, { replace: true });
    } catch (error) {
      setServiceError(error instanceof Error ? error.message : 'Account creation failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function clearFieldError(field: string) {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  return (
    <AccountPageFrame>
      <div className="mx-auto max-w-2xl px-page-mobile md:px-gutter-xl lg:px-page-desktop">
        <section className="flex flex-col gap-gutter-lg rounded-md border border-border-subtle bg-surface-card p-gutter-lg md:p-gutter-xl">
          <div className="flex items-center gap-gutter-sm border-b border-border-subtle pb-gutter-md">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-primary text-on-primary">
              <span className="material-symbols-outlined text-lg" aria-hidden="true">directions_car</span>
            </span>
            <span className="font-headline text-headline-sm text-on-surface">Coastline Rentals</span>
          </div>

          <div>
            <h1 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">Create Account</h1>
            <p className="mt-1 font-body text-body-md text-on-surface-muted">
              Set up your account to submit and track two-wheeler or four-wheeler bookings in Malvan.
            </p>
          </div>

          {serviceError && <ErrorBanner message={serviceError} />}

          <form noValidate onSubmit={handleSubmit} className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
            <div className="md:col-span-2">
              <FormLabel htmlFor="register-name">Full Name <span className="text-error">*</span></FormLabel>
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(event) => { setFullName(event.target.value); clearFieldError('fullName'); }}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? 'register-name-error' : undefined}
                placeholder="e.g. Rahul Patil"
                className={inputClassName(Boolean(errors.fullName))}
              />
              {errors.fullName && <p id="register-name-error" className="mt-1 font-body text-body-sm text-error">{errors.fullName}</p>}
            </div>

            <div>
              <FormLabel htmlFor="register-mobile">Mobile Number <span className="text-error">*</span></FormLabel>
              <div className="flex items-center">
                <span className="flex h-11 items-center rounded-l border border-r-0 border-border-subtle bg-surface-secondary px-3 font-label text-label-md tabular-nums text-on-surface">+91</span>
                <input
                  id="register-mobile"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  value={mobile}
                  onChange={(event) => { setMobile(event.target.value); clearFieldError('mobile'); }}
                  aria-invalid={Boolean(errors.mobile)}
                  aria-describedby={errors.mobile ? 'register-mobile-error' : undefined}
                  placeholder="98234 56789"
                  className={`${inputClassName(Boolean(errors.mobile))} rounded-l-none`}
                />
              </div>
              {errors.mobile && <p id="register-mobile-error" className="mt-1 font-body text-body-sm text-error">{errors.mobile}</p>}
            </div>

            <div>
              <FormLabel htmlFor="register-email">Email Address <span className="text-error">*</span></FormLabel>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => { setEmail(event.target.value); clearFieldError('email'); }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'register-email-error' : undefined}
                placeholder="rahul@example.com"
                className={inputClassName(Boolean(errors.email))}
              />
              {errors.email && <p id="register-email-error" className="mt-1 font-body text-body-sm text-error">{errors.email}</p>}
            </div>

            <div>
              <FormLabel htmlFor="register-password">Password <span className="text-error">*</span></FormLabel>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => { setPassword(event.target.value); clearFieldError('password'); }}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'register-password-error' : undefined}
                  placeholder="Minimum 8 characters"
                  className={`${inputClassName(Boolean(errors.password))} pr-12`}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-2 top-1 inline-flex h-9 w-9 items-center justify-center rounded text-on-surface-muted hover:text-primary"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">{showPassword ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
              {errors.password && <p id="register-password-error" className="mt-1 font-body text-body-sm text-error">{errors.password}</p>}
            </div>

            <div>
              <FormLabel htmlFor="register-confirm-password">Confirm Password <span className="text-error">*</span></FormLabel>
              <div className="relative">
                <input
                  id="register-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => { setConfirmPassword(event.target.value); clearFieldError('confirmPassword'); }}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={errors.confirmPassword ? 'register-confirm-password-error' : undefined}
                  placeholder="Re-enter your password"
                  className={`${inputClassName(Boolean(errors.confirmPassword))} pr-12`}
                />
                <button
                  type="button"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowConfirmPassword((visible) => !visible)}
                  className="absolute right-2 top-1 inline-flex h-9 w-9 items-center justify-center rounded text-on-surface-muted hover:text-primary"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">{showConfirmPassword ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
              {errors.confirmPassword && <p id="register-confirm-password-error" className="mt-1 font-body text-body-sm text-error">{errors.confirmPassword}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="flex cursor-pointer items-start gap-3 rounded border border-border-subtle bg-surface p-gutter-md">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(event) => { setTermsAccepted(event.target.checked); clearFieldError('terms'); }}
                  aria-invalid={Boolean(errors.terms)}
                  aria-describedby={errors.terms ? 'register-terms-error' : undefined}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-subtle text-primary focus:ring-secondary"
                />
                <span className="font-body text-body-sm text-on-surface">
                  I accept Coastline Rentals&apos; <Link to="/terms" className="font-medium text-primary underline">Terms and Conditions</Link> and privacy policy.
                </span>
              </label>
              {errors.terms && <p id="register-terms-error" className="mt-1 font-body text-body-sm text-error">{errors.terms}</p>}
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded bg-primary font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70"
              >
                <span>{submitting ? 'Creating account…' : 'Create Account & Continue'}</span>
                <span className="material-symbols-outlined text-on-primary" aria-hidden="true">arrow_forward</span>
              </button>
            </div>
          </form>

          <div className="flex flex-col items-center justify-between gap-gutter-sm border-t border-border-subtle pt-gutter-md sm:flex-row">
            <p className="font-body text-body-sm text-on-surface-muted">
              Already have an account?
              <Link to={`/login?redirect=${encodeURIComponent(returnPath)}`} className="ml-1 font-label text-label-md text-primary underline">Login</Link>
            </p>
            <Link to="/" className="font-label text-label-sm text-on-surface-muted hover:text-primary">Return to Homepage</Link>
          </div>
          <p className="font-body text-body-sm text-on-surface-muted">
            This browser-only demo creates a local account; it is not connected to a rental backend.
          </p>
        </section>
      </div>
    </AccountPageFrame>
  );
}

export function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState('');
  const [serviceError, setServiceError] = useState('');
  const [requested, setRequested] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setServiceError('');
    setRequested(false);
    if (!isValidAccountIdentifier(identifier)) {
      setError('Enter a valid registered email address or 10-digit Indian mobile number.');
      return;
    }

    try {
      requestDemoPasswordRecovery(identifier.trim());
      setRequested(true);
    } catch (failure) {
      setServiceError(failure instanceof Error ? failure.message : 'The recovery request could not be checked.');
    }
  }

  return (
    <AccountPageFrame mainClassName="flex flex-1 items-center py-section-sm">
      <div className="mx-auto w-full max-w-lg px-page-mobile md:px-gutter-xl lg:px-page-desktop">
        <section className="flex flex-col gap-gutter-lg rounded-md border border-border-subtle bg-surface-card p-gutter-lg md:p-gutter-xl">
          <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-primary text-on-primary">
                <span className="material-symbols-outlined text-lg" aria-hidden="true">directions_car</span>
              </span>
              <span className="font-headline text-headline-sm text-on-surface">Coastline Rentals</span>
            </div>
            <span className="rounded-full border border-border-subtle bg-surface px-2.5 py-1 font-label text-label-sm text-secondary">Account Recovery</span>
          </div>

          <div>
            <h1 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">Forgot Password</h1>
            <p className="mt-1 font-body text-body-md text-on-surface-muted">
              Enter your registered email address or mobile number to request account recovery.
            </p>
          </div>

          {requested && (
            <div role="status" className="flex items-start gap-3 rounded border border-secondary bg-primary-tint p-gutter-md">
              <span className="material-symbols-outlined shrink-0 text-secondary" aria-hidden="true">mark_email_read</span>
              <div>
                <span className="block font-label text-label-md text-primary">Recovery Request Received</span>
                <p className="font-body text-body-sm text-on-surface-muted">
                  If an account exists for this contact, recovery instructions would be sent. This local demo does not send email or SMS.
                </p>
              </div>
            </div>
          )}
          {error && <ErrorBanner message={error} />}
          {serviceError && <ErrorBanner message={serviceError} />}

          <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <div>
              <FormLabel htmlFor="recovery-identifier">
                Registered Email or Mobile Number <span className="text-error">*</span>
              </FormLabel>
              <input
                id="recovery-identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(event) => { setIdentifier(event.target.value); setError(''); setRequested(false); }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'recovery-identifier-error' : undefined}
                placeholder="e.g. rahul@example.com or +91 98234 56789"
                className={inputClassName(Boolean(error))}
              />
              {error && <p id="recovery-identifier-error" className="mt-1 font-body text-body-sm text-error">{error}</p>}
            </div>
            <button type="submit" className="inline-flex h-12 w-full items-center justify-center gap-2 rounded bg-primary font-label text-label-lg text-on-primary transition-colors hover:bg-primary-hover">
              <span className="material-symbols-outlined text-on-primary" aria-hidden="true">send</span>
              Send Recovery Request
            </button>
          </form>

          <div className="flex flex-col gap-1 rounded border border-border-subtle bg-surface p-gutter-md font-body text-body-sm text-on-surface-muted">
            <span className="font-label text-label-sm uppercase text-on-surface">Need Help?</span>
            <p>
              If you no longer have access to your registered email or phone, call our Malvan desk at{' '}
              <a href="tel:+919823456789" className="font-medium tabular-nums text-on-surface">+91 98234 56789</a>.
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-gutter-sm">
            <Link to="/login" className="inline-flex items-center gap-1.5 font-label text-label-md text-primary underline">
              <span className="material-symbols-outlined text-base" aria-hidden="true">arrow_back</span>
              Back to Login
            </Link>
            <Link to="/" className="font-label text-label-sm text-on-surface-muted hover:text-primary">Return to Homepage</Link>
          </div>
        </section>
      </div>
    </AccountPageFrame>
  );
}

type BookingPeriod = 'upcoming' | 'ongoing' | 'previous';
type BookingFilter = 'all' | BookingPeriod;

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getBookingPeriod(booking: RentalBooking, today: string): BookingPeriod {
  if (booking.returnDate < today) return 'previous';
  if (booking.pickupDate <= today) return 'ongoing';
  return 'upcoming';
}

function getInitials(fullName: string) {
  return fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'CR';
}

function formatCreatedAt(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

const bookingFilterLabels: Record<BookingFilter, string> = {
  all: 'All Bookings',
  upcoming: 'Upcoming',
  ongoing: 'Ongoing',
  previous: 'Previous',
};

export function MyBookingsPage() {
  const [account, setAccount] = useState<DemoAccount | null>(null);
  const [bookings, setBookings] = useState<RentalBooking[]>([]);
  const [filter, setFilter] = useState<BookingFilter>('all');
  const [loading, setLoading] = useState(true);
  const [serviceError, setServiceError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const currentAccount = getCurrentDemoAccount();
      setAccount(currentAccount);
      if (currentAccount) {
        setBookings(getBookingsForCustomer(currentAccount.email, currentAccount.mobile));
      }
    } catch (error) {
      setServiceError(error instanceof Error ? error.message : 'Saved account or booking data could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  const categorizedBookings = useMemo(() => {
    const today = localDateKey(new Date());
    return {
      upcoming: bookings.filter((booking) => getBookingPeriod(booking, today) === 'upcoming'),
      ongoing: bookings.filter((booking) => getBookingPeriod(booking, today) === 'ongoing'),
      previous: bookings.filter((booking) => getBookingPeriod(booking, today) === 'previous'),
    };
  }, [bookings]);

  const visibleBookings = filter === 'all' ? bookings : categorizedBookings[filter];

  function handleSignOut() {
    try {
      signOutDemoAccount();
      navigate('/login', { replace: true });
    } catch (error) {
      setServiceError(error instanceof Error ? error.message : 'Could not sign out. Please try again.');
    }
  }

  if (loading) {
    return (
      <AccountPageFrame>
        <div className="mx-auto max-w-5xl px-page-mobile py-gutter-xl text-center font-body text-body-md text-on-surface-muted">
          Loading your account…
        </div>
      </AccountPageFrame>
    );
  }

  if (!account && !serviceError) {
    return <Navigate to="/login?redirect=%2Fmy-bookings" replace />;
  }

  return (
    <AccountPageFrame mainClassName="flex-1 py-section-sm">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-gutter-xl px-page-mobile md:px-gutter-xl lg:px-page-desktop">
        {serviceError && <ErrorBanner message={serviceError} />}

        {account && (
          <>
            <section className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-12 lg:gap-gutter-xl">
              <div className="flex flex-col justify-between gap-gutter-lg rounded-md border border-border-subtle bg-surface-card p-gutter-lg md:p-gutter-xl lg:col-span-8">
                <div className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-center">
                  <div>
                    <span className="font-label text-label-sm uppercase tracking-wider text-secondary">Customer Dashboard</span>
                    <h1 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
                      Welcome back, {account.fullName}
                    </h1>
                    <p className="mt-1 font-body text-body-md text-on-surface-muted">
                      Manage your upcoming vehicle reservations, active trips, and past rental history.
                    </p>
                  </div>
                  <Link to="/explore" className="inline-flex shrink-0 items-center justify-center gap-2 rounded bg-primary px-4 py-2.5 font-label text-label-md text-on-primary hover:bg-primary-hover">
                    <span className="material-symbols-outlined text-base" aria-hidden="true">add</span>
                    New Booking
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-gutter-sm border-t border-border-subtle pt-gutter-md sm:gap-gutter-md">
                  {(['upcoming', 'ongoing', 'previous'] as const).map((period) => (
                    <div key={period} className="rounded border border-border-subtle bg-surface p-gutter-sm sm:p-gutter-md">
                      <span className="block font-label text-label-sm uppercase text-on-surface-muted">{bookingFilterLabels[period]}</span>
                      <span className="font-headline text-headline-md tabular-nums text-primary">{categorizedBookings[period].length}</span>
                    </div>
                  ))}
                </div>
              </div>

              <aside className="flex flex-col justify-between gap-gutter-md rounded-md border border-border-subtle bg-surface-card p-gutter-lg md:p-gutter-xl lg:col-span-4">
                <div className="flex items-center gap-gutter-md border-b border-border-subtle pb-gutter-md">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary font-headline text-headline-sm text-on-primary">
                    {getInitials(account.fullName)}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate font-headline text-headline-sm text-on-surface">{account.fullName}</h2>
                    <span className="inline-flex items-center gap-1 font-label text-label-sm text-secondary">
                      <span className="material-symbols-outlined text-sm" aria-hidden="true">verified</span>
                      Demo Customer
                    </span>
                  </div>
                </div>
                <dl className="flex flex-col gap-2 font-body text-body-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-on-surface-muted">Mobile</dt>
                    <dd className="text-right tabular-nums text-on-surface">{account.mobile}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-on-surface-muted">Email</dt>
                    <dd className="break-all text-right text-on-surface">{account.email}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-on-surface-muted">Preferred Hub</dt>
                    <dd className="text-right text-on-surface">Malvan Rental Desk</dd>
                  </div>
                </dl>
                <div className="flex gap-2 border-t border-border-subtle pt-gutter-md">
                  <a href="#my-bookings" className="flex-1 rounded border border-border-subtle bg-surface py-2 text-center font-label text-label-sm text-on-surface">
                    My Bookings
                  </a>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex-1 rounded border border-border-subtle bg-surface py-2 text-center font-label text-label-sm text-on-surface-muted hover:text-error"
                  >
                    Sign Out
                  </button>
                </div>
              </aside>
            </section>

            <section id="my-bookings" className="flex flex-col gap-gutter-lg">
              <div className="flex flex-wrap items-end justify-between gap-gutter-md">
                <div>
                  <span className="font-label text-label-sm uppercase tracking-wider text-secondary">Reservation History</span>
                  <h2 className="font-headline text-headline-md text-on-surface">Your Bookings</h2>
                </div>
                <nav aria-label="Filter bookings" className="flex flex-wrap gap-2" role="tablist">
                  {(['all', 'upcoming', 'ongoing', 'previous'] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="tab"
                      aria-selected={filter === option}
                      onClick={() => setFilter(option)}
                      className={`rounded border px-3 py-2 font-label text-label-sm sm:px-4 sm:text-label-md ${
                        filter === option
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-border-subtle bg-surface-card text-on-surface hover:border-secondary'
                      }`}
                    >
                      {bookingFilterLabels[option]} ({option === 'all' ? bookings.length : categorizedBookings[option].length})
                    </button>
                  ))}
                </nav>
              </div>

              {visibleBookings.length > 0 ? (
                <div className="flex flex-col gap-gutter-lg">
                  {visibleBookings.map((booking) => (
                    <article key={booking.reference} className="flex flex-col gap-gutter-md">
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border-subtle bg-surface-card px-gutter-lg py-gutter-md">
                        <div>
                          <span className="font-label text-label-sm uppercase text-secondary">Booking Reference</span>
                          <h3 className="font-headline text-headline-sm tabular-nums text-primary">{booking.reference}</h3>
                          <p className="font-body text-body-sm text-on-surface-muted">Requested {formatCreatedAt(booking.createdAt)}</p>
                        </div>
                        <Link
                          to={`/track?ref=${encodeURIComponent(booking.reference)}`}
                          className="inline-flex items-center gap-2 rounded border border-border-subtle bg-surface px-4 py-2.5 font-label text-label-md text-on-surface hover:border-secondary"
                        >
                          <span className="material-symbols-outlined text-base" aria-hidden="true">location_searching</span>
                          Track Booking
                        </Link>
                      </div>
                      <BookingSummaryCard booking={booking} />
                    </article>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-gutter-md rounded-md border border-border-subtle bg-surface-card px-gutter-lg py-section-sm text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-secondary text-on-surface-muted">
                    <span className="material-symbols-outlined text-3xl" aria-hidden="true">event_busy</span>
                  </span>
                  <h3 className="font-headline text-headline-sm text-on-surface">
                    {filter === 'all' ? 'No bookings yet' : `No ${bookingFilterLabels[filter].toLowerCase()} bookings`}
                  </h3>
                  <p className="max-w-md font-body text-body-md text-on-surface-muted">
                    {filter === 'all'
                      ? 'Your Coastline Rentals reservations will appear here after you submit a booking.'
                      : 'There are no reservations in this category right now.'}
                  </p>
                  {filter === 'all' && (
                    <Link to="/explore" className="rounded bg-primary px-5 py-2.5 font-label text-label-md text-on-primary hover:bg-primary-hover">
                      Explore Vehicles
                    </Link>
                  )}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </AccountPageFrame>
  );
}
