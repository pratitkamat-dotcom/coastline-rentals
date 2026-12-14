export const VEHICLE_CATEGORIES = [
  'Scooters',
  'Bikes',
  'Electric Cars',
  'SUVs',
  'Normal Cars',
] as const;

export type VehicleCategory = (typeof VEHICLE_CATEGORIES)[number];
export type FuelType = 'Petrol' | 'Electric' | 'Diesel';
export type TransmissionType = 'Automatic' | 'Manual';

export interface VehicleImage {
  src: string;
  alt: string;
  label: string;
}

export interface Vehicle {
  slug: string;
  name: string;
  category: VehicleCategory;
  group: '2W' | '4W';
  price: number;
  deposit: number;
  fuel: FuelType;
  transmission: TransmissionType;
  engine?: string;
  seats?: string;
  climate?: string;
  luggage?: string;
  pickupLocation: string;
  locationLabel: string;
  available: boolean;
  badge?: string;
  description: string;
  image: string;
  imageAlt: string;
  gallery?: VehicleImage[];
}

export const PICKUP_LOCATIONS = [
  'Malvan Jetty Hub',
  'Tarkarli Beach Road',
  'Chivla Beach Desk',
  'Kudal Railway Station',
] as const;

export const FUEL_TYPES: FuelType[] = ['Petrol', 'Electric', 'Diesel'];

export const VEHICLES: Vehicle[] = [
  {
    slug: 'honda-activa-6g',
    name: 'Honda Activa 6G',
    category: 'Scooters',
    group: '2W',
    price: 500,
    deposit: 1500,
    fuel: 'Petrol',
    transmission: 'Automatic',
    engine: '109cc',
    seats: '2',
    pickupLocation: 'Malvan Jetty Hub',
    locationLabel: 'Malvan Jetty',
    available: true,
    description:
      'Lightweight, nimble, and effortless to park around Malvan Jetty and narrow coastal lanes. Ideal for quick beach runs and local errands.',
    image: '/images/tvs-jupiter.png',
    imageAlt: 'Scooter available for rent in Malvan',
  },
  {
    slug: 'tvs-jupiter',
    name: 'TVS Jupiter',
    category: 'Scooters',
    group: '2W',
    price: 550,
    deposit: 1500,
    fuel: 'Petrol',
    transmission: 'Automatic',
    engine: '113cc',
    seats: '2',
    pickupLocation: 'Tarkarli Beach Road',
    locationLabel: 'Tarkarli Hub',
    available: true,
    description:
      'A comfortable, practical scooter for easy trips between Malvan beaches, local markets, and nearby coastal sights.',
    image: '/images/tvs-jupiter.png',
    imageAlt: 'TVS Jupiter scooter',
  },
  {
    slug: 'royal-enfield-classic-350',
    name: 'Royal Enfield Classic 350',
    category: 'Bikes',
    group: '2W',
    price: 1200,
    deposit: 2000,
    fuel: 'Petrol',
    transmission: 'Manual',
    engine: '349cc',
    seats: '2',
    pickupLocation: 'Malvan Jetty Hub',
    locationLabel: 'Malvan Jetty',
    available: true,
    description:
      'Built for relaxed coastal cruising along the Malvan–Tarkarli–Devbagh stretch, the Royal Enfield Classic 350 delivers smooth low-end torque, upright ergonomics, and dual-channel ABS stability for solo riders or couples.',
    image: '/images/royal-enfield-classic-350.png',
    imageAlt: 'Royal Enfield Classic 350 motorcycle',
    gallery: [
      {
        src: '/images/royal-enfield-classic-350.png',
        alt: 'Royal Enfield Classic 350 studio view',
        label: 'Studio',
      },
    ],
  },
  {
    slug: 'bajaj-pulsar-150',
    name: 'Bajaj Pulsar 150',
    category: 'Bikes',
    group: '2W',
    price: 800,
    deposit: 2000,
    fuel: 'Petrol',
    transmission: 'Manual',
    engine: '149cc',
    seats: '2',
    pickupLocation: 'Chivla Beach Desk',
    locationLabel: 'Chivla Desk',
    available: true,
    description:
      'A confident, easy-to-handle motorcycle for scenic coastal rides and day trips around Malvan and Tarkarli.',
    image: '/images/royal-enfield-classic-350.png',
    imageAlt: 'Motorcycle available for rent in Malvan',
  },
  {
    slug: 'tata-nexon-ev',
    name: 'Tata Nexon EV',
    category: 'Electric Cars',
    group: '4W',
    price: 2500,
    deposit: 5000,
    fuel: 'Electric',
    transmission: 'Automatic',
    seats: '5',
    climate: 'Climate AC',
    luggage: '350L Boot',
    pickupLocation: 'Malvan Jetty Hub',
    locationLabel: 'Malvan Jetty',
    available: true,
    badge: 'Zero Emission',
    description:
      'Silent zero-emission coastal driving with fast-charging support, a spacious five-seat cabin, and climate control for family day trips across Sindhudurg.',
    image: '/images/tata-nexon-ev.png',
    imageAlt: 'Tata Nexon EV',
  },
  {
    slug: 'hyundai-creta',
    name: 'Hyundai Creta',
    category: 'SUVs',
    group: '4W',
    price: 3000,
    deposit: 5000,
    fuel: 'Diesel',
    transmission: 'Automatic',
    seats: '5',
    climate: 'Dual-Zone AC',
    luggage: '433L Boot',
    pickupLocation: 'Kudal Railway Station',
    locationLabel: 'Kudal Station',
    available: false,
    badge: 'Booked Today',
    description:
      'A high-clearance SUV designed for Konkan highway comfort, generous luggage capacity, and relaxed hill climbs with five passengers.',
    image: '/images/tata-nexon-ev.png',
    imageAlt: 'SUV available for rent in Malvan',
  },
  {
    slug: 'maruti-suzuki-swift',
    name: 'Maruti Suzuki Swift',
    category: 'Normal Cars',
    group: '4W',
    price: 1800,
    deposit: 4000,
    fuel: 'Petrol',
    transmission: 'Manual',
    seats: '5',
    climate: 'AC',
    luggage: '268L Boot',
    pickupLocation: 'Malvan Jetty Hub',
    locationLabel: 'Malvan Jetty',
    available: true,
    description:
      'A fuel-efficient compact hatchback balancing easy town parking with comfortable air-conditioned highway cruising for small families.',
    image: '/images/maruti-suzuki-swift.png',
    imageAlt: 'Maruti Suzuki Swift',
  },
];
