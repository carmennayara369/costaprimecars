// Conditions de location et d'assurance : [français, espagnol, anglais].
// Texte à faire valider par un juriste. {kmPrice} est remplacé par le prix réglé dans l'admin.
export type LegalText = [string, string, string];
export interface LegalSection {
  id: string;
  title: LegalText;
  paragraphs: LegalText[];
}

export const LEGAL_UPDATED = '2026-12-05';

export const RENTAL_TERMS: LegalSection[] = [
  {
    id: 'parties',
    title: ["Qui sommes-nous", "Quiénes somos", "Who we are"],
    paragraphs: [
      ["Le loueur est Loo Invest Immo S.L. (« Costa Prime Cars »), NIF ESB13721766, Calle Rododendro 59, 29639 Benalmádena (Málaga), Espagne. Contact : info@costaprimecars.com, +34 635 01 62 53.", "El arrendador es Loo Invest Immo S.L. («Costa Prime Cars»), NIF ESB13721766, Calle Rododendro 59, 29639 Benalmádena (Málaga), España. Contacto: info@costaprimecars.com, +34 635 01 62 53.", "The lessor is Loo Invest Immo S.L. (“Costa Prime Cars”), tax ID ESB13721766, Calle Rododendro 59, 29639 Benalmádena (Málaga), Spain. Contact: info@costaprimecars.com, +34 635 01 62 53."],
      ["Ces conditions s’appliquent à la location de voitures sans chauffeur. Les conditions particulières du contrat signé les complètent et priment sur elles lorsqu’elles diffèrent. Les formules de bateaux ont leurs conditions propres, communiquées à la réservation.", "Estas condiciones se aplican al alquiler de coches sin conductor. Las condiciones particulares del contrato firmado las completan y prevalecen sobre ellas cuando difieran. Las fórmulas de barcos tienen sus propias condiciones, comunicadas al reservar.", "These terms apply to self-drive car rental. The particular conditions of the signed contract complete them and prevail where they differ. Boat packages have their own terms, provided when booking."],
    ],
  },
  {
    id: 'drivers',
    title: ["Conducteurs", "Conductores", "Drivers"],
    paragraphs: [
      ["Âge minimum : 21 ans, et 26 ans pour les voitures Ultra Premium. Permis de conduire valable en Espagne, détenu depuis au moins 1 an.", "Edad mínima: 21 años, y 26 años para los coches Ultra Premium. Permiso de conducir válido en España, con al menos 1 año de antigüedad.", "Minimum age: 21, and 26 for Ultra Premium cars. A driving licence valid in Spain, held for at least 1 year."],
      ["À la remise des clés : pièce d’identité ou passeport, permis original et moyen de paiement au nom du conducteur principal. Seuls les conducteurs inscrits au contrat peuvent conduire ; chaque conducteur additionnel est déclaré et facturé au tarif affiché.", "En la entrega de llaves: documento de identidad o pasaporte, permiso original y medio de pago a nombre del conductor principal. Solo pueden conducir los conductores inscritos en el contrato; cada conductor adicional se declara y se factura según la tarifa publicada.", "At key handover: ID card or passport, original licence and a means of payment in the main driver’s name. Only drivers named in the contract may drive; each additional driver is declared and charged at the published rate."],
      ["Le loueur peut refuser la remise du véhicule si ces conditions ne sont pas remplies.", "El arrendador puede negarse a entregar el vehículo si no se cumplen estas condiciones.", "The lessor may refuse to hand over the vehicle if these requirements are not met."],
    ],
  },
  {
    id: 'booking',
    title: ["Réservation, prix et paiement", "Reserva, precio y pago", "Booking, price and payment"],
    paragraphs: [
      ["Les prix sont affichés en euros, taxes comprises, et dépendent de la saison, de la durée et des options choisies. La réservation porte sur le modèle indiqué ou un véhicule similaire de catégorie équivalente ou supérieure.", "Los precios se muestran en euros, impuestos incluidos, y dependen de la temporada, la duración y las opciones elegidas. La reserva se refiere al modelo indicado o a un vehículo similar de categoría equivalente o superior.", "Prices are shown in euros, taxes included, and depend on the season, duration and options chosen. The booking is for the model shown or a similar vehicle of the same or a higher category."],
      ["Le règlement a lieu à l’arrivée, en agence ou à la remise des clés. Un jour de location correspond à 24 heures à partir de l’heure de prise en charge.", "El pago se realiza a la llegada, en la oficina o al entregar las llaves. Un día de alquiler equivale a 24 horas desde la hora de recogida.", "Payment is made on arrival, at the office or at key handover. One rental day is 24 hours from the pick-up time."],
    ],
  },
  {
    id: 'cancel',
    title: ["Annulation et modification", "Cancelación y modificación", "Cancellation and changes"],
    paragraphs: [
      ["Annulation sans frais jusqu’à 48 heures avant l’heure de prise en charge. À moins de 48 heures, ou en cas de non-présentation, une pénalité de 30 % du prix de la réservation s’applique.", "Cancelación gratuita hasta 48 horas antes de la hora de recogida. Con menos de 48 horas, o en caso de no presentarse, se aplica una penalización del 30 % del precio de la reserva.", "Free cancellation up to 48 hours before pick-up time. Within 48 hours, or in case of no-show, a penalty of 30% of the booking price applies."],
      ["La location étant prévue à des dates déterminées, le droit légal de rétractation ne s’applique pas. Un retour anticipé ne donne pas droit à un remboursement.", "Al tratarse de un alquiler para fechas determinadas, no se aplica el derecho legal de desistimiento. La devolución anticipada no da derecho a reembolso.", "As the rental is for specific dates, the statutory right of withdrawal does not apply. Early return does not entitle you to a refund."],
    ],
  },
  {
    id: 'deposit',
    title: ["Caution", "Fianza", "Security deposit"],
    paragraphs: [
      ["Une caution, dont le montant dépend du véhicule et de la formule d’assurance, est bloquée ou encaissée à la remise des clés. Le montant du véhicule est indiqué avant la réservation. Les cartes de débit sont acceptées.", "A la entrega de llaves se bloquea o cobra una fianza cuyo importe depende del vehículo y del seguro elegido. El importe del vehículo se indica antes de reservar. Se aceptan tarjetas de débito.", "A deposit, which depends on the vehicle and the insurance option, is held or charged at key handover. The vehicle’s amount is shown before booking. Debit cards are accepted."],
      ["Elle est libérée après contrôle du véhicule, au plus tard 30 jours après le retour, déduction faite des seules sommes dues et justifiées. Elle ne limite pas à elle seule la responsabilité du locataire.", "Se libera tras revisar el vehículo, como máximo 30 días después de la devolución, descontando únicamente las cantidades debidas y justificadas. Por sí sola no limita la responsabilidad del arrendatario.", "It is released after the vehicle is checked, no later than 30 days after return, less only amounts that are due and documented. It does not by itself limit the renter’s liability."],
    ],
  },
  {
    id: 'inspection',
    title: ["Remise et retour du véhicule", "Entrega y devolución del vehículo", "Pick-up and return"],
    paragraphs: [
      ["Avant la remise des clés, un état des lieux relève le kilométrage, le carburant et les défauts existants, avec photos. Le locataire le vérifie et l’approuve.", "Antes de entregar las llaves, una revisión recoge el kilometraje, el combustible y los daños existentes, con fotos. El arrendatario la comprueba y la aprueba.", "Before the keys are handed over, an inspection records mileage, fuel and existing damage, with photos. The renter checks and approves it."],
      ["Au retour, un second état des lieux est comparé au premier. Le décompte des éventuels suppléments est présenté au locataire, qui l’approuve pour clôturer le contrat. À défaut d’accord, le locataire peut formuler ses réserves par écrit ; chaque montant doit être justifié.", "A la devolución, una segunda revisión se compara con la primera. La liquidación de posibles suplementos se presenta al arrendatario, que la aprueba para cerrar el contrato. Si no está de acuerdo, puede formular sus reservas por escrito; cada importe debe estar justificado.", "On return, a second inspection is compared with the first. A statement of any extra charges is presented to the renter, who approves it to close the contract. If you disagree, you may state your objections in writing; every amount must be documented."],
    ],
  },
  {
    id: 'fuel-km',
    title: ["Carburant et kilométrage", "Combustible y kilometraje", "Fuel and mileage"],
    paragraphs: [
      ["Plein / plein : le véhicule est remis avec le plein et rendu avec le plein. Sinon, le carburant manquant est facturé, plus 19 € de frais de gestion. Une erreur de carburant reste entièrement à la charge du locataire.", "Lleno / lleno: el vehículo se entrega lleno y se devuelve lleno. En caso contrario, se factura el combustible que falte más 19 € de gestión. Un repostaje erróneo corre íntegramente a cargo del arrendatario.", "Full to full: the vehicle is handed over full and returned full. Otherwise the missing fuel is charged, plus a €19 handling fee. Wrong fuel is entirely at the renter’s expense."],
      ["250 km par jour de location sont inclus. Chaque kilomètre supplémentaire est facturé {kmPrice}.", "Se incluyen 250 km por día de alquiler. Cada kilómetro adicional se factura a {kmPrice}.", "250 km per rental day are included. Each additional kilometre is charged at {kmPrice}."],
    ],
  },
  {
    id: 'use',
    title: ["Utilisation du véhicule", "Uso del vehículo", "Use of the vehicle"],
    paragraphs: [
      ["Le véhicule circule en Espagne péninsulaire. Toute sortie de ce territoire, Gibraltar compris, ou tout transport par bateau exige l’accord écrit préalable du loueur.", "El vehículo circula por la España peninsular. Cualquier salida de este territorio, Gibraltar incluido, o transporte en barco requiere la autorización previa por escrito del arrendador.", "The vehicle is for use in mainland Spain. Leaving this territory, including to Gibraltar, or ferry transport requires the lessor’s prior written consent."],
      ["Sont interdits : sous-location, courses et circuits, transport de personnes ou de marchandises contre rémunération, conduite sous l’effet de l’alcool, de drogues ou de médicaments incompatibles, surcharge, réparations sans accord, manipulation du compteur ou des systèmes de sécurité, et fumer dans le véhicule.", "Se prohíbe: subarrendar, competiciones y circuitos, transporte remunerado de personas o mercancías, conducir bajo los efectos del alcohol, drogas o medicamentos incompatibles, sobrecargar, reparar sin autorización, manipular el cuentakilómetros o los sistemas de seguridad y fumar en el vehículo.", "Not allowed: subletting, racing or track use, paid transport of people or goods, driving under the influence of alcohol, drugs or incompatible medication, overloading, unauthorised repairs, tampering with the odometer or safety systems, and smoking in the vehicle."],
    ],
  },
  {
    id: 'fees',
    title: ["Suppléments et frais", "Suplementos y gastos", "Surcharges and fees"],
    paragraphs: [
      ["Retard au retour au-delà de 60 minutes : le prix d’un jour supplémentaire plus 50 €. Toute prolongation doit être demandée à l’avance et acceptée par le loueur.", "Retraso en la devolución de más de 60 minutos: el precio de un día adicional más 50 €. Cualquier prórroga debe solicitarse con antelación y ser aceptada por el arrendador.", "Late return beyond 60 minutes: the price of one extra day plus €50. Any extension must be requested in advance and accepted by the lessor."],
      ["Nettoyage pour usage de tabac : 100 €. Nettoyage exceptionnel ou dû à des animaux : 150 €, sans préjudice du coût réel justifié d’un nettoyage spécialisé.", "Limpieza por haber fumado: 100 €. Limpieza extraordinaria o por animales: 150 €, sin perjuicio del coste real justificado de una limpieza especializada.", "Cleaning after smoking: €100. Extraordinary or pet-related cleaning: €150, without prejudice to the documented actual cost of specialist cleaning."],
      ["Amendes, péages et stationnements restent à la charge du locataire, avec 45 € de frais de gestion par dossier. Clés, documents ou accessoires perdus ou abîmés : coût réel justifié de remplacement ou de réparation.", "Las multas, peajes y aparcamientos corren a cargo del arrendatario, con 45 € de gestión por expediente. Llaves, documentos o accesorios perdidos o dañados: coste real justificado de sustitución o reparación.", "Fines, tolls and parking are paid by the renter, plus a €45 handling fee per case. Lost or damaged keys, documents or accessories: documented actual replacement or repair cost."],
    ],
  },
  {
    id: 'data',
    title: ["Données personnelles", "Datos personales", "Personal data"],
    paragraphs: [
      ["Loo Invest Immo S.L. traite les données du locataire, y compris les photos et validations des états des lieux, pour exécuter le contrat, gérer les paiements, dommages et amendes et respecter ses obligations légales. Elles sont conservées le temps nécessaire à ces fins et aux délais légaux, et communiquées uniquement aux assureurs, autorités et prestataires qui interviennent.", "Loo Invest Immo S.L. trata los datos del arrendatario, incluidas las fotos y aprobaciones de las revisiones, para ejecutar el contrato, gestionar pagos, daños y multas y cumplir sus obligaciones legales. Se conservan el tiempo necesario para estos fines y los plazos legales, y solo se comunican a las aseguradoras, autoridades y proveedores que intervengan.", "Loo Invest Immo S.L. processes the renter’s data, including inspection photos and approvals, to perform the contract, manage payments, damage and fines and meet its legal obligations. Data is kept as long as needed for these purposes and legal time limits, and shared only with the insurers, authorities and providers involved."],
      ["Vous pouvez demander l’accès, la rectification, l’effacement, la limitation, l’opposition ou la portabilité à info@costaprimecars.com, et saisir l’Agence espagnole de protection des données (www.aepd.es).", "Puede solicitar el acceso, rectificación, supresión, limitación, oposición o portabilidad en info@costaprimecars.com y reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).", "You may request access, rectification, erasure, restriction, objection or portability at info@costaprimecars.com, and complain to the Spanish Data Protection Agency (www.aepd.es)."],
    ],
  },
  {
    id: 'law',
    title: ["Réclamations et droit applicable", "Reclamaciones y legislación aplicable", "Complaints and governing law"],
    paragraphs: [
      ["Les réclamations peuvent être adressées à info@costaprimecars.com. Des feuilles officielles de réclamation sont à disposition sur demande.", "Las reclamaciones pueden dirigirse a info@costaprimecars.com. Hay hojas de reclamaciones oficiales a disposición de quien las solicite.", "Complaints may be sent to info@costaprimecars.com. Official complaint forms are available on request."],
      ["Le contrat est soumis au droit espagnol. Les tribunaux compétents sont ceux désignés par les règles applicables, sans priver le consommateur de ses droits. En cas de divergence entre les traductions, la version espagnole prévaut.", "El contrato se rige por la legislación española. Serán competentes los tribunales que determinen las normas aplicables, sin privar al consumidor de sus derechos. En caso de discrepancia entre traducciones, prevalece la versión en español.", "The contract is governed by Spanish law. The competent courts are those set by the applicable rules, without depriving consumers of their rights. If translations differ, the Spanish version prevails."],
    ],
  },
];

