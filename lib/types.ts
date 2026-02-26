import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Court {
  id: string;
  name: string;
  location: string;
  description: string;
  pricePerHour: number;
  imageUrl: string;
  amenities: string[];
  rating: number;
  reviewsCount: number;
  capacity: number;
}

export interface Booking {
  id: string;
  courtId: string;
  userId: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  totalPrice: number;
  status: 'confirmed' | 'cancelled' | 'pending';
  createdAt: string;
}

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Admin User', email: 'admin@test.com', role: 'admin' },
  { id: 'u2', name: 'John Doe', email: 'john@example.com', role: 'user' },
  { id: 'u3', name: 'Jane Smith', email: 'jane@example.com', role: 'user' },
  { id: 'u4', name: 'Mike Johnson', email: 'mike@example.com', role: 'user' },
];

export const MOCK_COURTS: Court[] = [
  {
    id: '1',
    name: 'The Hoop Lab',
    location: 'Downtown, Metropolis',
    description: 'Professional grade hardwood floors with NBA-style hoops and climate control.',
    pricePerHour: 45,
    imageUrl: 'https://picsum.photos/seed/court1/800/600',
    amenities: ['Locker Rooms', 'Water Fountain', 'Parking', 'WiFi'],
    rating: 4.9,
    reviewsCount: 124,
    capacity: 10,
  },
  {
    id: '2',
    name: 'Skyline Gym',
    location: 'North Side, Metropolis',
    description: 'Rooftop court with breathtaking city views. Perfect for evening games.',
    pricePerHour: 60,
    imageUrl: 'https://picsum.photos/seed/court2/800/600',
    amenities: ['Rooftop View', 'Showers', 'Equipment Rental'],
    rating: 4.7,
    reviewsCount: 89,
    capacity: 8,
  },
  {
    id: '3',
    name: 'Community Center East',
    location: 'East Side, Metropolis',
    description: 'Affordable community gym with multiple courts and a friendly atmosphere.',
    pricePerHour: 25,
    imageUrl: 'https://picsum.photos/seed/court3/800/600',
    amenities: ['Parking', 'Vending Machines'],
    rating: 4.2,
    reviewsCount: 210,
    capacity: 15,
  },
  {
    id: '4',
    name: 'Elite Training Center',
    location: 'West End, Metropolis',
    description: 'High-performance facility used by pro athletes. Advanced tracking tech available.',
    pricePerHour: 80,
    imageUrl: 'https://picsum.photos/seed/court4/800/600',
    amenities: ['Pro Coaching', 'Video Analysis', 'Recovery Zone'],
    rating: 5.0,
    reviewsCount: 45,
    capacity: 6,
  }
];
