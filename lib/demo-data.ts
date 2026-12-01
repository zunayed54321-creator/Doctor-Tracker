/**
 * ISOLATED DEMO DATA STORE (TEMPORARY PREVIEW ONLY)
 * ---------------------------------------------------------------------------
 * This module provides transient, in-memory sample data when the separate
 * Node.js + Express + MongoDB REST API (`NEXT_PUBLIC_API_URL`) is not
 * connected. It does NOT provide permanent persistence across server restarts.
 * ---------------------------------------------------------------------------
 */

import { DEMO_MEDIA } from '@/lib/demo-media';
import type {
  AuthUser,
  DashboardStats,
  Doctor,
  DoctorQueryParams,
  MonthlyPatientStat,
  NotificationItem,
  PaginatedResponse,
  Patient,
  PatientQueryParams,
  ScheduleSlot,
} from '@/types';

export const DEMO_ADMIN_USER: AuthUser = {
  id: 'admin-demo-01',
  name: 'Dr. Elena Vance',
  role: 'Chief Medical Administrator',
  email: 'admin@medtrack.clinic',
  avatarUrl: DEMO_MEDIA.doctorAvatars[1],
};

const INITIAL_DEMO_DOCTORS: Doctor[] = [
  {
    id: 'doc-101',
    name: 'Dr. Marcus Harrison',
    specialization: 'Cardiology',
    hospital: 'St. Jude Heart & Vascular Center',
    hospitalAddress: '450 Medical Plaza Drive, Suite 400, San Francisco, CA',
    phone: '+1 (415) 890-4410',
    email: 'm.harrison@stjudeheart.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[0],
    coverUrl: DEMO_MEDIA.hospitalCovers[0],
    consultationHours: 'Mon – Fri · 08:00 AM – 05:30 PM',
    licenseNumber: 'CA-MD-884920',
    verified: true,
    status: 'Available Now',
    bio: 'Board-certified interventional cardiologist specializing in structural heart disease, preventive cardiovascular care, and complex coronary procedures with 16 years of clinical leadership.',
    tags: ['Interventional', 'Echocardiography', 'Heart Failure', 'Preventive Care'],
    patientCount: 4,
    createdAt: '2026-11-28T09:15:00.000Z',
    updatedAt: '2026-11-30T10:00:00.000Z',
  },
  {
    id: 'doc-102',
    name: 'Dr. Anya Sharma',
    specialization: 'Neurology',
    hospital: 'Pacific Neuroscience Institute',
    hospitalAddress: '1200 Bayshore Blvd, North Wing 3F, San Francisco, CA',
    phone: '+1 (415) 890-2291',
    email: 'a.sharma@pacificneuro.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[1],
    coverUrl: DEMO_MEDIA.hospitalCovers[1],
    consultationHours: 'Mon – Thu · 09:00 AM – 06:00 PM',
    licenseNumber: 'CA-MD-901244',
    verified: true,
    status: 'In Consultation',
    bio: 'Director of Clinical Neurology focusing on neurovascular rehabilitation, migraine therapeutics, and early neurodegenerative diagnostics using multimodal imaging.',
    tags: ['Neurovascular', 'Epilepsy', 'Headache Medicine', 'MRI Diagnostics'],
    patientCount: 3,
    createdAt: '2026-11-25T11:30:00.000Z',
    updatedAt: '2026-11-30T09:20:00.000Z',
  },
  {
    id: 'doc-103',
    name: 'Dr. David Chen',
    specialization: 'Pediatrics',
    hospital: 'Bayview Children’s Medical Center',
    hospitalAddress: '780 Harbor View Avenue, East Pavilion, Oakland, CA',
    phone: '+1 (510) 442-8190',
    email: 'd.chen@bayviewchildrens.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[2],
    coverUrl: DEMO_MEDIA.hospitalCovers[0],
    consultationHours: 'Mon – Sat · 08:30 AM – 04:30 PM',
    licenseNumber: 'CA-MD-775319',
    verified: true,
    status: 'Available Now',
    bio: 'Attending pediatrician dedicated to adolescent preventive medicine, respiratory care, and longitudinal developmental monitoring across outpatient and inpatient wards.',
    tags: ['Adolescent Care', 'Respiratory', 'Immunology', 'Wellness'],
    patientCount: 3,
    createdAt: '2026-11-18T14:10:00.000Z',
    updatedAt: '2026-11-29T16:45:00.000Z',
  },
  {
    id: 'doc-104',
    name: 'Dr. Katherine Evans',
    specialization: 'Orthopedics',
    hospital: 'Summit Orthopedic & Spine Hospital',
    hospitalAddress: '2150 Crestline Way, Floor 2, Palo Alto, CA',
    phone: '+1 (650) 329-6704',
    email: 'k.evans@summitortho.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[3],
    coverUrl: DEMO_MEDIA.hospitalCovers[1],
    consultationHours: 'Tue – Sat · 07:30 AM – 04:00 PM',
    licenseNumber: 'CA-MD-663182',
    verified: true,
    status: 'On Rounds',
    bio: 'Fellowship-trained orthopedic surgeon specializing in minimally invasive sports reconstruction, joint preservation, and accelerated post-operative mobility protocols.',
    tags: ['Sports Medicine', 'Joint Replacement', 'Arthroscopy', 'Spine'],
    patientCount: 2,
    createdAt: '2026-11-10T08:00:00.000Z',
    updatedAt: '2026-11-28T15:10:00.000Z',
  },
  {
    id: 'doc-105',
    name: 'Dr. Samuel Okafor',
    specialization: 'Cardiology',
    hospital: 'St. Jude Heart & Vascular Center',
    hospitalAddress: '450 Medical Plaza Drive, Suite 412, San Francisco, CA',
    phone: '+1 (415) 890-4488',
    email: 's.okafor@stjudeheart.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[0],
    coverUrl: DEMO_MEDIA.hospitalCovers[0],
    consultationHours: 'Mon – Fri · 10:00 AM – 06:30 PM',
    licenseNumber: 'CA-MD-942011',
    verified: true,
    status: 'Available Now',
    bio: 'Electrophysiologist and cardiac rhythm specialist overseeing device implantation clinics and remote arrhythmia telemetry programs.',
    tags: ['Electrophysiology', 'Arrhythmia', 'Pacemaker Clinic'],
    patientCount: 2,
    createdAt: '2026-10-22T10:20:00.000Z',
    updatedAt: '2026-11-27T11:00:00.000Z',
  },
  {
    id: 'doc-106',
    name: 'Dr. Claire Beaumont',
    specialization: 'Dermatology',
    hospital: 'ClearView Clinical Dermatology',
    hospitalAddress: '905 Sutter Street, Suite 600, San Francisco, CA',
    phone: '+1 (415) 771-3302',
    email: 'c.beaumont@clearviewderm.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[1],
    coverUrl: DEMO_MEDIA.hospitalCovers[1],
    consultationHours: 'Mon – Fri · 09:00 AM – 05:00 PM',
    licenseNumber: 'CA-MD-812490',
    verified: true,
    status: 'Off Duty',
    bio: 'Clinical dermatologist focusing on autoimmune skin disorders, digital dermoscopy screening, and restorative dermatologic therapeutics.',
    tags: ['Dermoscopy', 'Autoimmune', 'Pediatric Derm'],
    patientCount: 1,
    createdAt: '2026-10-08T13:45:00.000Z',
    updatedAt: '2026-11-26T17:30:00.000Z',
  },
  {
    id: 'doc-107',
    name: 'Dr. Liam Whitaker',
    specialization: 'Cardiology',
    hospital: 'Mercy General Heart Institute',
    hospitalAddress: '310 Mercy Blvd, San Francisco, CA',
    phone: '+1 (415) 601-1120',
    email: 'l.whitaker@mercyheart.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[2],
    coverUrl: DEMO_MEDIA.hospitalCovers[0],
    consultationHours: 'Mon – Fri · 08:00 AM – 04:00 PM',
    licenseNumber: 'CA-MD-718304',
    verified: true,
    status: 'Available Now',
    bio: 'Non-invasive cardiologist focusing on echocardiography and hypertension management.',
    tags: ['Cardiology', 'Hypertension'],
    patientCount: 0,
    createdAt: '2026-10-06T09:00:00.000Z',
    updatedAt: '2026-11-25T12:00:00.000Z',
  },
  {
    id: 'doc-108',
    name: 'Dr. Priya Nair',
    specialization: 'Pediatrics',
    hospital: 'Beacon Children’s Medical Center',
    hospitalAddress: '88 Harbor Blvd, Oakland, CA',
    phone: '+1 (510) 602-2214',
    email: 'p.nair@beaconchildrens.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[3],
    coverUrl: DEMO_MEDIA.hospitalCovers[1],
    consultationHours: 'Mon – Fri · 09:00 AM – 05:00 PM',
    licenseNumber: 'CA-MD-829410',
    verified: true,
    status: 'In Consultation',
    bio: 'Pediatric pulmonology specialist treating childhood asthma and respiratory conditions.',
    tags: ['Pediatrics', 'Pulmonology'],
    patientCount: 0,
    createdAt: '2026-10-05T10:15:00.000Z',
    updatedAt: '2026-11-25T10:00:00.000Z',
  },
  {
    id: 'doc-109',
    name: 'Dr. Henrik Lindholm',
    specialization: 'Neurology',
    hospital: 'Pacific Neuroscience Institute',
    hospitalAddress: '1200 Bayshore Blvd, San Francisco, CA',
    phone: '+1 (415) 603-3391',
    email: 'h.lindholm@pacificneuro.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[0],
    coverUrl: DEMO_MEDIA.hospitalCovers[0],
    consultationHours: 'Tue – Sat · 08:30 AM – 04:30 PM',
    licenseNumber: 'CA-MD-634912',
    verified: true,
    status: 'On Rounds',
    bio: 'Clinical neurologist specializing in stroke recovery and movement disorders.',
    tags: ['Neurology', 'Stroke Care'],
    patientCount: 0,
    createdAt: '2026-10-04T08:30:00.000Z',
    updatedAt: '2026-11-24T15:20:00.000Z',
  },
  {
    id: 'doc-110',
    name: 'Dr. Sofia Alvarez',
    specialization: 'Dermatology',
    hospital: 'ClearView Clinical Dermatology',
    hospitalAddress: '905 Sutter Street, San Francisco, CA',
    phone: '+1 (415) 604-4418',
    email: 's.alvarez@clearviewderm.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[1],
    coverUrl: DEMO_MEDIA.hospitalCovers[1],
    consultationHours: 'Mon – Thu · 09:30 AM – 05:30 PM',
    licenseNumber: 'CA-MD-915622',
    verified: true,
    status: 'Available Now',
    bio: 'Specialist in dermatopathology, eczema biologics, and preventive skin oncology.',
    tags: ['Dermatology', 'Skin Oncology'],
    patientCount: 0,
    createdAt: '2026-10-03T11:10:00.000Z',
    updatedAt: '2026-11-24T11:00:00.000Z',
  },
  {
    id: 'doc-111',
    name: 'Dr. Ethan Brooks',
    specialization: 'Orthopedics',
    hospital: 'Summit Orthopedic & Spine Hospital',
    hospitalAddress: '2150 Crestline Way, Palo Alto, CA',
    phone: '+1 (650) 605-5521',
    email: 'e.brooks@summitortho.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[2],
    coverUrl: DEMO_MEDIA.hospitalCovers[0],
    consultationHours: 'Mon – Fri · 07:30 AM – 03:30 PM',
    licenseNumber: 'CA-MD-548201',
    verified: true,
    status: 'Available Now',
    bio: 'Orthopedic trauma and upper-extremity reconstructive surgeon.',
    tags: ['Orthopedics', 'Trauma'],
    patientCount: 0,
    createdAt: '2026-10-02T09:40:00.000Z',
    updatedAt: '2026-11-23T14:00:00.000Z',
  },
  {
    id: 'doc-112',
    name: 'Dr. Nadia Petrov',
    specialization: 'Cardiology',
    hospital: 'St. Jude Heart & Vascular Center',
    hospitalAddress: '450 Medical Plaza Drive, San Francisco, CA',
    phone: '+1 (415) 606-6632',
    email: 'n.petrov@stjudeheart.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[3],
    coverUrl: DEMO_MEDIA.hospitalCovers[1],
    consultationHours: 'Mon – Fri · 08:30 AM – 05:00 PM',
    licenseNumber: 'CA-MD-782133',
    verified: true,
    status: 'In Consultation',
    bio: 'Heart failure and cardiac transplant evaluation specialist.',
    tags: ['Cardiology', 'Heart Failure'],
    patientCount: 0,
    createdAt: '2026-10-01T13:20:00.000Z',
    updatedAt: '2026-11-23T09:15:00.000Z',
  },
  {
    id: 'doc-113',
    name: 'Dr. Owen Gallagher',
    specialization: 'Pediatrics',
    hospital: 'Bayview Children’s Medical Center',
    hospitalAddress: '780 Harbor View Avenue, Oakland, CA',
    phone: '+1 (510) 607-7745',
    email: 'o.gallagher@bayviewchildrens.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[0],
    coverUrl: DEMO_MEDIA.hospitalCovers[0],
    consultationHours: 'Mon – Sat · 09:00 AM – 05:00 PM',
    licenseNumber: 'CA-MD-693844',
    verified: true,
    status: 'Available Now',
    bio: 'General and developmental pediatrician caring for infants and school-aged youth.',
    tags: ['Pediatrics', 'Primary Care'],
    patientCount: 0,
    createdAt: '2026-09-29T10:00:00.000Z',
    updatedAt: '2026-11-22T16:40:00.000Z',
  },
  {
    id: 'doc-114',
    name: 'Dr. Mei-Ling Zhou',
    specialization: 'Neurology',
    hospital: 'Pacific Neuroscience Institute',
    hospitalAddress: '1200 Bayshore Blvd, San Francisco, CA',
    phone: '+1 (415) 608-8854',
    email: 'm.zhou@pacificneuro.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[1],
    coverUrl: DEMO_MEDIA.hospitalCovers[1],
    consultationHours: 'Mon – Fri · 09:00 AM – 05:30 PM',
    licenseNumber: 'CA-MD-847295',
    verified: true,
    status: 'Available Now',
    bio: 'Epileptologist leading continuous video-EEG inpatient monitoring programs.',
    tags: ['Neurology', 'Epilepsy'],
    patientCount: 0,
    createdAt: '2026-09-27T12:00:00.000Z',
    updatedAt: '2026-11-22T11:30:00.000Z',
  },
  {
    id: 'doc-115',
    name: 'Dr. Julian Mercer',
    specialization: 'Orthopedics',
    hospital: 'Summit Orthopedic & Spine Hospital',
    hospitalAddress: '2150 Crestline Way, Palo Alto, CA',
    phone: '+1 (650) 609-9963',
    email: 'j.mercer@summitortho.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[2],
    coverUrl: DEMO_MEDIA.hospitalCovers[0],
    consultationHours: 'Tue – Fri · 08:00 AM – 04:30 PM',
    licenseNumber: 'CA-MD-512098',
    verified: true,
    status: 'Off Duty',
    bio: 'Spine deformity and minimally invasive lumbar decompression specialist.',
    tags: ['Orthopedics', 'Spine'],
    patientCount: 0,
    createdAt: '2026-09-25T15:10:00.000Z',
    updatedAt: '2026-11-21T17:00:00.000Z',
  },
  {
    id: 'doc-116',
    name: 'Dr. Amara Nwosu',
    specialization: 'Dermatology',
    hospital: 'ClearView Clinical Dermatology',
    hospitalAddress: '905 Sutter Street, San Francisco, CA',
    phone: '+1 (415) 610-1074',
    email: 'a.nwosu@clearviewderm.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[3],
    coverUrl: DEMO_MEDIA.hospitalCovers[1],
    consultationHours: 'Mon – Fri · 09:00 AM – 04:30 PM',
    licenseNumber: 'CA-MD-961407',
    verified: true,
    status: 'In Consultation',
    bio: 'Dermatologist specializing in pigmentary disorders and Mohs micrographic surgery.',
    tags: ['Dermatology', 'Mohs Surgery'],
    patientCount: 0,
    createdAt: '2026-09-23T09:45:00.000Z',
    updatedAt: '2026-11-21T10:15:00.000Z',
  },
  {
    id: 'doc-117',
    name: 'Dr. Benjamin Cole',
    specialization: 'Cardiology',
    hospital: 'Mercy General Heart Institute',
    hospitalAddress: '310 Mercy Blvd, San Francisco, CA',
    phone: '+1 (415) 611-2185',
    email: 'b.cole@mercyheart.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[0],
    coverUrl: DEMO_MEDIA.hospitalCovers[0],
    consultationHours: 'Mon – Fri · 08:00 AM – 05:00 PM',
    licenseNumber: 'CA-MD-730519',
    verified: true,
    status: 'On Rounds',
    bio: 'Structural cardiologist focused on transcatheter valve repair and cardiac ICU care.',
    tags: ['Cardiology', 'Valve Care'],
    patientCount: 0,
    createdAt: '2026-09-21T14:25:00.000Z',
    updatedAt: '2026-11-20T18:00:00.000Z',
  },
  {
    id: 'doc-118',
    name: 'Dr. Hannah Lindholm',
    specialization: 'Pediatrics',
    hospital: 'Beacon Children’s Medical Center',
    hospitalAddress: '88 Harbor Blvd, Oakland, CA',
    phone: '+1 (510) 612-3296',
    email: 'h.lindholm@beaconchildrens.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[1],
    coverUrl: DEMO_MEDIA.hospitalCovers[1],
    consultationHours: 'Mon – Fri · 08:30 AM – 04:30 PM',
    licenseNumber: 'CA-MD-804912',
    verified: true,
    status: 'Available Now',
    bio: 'Pediatric endocrinologist managing juvenile diabetes and growth disorders.',
    tags: ['Pediatrics', 'Endocrinology'],
    patientCount: 0,
    createdAt: '2026-09-19T11:30:00.000Z',
    updatedAt: '2026-11-20T12:10:00.000Z',
  },
  {
    id: 'doc-119',
    name: 'Dr. Rafael Mendoza',
    specialization: 'Neurology',
    hospital: 'Pacific Neuroscience Institute',
    hospitalAddress: '1200 Bayshore Blvd, San Francisco, CA',
    phone: '+1 (415) 613-4307',
    email: 'r.mendoza@pacificneuro.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[2],
    coverUrl: DEMO_MEDIA.hospitalCovers[0],
    consultationHours: 'Mon – Thu · 08:00 AM – 05:00 PM',
    licenseNumber: 'CA-MD-625831',
    verified: true,
    status: 'Available Now',
    bio: 'Neuromuscular specialist performing EMG diagnostics and neuropathy care.',
    tags: ['Neurology', 'Neuromuscular'],
    patientCount: 0,
    createdAt: '2026-09-17T08:50:00.000Z',
    updatedAt: '2026-11-19T14:45:00.000Z',
  },
  {
    id: 'doc-120',
    name: 'Dr. Chloe Tremblay',
    specialization: 'Orthopedics',
    hospital: 'Summit Orthopedic & Spine Hospital',
    hospitalAddress: '2150 Crestline Way, Palo Alto, CA',
    phone: '+1 (650) 614-5418',
    email: 'c.tremblay@summitortho.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[3],
    coverUrl: DEMO_MEDIA.hospitalCovers[1],
    consultationHours: 'Mon – Fri · 09:00 AM – 05:00 PM',
    licenseNumber: 'CA-MD-589147',
    verified: true,
    status: 'In Consultation',
    bio: 'Hand and wrist microvascular surgeon specializing in tendon repair.',
    tags: ['Orthopedics', 'Hand Surgery'],
    patientCount: 0,
    createdAt: '2026-09-15T10:15:00.000Z',
    updatedAt: '2026-11-19T09:30:00.000Z',
  },
  {
    id: 'doc-121',
    name: 'Dr. Tariq Al-Hassan',
    specialization: 'Cardiology',
    hospital: 'St. Jude Heart & Vascular Center',
    hospitalAddress: '450 Medical Plaza Drive, San Francisco, CA',
    phone: '+1 (415) 615-6529',
    email: 't.alhassan@stjudeheart.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[0],
    coverUrl: DEMO_MEDIA.hospitalCovers[0],
    consultationHours: 'Mon – Fri · 08:00 AM – 04:00 PM',
    licenseNumber: 'CA-MD-741956',
    verified: true,
    status: 'Available Now',
    bio: 'Preventive cardiologist focusing on lipidology and cardiac stress imaging.',
    tags: ['Cardiology', 'Lipidology'],
    patientCount: 0,
    createdAt: '2026-09-13T13:00:00.000Z',
    updatedAt: '2026-11-18T16:20:00.000Z',
  },
  {
    id: 'doc-122',
    name: 'Dr. Grace O’Donnell',
    specialization: 'Dermatology',
    hospital: 'ClearView Clinical Dermatology',
    hospitalAddress: '905 Sutter Street, San Francisco, CA',
    phone: '+1 (415) 616-7630',
    email: 'g.odonnell@clearviewderm.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[1],
    coverUrl: DEMO_MEDIA.hospitalCovers[1],
    consultationHours: 'Tue – Sat · 09:00 AM – 05:00 PM',
    licenseNumber: 'CA-MD-938261',
    verified: true,
    status: 'Off Duty',
    bio: 'Clinical dermatologist treating contact dermatitis and allergic skin conditions.',
    tags: ['Dermatology', 'Allergy'],
    patientCount: 0,
    createdAt: '2026-09-11T09:20:00.000Z',
    updatedAt: '2026-11-18T11:00:00.000Z',
  },
  {
    id: 'doc-123',
    name: 'Dr. Victor Kovalenko',
    specialization: 'Neurology',
    hospital: 'Pacific Neuroscience Institute',
    hospitalAddress: '1200 Bayshore Blvd, San Francisco, CA',
    phone: '+1 (415) 617-8741',
    email: 'v.kovalenko@pacificneuro.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[2],
    coverUrl: DEMO_MEDIA.hospitalCovers[0],
    consultationHours: 'Mon – Fri · 08:30 AM – 05:00 PM',
    licenseNumber: 'CA-MD-667402',
    verified: true,
    status: 'On Rounds',
    bio: 'Neuro-critical care specialist overseeing acute brain injury recovery.',
    tags: ['Neurology', 'Neuro-ICU'],
    patientCount: 0,
    createdAt: '2026-09-09T12:40:00.000Z',
    updatedAt: '2026-11-17T15:10:00.000Z',
  },
  {
    id: 'doc-124',
    name: 'Dr. Maya Subramanian',
    specialization: 'Pediatrics',
    hospital: 'Bayview Children’s Medical Center',
    hospitalAddress: '780 Harbor View Avenue, Oakland, CA',
    phone: '+1 (510) 618-9852',
    email: 'm.subramanian@bayviewchildrens.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[3],
    coverUrl: DEMO_MEDIA.hospitalCovers[1],
    consultationHours: 'Mon – Fri · 08:00 AM – 04:00 PM',
    licenseNumber: 'CA-MD-819354',
    verified: true,
    status: 'Available Now',
    bio: 'Pediatric infectious disease and immunization consultant.',
    tags: ['Pediatrics', 'Infectious Disease'],
    patientCount: 0,
    createdAt: '2026-09-07T10:05:00.000Z',
    updatedAt: '2026-11-17T10:00:00.000Z',
  },
  {
    id: 'doc-125',
    name: 'Dr. Lucas Bergstrom',
    specialization: 'Orthopedics',
    hospital: 'Summit Orthopedic & Spine Hospital',
    hospitalAddress: '2150 Crestline Way, Palo Alto, CA',
    phone: '+1 (650) 619-0963',
    email: 'l.bergstrom@summitortho.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[0],
    coverUrl: DEMO_MEDIA.hospitalCovers[0],
    consultationHours: 'Mon – Thu · 07:30 AM – 04:00 PM',
    licenseNumber: 'CA-MD-534829',
    verified: true,
    status: 'Available Now',
    bio: 'Hip and knee arthroplasty specialist using robotic-assisted alignment.',
    tags: ['Orthopedics', 'Arthroplasty'],
    patientCount: 0,
    createdAt: '2026-09-05T08:15:00.000Z',
    updatedAt: '2026-11-16T13:50:00.000Z',
  },
  {
    id: 'doc-126',
    name: 'Dr. Nadia Al-Mansoor',
    specialization: 'Cardiology',
    hospital: 'Mercy General Heart Institute',
    hospitalAddress: '310 Mercy Blvd, San Francisco, CA',
    phone: '+1 (415) 620-1074',
    email: 'n.almansoor@mercyheart.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[1],
    coverUrl: DEMO_MEDIA.hospitalCovers[1],
    consultationHours: 'Mon – Fri · 09:00 AM – 05:30 PM',
    licenseNumber: 'CA-MD-795103',
    verified: true,
    status: 'In Consultation',
    bio: 'Women’s cardiovascular health and pregnancy cardiology specialist.',
    tags: ['Cardiology', 'Preventive Care'],
    patientCount: 0,
    createdAt: '2026-09-03T11:45:00.000Z',
    updatedAt: '2026-11-16T09:20:00.000Z',
  },
  {
    id: 'doc-127',
    name: 'Dr. Daniel Takahashi',
    specialization: 'Dermatology',
    hospital: 'ClearView Clinical Dermatology',
    hospitalAddress: '905 Sutter Street, San Francisco, CA',
    phone: '+1 (415) 621-2185',
    email: 'd.takahashi@clearviewderm.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[2],
    coverUrl: DEMO_MEDIA.hospitalCovers[0],
    consultationHours: 'Mon – Fri · 09:30 AM – 05:30 PM',
    licenseNumber: 'CA-MD-902468',
    verified: true,
    status: 'Available Now',
    bio: 'Laser and medical dermatology specialist for chronic inflammatory conditions.',
    tags: ['Dermatology', 'Inflammatory'],
    patientCount: 0,
    createdAt: '2026-09-01T14:00:00.000Z',
    updatedAt: '2026-11-15T16:10:00.000Z',
  },
  {
    id: 'doc-128',
    name: 'Dr. Evelyn Sinclair',
    specialization: 'Neurology',
    hospital: 'Pacific Neuroscience Institute',
    hospitalAddress: '1200 Bayshore Blvd, San Francisco, CA',
    phone: '+1 (415) 622-3296',
    email: 'e.sinclair@pacificneuro.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[3],
    coverUrl: DEMO_MEDIA.hospitalCovers[1],
    consultationHours: 'Tue – Fri · 09:00 AM – 05:00 PM',
    licenseNumber: 'CA-MD-681357',
    verified: true,
    status: 'Available Now',
    bio: 'Cognitive neurology specialist managing memory disorders and early dementia.',
    tags: ['Neurology', 'Memory Clinic'],
    patientCount: 0,
    createdAt: '2026-08-29T09:30:00.000Z',
    updatedAt: '2026-11-15T10:30:00.000Z',
  },
  {
    id: 'doc-129',
    name: 'Dr. Mateo Silva',
    specialization: 'Pediatrics',
    hospital: 'Beacon Children’s Medical Center',
    hospitalAddress: '88 Harbor Blvd, Oakland, CA',
    phone: '+1 (510) 623-4307',
    email: 'm.silva@beaconchildrens.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[0],
    coverUrl: DEMO_MEDIA.hospitalCovers[0],
    consultationHours: 'Mon – Fri · 08:30 AM – 05:00 PM',
    licenseNumber: 'CA-MD-854219',
    verified: true,
    status: 'On Rounds',
    bio: 'Neonatal and pediatric cardiology follow-up attending physician.',
    tags: ['Pediatrics', 'Neonatal'],
    patientCount: 0,
    createdAt: '2026-08-27T10:50:00.000Z',
    updatedAt: '2026-11-14T17:40:00.000Z',
  },
  {
    id: 'doc-130',
    name: 'Dr. Zoe Pellegrini',
    specialization: 'Orthopedics',
    hospital: 'Summit Orthopedic & Spine Hospital',
    hospitalAddress: '2150 Crestline Way, Palo Alto, CA',
    phone: '+1 (650) 624-5418',
    email: 'z.pellegrini@summitortho.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[1],
    coverUrl: DEMO_MEDIA.hospitalCovers[1],
    consultationHours: 'Mon – Fri · 08:00 AM – 04:30 PM',
    licenseNumber: 'CA-MD-576901',
    verified: true,
    status: 'Off Duty',
    bio: 'Foot and ankle orthopedic reconstructive specialist.',
    tags: ['Orthopedics', 'Sports Injury'],
    patientCount: 0,
    createdAt: '2026-08-25T13:15:00.000Z',
    updatedAt: '2026-11-14T12:00:00.000Z',
  },
  {
    id: 'doc-131',
    name: 'Dr. Isaac Rosenberg',
    specialization: 'Cardiology',
    hospital: 'St. Jude Heart & Vascular Center',
    hospitalAddress: '450 Medical Plaza Drive, San Francisco, CA',
    phone: '+1 (415) 625-6529',
    email: 'i.rosenberg@stjudeheart.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[2],
    coverUrl: DEMO_MEDIA.hospitalCovers[0],
    consultationHours: 'Mon – Thu · 08:30 AM – 05:00 PM',
    licenseNumber: 'CA-MD-712485',
    verified: true,
    status: 'Available Now',
    bio: 'Peripheral vascular and aortic disease cardiologist.',
    tags: ['Cardiology', 'Vascular'],
    patientCount: 0,
    createdAt: '2026-08-23T09:10:00.000Z',
    updatedAt: '2026-11-13T15:30:00.000Z',
  },
  {
    id: 'doc-132',
    name: 'Dr. Fatima Zahra',
    specialization: 'Dermatology',
    hospital: 'ClearView Clinical Dermatology',
    hospitalAddress: '905 Sutter Street, San Francisco, CA',
    phone: '+1 (415) 626-7630',
    email: 'f.zahra@clearviewderm.org',
    avatarUrl: DEMO_MEDIA.doctorAvatars[3],
    coverUrl: DEMO_MEDIA.hospitalCovers[1],
    consultationHours: 'Mon – Fri · 09:00 AM – 05:00 PM',
    licenseNumber: 'CA-MD-949820',
    verified: true,
    status: 'Available Now',
    bio: 'Immunodermatology clinician focusing on psoriasis and vitiligo therapies.',
    tags: ['Dermatology', 'Immunodermatology'],
    patientCount: 0,
    createdAt: '2026-08-21T11:25:00.000Z',
    updatedAt: '2026-11-13T09:45:00.000Z',
  },
];

