export type VehicleType = 'car' | 'van' | 'boat';

export type VehicleCategory = 
  | 'economy' 
  | 'compact' 
  | 'suv' 
  | 'sedan' 
  | 'minivan_9seats' 
  | 'utility_cargo' 
  | 'boat_no_license' 
  | 'boat_motor' 
  | 'yacht';

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  model: string;
  type: VehicleType;
  category: VehicleCategory;
  categoryLabel: string;
  image: string;
  pricePerDay: number;
  deposit: number;
  transmission?: 'automatic' | 'manual';
  fuel?: 'petrol' | 'diesel' | 'hybrid' | 'electric';
  seats: number;
  doors?: number;
  luggage?: number;
  airConditioning: boolean;
  // Spécifique Bateaux
  lengthMeters?: number;
  enginePowerHp?: number;
  requiresLicense?: boolean;
  hasSkipperOption?: boolean;
  skipperPricePerDay?: number;
  portLocation?: string;
  // Disponibilité & État
  features: string[];
  status: 'available' | 'rented' | 'maintenance';
  registrationNumber?: string;
}

export type InsuranceOption = 'basic' | 'comfort' | 'premium';

export interface ExtraService {
  id: string;
  name: string;
  description: string;
  price: number;
  priceType: 'per_day' | 'fixed';
  selected?: boolean;
  applicableTo?: VehicleType[];
}

export interface Booking {
  id: string;
  bookingNumber: string;
  vehicleId: string;
  vehicle?: Vehicle;
  vehicleType: VehicleType;
  // Dates et Lieux
  pickupLocation: string;
  dropoffLocation: string;
  pickupDate: string; // ISO format
  dropoffDate: string; // ISO format
  pickupTime: string;
  dropoffTime: string;
  totalDays: number;
  // Tarification
  rentalPrice: number;
  insurancePrice: number;
  extrasPrice: number;
  totalPrice: number;
  // Client
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerCountry: string;
  drivingLicenseNumber?: string;
  boatLicenseNumber?: string;
  flightNumber?: string;
  // Statuts
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  paymentStatus: 'unpaid' | 'deposit_paid' | 'fully_paid';
  paymentMethod: 'card_online' | 'on_arrival';
  insuranceType: InsuranceOption;
  extras: { id: string; name: string; price: number }[];
  notes?: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  licenseNumber?: string;
  totalBookings: number;
  totalSpent: number;
  lastBookingDate?: string;
}

export interface RentalLocation {
  id: string;
  name: string;
  city: string;
  type: 'airport' | 'office' | 'port' | 'hotel';
  address: string;
  deliveryFee: number;
}
