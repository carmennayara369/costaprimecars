import { Vehicle } from '@/types';

export interface Categories {
  car: boolean;
  van: boolean;
  boat: boolean;
  luxury: boolean;
  cabrio: boolean;
  suv: boolean;
  brussels: boolean;
}

/** Véhicules montrés au public : ceux masqués restent dans le back-office. */
export const visibleVehicles = (vehicles: Vehicle[]) => vehicles.filter((v) => v.status !== 'hidden');

export const isCabrio = (v: Vehicle) => /cabrio/i.test(`${v.name} ${v.categoryLabel}`);

/** Une catégorie sans véhicule visible n'est pas affichée. */
export function categoriesOf(vehicles: Vehicle[]): Categories {
  const list = visibleVehicles(vehicles);
  return {
    car: list.some((v) => v.type === 'car' && v.category !== 'ultra_premium'),
    van: list.some((v) => v.type === 'van'),
    boat: list.some((v) => v.type === 'boat'),
    luxury: list.some((v) => v.category === 'ultra_premium'),
    cabrio: list.some(isCabrio),
    suv: list.some((v) => v.category === 'suv'),
    brussels: list.some((v) => v.region === 'brussels'),
  };
}