const INITIAL_DEMO_PATIENTS: Patient[] = [
  {
    id: 'pat-501',
    medicalRecordNumber: 'MRN-2026-0841',
    name: 'Eleanor Whitfield',
    age: 64,
    gender: 'Female',
    phone: '+1 (415) 555-0142',
    email: 'e.whitfield@example.com',
    condition: 'Atrial Fibrillation',
    status: 'Under Observation',
    assignedDoctorId: 'doc-101',
    visitDate: '2026-11-30',
    createdAt: '2026-11-30T08:40:00.000Z',
    notes: 'Scheduled for 48-hour Holter review and anticoagulation titration.',
  },
  {
    id: 'pat-502',
    medicalRecordNumber: 'MRN-2026-0840',
    name: 'Julian Morales',
    age: 52,
    gender: 'Male',
    phone: '+1 (415) 555-0188',
    email: 'j.morales@example.com',
    condition: 'Hypertensive Heart Disease',
    status: 'Stable',
    assignedDoctorId: 'doc-101',
    visitDate: '2026-11-29',
    createdAt: '2026-11-29T10:15:00.000Z',
    notes: 'Blood pressure responding well to combination therapy.',
  },
  {
    id: 'pat-503',
    medicalRecordNumber: 'MRN-2026-0839',
    name: 'Sophia Al-Mansoor',
    age: 37,
    gender: 'Female',
    phone: '+1 (415) 555-0194',
    email: 's.almansoor@example.com',
    condition: 'Chronic Vestibular Migraine',
    status: 'Recovering',
    assignedDoctorId: 'doc-102',
    visitDate: '2026-11-29',
    createdAt: '2026-11-29T14:20:00.000Z',
    notes: 'CGRP preventive protocol initiated; symptom frequency reduced by 60%.',
  },
  {
    id: 'pat-504',
    medicalRecordNumber: 'MRN-2026-0838',
    name: 'Liam O’Connor',
    age: 11,
    gender: 'Male',
    phone: '+1 (510) 555-0131',
    email: 'parent.oconnor@example.com',
    condition: 'Acute Pediatric Asthma',
    status: 'Stable',
    assignedDoctorId: 'doc-103',
    visitDate: '2026-11-28',
    createdAt: '2026-11-28T11:05:00.000Z',
    notes: 'Peak flow normalized; updated spacer inhaler action plan.',
  },
  {
    id: 'pat-505',
    medicalRecordNumber: 'MRN-2026-0837',
    name: 'Arthur Pendelton',
    age: 71,
    gender: 'Male',
    phone: '+1 (650) 555-0177',
    email: 'a.pendelton@example.com',
    condition: 'Post-Op ACL & Meniscus Repair',
    status: 'Recovering',
    assignedDoctorId: 'doc-104',
    visitDate: '2026-11-28',
    createdAt: '2026-11-28T09:50:00.000Z',
    notes: 'Week 4 physical therapy milestone achieved with 115-degree flexion.',
  },
  {
    id: 'pat-506',
    medicalRecordNumber: 'MRN-2026-0836',
    name: 'Hannah Lindqvist',
    age: 45,
    gender: 'Female',
    phone: '+1 (415) 555-0163',
    email: 'h.lindqvist@example.com',
    condition: 'Acute Coronary Syndrome',
    status: 'Critical',
    assignedDoctorId: 'doc-101',
    visitDate: '2026-11-30',
    createdAt: '2026-11-30T07:10:00.000Z',
    notes: 'Post-PCI ICU step-down monitoring; serial troponins trending down.',
  },
  {
    id: 'pat-507',
    medicalRecordNumber: 'MRN-2026-0835',
    name: 'Noah Takahashi',
    age: 29,
    gender: 'Male',
    phone: '+1 (415) 555-0129',
    email: 'n.takahashi@example.com',
    condition: 'Focal Epilepsy',
    status: 'Stable',
    assignedDoctorId: 'doc-102',
    visitDate: '2026-11-27',
    createdAt: '2026-11-27T15:30:00.000Z',
    notes: 'Seizure-free for 9 months; routine EEG and serum levels ordered.',
  },
  {
    id: 'pat-508',
    medicalRecordNumber: 'MRN-2026-0834',
    name: 'Maya Patel',
    age: 8,
    gender: 'Female',
    phone: '+1 (510) 555-0149',
    email: 'family.patel@example.com',
    condition: 'Seasonal Viral Bronchitis',
    status: 'Discharged',
    assignedDoctorId: 'doc-103',
    visitDate: '2026-11-25',
    createdAt: '2026-11-25T16:15:00.000Z',
    notes: 'Cleared for return to school; follow-up tele-visit scheduled.',
  },
  {
    id: 'pat-509',
    medicalRecordNumber: 'MRN-2026-0833',
    name: 'Robert Sterling',
    age: 58,
    gender: 'Male',
    phone: '+1 (415) 555-0115',
    email: 'r.sterling@example.com',
    condition: 'Mitral Valve Regurgitation',
    status: 'Under Observation',
    assignedDoctorId: 'doc-101',
    visitDate: '2026-11-24',
    createdAt: '2026-11-24T13:00:00.000Z',
    notes: 'Transesophageal echo reviewed; stable ejection fraction at 58%.',
  },
  {
    id: 'pat-510',
    medicalRecordNumber: 'MRN-2026-0832',
    name: 'Grace Kim',
    age: 41,
    gender: 'Female',
    phone: '+1 (415) 555-0158',
    email: 'g.kim@example.com',
    condition: 'Atopic Dermatitis Flare',
    status: 'Recovering',
    assignedDoctorId: 'doc-106',
    visitDate: '2026-11-22',
    createdAt: '2026-11-22T11:40:00.000Z',
    notes: 'Topical calcineurin regimen showing clear lesion resolution.',
  },
  {
    id: 'pat-511',
    medicalRecordNumber: 'MRN-2026-0831',
    name: 'Victor Alvarez',
    age: 66,
    gender: 'Male',
    phone: '+1 (415) 555-0172',
    email: 'v.alvarez@example.com',
    condition: 'Ventricular Tachycardia',
    status: 'Under Observation',
    assignedDoctorId: 'doc-105',
    visitDate: '2026-11-21',
    createdAt: '2026-11-21T09:10:00.000Z',
    notes: 'ICD telemetry interrogation clear; antiarrhythmic dose maintained.',
  },
  {
    id: 'pat-512',
    medicalRecordNumber: 'MRN-2026-0830',
    name: 'Clara Johansson',
    age: 33,
    gender: 'Female',
    phone: '+1 (650) 555-0181',
    email: 'c.johansson@example.com',
    condition: 'Lumbar Disc Herniation',
    status: 'Stable',
    assignedDoctorId: 'doc-104',
    visitDate: '2026-11-18',
    createdAt: '2026-11-18T14:50:00.000Z',
    notes: 'Conservative core stabilization and epidural follow-up scheduled.',
  },
  {
    id: 'pat-513',
    medicalRecordNumber: 'MRN-2026-0829',
    name: 'Owen Brooks',
    age: 6,
    gender: 'Male',
    phone: '+1 (510) 555-0166',
    email: 'brooks.home@example.com',
    condition: 'Pediatric Ear Infection',
    status: 'Discharged',
    assignedDoctorId: 'doc-103',
    visitDate: '2026-11-15',
    createdAt: '2026-11-15T10:30:00.000Z',
    notes: 'Completed antibiotic course; tympanic membrane clear.',
  },
  {
    id: 'pat-514',
    medicalRecordNumber: 'MRN-2026-0828',
    name: 'Beatrice Vance',
    age: 60,
    gender: 'Female',
    phone: '+1 (415) 555-0199',
    email: 'b.vance@example.com',
    condition: 'Transient Ischemic Attack',
    status: 'Critical',
    assignedDoctorId: 'doc-102',
    visitDate: '2026-11-30',
    createdAt: '2026-11-30T06:55:00.000Z',
    notes: 'Carotid Doppler and brain MRA under acute neuro-unit observation.',
  },
  {
    id: 'pat-515',
    medicalRecordNumber: 'MRN-2026-0827',
    name: 'Daniel Park',
    age: 49,
    gender: 'Male',
    phone: '+1 (415) 555-0124',
    email: 'd.park@example.com',
    condition: 'Sinus Bradycardia',
    status: 'Stable',
    assignedDoctorId: 'doc-105',
    visitDate: '2026-11-12',
    createdAt: '2026-11-12T12:00:00.000Z',
    notes: 'Asymptomatic nocturnal bradycardia; cleared for normal exercise.',
  },
];

