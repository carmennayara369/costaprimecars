// E-mails de réservation (client et gérant). Côté serveur uniquement.
// Réglages dans l'environnement : SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD,
// MAIL_FROM, MAIL_ADMIN, SITE_URL. Sans SMTP_HOST, aucun e-mail n'est envoyé.
import nodemailer from 'nodemailer';
import { Booking, Vehicle } from '@/types';
import { DATA_TEXTS } from './i18n-data';
import { Lang } from './lang';
import { DAILY_KM_LIMIT, formatKmPrice } from './terms';

const ORANGE = '#f28b0c';
const DARK = '#0f172a';
const GREY = '#64748b';

const env = (name: string, fallback = '') => process.env[name] || fallback;
const adminAddress = () => env('MAIL_ADMIN', 'info@costaprimecars.com');

/** Une seule adresse, sans virgule ni chevrons : pas d'envoi à des destinataires multiples. */
export const isEmail = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= 200 && /^[^\s@,;<>"()]+@[^\s@,;<>"()]+\.[^\s@,;<>"()]+$/.test(value);

const escape = (value: unknown) =>
  String(value ?? '')
    .slice(0, 1000)
    .replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

type Row = [label: string, value: string];

function content(booking: Booking, vehicle: Vehicle, lang: Lang, forAdmin: boolean, extraKmPrice: number) {
  const t = (fr: string, es: string, en: string) => ({ fr, es, en })[lang];
  const d = (text = '') => (lang === 'fr' ? text : DATA_TEXTS[text]?.[lang === 'es' ? 0 : 1] ?? text);
  const locale = { fr: 'fr-FR', es: 'es-ES', en: 'en-GB' }[lang];
  const money = (value: unknown) =>
    (Number(value) || 0).toLocaleString(locale, { style: 'currency', currency: 'EUR' });
  const date = (value: string) => {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime())
      ? value
      : parsed.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  };
  const isBoat = vehicle.type === 'boat';
  const insurance =
    booking.insuranceType === 'premium'
      ? t('Zéro Franchise VIP', 'Sin franquicia VIP', 'VIP zero excess')
      : booking.insuranceType === 'comfort'
      ? t('Confort', 'Confort', 'Comfort')
      : t('Basique', 'Básico', 'Basic');

  const trip: Row[] = [
    [t('Prise en charge', 'Recogida', 'Pick-up'), `${date(booking.pickupDate)} • ${booking.pickupTime}\n${d(booking.pickupLocation)}`],
    [t('Retour', 'Devolución', 'Drop-off'), `${date(booking.dropoffDate)} • ${booking.dropoffTime}\n${d(booking.dropoffLocation)}`],
    ...(isBoat ? [] : ([[t('Durée', 'Duración', 'Duration'), `${booking.totalDays} ${t('jour(s)', 'día(s)', 'day(s)')}`]] as Row[])),
    ...(booking.flightNumber ? ([[t('Vol', 'Vuelo', 'Flight'), booking.flightNumber]] as Row[]) : []),
  ];

  const price: Row[] = [
    [isBoat ? 'Charter' : t('Location', 'Alquiler', 'Rental'), money(booking.rentalPrice)],
    ...(isBoat ? [] : ([[`${t('Assurance', 'Seguro', 'Insurance')} ${insurance}`, money(booking.insurancePrice)]] as Row[])),
    ...(Array.isArray(booking.extras) ? booking.extras : [])
      .slice(0, 20)
      .map((extra): Row => [d(String(extra.name)), t('inclus dans les options', 'incluido en extras', 'included in extras')]),
    ...(Number(booking.extrasPrice) > 0
      ? ([[t('Total des options', 'Total extras', 'Extras total'), money(booking.extrasPrice)]] as Row[])
      : []),
  ];

  const client: Row[] = [
    [t('Nom', 'Nombre', 'Name'), booking.customerName],
    ['E-mail', booking.customerEmail],
    [t('Téléphone', 'Teléfono', 'Phone'), booking.customerPhone],
    [t('Pays', 'País', 'Country'), booking.customerCountry],
    ...(booking.drivingLicenseNumber ? ([[t('Permis', 'Permiso', 'Licence'), booking.drivingLicenseNumber]] as Row[]) : []),
    // Pour le charter, les notes contiennent le détail interne de la formule
    ...(booking.notes && (forAdmin || !isBoat) ? ([[t('Remarques', 'Comentarios', 'Comments'), booking.notes]] as Row[]) : []),
  ];

  const terms = isBoat
    ? [t('Nous vous contactons pour l’acompte qui garantit votre date.', 'Te contactaremos para la señal que garantiza tu fecha.', 'We will contact you about the deposit that secures your date.')]
    : [
        t('Carburant : plein / plein.', 'Combustible: lleno / lleno.', 'Fuel: full to full.'),
        t(
          `${DAILY_KM_LIMIT} km par jour inclus, puis ${formatKmPrice(extraKmPrice, lang)} par km.`,
          `${DAILY_KM_LIMIT} km al día incluidos, después ${formatKmPrice(extraKmPrice, lang)} por km.`,
          `${DAILY_KM_LIMIT} km per day included, then ${formatKmPrice(extraKmPrice, lang)} per km.`
        ),
        t('Annulation sans frais jusqu’à 48 h avant ; ensuite 30 % du prix.', 'Cancelación gratuita hasta 48 h antes; después, 30 % del precio.', 'Free cancellation up to 48 h before; then 30% of the price.'),
        t('À présenter : pièce d’identité, permis de conduire et moyen de paiement.', 'Debes presentar: documento de identidad, permiso de conducir y medio de pago.', 'Please bring: ID, driving licence and a means of payment.'),
      ];

  const heading = forAdmin
    ? 'Nouvelle réservation'
    : booking.status === 'confirmed'
    ? t('Votre réservation est confirmée', 'Tu reserva está confirmada', 'Your booking is confirmed')
    : t('Votre demande de réservation est reçue', 'Hemos recibido tu solicitud de reserva', 'We have received your booking request');
  const intro = forAdmin
    ? `${booking.customerName} vient de réserver sur le site.`
    : t(`Merci ${booking.customerName}, voici le récapitulatif.`, `Gracias ${booking.customerName}, este es tu resumen.`, `Thank you ${booking.customerName}, here is your summary.`);

  return {
    heading,
    intro,
    reference: t('Numéro de dossier', 'Número de reserva', 'Booking reference'),
    vehicleName: d(vehicle.name),
    sections: [
      [t('Votre location', 'Tu alquiler', 'Your rental'), trip],
      [t('Prix', 'Precio', 'Price'), price],
      [t('Conducteur', 'Conductor', 'Driver'), client],
    ] as [string, Row[]][],
    totalLabel: t('Total TTC', 'Total con IVA', 'Total incl. VAT'),
    total: money(booking.totalPrice),
    payment: t('Règlement à l’arrivée ou à la remise des clés.', 'Pago a la llegada o al entregar las llaves.', 'Payment on arrival or at key handover.'),
    termsTitle: t('À savoir', 'Información útil', 'Good to know'),
    terms,
    help: t('Une question ? Écrivez-nous sur WhatsApp', '¿Alguna duda? Escríbenos por WhatsApp', 'Any question? Message us on WhatsApp'),
  };
}

