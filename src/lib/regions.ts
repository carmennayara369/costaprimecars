import { RentalLocation, Region, Vehicle } from '@/types';
import { LOCATIONS } from './data';

export const REGION_LABELS: Record<Region, string> = { costa: 'Costa del Sol', brussels: 'Bruxelles' };

export const vehicleRegion = (vehicle: Vehicle): Region => vehicle.region ?? 'costa';
export const locationRegion = (location: RentalLocation): Region => location.region ?? 'costa';

/** Région d'un identifiant de lieu ; inconnu : Costa del Sol. */
export const regionOfLocationId = (id: string): Region =>
  LOCATIONS.find((l) => l.id === id)?.region ?? 'costa';

export const defaultLocationId = (region: Region) => (region === 'brussels' ? 'brussels-airport' : 'malaga-airport');
