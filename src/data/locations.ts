/**
 * src/data/locations.ts
 * Mock hospital / clinic / kiosk data — replace with a real database / API.
 */

export type LocationType = 'hospital' | 'clinic' | 'kiosk';

export interface Location {
  id:           string;
  name:         string;
  type:         LocationType;
  city:         string;
  address:      string;
  postcode:     string;
  phone:        string;
  isOpen:       boolean;
  hours:        string;           // human-readable e.g. "06:00–23:00"
  waitMinutes:  number;
  capacity:     'low' | 'moderate' | 'high';
  lat:          number;
  lng:          number;
  services:     string[];
}

export const MOCK_LOCATIONS: Location[] = [
  {
    id:          'loc_001',
    name:        'Rigshospitalet',
    type:        'hospital',
    city:        'København',
    address:     'Blegdamsvej 9, 2100 København Ø',
    postcode:    '2100',
    phone:       '+45 35 45 35 45',
    isOpen:      true,
    hours:       'Åben 24/7',
    waitMinutes: 12,
    capacity:    'low',
    lat:         55.6965,
    lng:         12.5718,
    services:    ['Akut', 'Kardiologi', 'Neurologi', 'Onkologi', 'Pædiatri'],
  },
  {
    id:          'loc_002',
    name:        'Kiosk — Aarhus Banegård',
    type:        'kiosk',
    city:        'Aarhus',
    address:     'Banegårdspladsen 20, 8000 Aarhus C',
    postcode:    '8000',
    phone:       '+45 70 22 33 44',
    isOpen:      true,
    hours:       '06:00–23:00',
    waitMinutes: 28,
    capacity:    'moderate',
    lat:         56.1497,
    lng:         10.2033,
    services:    ['Blodprøver', 'Check-in', 'Vaccinationer'],
  },
  {
    id:          'loc_003',
    name:        'OUH Odense Universitetshospital',
    type:        'hospital',
    city:        'Odense',
    address:     'J.B. Winsløws Vej 4, 5000 Odense C',
    postcode:    '5000',
    phone:       '+45 65 41 10 00',
    isOpen:      true,
    hours:       'Åben 24/7',
    waitMinutes: 5,
    capacity:    'low',
    lat:         55.3965,
    lng:         10.3785,
    services:    ['Akut', 'Ortopædi', 'Gynækologi', 'Kardiologi'],
  },
  {
    id:          'loc_004',
    name:        'Aalborg Universitetshospital',
    type:        'hospital',
    city:        'Aalborg',
    address:     'Hobrovej 18-22, 9000 Aalborg',
    postcode:    '9000',
    phone:       '+45 97 66 45 00',
    isOpen:      true,
    hours:       'Åben 24/7',
    waitMinutes: 15,
    capacity:    'low',
    lat:         57.0293,
    lng:         9.9181,
    services:    ['Akut', 'Neurologi', 'Urologi', 'Onkologi'],
  },
  {
    id:          'loc_005',
    name:        'Klinik Vesterbro',
    type:        'clinic',
    city:        'København',
    address:     'Vesterbrogade 149, 1620 København V',
    postcode:    '1620',
    phone:       '+45 33 25 60 00',
    isOpen:      false,
    hours:       '08:00–17:00',
    waitMinutes: 0,
    capacity:    'low',
    lat:         55.6704,
    lng:         12.5380,
    services:    ['Almen Praksis', 'Mental Sundhed', 'Vaccinationer'],
  },
  {
    id:          'loc_006',
    name:        'Kiosk — Aarhus ØST',
    type:        'kiosk',
    city:        'Aarhus',
    address:     'Åboulevarden 70, 8000 Aarhus C',
    postcode:    '8000',
    phone:       '+45 70 22 33 44',
    isOpen:      true,
    hours:       '06:00–23:00',
    waitMinutes: 7,
    capacity:    'low',
    lat:         56.1572,
    lng:         10.2107,
    services:    ['Check-in', 'Blodtryksmåling', 'Receptfornyelse'],
  },
];
