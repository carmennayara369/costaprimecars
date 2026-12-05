// Côté serveur : état des lieux des réservations et photos (data/inspections, jamais public).
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { Booking, Inspection, InspectionPhase, InspectionZone, ReturnCharges } from '@/types';
import { DAILY_KM_LIMIT } from './terms';
import { getAllBookings, getBookingById, getExtraKmPrice, getVehicleById, updateBooking } from './storage';
import { MAX_PHOTOS, MAX_PHOTO_BYTES, ZONE_IDS } from './inspection';

const PHOTO_DIR = path.join(process.cwd(), 'data', 'inspections');
const SAFE_ID = /^[A-Za-z0-9_-]+$/;

export class InspectionError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

function requireBooking(id: string): Booking {
  const booking = getBookingById(id);
  if (!booking || !SAFE_ID.test(id)) throw new InspectionError('Réservation non trouvée', 404);
  return booking;
}

function emptyInspection(): Inspection {
  return {
    token: crypto.randomBytes(24).toString('base64url'),
    zones: {},
    photos: [],
    updatedAt: new Date().toISOString(),
  };
}

const KEY = { departure: 'inspection', return: 'returnInspection' } as const;

export const phaseOf = (value: string | null): InspectionPhase => (value === 'return' ? 'return' : 'departure');

function editable(booking: Booking, phase: InspectionPhase): Inspection {
  const inspection = booking[KEY[phase]] ?? emptyInspection();
  if (inspection.approval) {
    throw new InspectionError('État des lieux déjà approuvé : rouvrez-le avant de le modifier.', 409);
  }
  return inspection;
}

function save(booking: Booking, phase: InspectionPhase, inspection: Inspection): Inspection {
  updateBooking(booking.id, { [KEY[phase]]: inspection });
  return inspection;
}

const amount = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 && n <= 100000 ? Math.round(n * 100) / 100 : 0;
};

function computeCharges(booking: Booking, mileageKm: number | undefined, input: any): ReturnCharges {
  const start = booking.inspection?.mileageKm;
  if (start != null && mileageKm != null && mileageKm < start) {
    throw new InspectionError(`Le kilométrage de retour est inférieur à celui du départ (${start} km)`);
  }
  const drivenKm = start != null && mileageKm != null ? mileageKm - start : undefined;
  const includedKm = DAILY_KM_LIMIT * booking.totalDays;
  const extraKm = Math.max(0, (drivenKm ?? 0) - includedKm);
  const extraKmPrice = getExtraKmPrice();
  const parts = {
    extraKmAmount: Math.round(extraKm * extraKmPrice * 100) / 100,
    fuelAmount: amount(input?.fuelAmount),
    cleaningAmount: amount(input?.cleaningAmount),
    damageAmount: amount(input?.damageAmount),
    otherAmount: amount(input?.otherAmount),
  };
  const total = Math.round(Object.values(parts).reduce((a, b) => a + b, 0) * 100) / 100;
  const note = typeof input?.note === 'string' ? input.note.slice(0, 1000) : '';
  return { drivenKm, includedKm, extraKm, extraKmPrice, ...parts, ...(note && { note }), total };
}

export function readInspection(bookingId: string) {
  const booking = requireBooking(bookingId);
  return { booking, vehicle: getVehicleById(booking.vehicleId) };
}

export function saveReport(bookingId: string, phase: InspectionPhase, input: any): Inspection {
  const booking = requireBooking(bookingId);
  const inspection = editable(booking, phase);

  const zones: Record<string, InspectionZone> = {};
  for (const [id, zone] of Object.entries<any>(input?.zones ?? {})) {
    if (!ZONE_IDS.has(id) || (zone?.state !== 'ok' && zone?.state !== 'defect')) continue;
    const note = typeof zone.note === 'string' ? zone.note.slice(0, 500) : '';
    zones[id] = { state: zone.state, ...(note && { note }) };
  }
  const mileage = Number(input?.mileageKm);
  const fuel = Number(input?.fuelLevel);

  const mileageKm = Number.isFinite(mileage) && mileage > 0 ? Math.round(mileage) : undefined;

  return save(booking, phase, {
    ...inspection,
    zones,
    mileageKm,
    ...(phase === 'return' && { charges: computeCharges(booking, mileageKm, input?.charges) }),
    fuelLevel: Number.isInteger(fuel) && fuel >= 0 && fuel <= 8 ? fuel : undefined,
    notes: typeof input?.notes === 'string' ? input.notes.slice(0, 2000) : undefined,
    updatedAt: new Date().toISOString(),
  });
}

/** Annule l'approbation du client pour permettre une correction. */
export function reopen(bookingId: string, phase: InspectionPhase): Inspection {
  const booking = requireBooking(bookingId);
  const inspection = booking[KEY[phase]] ?? emptyInspection();
  return save(booking, phase, { ...inspection, approval: undefined, updatedAt: new Date().toISOString() });
}

