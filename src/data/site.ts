// Inhalte & Stammdaten. Werte in {{…}} fehlen noch vom Kunden (siehe docs/LARIMAR_web_brief.md §9).

export const kontakt = {
  email: '{{E-Mail}}',
  telefon: '{{Telefon}}',
  whatsapp: '{{Telefon}}',
  instagram: 'https://instagram.com/larimarkaffee',
  tiktok: 'https://tiktok.com/@larimarkaffee',
  antwortzeit: 'zwei', // {{zwei}} – noch zu bestätigen
};

export const impressum = {
  firma: '{{Razón social}}',
  inhaber: 'Miguel Antonio Martinez Mejia',
  adresse: '{{Dirección legal}}',
  steuer: '{{USt-IdNr. oder Steuernummer}}',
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
