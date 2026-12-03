import { SeasonConfig, SeasonType, SeasonalRates, Vehicle } from '@/types';

export const DEFAULT_SEASON_CONFIG: SeasonConfig = {
  activeMode: 'auto',
  monthSeasons: {
    '1': 'low',
    '2': 'low',
    '3': 'low',
    '4': 'medium',
    '5': 'medium',
    '6': 'high',
    '7': 'high',
    '8': 'high',
    '9': 'high',
    '10': 'medium',
    '11': 'low',
    '12': 'low',
  },
};

export const MONTHS_LIST = [
  { num: '1', short: 'Jan', full: 'Janvier' },
  { num: '2', short: 'Fév', full: 'Février' },
  { num: '3', short: 'Mars', full: 'Mars' },
  { num: '4', short: 'Avr', full: 'Avril' },
  { num: '5', short: 'Mai', full: 'Mai' },
  { num: '6', short: 'Juin', full: 'Juin' },
  { num: '7', short: 'Juil', full: 'Juillet' },
  { num: '8', short: 'Août', full: 'Août' },
  { num: '9', short: 'Sept', full: 'Septembre' },
  { num: '10', short: 'Oct', full: 'Octobre' },
  { num: '11', short: 'Nov', full: 'Novembre' },
  { num: '12', short: 'Déc', full: 'Décembre' },
];

export const SEASON_INFO: Record<
  SeasonType,
  {
    labelFr: string;
    labelEs: string;
    shortFr: string;
    badgeBg: string;
    badgeText: string;
    border: string;
  }
> = {
  low: {
    labelFr: 'Basse Saison',
    labelEs: 'Temporada Baja',
    shortFr: 'Basse',
    badgeBg: 'bg-sky-50',
    badgeText: 'text-sky-700',
    border: 'border-sky-200',
  },
  medium: {
    labelFr: 'Moyenne Saison',
    labelEs: 'Temporada Media',
    shortFr: 'Moyenne',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700',
    border: 'border-amber-200',
  },
  high: {
    labelFr: 'Haute Saison',
    labelEs: 'Temporada Alta',
    shortFr: 'Haute',
    badgeBg: 'bg-prime-50',
    badgeText: 'text-prime-700',
    border: 'border-prime-300',
  },
};

export function buildDefaultSeasonalRates(basePrice: number): SeasonalRates {
  const base = Math.max(1, Number(basePrice) || 25);
  if (base >= 250) {
    return {
      low: base,
      medium: Math.round((base * 1.2) / 10) * 10,
      high: Math.round((base * 1.45) / 10) * 10,
    };
  }
  return {
    low: base,
    medium: Math.round(base * 1.25),
    high: Math.round(base * 1.55),
  };
}

export function getVehicleSeasonalRates(vehicle: Vehicle): SeasonalRates {
  if (
    vehicle.seasonalPrices &&
    typeof vehicle.seasonalPrices.low === 'number' &&
    typeof vehicle.seasonalPrices.medium === 'number' &&
    typeof vehicle.seasonalPrices.high === 'number'
  ) {
    return vehicle.seasonalPrices;
  }
  return buildDefaultSeasonalRates(vehicle.pricePerDay);
}

export function resolveSeasonForDate(
  dateStr?: string,
  config: SeasonConfig = DEFAULT_SEASON_CONFIG
): SeasonType {
  if (config.activeMode && config.activeMode !== 'auto') {
    return config.activeMode;
  }

  let month = new Date().getMonth() + 1;
  if (dateStr) {
    const parts = dateStr.split('-');
    if (parts.length >= 2) {
      const parsedMonth = parseInt(parts[1], 10);
      if (!isNaN(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12) {
        month = parsedMonth;
      }
    }
  }

  return config.monthSeasons?.[String(month)] || DEFAULT_SEASON_CONFIG.monthSeasons[String(month)] || 'low';
}

export function getVehicleEffectiveRate(
  vehicle: Vehicle,
  startDate?: string,
  config: SeasonConfig = DEFAULT_SEASON_CONFIG
): {
  dailyRate: number;
  season: SeasonType;
  rates: SeasonalRates;
} {
  const rates = getVehicleSeasonalRates(vehicle);
  const season = resolveSeasonForDate(startDate, config);
  return {
    dailyRate: rates[season],
    season,
    rates,
  };
}

// ---------------------------------------------------------------------------
// FORMULES CHARTER YACHT (modèle Sailing Me Marbella : 4h / 8h, tout inclus)
// ---------------------------------------------------------------------------
import type { CharterRates } from '@/types';

export type CharterFormula = '4h' | '8h';

export const DEFAULT_CHARTER_RATES: CharterRates = {
  fourHours: 1850,
  eightHours: 2995,
  depositPercent: 50,
  extraFuelPerHour: 150,
};

export function isCharterVehicle(vehicle: Vehicle): boolean {
  return vehicle.type === 'boat' && !!vehicle.charterRates;
}

export function getCharterRates(vehicle: Vehicle): CharterRates {
  return vehicle.charterRates || DEFAULT_CHARTER_RATES;
}

export function getCharterPrice(vehicle: Vehicle, formula: CharterFormula): number {
  const rates = getCharterRates(vehicle);
  return formula === '8h' ? rates.eightHours : rates.fourHours;
}

export const CHARTER_FORMULA_INFO: Record<
  CharterFormula,
  { label: string; hours: number; fuelMiles: number; subtitle: string }
> = {
  '4h': {
    label: 'Demi-journée • 4 heures',
    hours: 4,
    fuelMiles: 30,
    subtitle: 'Carburant inclus jusqu’à 30 milles',
  },
  '8h': {
    label: 'Journée complète • 8 heures',
    hours: 8,
    fuelMiles: 60,
    subtitle: 'Carburant inclus jusqu’à 60 milles',
  },
};

export const CHARTER_INCLUDED = [
  'Skipper professionnel',
  'TVA 21 % incluse',
  'Carburant inclus (30 milles en 4 h • 60 milles en 8 h)',
  'Snacks, boissons fraîches, eau minérale',
  'Bières & champagne',
  'Paddle surf',
];
