import fs from 'fs';
import path from 'path';
import { Vehicle, Booking, Customer, SeasonConfig, SeasonalRates, CharterRates } from '@/types';
import { INITIAL_VEHICLES, INITIAL_BOOKINGS } from './data';
import { DEFAULT_SEASON_CONFIG, getVehicleSeasonalRates } from './pricing';
import { DEFAULT_EXTRA_KM_PRICE } from './terms';

interface DatabaseSchema {
  vehicles: Vehicle[];
  bookings: Booking[];
  customers: Customer[];
  seasonConfig?: SeasonConfig;
  settings?: { extraKmPrice?: number };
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
      vehicles: INITIAL_VEHICLES.map((v) => ({
        ...v,
        seasonalPrices: getVehicleSeasonalRates(v),
      })),
      bookings: INITIAL_BOOKINGS,
      seasonConfig: DEFAULT_SEASON_CONFIG,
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
    const parsed: DatabaseSchema = JSON.parse(content);

    // Nettoyer les anciens véhicules et bateaux de démonstration remplacés par le parc officiel
    const obsoleteDemoIds = new Set([
      'car-fiat-500',
      'car-dacia-sandero',
      'car-vw-troc',
      'car-seat-ibiza',
      'car-mercedes-a-class',
      'boat-cap-camarat-75',
      'boat-sans-permis-bayliner',
      'boat-zodiac-medline-68',
    ]);
    let dirty = false;
    const beforeLen = parsed.vehicles.length;
    parsed.vehicles = parsed.vehicles.filter((v) => !obsoleteDemoIds.has(v.id));
    if (parsed.vehicles.length !== beforeLen) {
      dirty = true;
    }

    // Synchroniser automatiquement les nouveaux véhicules de INITIAL_VEHICLES absents de db.json
    const existingIds = new Set(parsed.vehicles.map((v) => v.id));
    const newlyAdded: Vehicle[] = [];
    for (const initVehicle of INITIAL_VEHICLES) {
      if (!existingIds.has(initVehicle.id)) {
        newlyAdded.push({
          ...initVehicle,
          seasonalPrices: getVehicleSeasonalRates(initVehicle),
        });
        dirty = true;
      }
    }
    if (newlyAdded.length > 0) {
      // Placer les 14 voitures du parc en tête de liste
      parsed.vehicles = [...newlyAdded, ...parsed.vehicles];
    }

    // Hydrater seasonalPrices et synchroniser les visuels officiels /assets/ sur les véhicules existants
    const initMap = new Map(INITIAL_VEHICLES.map((iv) => [iv.id, iv]));
    parsed.vehicles = parsed.vehicles.map((v) => {
      let nextV = v;
      const initRef = initMap.get(v.id);
      if (initRef) {
        if (v.image.startsWith('/assets/') && v.image !== initRef.image) {
          dirty = true;
          nextV = { ...nextV, image: initRef.image, gallery: initRef.gallery };
        }
        if (initRef.type === 'boat' && !nextV.charterRates && initRef.charterRates) {
          dirty = true;
          nextV = {
            ...nextV,
            name: initRef.name,
            model: initRef.model,
            categoryLabel: initRef.categoryLabel,
            seats: initRef.seats,
            lengthMeters: initRef.lengthMeters,
            beamMeters: initRef.beamMeters,
            enginePowerHp: initRef.enginePowerHp,
            portLocation: initRef.portLocation,
            colorLabel: initRef.colorLabel,
            features: initRef.features,
            charterRates: initRef.charterRates,
            pricePerDay: initRef.pricePerDay,
            deposit: initRef.deposit,
          };
        }
      }
      if (!nextV.seasonalPrices) {
        dirty = true;
        nextV = {
          ...nextV,
          seasonalPrices: getVehicleSeasonalRates(nextV),
        };
      }
      return nextV;
    });

    if (!parsed.seasonConfig) {
      parsed.seasonConfig = DEFAULT_SEASON_CONFIG;
      dirty = true;
    }

    if (dirty) {
      saveDatabase(parsed);
    }

    return parsed;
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

  const merged: Vehicle = { ...db.vehicles[index], ...updates };
  if (updates.seasonalPrices) {
    merged.pricePerDay = updates.seasonalPrices.low;
  } else if (typeof updates.pricePerDay === 'number' && !updates.seasonalPrices) {
    merged.seasonalPrices = {
      ...(merged.seasonalPrices || getVehicleSeasonalRates(merged)),
      low: updates.pricePerDay,
    };
  }

  db.vehicles[index] = merged;
  saveDatabase(db);
  return db.vehicles[index];
}

export function createVehicle(vehicleData: Omit<Vehicle, 'id'>): Vehicle {
  const db = getDatabase();
  const baseVehicle: Vehicle = {
    ...vehicleData,
    id: `${vehicleData.type}-${Date.now().toString(36)}`,
  };
  baseVehicle.seasonalPrices = vehicleData.seasonalPrices || getVehicleSeasonalRates(baseVehicle);
  baseVehicle.pricePerDay = baseVehicle.seasonalPrices.low;

  db.vehicles.push(baseVehicle);
  saveDatabase(db);
  return baseVehicle;
}

export function getSeasonConfig(): SeasonConfig {
  const db = getDatabase();
  return db.seasonConfig || DEFAULT_SEASON_CONFIG;
}

export function updateSeasonConfig(config: SeasonConfig): SeasonConfig {
  const db = getDatabase();
  db.seasonConfig = config;
  saveDatabase(db);
  return db.seasonConfig;
}

export function getExtraKmPrice(): number {
  return getDatabase().settings?.extraKmPrice ?? DEFAULT_EXTRA_KM_PRICE;
}

export function updateExtraKmPrice(extraKmPrice: number): number {
  const db = getDatabase();
  db.settings = { ...db.settings, extraKmPrice };
  saveDatabase(db);
  return extraKmPrice;
}

export function bulkUpdateVehiclePricing(
  items: {
    id: string;
    seasonalPrices?: SeasonalRates;
    charterRates?: CharterRates;
    deposit?: number;
  }[]
): Vehicle[] {
  const db = getDatabase();
  const map = new Map(items.map((item) => [item.id, item]));

  db.vehicles = db.vehicles.map((v) => {
    const upd = map.get(v.id);
    if (!upd) return v;
    const next: Vehicle = { ...v };
    if (upd.seasonalPrices) {
      next.seasonalPrices = upd.seasonalPrices;
      next.pricePerDay = upd.seasonalPrices.low;
    }
    if (upd.charterRates) {
      next.charterRates = upd.charterRates;
      next.pricePerDay = upd.charterRates.fourHours;
    }
    if (typeof upd.deposit === 'number') {
      next.deposit = upd.deposit;
    }
    return next;
  });

  saveDatabase(db);
  return db.vehicles;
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
  // Sans e-mail (réservation saisie par le gérant), le client est reconnu à son téléphone
  const email = newBooking.customerEmail.toLowerCase();
  const digits = (phone: string) => phone.replace(/\D/g, '');
  let customer = db.customers.find((c) =>
    email ? c.email.toLowerCase() === email : digits(c.phone) === digits(newBooking.customerPhone)
  );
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
  if (!vehicle || vehicle.status === 'maintenance' || vehicle.status === 'hidden') return false;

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