/** Mise en page en tableaux et styles en ligne, pour les logiciels de messagerie. */
export function renderBookingEmail(booking: Booking, vehicle: Vehicle, lang: Lang, forAdmin: boolean, extraKmPrice: number) {
  const c = content(booking, vehicle, lang, forAdmin, extraKmPrice);
  const site = env('SITE_URL', 'https://costaprimecars.com').replace(/\/$/, '');
  const image = vehicle.image.startsWith('/') ? site + encodeURI(vehicle.image) : vehicle.image;
  const multiline = (value: string) => escape(value).replace(/\n/g, '<br>');

  const section = ([title, rows]: [string, Row[]]) => `
<tr><td style="padding:24px 32px 0">
  <div style="font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:${ORANGE};padding-bottom:6px">${escape(title)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    ${rows
      .map(
        ([label, value]) => `<tr>
      <td valign="top" style="padding:8px 12px 8px 0;border-bottom:1px solid #f1f5f9;font-size:13px;color:${GREY}">${escape(label)}</td>
      <td valign="top" align="right" style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-size:13px;font-weight:bold;color:${DARK}">${multiline(value)}</td>
    </tr>`
      )
      .join('')}
  </table>
</td></tr>`;

  const html = `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:Helvetica,Arial,sans-serif;color:${DARK}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:24px;overflow:hidden;border:1px solid #e2e8f0">
<tr><td align="center" style="padding:28px 24px 8px">
  <div style="font-size:24px;font-weight:900;letter-spacing:-0.5px">COSTA<span style="color:${ORANGE}">PRIME</span>CARS</div>
  <div style="font-size:10px;letter-spacing:3px;color:${GREY};padding-top:4px">COSTA DEL SOL • BRUXELLES</div>
</td></tr>
<tr><td align="center" style="padding:16px 32px 0">
  <h1 style="margin:0;font-size:24px;line-height:1.25">${escape(c.heading)}</h1>
  <p style="margin:8px 0 0;font-size:14px;color:${GREY}">${escape(c.intro)}</p>
</td></tr>
<tr><td align="center" style="padding:20px 32px 0">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr><td align="center" style="background:#fff8ec;border:1px solid #fed794;border-radius:16px;padding:12px 28px">
    <div style="font-size:11px;color:${GREY};text-transform:uppercase">${escape(c.reference)}</div>
    <div style="font-size:22px;font-weight:900;color:${ORANGE}">${escape(booking.bookingNumber)}</div>
  </td></tr></table>
</td></tr>
<tr><td align="center" style="padding:20px 32px 0">
  <img src="${escape(image)}" alt="${escape(c.vehicleName)}" width="420" style="display:block;width:100%;max-width:420px;height:auto;border-radius:16px">
  <div style="font-size:18px;font-weight:900;padding-top:8px">${escape(c.vehicleName)}</div>
</td></tr>
${c.sections.map(section).join('')}
<tr><td style="padding:16px 32px 0">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${DARK};border-radius:16px"><tr>
    <td style="padding:16px 20px;color:#ffffff;font-size:14px;font-weight:bold">${escape(c.totalLabel)}</td>
    <td align="right" style="padding:16px 20px;color:${ORANGE};font-size:24px;font-weight:900">${escape(c.total)}</td>
  </tr></table>
  <p style="margin:8px 0 0;font-size:12px;color:${GREY};text-align:center">${escape(c.payment)}</p>
</td></tr>
<tr><td style="padding:24px 32px 0">
  <div style="font-size:13px;font-weight:bold">${escape(c.termsTitle)}</div>
  <ul style="margin:8px 0 0;padding-left:18px;font-size:12px;line-height:1.7;color:${GREY}">${c.terms.map((term) => `<li>${escape(term)}</li>`).join('')}</ul>
</td></tr>
<tr><td align="center" style="padding:24px 32px">
  <a href="${forAdmin ? `${site}/admin/bookings` : 'https://wa.me/34635016253'}" style="display:inline-block;background:${ORANGE};color:#ffffff;text-decoration:none;font-weight:bold;font-size:14px;padding:14px 28px;border-radius:12px">${escape(forAdmin ? 'Ouvrir les réservations' : c.help)}</a>
</td></tr>
<tr><td align="center" style="background:#f1f5f9;padding:20px 24px;font-size:11px;line-height:1.7;color:${GREY}">
  Loo Invest Immo S.L. • Calle Rododendro 59, 29639 Benalmádena • NIF ESB13721766<br>
  +34 635 01 62 53 • info@costaprimecars.com • <a href="${site}" style="color:${GREY}">costaprimecars.com</a>
</td></tr>
</table>
</td></tr></table>
</body></html>`;

  const text = [
    c.heading,
    c.intro,
    `${c.reference} : ${booking.bookingNumber}`,
    c.vehicleName,
    ...c.sections.flatMap(([title, rows]) => ['', title.toUpperCase(), ...rows.map(([l, v]) => `${l} : ${v.replace(/\n/g, ' - ')}`)]),
    '',
    `${c.totalLabel} : ${c.total}`,
    c.payment,
    '',
    ...c.terms,
  ].join('\n');

  const subject = `${forAdmin ? 'Nouvelle réservation' : c.heading} ${booking.bookingNumber} - ${c.vehicleName}`.replace(/[\r\n]+/g, ' ');
  return { subject, html, text };
}

