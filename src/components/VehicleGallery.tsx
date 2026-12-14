import { useState } from 'react';
import type { Vehicle, VehicleImage } from '../data/vehicles';

interface VehicleGalleryProps {
  vehicle: Vehicle;
}

export default function VehicleGallery({ vehicle }: VehicleGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedPhotos, setFailedPhotos] = useState<number[]>([]);
  const photos: VehicleImage[] = vehicle.gallery ?? [
    { src: vehicle.image, alt: vehicle.imageAlt, label: 'Vehicle' },
  ];
  const activePhoto = photos[activeIndex];

  function markPhotoFailed(index: number) {
    setFailedPhotos((current) => (current.includes(index) ? current : [...current, index]));
  }

  function movePhoto(direction: number) {
    setActiveIndex((index) => (index + direction + photos.length) % photos.length);
  }

  function getPhotoSource(photo: VehicleImage, index: number) {
    return failedPhotos.includes(index) ? vehicle.image : photo.src;
  }

  return (
    <section aria-label={`${vehicle.name} photo gallery`} className="flex flex-col gap-gutter-sm">
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md border border-border-subtle bg-surface-card p-gutter-md md:p-gutter-xl">
        <img
          src={getPhotoSource(activePhoto, activeIndex)}
          alt={activePhoto.alt}
          onError={() => markPhotoFailed(activeIndex)}
          className="h-full w-full object-contain"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-3 py-1.5">
          <span className={`h-2 w-2 rounded-full ${vehicle.available ? 'bg-success' : 'bg-tertiary'}`} />
          <span className="font-label text-label-sm text-on-surface">
            {vehicle.available ? 'Available' : vehicle.badge ?? 'Booked'}
          </span>
        </span>
        <span className="absolute right-3 top-3 rounded-full border border-border-subtle bg-surface px-3 py-1.5 font-label text-label-sm tabular-nums text-on-surface">
          {activeIndex + 1} / {photos.length}
        </span>
        {photos.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous vehicle photo"
              onClick={() => movePhoto(-1)}
              className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border-subtle bg-surface/95 text-on-surface shadow-sm hover:border-secondary"
            >
              <span className="material-symbols-outlined" aria-hidden="true">chevron_left</span>
            </button>
            <button
              type="button"
              aria-label="Next vehicle photo"
              onClick={() => movePhoto(1)}
              className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border-subtle bg-surface/95 text-on-surface shadow-sm hover:border-secondary"
            >
              <span className="material-symbols-outlined" aria-hidden="true">chevron_right</span>
            </button>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="grid grid-cols-4 gap-gutter-sm">
          {photos.map((photo, index) => (
            <button
              key={photo.label}
              type="button"
              aria-label={`Show ${photo.label.toLowerCase()} photo`}
              aria-pressed={activeIndex === index}
              onClick={() => setActiveIndex(index)}
              className={`flex aspect-[4/3] items-center justify-center overflow-hidden rounded border bg-surface-card p-2 transition-colors ${
                activeIndex === index
                  ? 'border-2 border-primary'
                  : 'border-border-subtle hover:border-secondary'
              }`}
            >
              <img
                src={getPhotoSource(photo, index)}
                alt=""
                aria-hidden="true"
                onError={() => markPhotoFailed(index)}
                loading="lazy"
                className="h-full w-full object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
