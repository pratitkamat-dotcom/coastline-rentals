import type { Vehicle } from '../data/vehicles';

export interface BookingVehicle {
  slug: string;
  name: string;
  category: Vehicle['category'];
  group: Vehicle['group'];
  image: string;
  imageAlt: string;
}

export interface BookingPrice {
  dailyRate: number;
  rentalDays: number;
  subtotal: number;
  deposit: number;
  total: number;
}

export interface BookingDraft {
  customer: {
    name: string;
    mobile: string;
    email: string;
    specialRequests: string;
  };
  vehicle: BookingVehicle;
  pickupLocation: string;
  pickupDate: string;
  returnDate: string;
  price: BookingPrice;
  termsAccepted: true;
}

export interface RentalBooking extends BookingDraft {
  reference: string;
  createdAt: string;
  status: 'pending';
}

const STORAGE_KEY = 'coastline-rentals.bookings.v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isRentalBooking(value: unknown): value is RentalBooking {
  if (!isRecord(value) || !isRecord(value.customer) || !isRecord(value.vehicle) || !isRecord(value.price)) {
    return false;
  }

  return (
    typeof value.reference === 'string' &&
    typeof value.createdAt === 'string' &&
    value.status === 'pending' &&
    typeof value.customer.name === 'string' &&
    typeof value.customer.mobile === 'string' &&
    typeof value.customer.email === 'string' &&
    typeof value.customer.specialRequests === 'string' &&
    typeof value.vehicle.slug === 'string' &&
    typeof value.vehicle.name === 'string' &&
    typeof value.vehicle.category === 'string' &&
    (value.vehicle.group === '2W' || value.vehicle.group === '4W') &&
    typeof value.vehicle.image === 'string' &&
    typeof value.vehicle.imageAlt === 'string' &&
    typeof value.pickupLocation === 'string' &&
    typeof value.pickupDate === 'string' &&
    typeof value.returnDate === 'string' &&
    typeof value.price.dailyRate === 'number' &&
    typeof value.price.rentalDays === 'number' &&
    typeof value.price.subtotal === 'number' &&
    typeof value.price.deposit === 'number' &&
    typeof value.price.total === 'number' &&
    value.termsAccepted === true
  );
}

function readBookings(): RentalBooking[] {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];

  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(isRentalBooking)) {
    throw new Error('Saved booking data is invalid. Clear the Coastline Rentals booking data and try again.');
  }
  return parsed;
}

function nextReference(bookings: RentalBooking[]) {
  const year = new Date().getFullYear();
  const prefix = `CR-${year}-`;
  const largestSequence = bookings.reduce((largest, booking) => {
    if (!booking.reference.startsWith(prefix)) return largest;
    const sequence = Number(booking.reference.slice(prefix.length));
    return Number.isInteger(sequence) ? Math.max(largest, sequence) : largest;
  }, 0);

  return `${prefix}${String(largestSequence + 1).padStart(5, '0')}`;
}

export function normalizeIndianMobile(value: string) {
  const digits = value.replace(/\D/g, '');
  return digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
}

export function isValidIndianMobile(value: string) {
  if (!/^\+?[\d\s()-]+$/.test(value.trim())) return false;
  return /^[6-9]\d{9}$/.test(normalizeIndianMobile(value));
}

export function saveBooking(draft: BookingDraft): RentalBooking {
  const bookings = readBookings();
  const booking: RentalBooking = {
    ...draft,
    reference: nextReference(bookings),
    createdAt: new Date().toISOString(),
    status: 'pending',
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...bookings, booking]));
  return booking;
}

export function getBookingByReference(reference: string): RentalBooking | null {
  const normalizedReference = reference.trim().toUpperCase();
  return readBookings().find((booking) => booking.reference.toUpperCase() === normalizedReference) ?? null;
}

export function getBookingByReferenceAndMobile(reference: string, mobile: string): RentalBooking | null {
  if (!isValidIndianMobile(mobile)) return null;
  const normalizedReference = reference.trim().toUpperCase();
  const normalizedMobile = normalizeIndianMobile(mobile);
  return (
    readBookings().find(
      (booking) =>
        booking.reference.toUpperCase() === normalizedReference &&
        normalizeIndianMobile(booking.customer.mobile) === normalizedMobile,
    ) ?? null
  );
}

export function getBookingsForCustomer(email: string, mobile: string): RentalBooking[] {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedMobile = normalizeIndianMobile(mobile);

  return readBookings()
    .filter(
      (booking) =>
        (normalizedEmail && booking.customer.email.trim().toLowerCase() === normalizedEmail) ||
        (normalizedMobile && normalizeIndianMobile(booking.customer.mobile) === normalizedMobile),
    )
    .sort((first, second) => second.createdAt.localeCompare(first.createdAt));
}

export function getVehicleBookingSnapshot(vehicle: Vehicle): BookingVehicle {
  return {
    slug: vehicle.slug,
    name: vehicle.name,
    category: vehicle.category,
    group: vehicle.group,
    image: vehicle.image,
    imageAlt: vehicle.imageAlt,
  };
}