const INITIAL_MONTHLY_STATS: MonthlyPatientStat[] = [
  { month: 'Jun', newPatients: 42, activeCases: 118, discharged: 34 },
  { month: 'Jul', newPatients: 48, activeCases: 126, discharged: 39 },
  { month: 'Aug', newPatients: 55, activeCases: 134, discharged: 44 },
  { month: 'Sep', newPatients: 51, activeCases: 139, discharged: 46 },
  { month: 'Oct', newPatients: 64, activeCases: 148, discharged: 52 },
  { month: 'Nov', newPatients: 73, activeCases: 162, discharged: 58 },
];

export const INITIAL_DEMO_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Critical Case Intake',
    description: 'Beatrice Vance admitted to Neuro-Unit under Dr. Anya Sharma.',
    timestamp: '12 mins ago',
    read: false,
    href: '/doctors/doc-102',
  },
  {
    id: 'notif-2',
    title: 'New Cardiology Assignment',
    description: 'Hannah Lindqvist assigned to Dr. Marcus Harrison.',
    timestamp: '48 mins ago',
    read: false,
    href: '/doctors/doc-101',
  },
  {
    id: 'notif-3',
    title: 'Monthly Audit Ready',
    description: 'November 2026 clinical caseload statistics updated.',
    timestamp: '3 hours ago',
    read: true,
    href: '/dashboard',
  },
];

