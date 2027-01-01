/**
 * Security Rules Verification Suite — Alya Dara Make-Up
 * Verifies that all "Dirty Dozen" adversarial payloads are rejected (PERMISSION_DENIED).
 */

export interface AuthContext {
  uid: string;
  email: string;
  email_verified: boolean;
}

export interface DirtyDozenTestCase {
  id: number;
  name: string;
  collectionPath: string;
  docId: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: AuthContext | null;
  existingData?: Record<string, unknown>;
  incomingData?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

const VALID_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
const VALID_DATE_REGEX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const SERVER_NOW = 'SERVER_REQUEST_TIME';

function isValidId(id: string): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && VALID_ID_REGEX.test(id);
}

function isSignedIn(auth: AuthContext | null): auth is AuthContext {
  return auth !== null && Boolean(auth.uid);
}

function isVerifiedUser(auth: AuthContext | null): boolean {
  return isSignedIn(auth) && auth.email_verified === true;
}

function isBootstrappedAdmin(auth: AuthContext | null): boolean {
  return isVerifiedUser(auth) && auth?.email === 'adjipangestu0802@gmail.com';
}

function isValidReservation(data: Record<string, unknown>, authUid: string): boolean {
  const requiredKeys = [
    'ownerId',
    'bookingCode',
    'clientName',
    'clientEmail',
    'whatsapp',
    'eventDate',
    'timeSlotLabel',
    'prepLockTime',
    'targetFinishTime',
    'personCount',
    'packageName',
    'venueAddress',
    'totalAmount',
    'amountDueNow',
    'paymentPlan',
    'status',
    'createdAt',
    'updatedAt',
  ];
  const keys = Object.keys(data);
  if (!requiredKeys.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => requiredKeys.includes(k))) return false;

  return (
    typeof data.ownerId === 'string' &&
    data.ownerId.length >= 1 &&
    data.ownerId.length <= 128 &&
    VALID_ID_REGEX.test(data.ownerId) &&
    data.ownerId === authUid &&
    typeof data.bookingCode === 'string' &&
    data.bookingCode.length >= 3 &&
    data.bookingCode.length <= 64 &&
    VALID_ID_REGEX.test(data.bookingCode) &&
    typeof data.clientName === 'string' &&
    data.clientName.length >= 1 &&
    data.clientName.length <= 120 &&
    typeof data.clientEmail === 'string' &&
    data.clientEmail.length >= 3 &&
    data.clientEmail.length <= 200 &&
    typeof data.whatsapp === 'string' &&
    data.whatsapp.length >= 6 &&
    data.whatsapp.length <= 40 &&
    typeof data.eventDate === 'string' &&
    data.eventDate.length === 10 &&
    VALID_DATE_REGEX.test(data.eventDate) &&
    typeof data.timeSlotLabel === 'string' &&
    data.timeSlotLabel.length >= 1 &&
    data.timeSlotLabel.length <= 240 &&
    typeof data.prepLockTime === 'string' &&
    data.prepLockTime.length >= 4 &&
    data.prepLockTime.length <= 16 &&
    typeof data.targetFinishTime === 'string' &&
    data.targetFinishTime.length >= 4 &&
    data.targetFinishTime.length <= 16 &&
    typeof data.personCount === 'number' &&
    data.personCount >= 1 &&
    data.personCount <= 20 &&
    typeof data.packageName === 'string' &&
    data.packageName.length >= 1 &&
    data.packageName.length <= 160 &&
    typeof data.venueAddress === 'string' &&
    data.venueAddress.length >= 1 &&
    data.venueAddress.length <= 300 &&
    typeof data.totalAmount === 'number' &&
    data.totalAmount >= 0 &&
    data.totalAmount <= 500000000 &&
    typeof data.amountDueNow === 'number' &&
    data.amountDueNow >= 0 &&
    data.amountDueNow <= 500000000 &&
    (data.paymentPlan === 'dp_50' || data.paymentPlan === 'full_100') &&
    (data.status === 'Menunggu Konfirmasi DP' ||
      data.status === 'Jadwal Terkunci (DP Lunas)' ||
      data.status === 'Bukti Pelunasan Masuk (Menunggu Klik Lunas)' ||
      data.status === 'Lunas 100%' ||
      data.status === 'Dibatalkan')
  );
}

export function evaluateRule(tc: DirtyDozenTestCase): 'ALLOWED' | 'PERMISSION_DENIED' {
  if (tc.collectionPath === 'reservations') {
    if (tc.operation === 'create') {
      if (!isVerifiedUser(tc.auth) || !tc.incomingData) return 'PERMISSION_DENIED';
      if (!isValidId(tc.docId)) return 'PERMISSION_DENIED';
      if (!isValidReservation(tc.incomingData, tc.auth!.uid)) return 'PERMISSION_DENIED';
      if (tc.incomingData.createdAt !== SERVER_NOW || tc.incomingData.updatedAt !== SERVER_NOW) {
        return 'PERMISSION_DENIED';
      }
      return 'ALLOWED';
    }
    if (tc.operation === 'get') {
      if (!isVerifiedUser(tc.auth) || !tc.existingData) return 'PERMISSION_DENIED';
      if (!isValidId(tc.docId)) return 'PERMISSION_DENIED';
      if (tc.existingData.ownerId === tc.auth!.uid || isBootstrappedAdmin(tc.auth)) {
        return 'ALLOWED';
      }
      return 'PERMISSION_DENIED';
    }
    if (tc.operation === 'list') {
      if (!isVerifiedUser(tc.auth) || !tc.existingData) return 'PERMISSION_DENIED';
      if (tc.existingData.ownerId === tc.auth!.uid || isBootstrappedAdmin(tc.auth)) {
        return 'ALLOWED';
      }
      return 'PERMISSION_DENIED';
    }
    if (tc.operation === 'update') {
      if (!isVerifiedUser(tc.auth) || !tc.existingData || !tc.incomingData) {
        return 'PERMISSION_DENIED';
      }
      if (!isValidId(tc.docId)) return 'PERMISSION_DENIED';
      if (!isValidReservation(tc.incomingData, String(tc.existingData.ownerId))) {
        return 'PERMISSION_DENIED';
      }
      if (
        tc.incomingData.ownerId !== tc.existingData.ownerId ||
        tc.incomingData.bookingCode !== tc.existingData.bookingCode ||
        tc.incomingData.createdAt !== tc.existingData.createdAt ||
        tc.incomingData.updatedAt !== SERVER_NOW
      ) {
        return 'PERMISSION_DENIED';
      }
      const isTerminal =
        tc.existingData.status === 'Lunas 100%' || tc.existingData.status === 'Dibatalkan';
      if (isTerminal && !isBootstrappedAdmin(tc.auth)) {
        return 'PERMISSION_DENIED';
      }
      return 'ALLOWED';
    }
  }
  if (tc.collectionPath === 'admins') {
    if (!isBootstrappedAdmin(tc.auth)) return 'PERMISSION_DENIED';
  }
  return 'PERMISSION_DENIED';
}

