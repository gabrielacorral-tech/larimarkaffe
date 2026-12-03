// Inhalte & Stammdaten. Werte in {{…}} fehlen noch vom Kunden (siehe docs/LARIMAR_web_brief.md §9).

export const kontakt = {
  email: 'miguel@larimarkaffee.com',
  telefon: '+49 176 2385 2541',
  instagram: 'https://instagram.com/larimarkaffee',
  tiktok: 'https://tiktok.com/@larimarkaffee',
  antwortzeit: 'zwei', // {{zwei}} – noch zu bestätigen
};

// Cloudflare Turnstile (Spamschutz im Anfrageformular). Der Sitekey ist öffentlich;
// der geheime Schlüssel liegt nur im Worker als Secret TURNSTILE_SECRET.
export const turnstileSiteKey = '0x4AAAAAAGeXX7CElSBxjfyi';

export const impressum = {
  firma: 'LARIMAR',
  inhaber: 'Miguel Antonio Martinez Mejia',
  // Anschrift wie auf dem Etikett
  adresse: ['c/o POSTFLEX PFX-125-593', 'Emsdettener Straße 10', '48268 Greven'],
  steuer: 'Die Steuernummer ist beantragt und wird nach Erteilung hier ergänzt.',
};

export type Kaffee = {
  id: 'karare' | 'tabi' | 'caturra';
  name: string;
  claim: string;
  herkunft: string;
  produzent: string;
  varietaet: string;
  geschmack: string[];
  roestung: { label: string; stufe: number };
  idealFuer: string;
  packung: string;
  etikett: string;
};

export const kaffees: Kaffee[] = [
  {
    id: 'karare',
    name: 'Castillo Karare',
    claim: 'Ausgewogen und vollmundig, unser Allrounder für die Siebträgermaschine im Büro wie für den Filter.',
    herkunft: 'Piedecuesta, Santander · Finca Karare · 1.950 m',
    produzent: 'Julián Cote',
    varietaet: 'Castillo · gewaschen',
    geschmack: ['Dunkle Schokolade', 'Panela', 'Haselnuss'],
    roestung: { label: 'Mittel', stufe: 3 },
    idealFuer: 'Espresso & Filter: Siebträger, Vollautomat, Mokkakanne, Handfilter',
    packung: '500 g',
    etikett: 'castillo-karare',
  },
  {
    id: 'tabi',
    name: 'Tabi',
    claim: 'Fruchtig und lebendig, für Gäste, die beim Kaffee gern etwas Neues entdecken.',
    herkunft: 'Pitalito, Huila · Finca El Rincón · 1.650 m',
    produzent: 'Familie Bautista',
    varietaet: 'Tabi · Honey',
    geschmack: ['Reife Beeren', 'Panela', 'Rote Früchte', 'Aprikose', 'Pfirsich', 'Kirsche'],
    roestung: { label: 'Hell', stufe: 2 },
    idealFuer: 'Filter: Handfilter, Filtermaschine, French Press',
    packung: '250 g',
    etikett: 'tabi',
  },
  {
    id: 'caturra',
    name: 'Caturra',
    claim: 'Rund und süß, ein Filterkaffee, der allen schmeckt.',
    herkunft: 'Pitalito, Huila · Finca El Rincón · 1.650 m',
    produzent: 'Familie Bautista',
    varietaet: 'Caturra · gewaschen',
    geschmack: ['Karamell', 'Panela', 'Mandarine'],
    roestung: { label: 'Hell', stufe: 2 },
    idealFuer: 'Filter: Handfilter, Filtermaschine, French Press',
    packung: '250 g',
    etikett: 'caturra',
  },
];

export const branchen = ['Büro', 'Arztpraxis', 'Hotel', 'Restaurant / Café', 'Einzelhandel', 'Sonstiges'];