const INITIAL_SCHEDULE_BY_DAY: Record<string, ScheduleSlot[]> = {
  '2026-11-30': [
    {
      id: 'slot-1',
      dayKey: '2026-11-30',
      time: '09:00 AM',
      title: 'Cardiology ICU Rounds',
      subtitle: 'Reviewing post-PCI telemetry and Holter updates',
      doctorId: 'doc-101',
      doctorName: 'Dr. Marcus Harrison',
      doctorAvatar: DEMO_MEDIA.doctorAvatars[0],
      patientCount: 4,
      completed: true,
      featured: true,
    },
    {
      id: 'slot-2',
      dayKey: '2026-11-30',
      time: '11:30 AM',
      title: 'Neurovascular Case Review',
      subtitle: 'Acute TIA MRA diagnostics & care plan',
      doctorId: 'doc-102',
      doctorName: 'Dr. Anya Sharma',
      doctorAvatar: DEMO_MEDIA.doctorAvatars[1],
      patientCount: 3,
      completed: true,
    },
    {
      id: 'slot-3',
      dayKey: '2026-11-30',
      time: '02:15 PM',
      title: 'Pediatric Outpatient Intake',
      subtitle: 'Respiratory & developmental wellness checks',
      doctorId: 'doc-103',
      doctorName: 'Dr. David Chen',
      doctorAvatar: DEMO_MEDIA.doctorAvatars[2],
      patientCount: 3,
      completed: false,
    },
    {
      id: 'slot-4',
      dayKey: '2026-11-30',
      time: '04:00 PM',
      title: 'Orthopedic Mobility Follow-up',
      subtitle: 'Post-op ACL rehabilitation milestone assessment',
      doctorId: 'doc-104',
      doctorName: 'Dr. Katherine Evans',
      doctorAvatar: DEMO_MEDIA.doctorAvatars[3],
      patientCount: 2,
      completed: false,
    },
  ],
  '2026-12-01': [
    {
      id: 'slot-5',
      dayKey: '2026-12-01',
      time: '08:30 AM',
      title: 'Electrophysiology Clinic',
      subtitle: 'ICD device interrogation and rhythm telemetry',
      doctorId: 'doc-105',
      doctorName: 'Dr. Samuel Okafor',
      doctorAvatar: DEMO_MEDIA.doctorAvatars[0],
      patientCount: 2,
      completed: false,
      featured: true,
    },
    {
      id: 'slot-6',
      dayKey: '2026-12-01',
      time: '01:00 PM',
      title: 'Dermatology Screening Panel',
      subtitle: 'Digital dermoscopy & autoimmune skin clinic',
      doctorId: 'doc-106',
      doctorName: 'Dr. Claire Beaumont',
      doctorAvatar: DEMO_MEDIA.doctorAvatars[1],
      patientCount: 1,
      completed: false,
    },
  ],
  '2026-12-02': [
    {
      id: 'slot-7',
      dayKey: '2026-12-02',
      time: '10:00 AM',
      title: 'Joint Cardiology Conference',
      subtitle: 'Monthly surgical & catheter lab coordination',
      doctorId: 'doc-101',
      doctorName: 'Dr. Marcus Harrison',
      doctorAvatar: DEMO_MEDIA.doctorAvatars[0],
      patientCount: 6,
      completed: false,
      featured: true,
    },
  ],
};

