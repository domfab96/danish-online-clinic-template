/**
 * src/data/dashboard.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Mock patient dashboard data.
 * In production: replace each export with a server action or API route that
 * queries your database (Prisma, Drizzle, etc.) filtered by the patient's ID.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* ─── Appointments ───────────────────────────────────────────────────────── */

export type AppointmentStatus = 'confirmed' | 'pending' | 'completed' | 'cancelled';
export type AppointmentMode   = 'in-person' | 'video';

export interface Appointment {
  id:           string;
  doctorName:   string;
  specialty:    string;
  date:         string;      // ISO 8601 date string
  time:         string;      // "HH:MM"
  location:     string;      // clinic name or "Videokonsultation"
  mode:         AppointmentMode;
  status:       AppointmentStatus;
  notes?:       string;
}

export const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id:         'apt_001',
    doctorName: 'Dr. Lars Sørensen',
    specialty:  'Kardiologi',
    date:       '2025-01-14',
    time:       '10:30',
    location:   'Rigshospitalet, Afd. 2B',
    mode:       'in-person',
    status:     'confirmed',
    notes:      'Husk at medbringe tidligere EKG-rapport.',
  },
  {
    id:         'apt_002',
    doctorName: 'Dr. Sofia Nielsen',
    specialty:  'Pædiatri',
    date:       '2025-01-22',
    time:       '14:00',
    location:   'Videokonsultation',
    mode:       'video',
    status:     'confirmed',
  },
  {
    id:         'apt_003',
    doctorName: 'Laboratoriet',
    specialty:  'Blodprøver & Screening',
    date:       '2025-02-03',
    time:       '09:00',
    location:   'Aarhus Universitetshospital',
    mode:       'in-person',
    status:     'pending',
  },
  {
    id:         'apt_004',
    doctorName: 'Dr. Mette Andersen',
    specialty:  'Almen Praksis',
    date:       '2024-12-18',
    time:       '11:15',
    location:   'Klinik Vesterbro',
    mode:       'in-person',
    status:     'completed',
  },
];

/* ─── Test Results ───────────────────────────────────────────────────────── */

export type ResultStatus = 'normal' | 'review' | 'processing' | 'critical';

export interface TestResult {
  id:         string;
  name:       string;
  date:       string;         // ISO 8601
  status:     ResultStatus;
  value?:     string;         // e.g. "5.4 mmol/L"
  reference?: string;         // e.g. "3.5–6.1 mmol/L"
  notes?:     string;
  category:   string;
}

export const MOCK_RESULTS: TestResult[] = [
  {
    id:        'res_001',
    name:      'Blodtal (CBC)',
    date:      '2025-01-08',
    status:    'normal',
    value:     'Se rapport',
    category:  'Hæmatologi',
    notes:     'Alle værdier inden for normalområdet.',
  },
  {
    id:        'res_002',
    name:      'Kolesterolprofil',
    date:      '2025-01-08',
    status:    'review',
    value:     'LDL 4.2 mmol/L',
    reference: '< 3.0 mmol/L',
    category:  'Biokemi',
    notes:     'LDL let forhøjet — diskuter med læge ved næste aftale.',
  },
  {
    id:        'res_003',
    name:      'EKG rapport',
    date:      '2025-01-02',
    status:    'normal',
    category:  'Kardiologi',
    notes:     'Normal sinusrytme, ingen abnormiteter.',
  },
  {
    id:        'res_004',
    name:      'HbA1c (Langtidsblodsukker)',
    date:      '2024-12-20',
    status:    'normal',
    value:     '38 mmol/mol',
    reference: '< 48 mmol/mol',
    category:  'Endokrinologi',
  },
  {
    id:        'res_005',
    name:      'Full Urinanalyse',
    date:      '2025-01-10',
    status:    'processing',
    category:  'Urologi',
    notes:     'Analyse igangværende — forventet svar inden 24 timer.',
  },
];

/* ─── Prescriptions ──────────────────────────────────────────────────────── */

export type PrescriptionStatus = 'active' | 'refill_needed' | 'expired' | 'on_hold';

export interface Prescription {
  id:          string;
  medication:  string;
  dosage:      string;
  frequency:   string;
  prescribedBy: string;
  startDate:   string;
  expiryDate:  string;
  status:      PrescriptionStatus;
  refills:     number;   // refills remaining
  notes?:      string;
}

export const MOCK_PRESCRIPTIONS: Prescription[] = [
  {
    id:           'rx_001',
    medication:   'Ramipril',
    dosage:       '5 mg',
    frequency:    '1 tablet dagligt om morgenen',
    prescribedBy: 'Dr. Lars Sørensen',
    startDate:    '2024-10-01',
    expiryDate:   '2025-04-01',
    status:       'active',
    refills:      2,
    notes:        'Tag med mad. Undgå store mængder kalium.',
  },
  {
    id:           'rx_002',
    medication:   'Atorvastatin',
    dosage:       '20 mg',
    frequency:    '1 tablet dagligt om aftenen',
    prescribedBy: 'Dr. Lars Sørensen',
    startDate:    '2024-11-15',
    expiryDate:   '2025-02-15',
    status:       'refill_needed',
    refills:      0,
    notes:        'Undgå grapefrugt. Kontroller leverenzymer halvårligt.',
  },
  {
    id:           'rx_003',
    medication:   'Cetirizin',
    dosage:       '10 mg',
    frequency:    '1 tablet dagligt ved behov',
    prescribedBy: 'Dr. Mette Andersen',
    startDate:    '2024-08-01',
    expiryDate:   '2025-08-01',
    status:       'active',
    refills:      5,
  },
];

/* ─── QR Token ───────────────────────────────────────────────────────────── */

export interface QRToken {
  token:      string;
  patientId:  string;
  expiresAt:  Date;
  locationId: string;
}

/**
 * In production, generate server-side with crypto.randomUUID() and store
 * in Redis/DB with a TTL of 30 minutes, then verify at the kiosk.
 */
export function generateMockQRToken(patientId: string, locationId: string): QRToken {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // unambiguous chars
  const seg   = (n: number) =>
    Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');

  return {
    token:      `SDK-${new Date().getFullYear()}-${seg(3)}-${seg(4)}-${seg(1)}`,
    patientId,
    locationId,
    expiresAt:  new Date(Date.now() + 30 * 60 * 1000), // 30 min
  };
}

/* ─── Notification banners ───────────────────────────────────────────────── */

export interface DashboardNotification {
  id:       string;
  type:     'info' | 'warning' | 'success';
  message:  string;
}

export const MOCK_NOTIFICATIONS: DashboardNotification[] = [
  {
    id:      'notif_001',
    type:    'warning',
    message: 'Din recept på Atorvastatin udløber om 28 dage. Anmod om fornyelse nu.',
  },
  {
    id:      'notif_002',
    type:    'info',
    message: 'Din kolesterol-rapport er klar til gennemgang. Diskuter resultaterne med Dr. Sørensen.',
  },
];
