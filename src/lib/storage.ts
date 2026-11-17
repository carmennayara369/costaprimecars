import fs from 'fs';
import path from 'path';
import { Vehicle, Booking, Customer } from '@/types';
import { INITIAL_VEHICLES, INITIAL_BOOKINGS } from './data';

interface DatabaseSchema {
  vehicles: Vehicle[];
  bookings: Booking[];
  customers: Customer[];
}

const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

function ensureDataDirectory() {
  const dir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function getDatabase(): DatabaseSchema {
  ensureDataDirectory();
  if (!fs.existsSync(DB_FILE)) {
    const initialDb: DatabaseSchema = {
      vehicles: INITIAL_VEHICLES,
      bookings: INITIAL_BOOKINGS,
      customers: [
        {
          id: 'cust-1',
          name: 'Jean-Marc Dubois',
          email: 'jm.dubois@gmail.com',
          phone: '+33 6 12 34 56 78',
          country: 'France',
          licenseNumber: 'FR-941829410',
          totalBookings: 3,
          totalSpent: 1250,
          lastBookingDate: '2026-11-20',
        },
        {
          id: 'cust-2',
          name: 'Sophie van den Berg',
          email: 'sophie.vdb@skynet.be',
          phone: '+32 475 88 99 00',
          country: 'Belgique',
          licenseNumber: 'BE-88129031',
          totalBookings: 2,
          totalSpent: 980,
          lastBookingDate: '2026-11-22',
        },
        {
          id: 'cust-3',
          name: 'Carlos Mendoza',
          email: 'carlos.mendoza@madrid-golf.es',
          phone: '+34 655 44 33 22',
          country: 'Espagne',
          licenseNumber: 'ES-09418291A',
          totalBookings: 1,
          totalSpent: 505,
          lastBookingDate: '2026-11-25',
        },
      ],
    };
    saveDatabase(initialDb);
    return initialDb;
  }

  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    console.error('Erreur lecture DB, réinitialisation:', err);
    return {
      vehicles: INITIAL_VEHICLES,
      bookings: INITIAL_BOOKINGS,
      customers: [],
    };
  }
}

export function saveDatabase(data: DatabaseSchema) {
  ensureDataDirectory();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// Helpers Véhicules
export function getAllVehicles(): Vehicle[] {
  const db = getDatabase();
  return db.vehicles;
}

export function getVehicleById(id: string): Vehicle | undefined {
  const vehicles = getAllVehicles();
  return vehicles.find((v) => v.id === id);
}

export function updateVehicle(id: string, updates: Partial<Vehicle>): Vehicle | null {
  const db = getDatabase();
  const index = db.vehicles.findIndex((v) => v.id === id);
  if (index === -1) return null;

  db.vehicles[index] = { ...db.vehicles[index], ...updates };
  saveDatabase(db);
  return db.vehicles[index];
}

export function createVehicle(vehicleData: Omit<Vehicle, 'id'>): Vehicle {
  const db = getDatabase();
  const newVehicle: Vehicle = {
    ...vehicleData,
    id: `${vehicleData.type}-${Date.now().toString(36)}`,
  };
  db.vehicles.push(newVehicle);
  saveDatabase(db);
  return newVehicle;
}

export function deleteVehicle(id: string): boolean {
  const db = getDatabase();
  const initialLength = db.vehicles.length;
  db.vehicles = db.vehicles.filter((v) => v.id !== id);
  if (db.vehicles.length !== initialLength) {
    saveDatabase(db);
    return true;
  }
  return false;
}

// Helpers Réservations
export function getAllBookings(): Booking[] {
  const db = getDatabase();
  return db.bookings;
}

export function getBookingById(id: string): Booking | undefined {
  const bookings = getAllBookings();
  return bookings.find((b) => b.id === id);
}

export function createBooking(bookingData: Omit<Booking, 'id' | 'bookingNumber' | 'createdAt'>): Booking {
  const db = getDatabase();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const newBooking: Booking = {
    ...bookingData,
    id: `bkg-${Date.now().toString(36)}`,
    bookingNumber: `CPC-2026-${randomNum}`,
    createdAt: new Date().toISOString(),
  };

  db.bookings.unshift(newBooking);

  // Mettre à jour ou créer le client
  let customer = db.customers.find((c) => c.email.toLowerCase() === newBooking.customerEmail.toLowerCase());
  if (customer) {
    customer.totalBookings += 1;
    customer.totalSpent += newBooking.totalPrice;
    customer.lastBookingDate = newBooking.pickupDate;
    customer.phone = newBooking.customerPhone || customer.phone;
  } else {
    customer = {
      id: `cust-${Date.now().toString(36)}`,
      name: newBooking.customerName,
      email: newBooking.customerEmail,
      phone: newBooking.customerPhone,
      country: newBooking.customerCountry,
      licenseNumber: newBooking.drivingLicenseNumber || newBooking.boatLicenseNumber,
      totalBookings: 1,
      totalSpent: newBooking.totalPrice,
      lastBookingDate: newBooking.pickupDate,
    };
    db.customers.push(customer);
  }

  saveDatabase(db);
  return newBooking;
}

export function updateBooking(id: string, updates: Partial<Booking>): Booking | null {
  const db = getDatabase();
  const index = db.bookings.findIndex((b) => b.id === id);
  if (index === -1) return null;

  db.bookings[index] = { ...db.bookings[index], ...updates };
  saveDatabase(db);
  return db.bookings[index];
}

// Disponibilité pour le moteur de recherche
export function checkVehicleAvailability(vehicleId: string, startDate: string, endDate: string): boolean {
  const db = getDatabase();
  const vehicle = db.vehicles.find((v) => v.id === vehicleId);
  if (!vehicle || vehicle.status === 'maintenance') return false;

  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();

  // Vérifier si une réservation active chevauche cette période
  const overlapping = db.bookings.some((b) => {
    if (b.vehicleId !== vehicleId) return false;
    if (b.status === 'cancelled' || b.status === 'completed') return false;

    const bStart = new Date(b.pickupDate).getTime();
    const bEnd = new Date(b.dropoffDate).getTime();

    return start <= bEnd && end >= bStart;
  });

  return !overlapping;
}