// In-memory transient demo store (session-only preview, never permanent DB)
class DemoStore {
  doctors: Doctor[] = INITIAL_DEMO_DOCTORS.map((d) => ({ ...d }));
  patients: Patient[] = INITIAL_DEMO_PATIENTS.map((p) => ({ ...p }));
  scheduleByDay: Record<string, ScheduleSlot[]> = { ...INITIAL_SCHEDULE_BY_DAY };

  private hydratePatientDoctor(patient: Patient): Patient {
    if (!patient.assignedDoctorId) {
      return {
        ...patient,
        assignedDoctorName: undefined,
        assignedDoctorSpecialization: undefined,
      };
    }
    const doc = this.doctors.find((d) => d.id === patient.assignedDoctorId);
    return {
      ...patient,
      assignedDoctorName: doc?.name,
      assignedDoctorSpecialization: doc?.specialization,
    };
  }

  private recomputeDoctorCounts() {
    this.doctors = this.doctors.map((doc) => ({
      ...doc,
      patientCount: this.patients.filter((p) => p.assignedDoctorId === doc.id).length,
    }));
  }

  getDoctors(params: DoctorQueryParams = {}): PaginatedResponse<Doctor> {
    this.recomputeDoctorCounts();
    const {
      search = '',
      specialization = 'All',
      dateFrom,
      dateTo,
      page = 1,
      limit = 8,
    } = params;

    const q = search.trim().toLowerCase();

    const filtered = this.doctors.filter((doc) => {
      const matchesSearch =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q) ||
        doc.hospital.toLowerCase().includes(q) ||
        doc.licenseNumber.toLowerCase().includes(q) ||
        doc.email.toLowerCase().includes(q);

      const matchesSpec =
        !specialization ||
        specialization === 'All' ||
        doc.specialization.toLowerCase() === specialization.toLowerCase();

      const createdDate = doc.createdAt.slice(0, 10);
      const matchesFrom = !dateFrom || createdDate >= dateFrom;
      const matchesTo = !dateTo || createdDate <= dateTo;

      return matchesSearch && matchesSpec && matchesFrom && matchesTo;
    });