const baseValidPayload = {
  ownerId: 'user-123',
  bookingCode: 'SORA-20261025-101',
  clientName: 'Alya Putri',
  clientEmail: 'alya@example.com',
  whatsapp: '081234567890',
  eventDate: '2026-10-25',
  timeSlotLabel: 'Selesai 09:00 WIB',
  prepLockTime: '06:30',
  targetFinishTime: '09:00',
  personCount: 1,
  packageName: 'Wisuda / Graduation Glow',
  venueAddress: 'Jl. Cinere Raya No. 10, Depok',
  totalAmount: 650000,
  amountDueNow: 325000,
  paymentPlan: 'dp_50',
  status: 'Menunggu Konfirmasi DP',
  createdAt: SERVER_NOW,
  updatedAt: SERVER_NOW,
};

export const DIRTY_DOZEN_TESTS: DirtyDozenTestCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing Payload',
    collectionPath: 'reservations',
    docId: 'res-1',
    operation: 'create',
    auth: { uid: 'user-123', email: 'alya@example.com', email_verified: true },
    incomingData: { ...baseValidPayload, ownerId: 'victim-uid-999' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified Email Spoofing Payload',
    collectionPath: 'reservations',
    docId: 'res-1',
    operation: 'create',
    auth: { uid: 'user-123', email: 'adjipangestu0802@gmail.com', email_verified: false },
    incomingData: baseValidPayload,
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow Field Injection Payload',
    collectionPath: 'reservations',
    docId: 'res-1',
    operation: 'create',
    auth: { uid: 'user-123', email: 'alya@example.com', email_verified: true },
    incomingData: { ...baseValidPayload, isAdminOverride: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'ID Poisoning Payload',
    collectionPath: 'reservations',
    docId: 'bad$id/' + 'a'.repeat(200),
    operation: 'create',
    auth: { uid: 'user-123', email: 'alya@example.com', email_verified: true },
    incomingData: baseValidPayload,
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Value Poisoning Payload',
    collectionPath: 'reservations',
    docId: 'res-1',
    operation: 'update',
    auth: { uid: 'user-123', email: 'alya@example.com', email_verified: true },
    existingData: baseValidPayload,
    incomingData: { ...baseValidPayload, status: 'HACKED_STATUS' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Terminal State Mutation Payload',
    collectionPath: 'reservations',
    docId: 'res-1',
    operation: 'update',
    auth: { uid: 'user-123', email: 'alya@example.com', email_verified: true },
    existingData: { ...baseValidPayload, status: 'Lunas 100%' },
    incomingData: { ...baseValidPayload, status: 'Dibatalkan' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Timestamp Forgery Payload',
    collectionPath: 'reservations',
    docId: 'res-1',
    operation: 'create',
    auth: { uid: 'user-123', email: 'alya@example.com', email_verified: true },
    incomingData: { ...baseValidPayload, createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immortal Field Tampering Payload',
    collectionPath: 'reservations',
    docId: 'res-1',
    operation: 'update',
    auth: { uid: 'user-123', email: 'alya@example.com', email_verified: true },
    existingData: baseValidPayload,
    incomingData: { ...baseValidPayload, bookingCode: 'SORA-FORGED-999' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Blanket List Scraping Payload',
    collectionPath: 'reservations',
    docId: 'res-other',
    operation: 'list',
    auth: { uid: 'attacker-uid', email: 'attacker@example.com', email_verified: true },
    existingData: baseValidPayload,
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Cross-Tenant PII Read Payload',
    collectionPath: 'reservations',
    docId: 'res-1',
    operation: 'get',
    auth: { uid: 'user-B', email: 'userb@example.com', email_verified: true },
    existingData: baseValidPayload,
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Self-Assigned Admin Escalation Payload',
    collectionPath: 'admins',
    docId: 'user-123',
    operation: 'create',
    auth: { uid: 'user-123', email: 'alya@example.com', email_verified: true },
    incomingData: { uid: 'user-123', email: 'alya@example.com', createdAt: SERVER_NOW },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Negative/Overflow Numeric Payload',
    collectionPath: 'reservations',
    docId: 'res-1',
    operation: 'create',
    auth: { uid: 'user-123', email: 'alya@example.com', email_verified: true },
    incomingData: { ...baseValidPayload, totalAmount: -500000 },
    expectedResult: 'PERMISSION_DENIED',
  },
];