export const INSURANCE_TERMS: LegalSection[] = [
  {
    id: 'liability',
    title: ["Assurance obligatoire", "Seguro obligatorio", "Compulsory insurance"],
    paragraphs: [
      ["Tous les véhicules sont assurés en responsabilité civile envers les tiers, comme l’exige la loi.", "Todos los vehículos cuentan con el seguro obligatorio de responsabilidad civil frente a terceros.", "All vehicles carry the third-party liability insurance required by law."],
    ],
  },
  {
    id: 'plans',
    title: ["Les trois formules", "Las tres fórmulas", "The three options"],
    paragraphs: [
      ["Basique (incluse) : responsabilité civile, couverture vol et collision, avec la franchise standard et la caution indiquées pour le véhicule.", "Básico (incluido): responsabilidad civil, cobertura de robo y colisión, con la franquicia estándar y la fianza indicadas para el vehículo.", "Basic (included): third-party liability, theft and collision cover, with the standard excess and deposit shown for the vehicle."],
      ["Confort (12 € par jour) : franchise réduite de 50 %, bris de glace et optiques, caution réduite.", "Confort (12 € al día): franquicia reducida un 50 %, lunas y faros, fianza reducida.", "Comfort (€12 per day): excess reduced by 50%, glass and headlights, reduced deposit."],
      ["Zéro Franchise VIP (20 € par jour) : franchise de 0 € pour les dommages couverts, roues, pneus et bas de caisse, aucun dépôt bloqué, assistance prioritaire 24h/24.", "Sin franquicia VIP (20 € al día): franquicia de 0 € para los daños cubiertos, ruedas, neumáticos y bajos, sin fianza bloqueada, asistencia prioritaria 24 horas.", "VIP zero excess (€20 per day): €0 excess on covered damage, wheels, tyres and underbody, no deposit held, priority 24/7 assistance."],
      ["La franchise est le montant maximal à la charge du locataire pour un sinistre couvert. Si le dommage coûte moins, seul son coût est dû.", "La franquicia es el importe máximo a cargo del arrendatario por un siniestro cubierto. Si el daño cuesta menos, solo se paga su coste.", "The excess is the most the renter pays for a covered incident. If the damage costs less, only that cost is due."],
    ],
  },
  {
    id: 'exclusions',
    title: ["Exclusions", "Exclusiones", "Exclusions"],
    paragraphs: [
      ["Aucune formule, même sans franchise, ne couvre les dommages résultant : d’un acte volontaire ou d’une négligence grave ; d’une conduite sous l’effet de l’alcool, de drogues ou de médicaments incompatibles ; d’un conducteur non déclaré ; d’une infraction au code de la route ayant causé ou aggravé le dommage ; d’une sortie non autorisée du territoire ; d’une erreur de carburant ; de la poursuite de la route malgré une alerte du véhicule ; d’une réparation ou manipulation non autorisée.", "Ninguna fórmula, ni siquiera sin franquicia, cubre los daños derivados de: un acto intencionado o una negligencia grave; conducir bajo los efectos del alcohol, drogas o medicamentos incompatibles; un conductor no declarado; una infracción de tráfico que haya causado o agravado el daño; una salida no autorizada del territorio; un repostaje erróneo; seguir circulando pese a un aviso del vehículo; una reparación o manipulación no autorizada.", "No option, even zero excess, covers damage resulting from: intentional acts or gross negligence; driving under the influence of alcohol, drugs or incompatible medication; an undeclared driver; a traffic offence that caused or worsened the damage; unauthorised travel outside the territory; wrong fuel; driving on despite a vehicle warning; unauthorised repair or tampering."],
      ["Les objets personnels laissés dans le véhicule, la perte des clés et les salissures de l’habitacle ne sont pas couverts. En formules Basique et Confort, les pneus, jantes et bas de caisse ne sont pas inclus dans la limitation de franchise.", "No se cubren los objetos personales dejados en el vehículo, la pérdida de llaves ni la suciedad del habitáculo. En las fórmulas Básico y Confort, neumáticos, llantas y bajos no están incluidos en la limitación de franquicia.", "Personal belongings left in the vehicle, lost keys and interior soiling are not covered. Under Basic and Comfort, tyres, rims and underbody are not included in the excess limit."],
    ],
  },
  {
    id: 'claim',
    title: ["En cas d’accident, de panne ou de vol", "En caso de accidente, avería o robo", "Accident, breakdown or theft"],
    paragraphs: [
      ["Mettez-vous en sécurité (112 en cas d’urgence), puis prévenez le loueur sans délai, au plus tard dans les 24 heures, au +34 635 01 62 53.", "Póngase a salvo (112 en caso de urgencia) y avise al arrendador sin demora, como máximo en 24 horas, en el +34 635 01 62 53.", "Get to safety (112 in an emergency), then tell the lessor without delay, within 24 hours at the latest, on +34 635 01 62 53."],
      ["Remplissez le constat amiable et prenez des photos. En cas de vol, de vandalisme, d’incendie, de tiers non identifié ou de désaccord, faites intervenir la police et déposez plainte. Sans ces démarches, sauf impossibilité justifiée, la limitation de franchise peut ne pas s’appliquer.", "Rellene el parte amistoso y haga fotos. En caso de robo, vandalismo, incendio, tercero no identificado o desacuerdo, avise a la policía y presente denuncia. Sin estos trámites, salvo imposibilidad justificada, puede no aplicarse la limitación de franquicia.", "Complete the accident report form and take photos. For theft, vandalism, fire, an unidentified third party or a dispute, call the police and file a report. Without these steps, unless impossible for a justified reason, the excess limit may not apply."],
      ["Ne faites réparer ni remorquer le véhicule sans l’accord du loueur.", "No repare ni remolque el vehículo sin la autorización del arrendador.", "Do not have the vehicle repaired or towed without the lessor’s consent."],
    ],
  },
];