    const sorted = [...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * limit;

    return {
      data: sorted.slice(start, start + limit),
      meta: {
        page: safePage,
        limit,
        total,
        totalPages,
      },
    };
  }

  getDoctorById(id: string): Doctor | undefined {
    this.recomputeDoctorCounts();
    return this.doctors.find((d) => d.id === id);
  }

  createDoctor(input: Omit<Doctor, 'id' | 'createdAt' | 'updatedAt' | 'patientCount'>): Doctor {
    const now = new Date().toISOString();
    const newDoctor: Doctor = {
      ...input,
      id: `doc-${Date.now().toString(36)}`,
      patientCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    this.doctors = [newDoctor, ...this.doctors];
    return newDoctor;
  }

  updateDoctor(id: string, patch: Partial<Doctor>): Doctor | undefined {
    const idx = this.doctors.findIndex((d) => d.id === id);
    if (idx === -1) return undefined;
    const updated: Doctor = {
      ...this.doctors[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    this.doctors[idx] = updated;
    this.recomputeDoctorCounts();
    return this.doctors[idx];
  }

  deleteDoctor(id: string): boolean {
    const exists = this.doctors.some((d) => d.id === id);
    if (!exists) return false;
    this.doctors = this.doctors.filter((d) => d.id !== id);
    this.patients = this.patients.map((p) =>
      p.assignedDoctorId === id ? { ...p, assignedDoctorId: null } : p
    );
    return true;
  }

  getPatients(params: PatientQueryParams = {}): PaginatedResponse<Patient> {
    const {
      search = '',
      condition = '',
      status = 'All',
      doctorId,
      dateFrom,
      dateTo,
      page = 1,
      limit = 8,
    } = params;

    const q = search.trim().toLowerCase();
    const condQ = condition.trim().toLowerCase();

    const hydrated = this.patients.map((p) => this.hydratePatientDoctor(p));

    const filtered = hydrated.filter((p) => {
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.medicalRecordNumber.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q);

      const matchesCondition =
        !condQ || condQ === 'all' || p.condition.toLowerCase().includes(condQ);

      const matchesStatus = !status || status === 'All' || p.status === status;
      const matchesDoctor =
        !doctorId || doctorId === 'All' || p.assignedDoctorId === doctorId;
      const matchesFrom = !dateFrom || p.visitDate >= dateFrom;
      const matchesTo = !dateTo || p.visitDate <= dateTo;

      return (
        matchesSearch &&
        matchesCondition &&
        matchesStatus &&
        matchesDoctor &&
        matchesFrom &&
        matchesTo
      );
    });

    const sorted = [...filtered].sort((a, b) => b.visitDate.localeCompare(a.visitDate));
    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * limit;

    return {
      data: sorted.slice(start, start + limit),
      meta: {
        page: safePage,
        limit,
        total,
        totalPages,
      },
    };
  }

  getPatientById(id: string): Patient | undefined {
    const found = this.patients.find((p) => p.id === id);
    return found ? this.hydratePatientDoctor(found) : undefined;
  }

  getPatientsPerDoctor(specialization?: string) {
    this.recomputeDoctorCounts();
    const filteredDoctors =
      specialization && specialization !== 'All'
        ? this.doctors.filter(
            (d) => d.specialization.toLowerCase() === specialization.toLowerCase()
          )
        : this.doctors;

    return filteredDoctors.map((doc) => ({
      doctorId: doc.id,
      doctorName: doc.name,
      shortName: doc.name.replace(/^Dr\.\s+/, ''),
      specialization: doc.specialization,
      patientCount: this.patients.filter((p) => p.assignedDoctorId === doc.id)
        .length,
    }));
  }

  getMonthlyStatistics(): MonthlyPatientStat[] {
    return INITIAL_MONTHLY_STATS;
  }

  createPatient(
    input: Omit<Patient, 'id' | 'medicalRecordNumber' | 'createdAt'>
  ): Patient {
    const now = new Date().toISOString();
    const num = Math.floor(1000 + Math.random() * 9000);
    const created: Patient = {
      ...input,
      id: `pat-${Date.now().toString(36)}`,
      medicalRecordNumber: `MRN-2026-${num}`,
      createdAt: now,
    };
    this.patients = [created, ...this.patients];
    this.recomputeDoctorCounts();
    return this.hydratePatientDoctor(created);
  }

  updatePatient(id: string, patch: Partial<Patient>): Patient | undefined {
    const idx = this.patients.findIndex((p) => p.id === id);
    if (idx === -1) return undefined;
    this.patients[idx] = { ...this.patients[idx], ...patch };
    this.recomputeDoctorCounts();
    return this.hydratePatientDoctor(this.patients[idx]);
  }

  deletePatient(id: string): boolean {
    const exists = this.patients.some((p) => p.id === id);
    if (!exists) return false;
    this.patients = this.patients.filter((p) => p.id !== id);
    this.recomputeDoctorCounts();
    return true;
  }

  toggleScheduleSlot(dayKey: string, slotId: string): ScheduleSlot[] {
    const daySlots = this.scheduleByDay[dayKey] ?? [];
    this.scheduleByDay[dayKey] = daySlots.map((slot) =>
      slot.id === slotId ? { ...slot, completed: !slot.completed } : slot
    );
    return this.scheduleByDay[dayKey];
  }

  getDashboardStats(params?: {
    dateFrom?: string;
    dateTo?: string;
    specialization?: string;
  }): DashboardStats {
    this.recomputeDoctorCounts();
    const { dateFrom, dateTo, specialization } = params ?? {};

    const filteredDoctors =
      specialization && specialization !== 'All'
        ? this.doctors.filter(
            (d) => d.specialization.toLowerCase() === specialization.toLowerCase()
          )
        : this.doctors;

    const doctorIds = new Set(filteredDoctors.map((d) => d.id));

    const filteredPatients = this.patients
      .map((p) => this.hydratePatientDoctor(p))
      .filter((p) => {
        const matchesDoc =
          !specialization ||
          specialization === 'All' ||
          (p.assignedDoctorId && doctorIds.has(p.assignedDoctorId));
        const matchesFrom = !dateFrom || p.visitDate >= dateFrom;
        const matchesTo = !dateTo || p.visitDate <= dateTo;
        return matchesDoc && matchesFrom && matchesTo;
      });

    // New patients within last 7 days (anchored to 2026-11-23 .. 2026-11-30 if no dateFrom)
    const recentThreshold = dateFrom || '2026-11-23';
    const newPatientsCount = filteredPatients.filter(
      (p) => p.visitDate >= recentThreshold
    ).length;

    const criticalCases = filteredPatients.filter((p) => p.status === 'Critical').length;
    const recoveredOrStable = filteredPatients.filter(
      (p) =>
        p.status === 'Recovering' ||
        p.status === 'Stable' ||
        p.status === 'Discharged'
    ).length;
    const recoveryRate =
      filteredPatients.length > 0
        ? Math.round((recoveredOrStable / filteredPatients.length) * 100)
        : 0;

    return {
      totalDoctors: filteredDoctors.length,
      activeDoctors: filteredDoctors.filter((d) => d.status !== 'Off Duty').length,
      totalPatients: filteredPatients.length,
      newPatients: newPatientsCount,
      criticalCases,
      recoveryRate,
      monthlyStats: INITIAL_MONTHLY_STATS,
      patientsPerDoctor: filteredDoctors.map((doc) => ({
        doctorId: doc.id,
        doctorName: doc.name,
        shortName: doc.name.replace(/^Dr\.\s+/, ''),
        specialization: doc.specialization,
        patientCount: this.patients.filter((p) => p.assignedDoctorId === doc.id).length,
      })),
      recentDoctors: [...filteredDoctors]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 5),
      recentPatients: [...filteredPatients]
        .sort((a, b) => b.visitDate.localeCompare(a.visitDate))
        .slice(0, 6),
      scheduleByDay: this.scheduleByDay,
    };
  }
}

export const demoStore = new DemoStore();
