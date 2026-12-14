import { Link } from 'react-router-dom';
import type { Vehicle } from '../data/vehicles';

const formatPrice = new Intl.NumberFormat('en-IN');

interface VehicleCardProps {
  vehicle: Vehicle;
  bookingSearch?: string;
}

export default function VehicleCard({ vehicle, bookingSearch = '' }: VehicleCardProps) {
  const detailsUrl = `/vehicles/${vehicle.slug}${bookingSearch ? `?${bookingSearch}` : ''}`;
  const specs =
    vehicle.group === '2W'
      ? [
          ['Engine', vehicle.engine ?? '—'],
          ['Gearbox', vehicle.transmission],
          ['Fuel', vehicle.fuel],
        ]
      : [
          ['Fuel', vehicle.fuel],
          ['Gear', vehicle.transmission === 'Automatic' ? 'Auto' : 'Manual'],
          ['Seats', vehicle.seats ?? '—'],
        ];

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-md border border-border-subtle bg-surface-card shadow-[0_4px_16px_rgba(23,59,69,0.04)] transition-colors hover:border-secondary">
      <Link
        to={detailsUrl}
        aria-label={`View ${vehicle.name} details`}
        className="relative flex aspect-[4/3] items-center justify-center border-b border-border-subtle bg-surface-card p-gutter-md"
      >
        <img
          src={vehicle.image}
          alt={vehicle.imageAlt}
          loading="lazy"
          className="h-full w-full object-contain"
        />
        <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-2.5 py-1">
          <span className={`h-2 w-2 rounded-full ${vehicle.available ? 'bg-success' : 'bg-tertiary'}`} />
          <span className="font-label text-label-sm text-on-surface">
            {vehicle.available ? 'Available' : vehicle.badge ?? 'Booked'}
          </span>
        </span>
        {vehicle.badge === 'Zero Emission' && (
          <span className="absolute left-3 top-3 rounded-full border border-border-subtle bg-primary-tint px-2.5 py-1 font-label text-label-sm text-primary">
            {vehicle.badge}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-gutter-sm p-gutter-md md:p-gutter-lg">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="font-label text-label-sm uppercase text-secondary">
              {vehicle.category} • {vehicle.group}
            </span>
            <h2 className="font-headline text-headline-sm text-on-surface">{vehicle.name}</h2>
          </div>
          <div className="flex shrink-0 items-baseline gap-1">
            <span className="font-headline text-headline-md tabular-nums text-primary">
              ₹{formatPrice.format(vehicle.price)}
            </span>
            <span className="font-label text-label-sm text-on-surface-muted">/day</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-2">
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-label-md text-primary" aria-hidden="true">
              location_on
            </span>
            <span className="font-body text-body-sm text-on-surface-muted">{vehicle.locationLabel}</span>
          </div>
          <span className="font-label text-label-sm text-on-surface-muted">{vehicle.climate ?? ''}</span>
        </div>

        <div className="grid grid-cols-3 gap-2 border-t border-border-subtle pt-2">
          {specs.map(([label, value]) => (
            <div key={label} className="flex min-w-0 flex-col">
              <span className="font-label text-label-sm text-on-surface-muted">{label}</span>
              <span className="truncate font-label text-label-md text-on-surface">{value}</span>
            </div>
          ))}
        </div>

        <Link
          to={detailsUrl}
          className="mt-1 inline-flex w-full items-center justify-center whitespace-nowrap rounded bg-primary py-3 font-label text-label-md text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}
