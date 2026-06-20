/**
 * src/data/doctors.ts
 * Mock doctor data — replace with a real database / API call.
 */

export interface Doctor {
  id:             string;
  name:           string;
  gender:         'male' | 'female';
  specialty:      string;
  specialtyLabel: string;
  yearsExperience: number;
  available:      boolean;
  waitMinutes:    number;
  rating:         number;
  reviewCount:    number;
  languages:      string[];
}

export const MOCK_DOCTORS: Doctor[] = [
  {
    id:             'doc_001',
    name:           'Dr. Mette Andersen',
    gender:         'female',
    specialty:      'general',
    specialtyLabel: 'Almen Praksis',
    yearsExperience: 15,
    available:      true,
    waitMinutes:    8,
    rating:         4.9,
    reviewCount:    312,
    languages:      ['da', 'en'],
  },
  {
    id:             'doc_002',
    name:           'Dr. Lars Sørensen',
    gender:         'male',
    specialty:      'cardiology',
    specialtyLabel: 'Kardiologi',
    yearsExperience: 22,
    available:      false,
    waitMinutes:    22,
    rating:         4.8,
    reviewCount:    518,
    languages:      ['da', 'en', 'de'],
  },
  {
    id:             'doc_003',
    name:           'Dr. Sofia Nielsen',
    gender:         'female',
    specialty:      'pediatrics',
    specialtyLabel: 'Pædiatri',
    yearsExperience: 11,
    available:      true,
    waitMinutes:    5,
    rating:         4.7,
    reviewCount:    228,
    languages:      ['da', 'en'],
  },
  {
    id:             'doc_004',
    name:           'Dr. Rasmus Holm',
    gender:         'male',
    specialty:      'neurology',
    specialtyLabel: 'Neurologi',
    yearsExperience: 18,
    available:      false,
    waitMinutes:    35,
    rating:         4.9,
    reviewCount:    187,
    languages:      ['da'],
  },
  {
    id:             'doc_005',
    name:           'Dr. Ida Kristensen',
    gender:         'female',
    specialty:      'mental_health',
    specialtyLabel: 'Mental Sundhed',
    yearsExperience: 9,
    available:      true,
    waitMinutes:    12,
    rating:         4.8,
    reviewCount:    404,
    languages:      ['da', 'en'],
  },
];
