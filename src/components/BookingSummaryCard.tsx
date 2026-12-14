import type { RentalBooking } from '../services/bookingService';

const currency = new Intl.NumberFormat('en-IN');

function formatPrice(value: number) {
  return `₹${currency.format(value)}`;
}

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function BookingSummaryCard({ booking }: { booking: RentalBooking }) {
  return (
    <article className="overflow-hidden rounded-md border border-border-subtle bg-surface-card">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle px-gutter-lg py-gutter-md md:px-gutter-xl">
        <div>
          <span className="font-label text-label-sm uppercase text-secondary">Request Summary</span>
          <h2 className="font-headline text-headline-md text-on-surface">Booking Details</h2>
        </div>
        <span className="rounded bg-tertiary px-3 py-1.5 font-label text-label-sm text-on-tertiary">
          Pending Approval
        </span>
      </header>

      <div className="grid grid-cols-1 items-start gap-gutter-lg p-gutter-lg md:grid-cols-12 md:gap-gutter-xl md:p-gutter-xl">
        <div className="flex flex-col gap-gutter-md md:col-span-5">
          <div className="flex aspect-[4/3] items-center justify-center rounded border border-border-subtle bg-surface p-gutter-md">
            <img src={booking.vehicle.image} alt={booking.vehicle.imageAlt} className="h-full w-full object-contain" />
          </div>
          <div>
            <span className="font-label text-label-sm uppercase text-secondary">
              {booking.vehicle.category} • {booking.vehicle.group}
            </span>
            <h3 className="font-headline text-headline-sm text-on-surface">{booking.vehicle.name}</h3>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-md md:col-span-7">
          <dl className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
            <div className="rounded border border-border-subtle bg-surface p-gutter-md">
              <dt className="font-label text-label-sm text-on-surface-muted">Customer Name</dt>
              <dd className="break-words font-label text-label-md text-on-surface">{booking.customer.name}</dd>
            </div>
            <div className="rounded border border-border-subtle bg-surface p-gutter-md">
              <dt className="font-label text-label-sm text-on-surface-muted">Mobile Number</dt>
              <dd className="font-label text-label-md tabular-nums text-on-surface">{booking.customer.mobile}</dd>
            </div>
            <div className="rounded border border-border-subtle bg-surface p-gutter-md sm:col-span-2">
              <dt className="font-label text-label-sm text-on-surface-muted">Pickup Location</dt>
              <dd className="font-label text-label-md text-on-surface">{booking.pickupLocation}</dd>
            </div>
            <div className="rounded border border-border-subtle bg-surface p-gutter-md">
              <dt className="font-label text-label-sm text-on-surface-muted">Pickup Date</dt>
              <dd className="font-label text-label-md tabular-nums text-on-surface">{formatDate(booking.pickupDate)}</dd>
            </div>
            <div className="rounded border border-border-subtle bg-surface p-gutter-md">
              <dt className="font-label text-label-sm text-on-surface-muted">Return Date</dt>
              <dd className="font-label text-label-md tabular-nums text-on-surface">{formatDate(booking.returnDate)}</dd>
            </div>
            <div className="rounded border border-border-subtle bg-surface p-gutter-md">
              <dt className="font-label text-label-sm text-on-surface-muted">Duration</dt>
              <dd className="font-label text-label-md tabular-nums text-primary">
                {booking.price.rentalDays} {booking.price.rentalDays === 1 ? 'Day' : 'Days'}
              </dd>
            </div>
            {booking.customer.email && (
              <div className="rounded border border-border-subtle bg-surface p-gutter-md">
                <dt className="font-label text-label-sm text-on-surface-muted">Email Address</dt>
                <dd className="break-all font-label text-label-md text-on-surface">{booking.customer.email}</dd>
              </div>
            )}
          </dl>

          <div className="flex flex-col gap-2 border-t border-border-subtle pt-gutter-md">
            <div className="flex justify-between gap-3 font-body text-body-sm sm:text-body-md">
              <span className="text-on-surface-muted">Daily Rental Price</span>
              <span className="tabular-nums text-on-surface">{formatPrice(booking.price.dailyRate)}</span>
            </div>
            <div className="flex justify-between gap-3 font-body text-body-sm sm:text-body-md">
              <span className="text-on-surface-muted">Rental Subtotal</span>
              <span className="tabular-nums text-on-surface">{formatPrice(booking.price.subtotal)}</span>
            </div>
            <div className="flex justify-between gap-3 font-body text-body-sm sm:text-body-md">
              <span className="text-on-surface-muted">Security Deposit (Refundable)</span>
              <span className="tabular-nums text-on-surface">{formatPrice(booking.price.deposit)}</span>
            </div>
            <div className="flex justify-between gap-3 border-t border-border-subtle pt-2">
              <span className="font-headline text-headline-sm text-on-surface">Estimated Total</span>
              <span className="font-headline text-headline-md tabular-nums text-primary">
                {formatPrice(booking.price.total)}
              </span>
            </div>
          </div>

          {booking.customer.specialRequests && (
            <div className="rounded border border-border-subtle bg-surface p-gutter-md">
              <h4 className="font-label text-label-sm text-on-surface-muted">Special Requests</h4>
              <p className="whitespace-pre-wrap font-body text-body-sm text-on-surface">
                {booking.customer.specialRequests}
              </p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