const photoPath = (bookingId: string, photoId: string) => path.join(PHOTO_DIR, bookingId, `${photoId}.jpg`);

export function addPhoto(bookingId: string, phase: InspectionPhase, bytes: Buffer, zone: string | null): Inspection {
  const booking = requireBooking(bookingId);
  const inspection = editable(booking, phase);
  if (inspection.photos.length >= MAX_PHOTOS) throw new InspectionError(`${MAX_PHOTOS} photos au maximum`);
  if (bytes.length > MAX_PHOTO_BYTES) throw new InspectionError('Photo trop lourde', 413);
  // Signature d'un fichier JPEG : le navigateur convertit toutes les photos avant l'envoi
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) throw new InspectionError('Photo illisible');

  const id = crypto.randomBytes(12).toString('hex');
  fs.mkdirSync(path.join(PHOTO_DIR, booking.id), { recursive: true });
  fs.writeFileSync(photoPath(booking.id, id), bytes);

  const createdAt = new Date().toISOString();
  return save(booking, phase, {
    ...inspection,
    photos: [...inspection.photos, { id, createdAt, ...(zone && ZONE_IDS.has(zone) && { zone }) }],
    updatedAt: createdAt,
  });
}

export function removePhoto(bookingId: string, phase: InspectionPhase, photoId: string): Inspection {
  const booking = requireBooking(bookingId);
  const inspection = editable(booking, phase);
  if (!inspection.photos.some((p) => p.id === photoId)) throw new InspectionError('Photo non trouvée', 404);
  fs.rmSync(photoPath(booking.id, photoId), { force: true });
  return save(booking, phase, {
    ...inspection,
    photos: inspection.photos.filter((p) => p.id !== photoId),
    updatedAt: new Date().toISOString(),
  });
}

export function photoResponse(booking: Booking, photoId: string): NextResponse {
  const file = photoPath(booking.id, photoId);
  // Le lien de retour donne aussi accès aux photos du départ, pour comparer
  const known = [booking.inspection, booking.returnInspection].some((i) => i?.photos.some((p) => p.id === photoId));
  if (!known || !fs.existsSync(file)) {
    throw new InspectionError('Photo non trouvée', 404);
  }
  return new NextResponse(new Uint8Array(fs.readFileSync(file)), {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

// --- Accès du client par son lien personnel ---

export function bookingByToken(token: string): { booking: Booking; phase: InspectionPhase } {
  if (token.length >= 24) {
    for (const booking of getAllBookings()) {
      if (booking.inspection?.token === token) return { booking, phase: 'departure' };
      if (booking.returnInspection?.token === token) return { booking, phase: 'return' };
    }
  }
  throw new InspectionError('Lien invalide', 404);
}

const withoutToken = ({ token: _token, ...inspection }: Inspection) => inspection;

/** Le lien de départ ne montre que le départ. */
export function photoForClient(token: string, photoId: string): NextResponse {
  const { booking, phase } = bookingByToken(token);
  return photoResponse(phase === 'departure' ? { ...booking, returnInspection: undefined } : booking, photoId);
}

/** Ce que le client voit : ni coordonnées, ni prix de la location. */
export function clientView(token: string) {
  const { booking, phase } = bookingByToken(token);
  const vehicle = getVehicleById(booking.vehicleId);
  return {
    phase,
    bookingNumber: booking.bookingNumber,
    customerName: booking.customerName,
    vehicleName: vehicle?.name ?? booking.vehicleId,
    registrationNumber: vehicle?.registrationNumber,
    pickupDate: booking.pickupDate,
    dropoffDate: booking.dropoffDate,
    inspection: withoutToken(booking[KEY[phase]]!),
    departure: phase === 'return' && booking.inspection ? withoutToken(booking.inspection) : undefined,
  };
}

export function approve(token: string, name: unknown, seenVersion: unknown) {
  const { booking, phase } = bookingByToken(token);
  const inspection = booking[KEY[phase]]!;
  const signer = typeof name === 'string' ? name.trim().slice(0, 120) : '';
  if (inspection.approval) throw new InspectionError('Déjà approuvé', 409);
  if (signer.length < 3) throw new InspectionError('Nom requis');
  // Le client approuve exactement la version affichée
  if (seenVersion !== inspection.updatedAt) throw new InspectionError('Le document a changé', 409);

  save(booking, phase, { ...inspection, approval: { name: signer, at: new Date().toISOString() } });
  return clientView(token);
}

export function inspectionFailure(error: unknown): NextResponse {
  const status = error instanceof InspectionError ? error.status : 500;
  if (status === 500) console.error('État des lieux :', error);
  const message = error instanceof InspectionError ? error.message : 'Erreur serveur';
  return NextResponse.json({ success: false, error: message }, { status });
}
