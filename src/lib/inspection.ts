/** Parties du véhicule contrôlées : [français, espagnol, anglais] et dessin vu de dessus (avant en haut). */
export interface ZoneDef {
  id: string;
  label: [string, string, string];
  rect: [x: number, y: number, width: number, height: number];
}

export const INSPECTION_ZONES: ZoneDef[] = [
  { id: 'front-bumper', label: ['Pare-chocs avant', 'Paragolpes delantero', 'Front bumper'], rect: [60, 8, 140, 34] },
  { id: 'hood', label: ['Capot', 'Capó', 'Bonnet'], rect: [84, 46, 92, 78] },
  { id: 'windshield', label: ['Pare-brise', 'Parabrisas', 'Windscreen'], rect: [84, 128, 92, 42] },
  { id: 'roof', label: ['Toit', 'Techo', 'Roof'], rect: [84, 174, 92, 108] },
  { id: 'rear-window', label: ['Lunette arrière', 'Luneta trasera', 'Rear window'], rect: [84, 286, 92, 36] },
  { id: 'trunk', label: ['Coffre', 'Maletero', 'Boot'], rect: [84, 326, 92, 56] },
  { id: 'rear-bumper', label: ['Pare-chocs arrière', 'Paragolpes trasero', 'Rear bumper'], rect: [60, 386, 140, 34] },
  { id: 'front-left-wing', label: ['Aile avant gauche', 'Aleta delantera izquierda', 'Front left wing'], rect: [48, 46, 32, 82] },
  { id: 'front-right-wing', label: ['Aile avant droite', 'Aleta delantera derecha', 'Front right wing'], rect: [180, 46, 32, 82] },
  { id: 'front-left-door', label: ['Porte avant gauche', 'Puerta delantera izquierda', 'Front left door'], rect: [48, 132, 32, 94] },
  { id: 'front-right-door', label: ['Porte avant droite', 'Puerta delantera derecha', 'Front right door'], rect: [180, 132, 32, 94] },
  { id: 'rear-left-door', label: ['Porte arrière gauche', 'Puerta trasera izquierda', 'Rear left door'], rect: [48, 230, 32, 82] },
  { id: 'rear-right-door', label: ['Porte arrière droite', 'Puerta trasera derecha', 'Rear right door'], rect: [180, 230, 32, 82] },
  { id: 'rear-left-wing', label: ['Aile arrière gauche', 'Aleta trasera izquierda', 'Rear left wing'], rect: [48, 316, 32, 66] },
  { id: 'rear-right-wing', label: ['Aile arrière droite', 'Aleta trasera derecha', 'Rear right wing'], rect: [180, 316, 32, 66] },
  { id: 'left-mirror', label: ['Rétroviseur gauche', 'Retrovisor izquierdo', 'Left mirror'], rect: [18, 134, 26, 24] },
  { id: 'right-mirror', label: ['Rétroviseur droit', 'Retrovisor derecho', 'Right mirror'], rect: [216, 134, 26, 24] },
  { id: 'front-left-wheel', label: ['Roue avant gauche', 'Rueda delantera izquierda', 'Front left wheel'], rect: [18, 62, 26, 60] },
  { id: 'front-right-wheel', label: ['Roue avant droite', 'Rueda delantera derecha', 'Front right wheel'], rect: [216, 62, 26, 60] },
  { id: 'rear-left-wheel', label: ['Roue arrière gauche', 'Rueda trasera izquierda', 'Rear left wheel'], rect: [18, 304, 26, 60] },
  { id: 'rear-right-wheel', label: ['Roue arrière droite', 'Rueda trasera derecha', 'Rear right wheel'], rect: [216, 304, 26, 60] },
  { id: 'interior', label: ['Intérieur / habitacle', 'Interior / habitáculo', 'Interior'], rect: [60, 428, 140, 28] },
];

export const ZONE_IDS = new Set(INSPECTION_ZONES.map((z) => z.id));
export const MAX_PHOTOS = 30;
export const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
