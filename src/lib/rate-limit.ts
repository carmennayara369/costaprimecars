// Limite en mémoire : 5 réservations avec e-mail par adresse et par 10 minutes, 60 par heure au total.
const recent: { ip: string; at: number }[] = [];

export function allowEmail(ip: string, now = Date.now()): boolean {
  while (recent.length && now - recent[0].at > 3600_000) recent.shift();
  const fromIp = recent.filter((r) => r.ip === ip && now - r.at < 600_000).length;
  if (fromIp >= 5 || recent.length >= 60) return false;
  recent.push({ ip, at: now });
  return true;
}