/** Envoie les deux messages ; un échec n'annule jamais la réservation. */
export async function sendBookingEmails(booking: Booking, vehicle: Vehicle, lang: Lang, extraKmPrice: number, notifyAdmin = true) {
  const host = env('SMTP_HOST');
  if (!host) {
    console.warn('E-mails non configurés (SMTP_HOST absent) :', booking.bookingNumber);
    return { customer: false, admin: false };
  }
  const port = Number(env('SMTP_PORT', '587'));
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    ...(env('SMTP_USER') && { auth: { user: env('SMTP_USER'), pass: env('SMTP_PASSWORD') } }),
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
  });
  const from = { name: 'Costa Prime Cars', address: env('MAIL_FROM', env('SMTP_USER', adminAddress())) };

  const send = async (to: string, replyTo: string, message: ReturnType<typeof renderBookingEmail>) => {
    try {
      await transport.sendMail({ from, to, replyTo, ...message });
      return true;
    } catch (error) {
      console.error('E-mail non envoyé pour', booking.bookingNumber, (error as Error).message);
      return false;
    }
  };

  const [customer, admin] = await Promise.all([
    send(booking.customerEmail, adminAddress(), renderBookingEmail(booking, vehicle, lang, false, extraKmPrice)),
    notifyAdmin ? send(adminAddress(), booking.customerEmail, renderBookingEmail(booking, vehicle, 'fr', true, extraKmPrice)) : false,
  ]);
  return { customer, admin };
}
