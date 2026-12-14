import {
  FUEL_TYPES,
  VEHICLE_CATEGORIES,
  type FuelType,
  type VehicleCategory,
} from '../data/vehicles';

export type CategoryFilter = VehicleCategory | 'all';
export type TransmissionFilter = 'all' | 'Automatic' | 'Manual';

interface VehicleFiltersProps {
  mode: 'desktop' | 'mobile';
  category: CategoryFilter;
  categoryCounts: Record<CategoryFilter, number>;
  maxPrice: number;
  transmission: TransmissionFilter;
  fuels: FuelType[];
  availableOnly: boolean;
  onCategoryChange: (category: CategoryFilter) => void;
  onMaxPriceChange: (price: number) => void;
  onTransmissionChange: (transmission: TransmissionFilter) => void;
  onFuelToggle: (fuel: FuelType) => void;
  onAvailableChange: (available: boolean) => void;
  onReset: () => void;
}

const priceFormat = new Intl.NumberFormat('en-IN');

export default function VehicleFilters({
  mode,
  category,
  categoryCounts,
  maxPrice,
  transmission,
  fuels,
  availableOnly,
  onCategoryChange,
  onMaxPriceChange,
  onTransmissionChange,
  onFuelToggle,
  onAvailableChange,
  onReset,
}: VehicleFiltersProps) {
  const isDesktop = mode === 'desktop';
  const categories: { value: CategoryFilter; label: string }[] = [
    { value: 'all', label: 'All Vehicles' },
    ...VEHICLE_CATEGORIES.map((value) => ({ value, label: value })),
  ];

  return (
    <div className="flex flex-col gap-gutter-lg">
      {isDesktop && (
        <div className="flex items-center justify-between border-b border-border-subtle pb-gutter-md">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary" aria-hidden="true">
              tune
            </span>
            <h2 className="font-headline text-headline-sm text-on-surface">Filters</h2>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="font-label text-label-md text-secondary transition-colors hover:text-primary"
          >
            Reset All
          </button>
        </div>
      )}

      {isDesktop && (
        <fieldset className="flex flex-col gap-gutter-sm">
          <legend className="mb-gutter-sm font-label text-label-sm uppercase text-on-surface-muted">
            Vehicle Category
          </legend>
          <div className="flex flex-col gap-2">
            {categories.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-center justify-between gap-2 py-1"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="desktop-vehicle-category"
                    value={option.value}
                    checked={category === option.value}
                    onChange={() => onCategoryChange(option.value)}
                    className="border-border-subtle text-primary focus:ring-secondary"
                  />
                  <span className="font-body text-body-md text-on-surface">{option.label}</span>
                </span>
                <span className="font-label text-label-sm tabular-nums text-on-surface-muted">
                  {categoryCounts[option.value]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={`${mode}-price-range`} className="font-label text-label-sm uppercase text-on-surface-muted">
            Max Daily Price
          </label>
          <span className="font-label text-label-md tabular-nums text-primary">
            Up to ₹{priceFormat.format(maxPrice)}
          </span>
        </div>
        <input
          id={`${mode}-price-range`}
          type="range"
          min="500"
          max="3000"
          step="100"
          value={maxPrice}
          onChange={(event) => onMaxPriceChange(Number(event.target.value))}
          className="w-full cursor-pointer accent-primary"
        />
        <div className="flex justify-between font-label text-label-sm tabular-nums text-on-surface-muted">
          <span>₹500</span>
          <span>₹1,500</span>
          <span>₹3,000</span>
        </div>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 font-label text-label-sm uppercase text-on-surface-muted">Transmission</legend>
        <div className="grid grid-cols-3 gap-2">
          {(['all', 'Automatic', 'Manual'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={transmission === value}
              onClick={() => onTransmissionChange(value)}
              className={`rounded border px-2 py-2 font-label text-label-sm transition-colors ${
                transmission === value
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-border-subtle bg-surface text-on-surface hover:border-secondary'
              }`}
            >
              {value === 'all' ? 'All' : value}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 font-label text-label-sm uppercase text-on-surface-muted">Fuel Type</legend>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {FUEL_TYPES.map((fuel) => (
            <label key={fuel} className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={fuels.includes(fuel)}
                onChange={() => onFuelToggle(fuel)}
                className="rounded border-border-subtle text-primary focus:ring-secondary"
              />
              <span className="font-body text-body-sm text-on-surface">{fuel}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-border-subtle py-2">
        <span className="font-label text-label-md text-on-surface">Available Now Only</span>
        <input
          type="checkbox"
          checked={availableOnly}
          onChange={(event) => onAvailableChange(event.target.checked)}
          className="h-5 w-5 cursor-pointer rounded border-border-subtle text-primary focus:ring-secondary"
        />
      </label>

      {!isDesktop && (
        <button
          type="button"
          onClick={onReset}
          className="w-full rounded border border-border-subtle bg-surface py-3 font-label text-label-md text-on-surface"
        >
          Reset
        </button>
      )}
    </div>
  );
}
