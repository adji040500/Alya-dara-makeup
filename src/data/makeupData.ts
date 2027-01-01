export type PortfolioCategory = string;

export type MakeupPriceCategory = string;

export interface MakeupCategoryInfo {
  id: string;
  label: string;
  description: string;
  durationMinutes?: number;
}

export function normalizeMakeupCategoryId(raw: string): string {
  if (raw === 'bridal') return 'wedding';
  if (raw === 'editorial') return 'photoshoot';
  if (raw === 'gala') return 'graduation';
  return raw;
}

export const MAKEUP_CATEGORIES: MakeupCategoryInfo[] = [
  {
    id: 'wedding',
    label: 'Wedding & Pengantin',
    description: 'Rias pengantin akad nikah, pemberkatan, dan resepsi.',
    durationMinutes: 180,
  },
  {
    id: 'engagement',
    label: 'Engagement, Lamaran & Adat',
    description: 'Rias tunangan, sangjit, pengajian, dan siraman.',
    durationMinutes: 120,
  },
  {
    id: 'graduation',
    label: 'Graduation, Wisuda & Party',
    description: 'Rias wisuda, promnight, bridesmaid, dan pesta.',
    durationMinutes: 120,
  },
  {
    id: 'family',
    label: 'Ibu Pengantin & Keluarga (Reguler)',
    description: 'Rias ibu pengantin, besan, keluarga inti, dan among tamu.',
    durationMinutes: 90,
  },
  {
    id: 'photoshoot',
    label: 'Prewedding, Maternity & Editorial',
    description: 'Rias sesi foto studio/outdoor, katalog, dan komersial.',
    durationMinutes: 120,
  },
];

export interface PortfolioItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  categoryLabel: string;
  clientName: string;
  eventVenue: string;
  dateLabel: string;
  durationMinutes: number;
  skinTypeCompatibility: string;
  longevityHours: number;
  imageUrl: string;
  featuredBento?: boolean;
  recommendedPackageId: string;
  complexionRecipe: {
    skinPrep: string;
    baseFormula: string;
    eyeAndCheek: string;
    lipFinish: string;
    settingTechnique: string;
  };
  lightingNotes: string;
  clientQuote: {
    quote: string;
    author: string;
    roleAndEvent: string;
  };
}

export interface ServicePackage {
  id: string;
  indexNumber: string;
  categoryId?: string;
  name: string;
  categoryLabel: string;
  price: number;
  durationMinutes: number;
  longevityClaim: string;
  idealFor: string;
  description: string;
  includes: string[];
  productsHighlight: string;
}

export interface AddOnOption {
  id: string;
  name: string;
  price: number;
  unitLabel: string;
  allowQuantity: boolean;
  maxQuantity?: number;
  description: string;
}

export interface TollSegmentItem {
  id: string;
  name: string;
  shortName: string;
  corridorNote: string;
  oneWayFare: number;
  roundTripFare: number;
}

export interface LocationZone {
  id: string;
  name: string;
  isStudioVisit?: boolean;
  defaultOneWayKm: number;
  defaultUseToll: boolean;
  tollRouteName: string;
  oneWayTollFare: number;
  defaultTollSegmentIds?: string[];
  estimatedTravelNote: string;
}

export type TransportFormulaMode =
  | 'net_per_km'
  | 'grab_gocar_pp'
  | 'gojek_goride_pp'
  | 'compound_5x';

export interface BankAccountInfo {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  branchOrNote?: string;
  isActive: boolean;
}

export interface AdminAccount {
  id: string;
  name: string;
  username: string;
  password: string;
  role: 'Super Admin' | 'Admin Studio';
  createdAt: string;
  isActive: boolean;
}

export interface RegisteredClientAccount {
  id: string;
  uid: string;
  clientName: string;
  username: string;
  password: string;
  email: string;
  whatsapp?: string;
  photoURL?: string | null;
  registeredAt: string;
  lastLoginAt?: string;
  bonusStamps?: number;
  isActive: boolean;
}

export interface PromoVoucher {
  id: string;
  code: string;
  title: string;
  description?: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  maxDiscountAmount?: number;
  minTransaction?: number;
  isActive: boolean;
}

export interface SocialMediaItem {
  id: string;
  platform: string;
  handle: string;
  url: string;
  isActive: boolean;
}

export interface StudioHolidayItem {
  id: string;
  date: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD (opsional untuk rentang libur beberapa hari)
  reason: string;
  isFullDay: boolean;
  closedFinishHours?: string[]; // daftar jam misal ['06:00', '07:00'] jika libur sebagian jam
  createdAt: string;
}

export interface StudioConfig {
  brandName: string;
  leadArtistName: string;
  homeBaseOrigin: string;
  homeBaseMapsUrl?: string;
  homeBaseLat?: number;
  homeBaseLng?: number;
  heroTitle: string;
  heroSubtitle: string;
  termsAndConditionsTitle?: string;
  termsAndConditionsText?: string;
  bookingPolicyNotes: string[];
  invoiceFooterNote: string;
  adminInternalNotes: string;
  transportBaseRate: number;
  transportMinKm: number;
  transportDiscountPct: number;
  transportInitialFare?: number;
  transportPlatformFee?: number;
  transportMinOneWayFare?: number;
  formulaMode: TransportFormulaMode;
  aboutTitle?: string;
  aboutSubtitle?: string;
  aboutDescription?: string;
  aboutVisionMission?: string;
  aboutYearsExperience?: string;
  aboutHighlightPoints?: string[];
  aboutImageUrl?: string;
  adminUsername: string;
  adminPassword: string;
  adminAccounts?: AdminAccount[];
  qrisMerchantName?: string;
  qrisNmid?: string;
  bankAccounts?: BankAccountInfo[];
  whatsappDisplay?: string;
  whatsappNumber?: string;
  socialMediaLinks?: SocialMediaItem[];
  promos?: PromoVoucher[];
  holidays?: StudioHolidayItem[];
  driverProfiles?: DriverProfile[];
  driverDefaultRatePct?: number; // Default 50% atau 60% dari uang transport murni (tanpa toll)
  driverSalaryRatePct?: number; // Porsi Gaji Supir (default: 50%)
  fuelRatePct?: number; // Porsi Biaya Bensin (default: 20%, hemat 25% dari real jarak)
  serviceCarPct?: number; // Manajemen Risiko / Service Mobil (default: 15% untuk semua jenis uang transport)
  driverMealAllowance?: number; // Uang Makan Supir jika > 2 lokasi (default: Rp 30.000)
  driverBonusKmAmount?: number; // Tambahan jarak bonus untuk supir jika > 2 lokasi (default: 5 km harga transport)
  driverBonusThresholdLocations?: number; // Ambang batas lokasi untuk bonus (default: 2 lokasi)
  surplusMuaSplitPct?: number; // Sisa uang transport untuk MUA (default: 50%)
  surplusAdjiSplitPct?: number; // Sisa uang transport untuk Adji pembuat website (default: 50%)
  driverPayrolls?: DriverDailyPayrollRecord[];
  driverLegKmOverrides?: Record<string, number>; // Custom override jarak KM per leg dari Google Maps
}

export interface ClientReview {
  id: string; // e.g. rev-bk-1791...
  bookingId: string;
  bookingCode?: string;
  clientUid?: string;
  clientName: string;
  clientEmail?: string;
  clientPhotoUrl?: string | null;
  packageName: string;
  category: string;
  rating: number; // 1-5
  comment: string;
  clientMakeupPhotoUrl?: string; // foto hasil makeup yang di-upload oleh klien
  eventDate: string;
  createdAt: string;
  updatedAt: string;
  status: 'active' | 'deleted';
}

export interface DriverProfile {
  id: string;
  name: string;
  phone: string;
  vehicleType: string;
  licensePlate: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  isActive: boolean;
}

export interface DriverDailyPayrollRecord {
  id: string; // e.g. payroll-2026-10-17-driver-1
  date: string; // YYYY-MM-DD
  driverId: string;
  driverName: string;
  bookingIds: string[];
  totalPureTransportFee: number; // Uang transport murni saja (tanpa uang toll)
  driverSalaryRatePct: number; // 60 (persen)
  driverSalaryAmount: number; // 60% * totalPureTransportFee
  totalTollFee: number; // Uang toll operasional (tidak dipotong 60%)
  totalPayableAmount: number; // driverSalaryAmount + totalTollFee (atau total hak supir)
  totalDistanceKm: number;
  routeSummaryNote: string;
  isRoundTripDueToWaitOver6Hours: boolean;
  maxWaitMinutesBetweenBookings: number;
  paymentStatus: 'BELUM_DIBAYAR' | 'SUDAH_DITRANSFER';
  paidAt?: string;
  paymentProofNote?: string;
  notes?: string;
  createdAt: string;
  customLegKmMap?: Record<string, number>; // Custom KM riil tiap leg yang di-input manual admin
}

export interface TransportBreakdown {
  originName: string;
  isStudioVisit: boolean;
  rawOneWayKm: number;
  billableOneWayKm: number;
  roundTripKm: number;
  baseRatePerKm: number;
  discountPercent: number;
  formulaMode: TransportFormulaMode;
  modeLabel: string;
  effectiveRatePerKm: number;
  distanceCostOneWay: number;
  distanceCostRoundTrip: number;
  useToll: boolean;
  tollRouteName: string;
  oneWayTollFare: number;
  roundTripTollFare: number;
  totalTransportFee: number;
  passedTollSegments: TollSegmentItem[];
  studioNetOneWayRide: number;
  studioNetRoundTripRide: number;
  studioNetTotalWithTollPP: number;
  grabCarOneWayRide: number;
  grabCarRoundTripRide: number;
  grabCarTotalWithTollPP: number;
  goRideOneWayRide: number;
  goRideRoundTripRide: number;
  goRideTotalWithTollPP: number;
}

export interface TimeSlotOption {
  id: string;
  label: string;
  startTime?: string;
  endTime?: string;
  timeRange: string;
  note: string;
  isActive?: boolean;
}

export interface WhatsAppNotificationInfo {
  messageId: string;
  sentAt: string;
  recipientPhone: string;
  status: 'TERKIRIM_OTOMATIS' | 'TERKIRIM_GATEWAY' | 'MENUNGGU';
  hMinusOneDate: string;
  hMinusOneDeadlineLabel: string;
  scheduledSendTime: string;
  remainingBalanceH1: number;
  h1ReminderStatus:
    | 'TERJADWAL_OTOMATIS'
    | 'SUDAH_DIKIRIM'
    | 'LUNAS_TIDAK_PERLU';
  h1LastSentAt?: string;
  messagePreview?: string;
  waMeUrl?: string;
  h1ReminderWaMeUrl?: string;
}

export const ADMIN_WHATSAPP_DISPLAY = '081558696018';
export const ADMIN_WHATSAPP_NUMBER = '6281558696018';

export type BookingStatus =
  | 'Menunggu Konfirmasi DP'
  | 'Jadwal Terkunci (DP Lunas)'
  | 'Bukti Pelunasan Masuk (Menunggu Klik Lunas)'
  | 'Lunas 100%';

export type BookingScheduleMode =
  | 'jam_selesai'
  | 'jam_mulai_selesai'
  | 'sesi';

export interface FinishTimeOption {
  id: string;
  finishTime: string;
  finishHour: number;
  startTime: string;
  startHour: number;
  prepLockTime: string;
  prepLockHour: number;
  extraLockStartTime: string;
  label: string;
  timeRangeLabel: string;
}

export function formatMinutesToTime(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(24 * 60 - 1, Math.round(totalMinutes)));
  const hh = Math.floor(clamped / 60);
  const mm = clamped % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function parseTimeToMinutes(timeStr: string, fallbackHour = 8): number {
  if (!timeStr) return fallbackHour * 60;
  const parts = String(timeStr).trim().split(':');
  const hh = parseInt(parts[0] || '', 10);
  const mm = parseInt(parts[1] || '0', 10);
  if (!Number.isFinite(hh)) return fallbackHour * 60;
  return hh * 60 + (Number.isFinite(mm) ? mm : 0);
}

export interface WeekPeriodInfo {
  weekKey: string; // e.g. "2026-10-19_2026-10-25"
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  label: string; // e.g. "Minggu (19–25 Okt 2026)"
  shortLabel: string; // e.g. "19–25 Okt 2026"
}

export function getWeekPeriodForDate(dateStr: string): WeekPeriodInfo {
  const cleanStr = String(dateStr || '').trim().slice(0, 10);
  const fallbackStr = cleanStr.includes('-') ? cleanStr : '2026-10-19';
  const parts = fallbackStr.split('-');
  const y = parseInt(parts[0], 10) || 2026;
  const m = (parseInt(parts[1], 10) || 10) - 1;
  const d = parseInt(parts[2], 10) || 19;
  const dateObj = new Date(Date.UTC(y, m, d));

  const day = dateObj.getUTCDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = day === 0 ? -6 : 1 - day;

  const monday = new Date(dateObj);
  monday.setUTCDate(dateObj.getUTCDate() + diffToMonday);

  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);

  const pad = (n: number) => String(n).padStart(2, '0');
  const startStr = `${monday.getUTCFullYear()}-${pad(monday.getUTCMonth() + 1)}-${pad(monday.getUTCDate())}`;
  const endStr = `${sunday.getUTCFullYear()}-${pad(sunday.getUTCMonth() + 1)}-${pad(sunday.getUTCDate())}`;

  const monthsIndo = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
  ];
  const startDay = monday.getUTCDate();
  const startMonth = monthsIndo[monday.getUTCMonth()];
  const endDay = sunday.getUTCDate();
  const endMonth = monthsIndo[sunday.getUTCMonth()];
  const year = sunday.getUTCFullYear();

  const weekKey = `${startStr}_${endStr}`;
  const dateDisplay =
    startMonth === endMonth
      ? `${startDay}–${endDay} ${startMonth} ${year}`
      : `${startDay} ${startMonth} – ${endDay} ${endMonth} ${year}`;

  return {
    weekKey,
    startDate: startStr,
    endDate: endStr,
    label: `Pekan ${dateDisplay}`,
    shortLabel: dateDisplay,
  };
}

export function isWeddingAkadResepsiPackage(
  pkg?: ServicePackage | null
): boolean {
  if (!pkg) return false;
  if (pkg.categoryId === 'wedding') return true;
  const text = `${pkg.id} ${pkg.name} ${pkg.categoryLabel}`.toLowerCase();
  if (text.includes('ibu pengantin') || pkg.categoryId === 'family') {
    return false;
  }
  return (
    text.includes('akad') ||
    text.includes('resepsi') ||
    text.includes('wedding') ||
    text.includes('pemberkatan')
  );
}

export function isWisudaLamaranPartyPackage(
  pkg?: ServicePackage | null
): boolean {
  if (!pkg) return false;
  if (isWeddingAkadResepsiPackage(pkg)) return false;
  return true;
}

export const FINISH_TIME_OPTIONS: FinishTimeOption[] = Array.from(
  { length: 19 },
  (_, idx) => {
    const finishHour = idx + 3; // 03:00 s/d 21:00 WIB
    const finishMinutes = finishHour * 60;
    // Default lock: 2 jam 30 menit (150 menit) sebelumnya
    const baseLockStartMinutes = Math.max(0, finishMinutes - 150);
    // Extra lock (+2 jam lagi = 4 jam 30 menit / 270 menit sebelumnya)
    const extraLockStartMinutes = Math.max(0, finishMinutes - 270);
    const pad = (n: number) => String(n).padStart(2, '0');
    const finishTime = `${pad(finishHour)}:00`;
    const baseLockStartTime = formatMinutesToTime(baseLockStartMinutes);
    const extraLockStartTime = formatMinutesToTime(extraLockStartMinutes);
    const startHour = Math.floor(baseLockStartMinutes / 60);
    return {
      id: `jam_${pad(finishHour)}`,
      finishTime,
      finishHour,
      startTime: baseLockStartTime,
      startHour,
      prepLockTime: baseLockStartTime,
      prepLockHour: startHour,
      extraLockStartTime,
      label: `Selesai ${finishTime} WIB`,
      timeRangeLabel: `Selesai ${finishTime} WIB (Estimasi Mulai jam ${baseLockStartTime} – Selesai jam ${finishTime} WIB)`,
    };
  }
);

export interface CustomFinishLockImpact {
  finishOption: FinishTimeOption;
  scheduleMode: BookingScheduleMode;
  isAkadResepsi: boolean;
  hasExtraTwoHoursBefore: boolean;
  totalPeople: number;
  extraPeopleCount: number;
  extraHoursAdded: number;
  totalMakeupHours: number;
  lockDurationMinutes: number;
  lockDurationLabel: string;
  lockStartTime: string;
  lockEndTime: string;
  previousLockedSessions: TimeSlotOption[];
  currentLockedSessions: TimeSlotOption[];
  nextLockedSessions: TimeSlotOption[];
  allLockedSessions: TimeSlotOption[];
  lockedSessionIds: string[];
  lockedFinishHoursMap: Record<string, string>;
  availableNextClientFinishOptions: FinishTimeOption[];
}

export function parseSlotHours(
  slot: TimeSlotOption,
  fallbackIndex: number = 0
): { startHour: number; endHour: number } {
  const defaultHour = 4 + fallbackIndex;
  const endRaw = slot.endTime
    ? parseInt(slot.endTime.split(':')[0], 10)
    : slot.startTime
    ? parseInt(slot.startTime.split(':')[0], 10)
    : NaN;
  const hourVal = Number.isFinite(endRaw) ? endRaw : defaultHour;
  return {
    startHour: Math.max(0, hourVal - 2),
    endHour: hourVal,
  };
}

export interface FinishLockCalculationOptions {
  isAkadResepsi?: boolean;
  customStartTime?: string;
  hasExtraTwoHoursBefore?: boolean;
  personCount?: number;
  familyMakeupQty?: number;
  extraPeopleCount?: number;
  packageDurationMinutes?: number;
  packageItem?: ServicePackage | null;
}

export function calculateBookingEstimatedDurationMinutes(params: {
  packageItem?: ServicePackage | null;
  packageDurationMinutes?: number;
  personCount?: number;
  familyMakeupQty?: number;
  isAkadResepsi?: boolean;
  customStartTime?: string;
  targetFinishTime?: string;
}): number {
  const {
    packageItem,
    packageDurationMinutes,
    personCount = 1,
    familyMakeupQty = 0,
    isAkadResepsi,
    customStartTime,
    targetFinishTime,
  } = params;

  if (isAkadResepsi && customStartTime && targetFinishTime) {
    const sMin = parseTimeToMinutes(customStartTime, 5);
    const fMin = parseTimeToMinutes(targetFinishTime, 8);
    if (fMin > sMin) return fMin - sMin;
  }

  const baseMinutes =
    typeof packageDurationMinutes === 'number' && packageDurationMinutes > 0
      ? packageDurationMinutes
      : packageItem?.durationMinutes && packageItem.durationMinutes > 0
      ? packageItem.durationMinutes
      : 120; // Default 120 menit (2 Jam)

  const extraPeople = isAkadResepsi
    ? 0
    : Math.max(0, (personCount - 1) + familyMakeupQty);

  if (extraPeople === 0) {
    return baseMinutes;
  }

  const totalPeople = 1 + extraPeople;
  if (totalPeople >= 3) {
    return totalPeople * 75;
  }
  return baseMinutes + extraPeople * 90;
}

export function getCustomFinishLockImpact(
  finishTimeOrHour: string | number,
  timeSlots: TimeSlotOption[],
  options?: FinishLockCalculationOptions
): CustomFinishLockImpact {
  const finishHour =
    typeof finishTimeOrHour === 'number'
      ? finishTimeOrHour
      : parseInt(String(finishTimeOrHour).split(':')[0], 10) || 8;

  const finishOption =
    FINISH_TIME_OPTIONS.find((o) => o.finishHour === finishHour) ||
    FINISH_TIME_OPTIONS.find((o) => o.finishHour === 8) ||
    FINISH_TIME_OPTIONS[0];

  const isAkadResepsi = Boolean(options?.isAkadResepsi);
  const extraMainPeople = Math.max(0, (options?.personCount || 1) - 1);
  const extraFamilyPeople = Math.max(0, options?.familyMakeupQty || 0);
  const rawExtraPeople =
    options?.extraPeopleCount !== undefined
      ? Math.max(0, options.extraPeopleCount)
      : extraMainPeople + extraFamilyPeople;
  const extraPeopleCount = isAkadResepsi
    ? 0
    : rawExtraPeople > 0
    ? rawExtraPeople
    : options?.hasExtraTwoHoursBefore
    ? 1
    : 0;
  const totalPeople = 1 + extraPeopleCount;

  const basePackageDuration =
    typeof options?.packageDurationMinutes === 'number' &&
    options.packageDurationMinutes > 0
      ? options.packageDurationMinutes
      : options?.packageItem?.durationMinutes &&
        options.packageItem.durationMinutes > 0
      ? options.packageItem.durationMinutes
      : 120; // Default 120 menit (2 Jam)

  const finishMinutes = finishHour * 60;
  let lockDurationMinutes = basePackageDuration;
  let scheduleMode: BookingScheduleMode = 'jam_selesai';
  let lockStartMinutes = Math.max(0, finishMinutes - lockDurationMinutes);

  if (isAkadResepsi) {
    scheduleMode = 'jam_mulai_selesai';
    const rawStartMin = parseTimeToMinutes(
      options?.customStartTime || '05:00',
      Math.max(3, finishHour - 3)
    );
    const validStartMin =
      rawStartMin < finishMinutes
        ? rawStartMin
        : Math.max(180, finishMinutes - 180);
    lockStartMinutes = validStartMin;
    lockDurationMinutes = Math.max(60, finishMinutes - validStartMin);
  } else if (totalPeople >= 3) {
    lockDurationMinutes = totalPeople * 75;
    lockStartMinutes = Math.max(0, finishMinutes - lockDurationMinutes);
  } else if (extraPeopleCount > 0) {
    lockDurationMinutes = basePackageDuration + extraPeopleCount * 90;
    lockStartMinutes = Math.max(0, finishMinutes - lockDurationMinutes);
  } else {
    lockDurationMinutes = basePackageDuration;
    lockStartMinutes = Math.max(0, finishMinutes - lockDurationMinutes);
  }

  const hrs = Math.floor(lockDurationMinutes / 60);
  const mins = lockDurationMinutes % 60;
  const lockDurationLabel =
    mins > 0 ? `${hrs} Jam ${mins} Menit` : `${hrs} Jam`;

  const extraHoursAdded = Number(
    (Math.max(0, lockDurationMinutes - basePackageDuration) / 60).toFixed(2)
  );
  const totalMakeupHours = Number((lockDurationMinutes / 60).toFixed(2));
  const hasExtraTwoHoursBefore = !isAkadResepsi && extraPeopleCount > 0;

  const lockStartTime = formatMinutesToTime(lockStartMinutes);
  const lockEndTime = finishOption.finishTime;
  const firstLockedHour = Math.floor(lockStartMinutes / 60);

  const lockedFinishHoursMap: Record<string, string> = {};

  FINISH_TIME_OPTIONS.forEach((opt) => {
    const h = opt.finishHour;
    if (h < firstLockedHour || h > finishHour) {
      return;
    }

    if (isAkadResepsi) {
      lockedFinishHoursMap[opt.finishTime] =
        `Estimasi Mulai jam ${lockStartTime} – Selesai jam ${lockEndTime} WIB`;
      return;
    }

    lockedFinishHoursMap[opt.finishTime] =
      `Estimasi Mulai jam ${lockStartTime} – Selesai jam ${lockEndTime} WIB`;
  });

  const activeSlots = timeSlots.filter((s) => s.isActive !== false);
  const allLockedSessions: TimeSlotOption[] = [];

  activeSlots.forEach((slot, idx) => {
    const { endHour } = parseSlotHours(slot, idx);
    const padEnd = `${String(endHour).padStart(2, '0')}:00`;
    if (
      lockedFinishHoursMap[padEnd] ||
      (endHour >= firstLockedHour && endHour <= finishHour)
    ) {
      allLockedSessions.push(slot);
    }
  });

  const lockedIds = Array.from(
    new Set([
      ...allLockedSessions.map((s) => s.id),
      ...Object.keys(lockedFinishHoursMap).map(
        (t) => `jam_${t.split(':')[0]}`
      ),
    ])
  );

  const availableNextClientFinishOptions = FINISH_TIME_OPTIONS.filter(
    (opt) => !lockedFinishHoursMap[opt.finishTime]
  );

  return {
    finishOption,
    scheduleMode,
    isAkadResepsi,
    hasExtraTwoHoursBefore,
    totalPeople,
    extraPeopleCount,
    extraHoursAdded,
    totalMakeupHours,
    lockDurationMinutes,
    lockDurationLabel,
    lockStartTime,
    lockEndTime,
    previousLockedSessions: allLockedSessions,
    currentLockedSessions: allLockedSessions,
    nextLockedSessions: [],
    allLockedSessions,
    lockedSessionIds: lockedIds,
    lockedFinishHoursMap,
    availableNextClientFinishOptions,
  };
}

export interface DateScheduleAvailability {
  hasCustomFinishBookingOnDate: boolean;
  customFinishBookingsOnDate: BookingRecord[];
  lockedSessionsMap: Record<string, string>; // slotId -> reason
  lockedFinishTimesMap: Record<string, string>; // '08:00' -> reason
  availableFinishOptions: FinishTimeOption[];
  isFullDayHoliday: boolean;
  holidayReason?: string;
  activeHolidaysOnDate: StudioHolidayItem[];
}

export function isDateMatchingHoliday(
  targetDate: string,
  holiday: StudioHolidayItem
): boolean {
  if (!targetDate || !holiday?.date) return false;
  if (holiday.endDate && holiday.endDate >= holiday.date) {
    return targetDate >= holiday.date && targetDate <= holiday.endDate;
  }
  return targetDate === holiday.date;
}

export const MUA_TRAVEL_BUFFER_MINUTES = 60; // 1 Jam Otomatis untuk perjalanan make-up artist ke tempat selanjutnya (Client tidak harus tahu detail internal ini)

export function getDateScheduleAvailability(
  eventDate: string,
  timeSlots: TimeSlotOption[],
  bookedSlots: Record<string, string[]>,
  bookings: BookingRecord[],
  holidays: StudioHolidayItem[] = [],
  candidatePackage?: ServicePackage | null,
  candidatePersonCount: number = 1,
  candidateFamilyMakeupQty: number = 0,
  candidateStartTime?: string
): DateScheduleAvailability {
  const bookingsOnDate = bookings.filter((b) => b.eventDate === eventDate);
  const lockedFinishTimesMap: Record<string, string> = {};
  const sessionMap: Record<string, string> = {};

  // 0. Proses jadwal libur studio yang diatur oleh Admin
  const activeHolidaysOnDate = (holidays || []).filter((h) =>
    isDateMatchingHoliday(eventDate, h)
  );
  const manualOrBookedSlotIds = bookedSlots[eventDate] || [];
  const hasManualFullHolidayFlag = manualOrBookedSlotIds.includes('LIBUR_PENUH');

  let isFullDayHoliday = hasManualFullHolidayFlag;
  let holidayReason = hasManualFullHolidayFlag
    ? 'Jadwal Libur Studio (Ditutup oleh Admin)'
    : undefined;

  activeHolidaysOnDate.forEach((h) => {
    const reasonText = h.reason?.trim() || 'Jadwal Libur Studio';
    if (h.isFullDay) {
      isFullDayHoliday = true;
      holidayReason = reasonText;
      FINISH_TIME_OPTIONS.forEach((opt) => {
        lockedFinishTimesMap[opt.finishTime] = `Libur Studio: ${reasonText}`;
        sessionMap[opt.id] = `Libur Studio: ${reasonText}`;
      });
      timeSlots.forEach((slot) => {
        sessionMap[slot.id] = `Libur Studio: ${reasonText}`;
      });
    } else if (Array.isArray(h.closedFinishHours)) {
      h.closedFinishHours.forEach((timeKey) => {
        lockedFinishTimesMap[timeKey] = `Jam Libur Admin: ${reasonText}`;
        const hourPart = timeKey.split(':')[0];
        if (hourPart) {
          sessionMap[`jam_${hourPart}`] = `Jam Libur Admin: ${reasonText}`;
        }
      });
    }
  });

  if (hasManualFullHolidayFlag) {
    FINISH_TIME_OPTIONS.forEach((opt) => {
      if (!lockedFinishTimesMap[opt.finishTime]) {
        lockedFinishTimesMap[opt.finishTime] =
          holidayReason || 'Jadwal Libur Studio';
      }
      if (!sessionMap[opt.id]) {
        sessionMap[opt.id] = holidayReason || 'Jadwal Libur Studio';
      }
    });
    timeSlots.forEach((slot) => {
      if (!sessionMap[slot.id]) {
        sessionMap[slot.id] = holidayReason || 'Jadwal Libur Studio';
      }
    });
  }

  // Durasi estimasi untuk pesanan kandidat yang sedang dilihat oleh client saat ini
  const isCandidateAkad = isWeddingAkadResepsiPackage(candidatePackage);
  const candidateDurationMinutes = calculateBookingEstimatedDurationMinutes({
    packageItem: candidatePackage,
    personCount: candidatePersonCount,
    familyMakeupQty: candidateFamilyMakeupQty,
    isAkadResepsi: isCandidateAkad,
    customStartTime: candidateStartTime,
  });

  // 1. Proses semua booking aktif pada tanggal ini
  bookingsOnDate.forEach((b) => {
    const pkg = SERVICE_PACKAGES.find((p) => p.id === b.packageId);
    const isAkad =
      b.scheduleMode === 'jam_mulai_selesai' ||
      isWeddingAkadResepsiPackage(pkg);
    const familyAddon = (b.selectedAddOns || []).find(
      (a) => a.id === 'addon-family-makeup' && a.quantity > 0
    );
    const familyQty = familyAddon ? familyAddon.quantity : 0;
    const personCount = b.personCount || 1;

    // Cari jam selesai dari targetFinishTime atau timeSlotId
    let finishTimeStr = b.targetFinishTime || '';
    if (!finishTimeStr && b.timeSlotId) {
      const m = b.timeSlotId.match(/(\d{2})/);
      if (m) {
        finishTimeStr = `${m[1]}:00`;
      }
    }
    if (!finishTimeStr) finishTimeStr = '08:00';

    const bookingDuration = calculateBookingEstimatedDurationMinutes({
      packageItem: pkg,
      personCount,
      familyMakeupQty: familyQty,
      isAkadResepsi: isAkad,
      customStartTime: b.makeupStartTime,
      targetFinishTime: finishTimeStr,
    });

    const bFinishMinutes = parseTimeToMinutes(finishTimeStr, 8);
    const bStartMinutes = b.makeupStartTime
      ? parseTimeToMinutes(
          b.makeupStartTime,
          Math.max(3, Math.floor(bFinishMinutes / 60) - 2)
        )
      : Math.max(0, bFinishMinutes - bookingDuration);

    const impact = getCustomFinishLockImpact(finishTimeStr, timeSlots, {
      isAkadResepsi: isAkad,
      customStartTime: b.makeupStartTime || formatMinutesToTime(bStartMinutes),
      personCount,
      familyMakeupQty: familyQty,
      packageDurationMinutes: pkg?.durationMinutes || bookingDuration,
    });

    impact.lockedSessionIds.forEach((sid) => {
      sessionMap[sid] = `Estimasi Mulai jam ${impact.lockStartTime} – Selesai jam ${impact.lockEndTime} WIB (${b.clientName})`;
    });

    Object.entries(impact.lockedFinishHoursMap).forEach(([timeKey, reason]) => {
      lockedFinishTimesMap[timeKey] = `${reason} — Pesanan ${b.clientName}`;
      const hourPart = timeKey.split(':')[0];
      sessionMap[`jam_${hourPart}`] = `${reason} — Pesanan ${b.clientName}`;
    });

    // Otomatis ketika dipesan oleh client misal jam selesai jam 8 maka 1 jam setelahnya (jam 9) juga ikut terkunci untuk jadwal berikutnya
    const plusOneHourMin = bFinishMinutes + MUA_TRAVEL_BUFFER_MINUTES;
    const plusOneHourTimeStr = formatMinutesToTime(plusOneHourMin);
    lockedFinishTimesMap[plusOneHourTimeStr] = 'Jadwal Sudah Terisi (Tidak Tersedia)';
    const plusOneHourPart = plusOneHourTimeStr.split(':')[0];
    sessionMap[`jam_${plusOneHourPart}`] = 'Jadwal Sudah Terisi (Tidak Tersedia)';

    // =========================================================================
    // IMPLEMENTASI BUFFER PERJALANAN 1 JAM & PERHITUNGAN OTOMATIS SLOT BERIKUTNYA
    // "dan untuk pesanan sebelumnya jamnya selesainya otomatis lebih 1 jam untuk
    // perjalanan make-up artis ke tempat selanjutnya dan untuk ini client tidak harus tau"
    // =========================================================================
    FINISH_TIME_OPTIONS.forEach((opt) => {
      const optFinishMin = opt.finishHour * 60;
      let optStartMin: number;

      if (isCandidateAkad && candidateStartTime) {
        optStartMin = parseTimeToMinutes(candidateStartTime, 5);
      } else {
        optStartMin = Math.max(0, optFinishMin - candidateDurationMinutes);
      }

      // a. Bentrok langsung di jam pengerjaan make-up (overlap session)
      const hasMakeupOverlap =
        Math.max(optStartMin, bStartMinutes) <
        Math.min(optFinishMin, bFinishMinutes);

      // b. Calon pesanan setelah pesanan sebelumnya (b):
      // MUA selesai pesanan b di bFinishMinutes + butuh 60 menit perjalanan
      // Jadi optStartMin tidak boleh lebih awal dari (bFinishMinutes + MUA_TRAVEL_BUFFER_MINUTES)
      const isAfterPreviousBooking =
        optFinishMin > bFinishMinutes || optStartMin >= bStartMinutes;
      const conflictsWithTravelAfter =
        isAfterPreviousBooking &&
        optStartMin < bFinishMinutes + MUA_TRAVEL_BUFFER_MINUTES;

      // c. Calon pesanan sebelum pesanan sebelumnya (b):
      // MUA harus selesai dari calon pesanan + butuh 60 menit perjalanan sebelum bStartMinutes
      // Jadi optFinishMin + 60 tidak boleh melebihi bStartMinutes
      const isBeforePreviousBooking = optFinishMin <= bStartMinutes;
      const conflictsWithTravelBefore =
        isBeforePreviousBooking &&
        optFinishMin + MUA_TRAVEL_BUFFER_MINUTES > bStartMinutes;

      if (
        hasMakeupOverlap ||
        conflictsWithTravelAfter ||
        conflictsWithTravelBefore
      ) {
        // Client tidak harus tahu alasan teknis perjalanan (pesan bersih: Jadwal Sudah Terisi)
        if (!lockedFinishTimesMap[opt.finishTime]) {
          lockedFinishTimesMap[opt.finishTime] =
            'Jadwal Sudah Terisi (Tidak Tersedia)';
        }
        const hourPart = opt.finishTime.split(':')[0];
        if (!sessionMap[`jam_${hourPart}`]) {
          sessionMap[`jam_${hourPart}`] =
            'Jadwal Sudah Terisi (Tidak Tersedia)';
        }
      }
    });
  });

  // 2. Proses jam yang dikunci manual oleh Admin pada bookedSlots[eventDate]
  manualOrBookedSlotIds.forEach((slotId) => {
    if (slotId === 'LIBUR_PENUH') return;
    if (!sessionMap[slotId]) {
      sessionMap[slotId] = 'Dikunci oleh Admin / Libur';
    }
    const hourMatch = slotId.match(/^jam_(\d{2})$/);
    if (hourMatch) {
      const timeKey = `${hourMatch[1]}:00`;
      if (!lockedFinishTimesMap[timeKey]) {
        lockedFinishTimesMap[timeKey] =
          'Jam ini telah dikunci oleh Admin / Libur';
      }
    } else if (/^\d{2}:\d{2}$/.test(slotId)) {
      if (!lockedFinishTimesMap[slotId]) {
        lockedFinishTimesMap[slotId] =
          'Jam ini telah dikunci oleh Admin / Libur';
      }
    }
  });

  const availableFinishOptions = FINISH_TIME_OPTIONS.filter(
    (opt) => !lockedFinishTimesMap[opt.finishTime]
  );

  return {
    hasCustomFinishBookingOnDate: bookingsOnDate.length > 0,
    customFinishBookingsOnDate: bookingsOnDate,
    lockedSessionsMap: sessionMap,
    lockedFinishTimesMap,
    availableFinishOptions,
    isFullDayHoliday,
    holidayReason,
    activeHolidaysOnDate,
  };
}

export interface BookingRecord {
  id: string;
  ownerId?: string;
  clientUsername?: string;
  bookingCode: string;
  createdAt: string;
  clientName: string;
  whatsapp: string;
  email: string;
  eventDate: string;
  timeSlotId: TimeSlotOption['id'];
  timeSlotLabel: string;
  scheduleMode?: BookingScheduleMode;
  targetFinishTime?: string;
  makeupStartTime?: string;
  prepLockTime?: string;
  personCount?: number;
  extraTwoHoursLocked?: boolean;
  lockedAdjacentSessionIds?: string[];
  lockedFinishHours?: string[];
  packageId: string;
  packageName: string;
  basePrice: number;
  locationZoneId: string;
  locationZoneName: string;
  venueAddress: string;
  transportFee: number;
  transportBreakdown: TransportBreakdown;
  selectedAddOns: {
    id: string;
    name: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }[];
  referenceLookId?: string;
  referenceLookTitle?: string;
  skinProfileSummary?: string;
  specialNotes: string;
  paymentPlan: 'dp_50' | 'full_100';
  paymentMethod: 'bca_va' | 'mandiri_transfer' | 'qris_studio';
  totalAmount: number;
  amountDueNow: number;
  status: BookingStatus;
  qrisRrn?: string;
  paymentProofImageUrl?: string;
  paymentProofFileName?: string;
  paymentProofUploadedAt?: string;
  paymentProofType?: 'DP_50' | 'PELUNASAN_100';
  dpPaidAmount?: number;
  dpProofImageUrl?: string;
  dpProofFileName?: string;
  pelunasanPaidAmount?: number;
  pelunasanProofImageUrl?: string;
  pelunasanProofFileName?: string;
  pelunasanUploadedAt?: string;
  promoCode?: string;
  promoTitle?: string;
  promoDiscountAmount?: number;
  subtotalBeforePromo?: number;
  isLoyaltyFreeRewardClaimed?: boolean;
  loyaltyFreeDiscountAmount?: number;
  adminRescheduleCount?: number;
  adminRescheduledAt?: string;
  paymentRejectionStatus?: 'DP_DITOLAK' | 'PELUNASAN_DITOLAK' | 'FULL_DITOLAK' | null;
  paymentRejectionNote?: string;
  paymentRejectedAt?: string;
  rejectedProofImageUrl?: string;
  rejectedProofFileName?: string;
  adminConfirmWaUrl?: string;
  whatsappNotification?: WhatsAppNotificationInfo;
  isOrderCompletedAuto?: boolean;
  orderCompletedAt?: string;
  autoStampAwarded?: boolean;
  autoStampNumber?: number;
  autoStampCycle?: number;
  autoStampAwardedAt?: string;
}

export interface BookingMakeupPeopleSummary {
  totalPeople: number;
  mainPersonCount: number;
  cleanPackageName: string;
  familyMakeupCount: number;
  peopleBreakdownItems: {
    label: string;
    count: number;
    roleNote: string;
  }[];
  extraServicesItems: {
    label: string;
    quantity: number;
  }[];
  summaryText: string;
}

export function getBookingMakeupPeopleSummary(
  b: BookingRecord
): BookingMakeupPeopleSummary {
  const mainPersonCount = Math.max(1, Number(b.personCount) || 1);
  const cleanPackageName = (b.packageName || 'Paket Make-Up')
    .replace(/\s*\(\d+\s*Orang\)\s*$/i, '')
    .trim();

  let familyMakeupCount = 0;
  const peopleBreakdownItems: {
    label: string;
    count: number;
    roleNote: string;
  }[] = [
    {
      label: cleanPackageName,
      count: mainPersonCount,
      roleNote: 'Paket Utama Client',
    },
  ];

  const extraServicesItems: {
    label: string;
    quantity: number;
  }[] = [];

  (b.selectedAddOns || []).forEach((addon) => {
    const qty = Math.max(0, Number(addon.quantity) || 0);
    if (qty <= 0) return;
    const lowerName = (addon.name || '').toLowerCase();
    const isPersonMakeupAddon =
      addon.id === 'addon-family-makeup' ||
      lowerName.includes('make-up keluarga') ||
      lowerName.includes('makeup keluarga') ||
      lowerName.includes('tambahan make-up') ||
      lowerName.includes('tambahan makeup') ||
      lowerName.includes('rias keluarga');

    if (isPersonMakeupAddon) {
      familyMakeupCount += qty;
      peopleBreakdownItems.push({
        label: addon.name,
        count: qty,
        roleNote: 'Tambahan Orang di-Make-Up',
      });
    } else {
      extraServicesItems.push({
        label: addon.name,
        quantity: qty,
      });
    }
  });

  const totalPeople = mainPersonCount + familyMakeupCount;
  const breakdownStr = peopleBreakdownItems
    .map((item) => `${item.count} Orang (${item.label})`)
    .join(' + ');

  return {
    totalPeople,
    mainPersonCount,
    cleanPackageName,
    familyMakeupCount,
    peopleBreakdownItems,
    extraServicesItems,
    summaryText: `Total ${totalPeople} Orang di-Make-Up — ${breakdownStr}`,
  };
}

export const LOYALTY_STAMPS_REQUIRED = 5;

export function isRegularMakeupPackage(
  pkg?: ServicePackage | null
): boolean {
  if (!pkg) return false;
  if (pkg.id === 'pkg-reguler-family') return true;
  const text = `${pkg.id} ${pkg.name} ${pkg.categoryLabel}`.toLowerCase();
  return (
    text.includes('make-up reguler') ||
    text.includes('makeup reguler') ||
    (pkg.categoryId === 'family' && text.includes('reguler') && !text.includes('ibu pengantin'))
  );
}

export function getRegularMakeupPackage(
  packages: ServicePackage[]
): ServicePackage {
  return (
    packages.find((p) => p.id === 'pkg-reguler-family') ||
    packages.find((p) => isRegularMakeupPackage(p)) ||
    SERVICE_PACKAGES.find((p) => p.id === 'pkg-reguler-family') ||
    packages[0] ||
    SERVICE_PACKAGES[0]
  );
}

export interface ClientLoyaltyStampSlot {
  slotNumber: number; // 1 s/d 5
  isFilled: boolean;
  bookingCode?: string;
  eventDate?: string;
  packageName?: string;
  isBonusStamp?: boolean;
  awardedAt?: string;
}

export interface ClientStampHistoryRecord {
  bookingId: string;
  bookingCode: string;
  eventDate: string;
  packageName: string;
  createdAt: string;
  stampAwarded: boolean;
  stampIndexInCycle: number; // 1..5
  cycleNumber: number; // 1, 2, ...
  totalStampOrderNumber: number; // 1, 2, 3, ...
  isRewardClaimBooking: boolean;
  statusLabel: string;
}

export interface ClientLoyaltyStampSummary {
  totalBookingsCount: number;
  paidBookingsCount: number;
  claimedRewardBookingsCount: number;
  bonusStamps: number;
  totalStampsEarned: number;
  totalStampsRedeemed: number;
  availableStamps: number;
  currentStampProgress: number; // 0..5
  stampsNeededForNextReward: number; // 0..5
  availableFreeRegularMakeupCount: number;
  canClaimFreeRegularMakeup: boolean;
  stampSlots: ClientLoyaltyStampSlot[];
  stampHistoryByBookingId: Record<string, ClientStampHistoryRecord>;
  stampHistoryList: ClientStampHistoryRecord[];
}

export function calculateClientLoyaltyStamps(
  clientBookings: BookingRecord[],
  bonusStamps: number = 0
): ClientLoyaltyStampSummary {
  const validBookings = [...clientBookings]
    .filter(
      (b) =>
        !b.id.startsWith('sample-booking-') &&
        !b.id.startsWith('bk-sample-') &&
        !b.paymentRejectionStatus
    )
    .reverse(); // Urutan kronologis dari pesanan pertama ke terbaru

  const paidBookings = validBookings.filter(
    (b) => !b.isLoyaltyFreeRewardClaimed
  );
  const claimedRewardBookings = validBookings.filter((b) =>
    Boolean(b.isLoyaltyFreeRewardClaimed)
  );

  const stampHistoryByBookingId: Record<string, ClientStampHistoryRecord> = {};
  const stampHistoryList: ClientStampHistoryRecord[] = [];
  let runningEarnedCounter = 0;

  validBookings.forEach((b) => {
    if (b.isLoyaltyFreeRewardClaimed) {
      const rec: ClientStampHistoryRecord = {
        bookingId: b.id,
        bookingCode: b.bookingCode,
        eventDate: b.eventDate,
        packageName: b.packageName,
        createdAt: b.createdAt,
        stampAwarded: false,
        stampIndexInCycle: LOYALTY_STAMPS_REQUIRED,
        cycleNumber: Math.max(
          1,
          Math.ceil(runningEarnedCounter / LOYALTY_STAMPS_REQUIRED)
        ),
        totalStampOrderNumber: runningEarnedCounter,
        isRewardClaimBooking: true,
        statusLabel:
          'Klaim 5 Stamp Loyalitas (Gratis 1x Make-Up Reguler · Tersimpan di History Akun)',
      };
      stampHistoryByBookingId[b.id] = rec;
      stampHistoryList.push(rec);
    } else {
      runningEarnedCounter += 1;
      const stampIdx =
        ((runningEarnedCounter - 1) % LOYALTY_STAMPS_REQUIRED) + 1;
      const cycleNum =
        Math.floor((runningEarnedCounter - 1) / LOYALTY_STAMPS_REQUIRED) + 1;
      const rec: ClientStampHistoryRecord = {
        bookingId: b.id,
        bookingCode: b.bookingCode,
        eventDate: b.eventDate,
        packageName: b.packageName,
        createdAt: b.createdAt,
        stampAwarded: true,
        stampIndexInCycle: stampIdx,
        cycleNumber: cycleNum,
        totalStampOrderNumber: runningEarnedCounter,
        isRewardClaimBooking: false,
        statusLabel: `+1 Stamp Otomatis Tercatat (Stamp #${stampIdx}/${LOYALTY_STAMPS_REQUIRED} · Siklus #${cycleNum})`,
      };
      stampHistoryByBookingId[b.id] = rec;
      stampHistoryList.push(rec);
    }
  });

  const safeBonus = Math.max(0, Math.floor(Number(bonusStamps) || 0));
  const totalStampsEarned = paidBookings.length + safeBonus;
  const totalStampsRedeemed =
    claimedRewardBookings.length * LOYALTY_STAMPS_REQUIRED;
  const availableStamps = Math.max(0, totalStampsEarned - totalStampsRedeemed);
  const availableFreeRegularMakeupCount = Math.floor(
    availableStamps / LOYALTY_STAMPS_REQUIRED
  );
  const canClaimFreeRegularMakeup = availableFreeRegularMakeupCount >= 1;
  const currentStampProgress = canClaimFreeRegularMakeup
    ? LOYALTY_STAMPS_REQUIRED
    : availableStamps % LOYALTY_STAMPS_REQUIRED;
  const stampsNeededForNextReward = canClaimFreeRegularMakeup
    ? 0
    : LOYALTY_STAMPS_REQUIRED - currentStampProgress;

  const allEarnedStampItems: {
    bookingCode: string;
    eventDate: string;
    packageName: string;
    isBonusStamp?: boolean;
    awardedAt?: string;
  }[] = [
    ...paidBookings.map((b) => ({
      bookingCode: b.bookingCode,
      eventDate: b.eventDate,
      packageName: b.packageName,
      isBonusStamp: false,
      awardedAt: b.autoStampAwardedAt || b.createdAt,
    })),
    ...Array.from({ length: safeBonus }, (_, i) => ({
      bookingCode: `STAMP-BONUS-${i + 1}`,
      eventDate: 'Bonus Studio',
      packageName: 'Stamp Loyalitas Studio',
      isBonusStamp: true,
      awardedAt: 'Otomatis',
    })),
  ];

  const activeCycleItems = allEarnedStampItems.slice(
    totalStampsRedeemed,
    totalStampsRedeemed + LOYALTY_STAMPS_REQUIRED
  );

  const stampSlots: ClientLoyaltyStampSlot[] = Array.from(
    { length: LOYALTY_STAMPS_REQUIRED },
    (_, idx) => {
      const item = activeCycleItems[idx];
      if (item) {
        return {
          slotNumber: idx + 1,
          isFilled: true,
          bookingCode: item.bookingCode,
          eventDate: item.eventDate,
          packageName: item.packageName,
          isBonusStamp: item.isBonusStamp,
          awardedAt: item.awardedAt,
        };
      }
      return {
        slotNumber: idx + 1,
        isFilled: false,
      };
    }
  );

  return {
    totalBookingsCount: validBookings.length,
    paidBookingsCount: paidBookings.length,
    claimedRewardBookingsCount: claimedRewardBookings.length,
    bonusStamps: safeBonus,
    totalStampsEarned,
    totalStampsRedeemed,
    availableStamps,
    currentStampProgress,
    stampsNeededForNextReward,
    availableFreeRegularMakeupCount,
    canClaimFreeRegularMakeup,
    stampSlots,
    stampHistoryByBookingId,
    stampHistoryList: [...stampHistoryList].reverse(),
  };
}

export function calculatePromoDiscount(
  promo: PromoVoucher | null | undefined,
  subtotalAmount: number
): {
  isValid: boolean;
  discountAmount: number;
  reason?: string;
} {
  if (!promo || !promo.isActive) {
    return {
      isValid: false,
      discountAmount: 0,
      reason: 'Kode promo tidak aktif atau tidak ditemukan.',
    };
  }
  const minTx = Number(promo.minTransaction) || 0;
  if (minTx > 0 && subtotalAmount < minTx) {
    return {
      isValid: false,
      discountAmount: 0,
      reason: `Minimal transaksi untuk promo ${promo.code} adalah Rp ${minTx.toLocaleString('id-ID')}.`,
    };
  }
  let rawDiscount = 0;
  if (promo.discountType === 'percentage') {
    const pct = Math.max(0, Math.min(100, Number(promo.discountValue) || 0));
    rawDiscount = Math.round((subtotalAmount * pct) / 100);
    const maxCap = Number(promo.maxDiscountAmount) || 0;
    if (maxCap > 0 && rawDiscount > maxCap) {
      rawDiscount = maxCap;
    }
  } else {
    rawDiscount = Math.max(0, Number(promo.discountValue) || 0);
  }
  const finalDiscount = Math.min(subtotalAmount, rawDiscount);
  return {
    isValid: finalDiscount > 0,
    discountAmount: finalDiscount,
  };
}

export function normalizeWaPhone(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '6281200000000';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

const IDR_FORMATTER = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const ID_DATE_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const hMinusOneCache = new Map<
  string,
  {
    hMinusOneDate: string;
    formattedIdDate: string;
    deadlineLabel: string;
    scheduledSendTime: string;
  }
>();

export function calculateHMinusOneInfo(eventDateStr: string): {
  hMinusOneDate: string;
  formattedIdDate: string;
  deadlineLabel: string;
  scheduledSendTime: string;
} {
  const cached = hMinusOneCache.get(eventDateStr);
  if (cached) return cached;
  try {
    const [year, month, day] = eventDateStr.split('-').map(Number);
    const dt = new Date(Date.UTC(year, (month || 1) - 1, day || 1));
    dt.setUTCDate(dt.getUTCDate() - 1);
    const hMinusOneDate = dt.toISOString().slice(0, 10);
    const formattedIdDate = ID_DATE_FORMATTER.format(dt);
    const result = {
      hMinusOneDate,
      formattedIdDate,
      deadlineLabel: `${formattedIdDate} · Pukul 18:00 WIB`,
      scheduledSendTime: `${hMinusOneDate} Pukul 09:00 WIB`,
    };
    hMinusOneCache.set(eventDateStr, result);
    return result;
  } catch {
    return {
      hMinusOneDate: eventDateStr,
      formattedIdDate: eventDateStr,
      deadlineLabel: `H-1 (${eventDateStr}) · Pukul 18:00 WIB`,
      scheduledSendTime: `H-1 (${eventDateStr}) Pukul 09:00 WIB`,
    };
  }
}

export function formatScheduleTimeLabel(
  rawLabel?: string,
  startTime?: string,
  finishTime?: string
): string {
  if (!rawLabel || !rawLabel.trim()) {
    if (startTime && finishTime) {
      return `Estimasi Mulai jam ${startTime} – Selesai jam ${finishTime} WIB`;
    }
    return 'Jadwal Make-Up';
  }
  return rawLabel
    .replace(
      /Ter-lock\s+(\d{2}:\d{2})\s*(?:–|-|s\/d)\s*(\d{2}:\d{2})\s*WIB/gi,
      'Estimasi Mulai jam $1 – Selesai jam $2 WIB'
    )
    .replace(
      /Ter-lock\s+mulai\s+(\d{2}:\d{2})\s*WIB/gi,
      'Estimasi Mulai jam $1 WIB'
    )
    .replace(/Ter-lock/gi, 'Estimasi Mulai – Selesai')
    .replace(/(?<!Estimasi\s)Mulai\s+jam/gi, 'Estimasi Mulai jam');
}

export function buildAdminPaymentProofWaUrl(params: {
  booking: BookingRecord;
  paymentType: 'DP_50' | 'PELUNASAN_100';
  paidAmount: number;
  proofFileName: string;
  rrnCode?: string;
  studioName?: string;
  adminWaDisplay?: string;
  adminWaNumber?: string;
}): string {
  const {
    booking,
    paymentType,
    paidAmount,
    proofFileName,
    rrnCode,
    studioName = 'Alya Dara Make-Up',
    adminWaDisplay = ADMIN_WHATSAPP_DISPLAY,
    adminWaNumber = ADMIN_WHATSAPP_NUMBER,
  } = params;
  const h1Info = calculateHMinusOneInfo(booking.eventDate);
  const isPelunasan = paymentType === 'PELUNASAN_100';
  const isDpBooking =
    booking.paymentPlan === 'dp_50' ||
    booking.status === 'Jadwal Terkunci (DP Lunas)' ||
    booking.status === 'Bukti Pelunasan Masuk (Menunggu Klik Lunas)';
  const dpNominal =
    booking.dpPaidAmount || Math.round(booking.totalAmount * 0.5);
  const remainingBalanceH1 = isPelunasan
    ? 0
    : Math.max(0, booking.totalAmount - paidAmount);

  const fmt = (n: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(n);

  const targetWaNumber = normalizeWaPhone(adminWaNumber || adminWaDisplay || ADMIN_WHATSAPP_NUMBER);

  const msg = [
    `Halo Admin *${studioName}* (${adminWaDisplay}), saya telah menyelesaikan pembayaran dan mengunggah foto bukti bayar di website ✨`,
    ``,
    `🧾 *KONFIRMASI BUKTI PEMBAYARAN ${
      isPelunasan
        ? isDpBooking
          ? 'PELUNASAN MAKE-UP (SISA DP 50%)'
          : 'PELUNASAN 100%'
        : 'DP 50%'
    }*`,
    `• Kode Booking: *${booking.bookingCode}*`,
    `• Nama Pemesan: *${booking.clientName}*`,
    `• No. WA Klien: ${booking.whatsapp}`,
    `• Jadwal Booking: *${booking.eventDate}* (${formatScheduleTimeLabel(booking.timeSlotLabel, booking.makeupStartTime || booking.prepLockTime, booking.targetFinishTime)})`,
    `• Paket Make-Up: ${booking.packageName}`,
    `• Lokasi Rias: ${booking.venueAddress}`,
    booking.isLoyaltyFreeRewardClaimed
      ? `• Klaim 5 Stamp Loyalitas: *GRATIS 1x Make-Up Reguler (-${fmt(booking.loyaltyFreeDiscountAmount || 0)} · Transport Tetap Bayar)*`
      : null,
    booking.promoCode && booking.promoDiscountAmount
      ? `• Kode Promo Digunakan: *${booking.promoCode}* (-${fmt(booking.promoDiscountAmount)})`
      : null,
    ``,
    `💳 *RINCIAN PEMBAYARAN & BUKTI FOTO*`,
    `• Jenis Pembayaran: *${
      isPelunasan
        ? isDpBooking
          ? 'Pelunasan Make-Up yang Sudah di-DP (Sisa 50%)'
          : 'Pelunasan Lunas (100%)'
        : 'Down Payment (DP 50%)'
    }*`,
    isPelunasan && isDpBooking
      ? `• Nominal DP Sebelumnya (50%): ${fmt(dpNominal)}`
      : null,
    `• Nominal Dibayarkan Sekarang: *${fmt(paidAmount)}*`,
    `• Total Tagihan Keseluruhan: ${fmt(booking.totalAmount)}`,
    isPelunasan
      ? `• Sisa Tagihan: *Rp 0 (Lunas 100% — Menunggu Admin Klik Lunas di Dashboard)*`
      : `• Sisa Pelunasan H-1 (${h1Info.deadlineLabel}): *${fmt(remainingBalanceH1)}*`,
    `• File Foto Bukti Bayar: *${proofFileName}* (Sudah diunggah di sistem & saya lampirkan juga di chat ini)`,
    rrnCode ? `• Kode Referensi QRIS: ${rrnCode}` : null,
    ``,
    isPelunasan
      ? `Mohon dicek foto bukti pelunasan make-up saya dan bantu *Klik Lunas* pada Dashboard Admin ya Kak. Terima kasih! 🙏`
      : `Mohon dicek foto bukti pembayaran DP saya untuk mengunci jadwal booking ya Kak. Terima kasih! 🙏`,
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${targetWaNumber}?text=${encodeURIComponent(msg)}`;
}

export function buildClientH1ReminderWaUrl(
  booking: BookingRecord,
  studioName = 'Alya Dara'
): string {
  const h1Info = calculateHMinusOneInfo(booking.eventDate);
  const remainingBalanceH1 = Math.max(
    0,
    booking.totalAmount - booking.amountDueNow
  );
  const fmt = (n: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(n);

  const clientPhone = normalizeWaPhone(booking.whatsapp);
  const msg = [
    `Halo Kak *${booking.clientName}*, semoga sehat dan lancar persiapannya untuk acara besok ✨`,
    ``,
    `Kami dari *${studioName}* ingin mengirimkan *Reminder Pelunasan H-1* untuk jadwal booking make-up Kakak:`,
    ``,
    `🗓️ *REMINDER PELUNASAN H-1 — ${booking.bookingCode}*`,
    `• Paket Layanan: ${booking.packageName}`,
    `• Jadwal Booking: *${booking.eventDate}* (${formatScheduleTimeLabel(booking.timeSlotLabel, booking.makeupStartTime || booking.prepLockTime, booking.targetFinishTime)})`,
    `• Lokasi Rias: ${booking.venueAddress}`,
    `• Total Tagihan: ${fmt(booking.totalAmount)}`,
    `• DP 50% Terbayar: ${fmt(booking.amountDueNow)}`,
    `• *SISA PELUNASAN H-1: ${fmt(remainingBalanceH1)}*`,
    `• Batas Waktu Pelunasan: *${h1Info.deadlineLabel}*`,
    ``,
    `Silakan melakukan pelunasan melalui Barcode QRIS di website, unggah foto bukti pembayaran pelunasan, dan konfirmasi ke WhatsApp Admin *${ADMIN_WHATSAPP_DISPLAY}* agar status pemesanan Kakak di-klik *Lunas* oleh Admin.`,
    ``,
    `Terima kasih dan sampai jumpa besok! 🙏`,
    `— *${studioName}*`,
  ].join('\n');

  return `https://wa.me/${clientPhone}?text=${encodeURIComponent(msg)}`;
}

export function buildClientPaymentRejectedWaUrl(
  booking: BookingRecord,
  stage: 'DP_50' | 'PELUNASAN_100' | 'FULL_100',
  studioName = 'Alya Dara Make-Up',
  customReason?: string
): string {
  const fmt = (n: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(n);

  const clientPhone = normalizeWaPhone(booking.whatsapp);
  const stageLabel =
    stage === 'DP_50'
      ? 'Down Payment (DP 50%)'
      : stage === 'FULL_100'
      ? 'Pembayaran Langsung Lunas 100% (Tanpa DP)'
      : 'Pelunasan Make-Up (Sisa 50%)';

  const expectedNominal =
    stage === 'DP_50'
      ? booking.dpPaidAmount || Math.round(booking.totalAmount * 0.5)
      : stage === 'FULL_100'
      ? booking.totalAmount
      : Math.max(
          0,
          booking.totalAmount -
            (booking.dpPaidAmount || Math.round(booking.totalAmount * 0.5))
        );

  const msg = [
    `Halo Kak *${booking.clientName}*, kami dari Admin *${studioName}* ingin menginformasikan terkait verifikasi pembayaran untuk reservasi *${booking.bookingCode}*:`,
    ``,
    `⚠️ *VERIFIKASI BUKTI PEMBAYARAN DITOLAK (DANA BELUM MASUK)*`,
    `• Jenis Pembayaran: *${stageLabel}*`,
    `• Nominal Tagihan: *${fmt(expectedNominal)}*`,
    `• Paket Layanan: ${booking.packageName}`,
    `• Tanggal Acara: ${booking.eventDate}`,
    `• Keterangan Admin: *${
      customReason ||
      'Setelah dilakukan cross-check mutasi rekening/QRIS, dana pembayaran belum tercatat masuk di rekening studio.'
    }*`,
    ``,
    `Mohon kesediaannya untuk memeriksa kembali status transaksi Kakak dan mengunggah ulang bukti transfer yang valid pada halaman *Pesanan Saya* di website *${studioName}*.`,
    ``,
    `Terima kasih atas kerja samanya Kak 🙏`,
    `— Admin *${studioName}*`,
  ].join('\n');

  return `https://wa.me/${clientPhone}?text=${encodeURIComponent(msg)}`;
}

export const HOME_BASE_ORIGIN = '(studio)';
export const STUDIO_ORIGIN_MAPS_URL = 'https://maps.app.goo.gl/dqLqTwjUHcTP2wyZ7';
export const STUDIO_ORIGIN_COORDS = {
  lat: -6.3794494,
  lng: 106.7854156,
};
export const TRANSPORT_BASE_RATE = 4064;
export const TRANSPORT_MIN_KM = 5;
export const TRANSPORT_DISCOUNT_PCT = 12;

export const DEFAULT_BANK_ACCOUNTS: BankAccountInfo[] = [
  {
    id: 'bank-bca-main',
    bankName: 'BCA',
    accountNumber: '7140928310',
    accountHolder: 'bythrift.21 / Alya Dara',
    branchOrNote: 'Transfer Bank BCA (Konfirmasi Admin)',
    isActive: true,
  },
  {
    id: 'bank-mandiri-main',
    bankName: 'Mandiri',
    accountNumber: '1570009842115',
    accountHolder: 'bythrift.21 / Alya Dara',
    branchOrNote: 'Transfer Bank Mandiri',
    isActive: true,
  },
];

export const DEFAULT_ADMIN_ACCOUNTS: AdminAccount[] = [
  {
    id: 'admin-main',
    name: 'Alya Dara (Admin Utama)',
    username: 'admin',
    password: 'sora2026',
    role: 'Super Admin',
    createdAt: '2026-01-01',
    isActive: true,
  },
];

export const DEFAULT_PROMOS: PromoVoucher[] = [
  {
    id: 'promo-alyadara-10',
    code: 'ALYADARA10',
    title: 'Diskon Spesial Make-Up 10%',
    description: 'Potongan 10% untuk semua layanan make-up (maks. Rp 150.000)',
    discountType: 'percentage',
    discountValue: 10,
    maxDiscountAmount: 150000,
    minTransaction: 300000,
    isActive: true,
  },
  {
    id: 'promo-wisuda-50k',
    code: 'WISUDA50K',
    title: 'Promo Wisuda & Lamaran Hemat Rp 50.000',
    description: 'Potongan langsung Rp 50.000 untuk reservasi make-up',
    discountType: 'fixed',
    discountValue: 50000,
    minTransaction: 350000,
    isActive: true,
  },
  {
    id: 'promo-wedding-200k',
    code: 'WEDDING200K',
    title: 'Voucher Spesial Wedding Rp 200.000',
    description: 'Potongan Rp 200.000 khusus paket Wedding (min. transaksi Rp 1.500.000)',
    discountType: 'fixed',
    discountValue: 200000,
    minTransaction: 1500000,
    isActive: true,
  },
];

export const DEFAULT_SOCIAL_MEDIA: SocialMediaItem[] = [
  {
    id: 'soc-ig',
    platform: 'Instagram',
    handle: '@alyadaramakeup',
    url: 'https://instagram.com/alyadaramakeup',
    isActive: true,
  },
  {
    id: 'soc-tiktok',
    platform: 'TikTok',
    handle: '@alyadaramakeup',
    url: 'https://tiktok.com/@alyadaramakeup',
    isActive: true,
  },
];

export const DEFAULT_DRIVERS: DriverProfile[] = [
  {
    id: 'driver-1',
    name: 'Pak Bambang (Driver Utama)',
    phone: '081287654321',
    vehicleType: 'Toyota Avanza Veloz (Silver)',
    licensePlate: 'B 1420 SRA',
    bankName: 'BCA',
    accountNumber: '8730998212',
    accountHolder: 'Bambang Supriyanto',
    isActive: true,
  },
  {
    id: 'driver-2',
    name: 'Pak Joko (Driver Cadangan)',
    phone: '081399887766',
    vehicleType: 'Mitsubishi Xpander (Hitam)',
    licensePlate: 'B 2918 KRA',
    bankName: 'Mandiri',
    accountNumber: '1570008899221',
    accountHolder: 'Joko Prasetyo',
    isActive: true,
  },
];

export const DEFAULT_STUDIO_CONFIG: StudioConfig = {
  brandName: 'Alya Dara Make-Up',
  leadArtistName: 'Alya Dara',
  homeBaseOrigin: '(studio)',
  homeBaseMapsUrl: STUDIO_ORIGIN_MAPS_URL,
  homeBaseLat: STUDIO_ORIGIN_COORDS.lat,
  homeBaseLng: STUDIO_ORIGIN_COORDS.lng,
  heroTitle: 'Sentuhan Kulit Bercahaya untuk Momen Sakral & Spesial Anda.',
  heroSubtitle:
    'Layanan rias pengantin, lamaran, wisuda, keluarga, dan pemotretan dengan ketahanan hingga 16 jam serta penentuan lokasi melalui peta Google Maps dari Cinere Park View, Depok.',
  termsAndConditionsTitle:
    'Terms & Conditions (Syarat & Ketentuan Pembayaran)',
  termsAndConditionsText: [
    'Booking jadwal wajib disertai Down Payment (DP) minimal 50% atau Lunas 100% melalui QRIS Resmi atau Transfer Rekening Studio.',
    'Pembayaran Pelunasan (sisa 50%) baru dapat dilakukan setelah pembayaran DP disetujui oleh Admin, paling lambat H-1 sebelum hari acara.',
    'Biaya Transport pulang-pergi (PP) dan tol dihitung otomatis berdasarkan jarak lokasi rias client dari titik Studio.',
    'Pembatalan sepihak oleh client menyebabkan DP hangus (non-refundable). Perubahan jadwal (reschedule) maksimal H-7 selama slot jadwal masih tersedia.',
    'Client wajib mengisi detail alamat lokasi rias secara lengkap dan mengunggah foto bukti pembayaran yang valid.',
  ].join('\n'),
  bookingPolicyNotes: [
    'Booking jadwal wajib disertai Down Payment (DP) minimal 50% atau Lunas 100% melalui QRIS Resmi atau Transfer Rekening Studio.',
    'Pembayaran Pelunasan (sisa 50%) baru dapat dilakukan setelah pembayaran DP disetujui oleh Admin, paling lambat H-1 sebelum hari acara.',
    'Biaya Transport pulang-pergi (PP) dan tol dihitung otomatis berdasarkan jarak lokasi rias client dari titik Studio.',
    'Pembatalan sepihak oleh client menyebabkan DP hangus (non-refundable). Perubahan jadwal (reschedule) maksimal H-7 selama slot jadwal masih tersedia.',
    'Client wajib mengisi detail alamat lokasi rias secara lengkap dan mengunggah foto bukti pembayaran yang valid.',
  ],
  invoiceFooterNote:
    'Terima kasih telah mempercayakan momen spesial Anda kepada Alya Dara. Harap simpan kode invoice ini sebagai bukti reservasi sah.',
  adminInternalNotes:
    'Pastikan cek titik lokasi tujuan klien di Google Maps; biaya Transport dihitung otomatis Perjalanan PP - 12% + Tol.',
  transportBaseRate: 4064,
  transportMinKm: 5,
  transportDiscountPct: 12,
  transportInitialFare: 14000,
  transportPlatformFee: 3000,
  transportMinOneWayFare: 20000,
  formulaMode: 'net_per_km',
  aboutTitle: 'Tentang Alya Dara Make-Up Studio',
  aboutSubtitle:
    'Sentuhan Flawless, Tahan Lama hingga 16 Jam & Nyaman di Kulit untuk Setiap Momen Sakral Anda.',
  aboutDescription:
    'Alya Dara Make-Up hadir untuk memberikan pengalaman rias pengantin (wedding), lamaran, wisuda, keluarga, dan sesi pemotretan dengan teknik skin preparation mendalam serta hasil complexion yang menyatu alami dengan kulit. Kami mengutamakan kebersihan alat rias, pemilihan produk kosmetik high-end yang aman untuk berbagai jenis kulit, dan ketepatan waktu di lokasi acara Anda.',
  aboutVisionMission:
    'Misi kami adalah menonjolkan kecantikan terbaik setiap klien tanpa terasa berat atau dempul, sehingga riasan tetap segar, anti-crack, dan fotogenik dari awal prosesi pagi hingga acara selesai.',
  aboutYearsExperience: '8+ Tahun Pengalaman Bridal & Event Make-Up',
  aboutHighlightPoints: [
    'Teknik Skin Prep khusus sesuai jenis kulit (Kering, Kombinasi, Berminyak & Acne-Prone)',
    'Ketahanan Make-Up 12–16 Jam (Waterproof, Sweatproof & Anti-Flashback di kamera)',
    'Layanan Home Service tepat waktu dari titik (studio) maupun kunjungan langsung ke Studio',
    'Produk kosmetik autentik, higienis, dan kuas yang disterilisasi sebelum setiap sesi rias',
  ],
  aboutImageUrl: '/src/assets/images/hero_bridal_editorial_1791384212880.jpg',
  adminUsername: 'admin',
  adminPassword: 'sora2026',
  adminAccounts: DEFAULT_ADMIN_ACCOUNTS,
  qrisMerchantName: 'bythrift.21',
  qrisNmid: 'ID1022184860321',
  bankAccounts: DEFAULT_BANK_ACCOUNTS,
  whatsappDisplay: ADMIN_WHATSAPP_DISPLAY,
  whatsappNumber: ADMIN_WHATSAPP_NUMBER,
  socialMediaLinks: DEFAULT_SOCIAL_MEDIA,
  promos: DEFAULT_PROMOS,
  driverProfiles: DEFAULT_DRIVERS,
  driverDefaultRatePct: 50,
  driverSalaryRatePct: 50,
  fuelRatePct: 20,
  serviceCarPct: 15,
  driverMealAllowance: 30000,
  driverBonusKmAmount: 5,
  driverBonusThresholdLocations: 2,
  surplusMuaSplitPct: 50,
  surplusAdjiSplitPct: 50,
  driverPayrolls: [],
};

export const DEFAULT_CLIENT_REVIEWS: ClientReview[] = [
  {
    id: 'rev-sample-1',
    bookingId: 'bk-sample-1',
    bookingCode: 'ALYA-SAMPLE-01',
    clientUid: 'client-sample-1',
    clientName: 'Rika Tri Setianingsih',
    clientEmail: 'rikatrisetianingsih1@gmail.com',
    packageName: 'Royal Bridal Perfection (Akad & Resepsi)',
    category: 'wedding',
    rating: 5,
    comment:
      'MasyaAllah cantik banget hasil make-up akad & resepsi dari kak Alya Dara! Kompleksi kulitnya flawless tahan seharian dari jam 6 pagi sampai jam 10 malam tanpa cracking sama sekali. Eyeshadow-nya mewah tapi tetap natural, suami dan keluarga besar semuanya puji riasan saya. Bener-bener worth it dan memuaskan!',
    clientMakeupPhotoUrl: '/src/assets/images/portfolio_royal_bridal_1791384226182.jpg',
    eventDate: '2026-10-18',
    createdAt: '2026-10-18T12:00:00.000Z',
    updatedAt: '2026-10-18T12:00:00.000Z',
    status: 'active',
  },
  {
    id: 'rev-sample-2',
    bookingId: 'bk-sample-2',
    bookingCode: 'ALYA-SAMPLE-02',
    clientUid: 'client-sample-2',
    clientName: 'Dinda Paramitha',
    clientEmail: 'dinda.paramitha@gmail.com',
    packageName: 'Editorial Glam Gala & Party',
    category: 'party',
    rating: 5,
    comment:
      'Kak Alya Dara dan tim super profesional dan on-time tiba di venue. Riasan glam look untuk acara gala dinner perusahaan sangat memukau, kulit kelihatan dewy dan glowing di kamera fotografer. Bulu matanya nyaman tidak menusuk. Rekomendasi terbaik untuk yang cari MUA profesional di Jabodetabek!',
    clientMakeupPhotoUrl: '/src/assets/images/portfolio_editorial_glam_1791384238691.jpg',
    eventDate: '2026-10-24',
    createdAt: '2026-10-24T18:30:00.000Z',
    updatedAt: '2026-10-24T18:30:00.000Z',
    status: 'active',
  },
  {
    id: 'rev-sample-3',
    bookingId: 'bk-sample-3',
    bookingCode: 'ALYA-SAMPLE-03',
    clientUid: 'client-sample-3',
    clientName: 'Nadira Zahra',
    clientEmail: 'nadira.zahra99@gmail.com',
    packageName: 'Soft Radiant Engagement',
    category: 'lamaran',
    rating: 5,
    comment:
      'Suka banget sama look make-up lamaranku kemarin! Tone warnanya pas banget sama kebaya sage green aku. Complexion ringan tidak terasa dempul sama sekali tapi bekas jerawat tertutup sempurna. Tetap awet walau sempat berkeringat haru saat prosesi tukar cincin.',
    clientMakeupPhotoUrl: '/src/assets/images/portfolio_soft_engagement_1791384255808.jpg',
    eventDate: '2026-10-25',
    createdAt: '2026-10-25T14:15:00.000Z',
    updatedAt: '2026-10-25T14:15:00.000Z',
    status: 'active',
  },
];

export const TOLL_SEGMENTS_CATALOG: TollSegmentItem[] = [
  {
    id: 'tol-desari',
    name: 'Tol Depok–Antasari (Desari — GT Krukut / Brigif / Andara)',
    shortName: 'Tol Desari',
    corridorNote: 'Cinere / Krukut – Brigif – TB Simatupang / Antasari',
    oneWayFare: 8500,
    roundTripFare: 17000,
  },
  {
    id: 'tol-cijago',
    name: 'Tol Cinere–Jagorawi (Cijago — GT Limo / Kukusan / Margonda / Cisalak)',
    shortName: 'Tol Cijago',
    corridorNote: 'Limo Cinere – Margonda Depok – Cimanggis Jagorawi',
    oneWayFare: 11000,
    roundTripFare: 22000,
  },
  {
    id: 'tol-cinere-serpong',
    name: 'Tol Cinere–Serpong (CSJ / JORR 2 — GT Limo / Pamulang / Serpong)',
    shortName: 'Tol Cinere–Serpong',
    corridorNote: 'Limo Cinere – Pamulang – Ciputat – Serpong',
    oneWayFare: 18500,
    roundTripFare: 37000,
  },
  {
    id: 'tol-serpong-pondok-aren',
    name: 'Tol Jakarta–Serpong (Pondok Aren – Bintaro – BSD City)',
    shortName: 'Tol BSD–Pondok Aren',
    corridorNote: 'Ulujami / Pondok Aren – Bintaro – Serpong BSD',
    oneWayFare: 8000,
    roundTripFare: 16000,
  },
  {
    id: 'tol-jorr',
    name: 'Tol JORR (Lingkar Luar Jakarta — TB Simatupang / W2 / E1–E3)',
    shortName: 'Tol JORR',
    corridorNote: 'Pondok Pinang – Fatmawati – Pasar Rebo – Cikunir / Puri',
    oneWayFare: 17000,
    roundTripFare: 34000,
  },
  {
    id: 'tol-dalam-kota',
    name: 'Tol Dalam Kota Jakarta (Cawang – Semanggi – Tomang – Pluit)',
    shortName: 'Tol Dalam Kota',
    corridorNote: 'Kuningan – Semanggi – Senayan – Slipi – Grogol – Pluit',
    oneWayFare: 11000,
    roundTripFare: 22000,
  },
  {
    id: 'tol-jagorawi',
    name: 'Tol Jagorawi (Cimanggis – Cibubur – Sentul – Bogor / Ciawi)',
    shortName: 'Tol Jagorawi',
    corridorNote: 'TMII – Cibubur – Cimanggis – Sentul – Kota Bogor',
    oneWayFare: 7500,
    roundTripFare: 15000,
  },
  {
    id: 'tol-sedyatmo-bandara',
    name: 'Tol Prof. Dr. Ir. Sedyatmo (PIK / Pluit – Bandara Soekarno-Hatta)',
    shortName: 'Tol Sedyatmo / PIK',
    corridorNote: 'Pluit – Pantai Indah Kapuk (PIK) – Cengkareng Bandara',
    oneWayFare: 8500,
    roundTripFare: 17000,
  },
  {
    id: 'tol-janger',
    name: 'Tol Jakarta–Tangerang (Tomang – Kebon Jeruk – Alam Sutera – Karawaci)',
    shortName: 'Tol Jakarta–Tangerang',
    corridorNote: 'Tomang – Puri – Meruya – Alam Sutera – Karawaci',
    oneWayFare: 8500,
    roundTripFare: 17000,
  },
  {
    id: 'tol-japek',
    name: 'Tol Jakarta–Cikampek (Halim – Jatibening – Bekasi Barat/Timur)',
    shortName: 'Tol Japek / Bekasi',
    corridorNote: 'Cawang – Jatibening – Bekasi Barat – Bekasi Timur – Tambun',
    oneWayFare: 7000,
    roundTripFare: 14000,
  },
  {
    id: 'tol-becakayu',
    name: 'Tol Becakayu (Bekasi – Cawang – Kampung Melayu)',
    shortName: 'Tol Becakayu',
    corridorNote: 'Casablanca / Kalimalang – Jatiwaringin – Jakasampurna Bekasi',
    oneWayFare: 14000,
    roundTripFare: 28000,
  },
  {
    id: 'tol-cimanggis-cibitung',
    name: 'Tol Cimanggis–Cibitung (JORR 2 — Jatikarya / Kota Wisata / Narogong)',
    shortName: 'Tol Cimanggis–Cibitung',
    corridorNote: 'Cimanggis – Jatikarya – Cibubur Kota Wisata – Setu/Cibitung',
    oneWayFare: 13500,
    roundTripFare: 27000,
  },
  {
    id: 'tol-borr',
    name: 'Tol Bogor Outer Ring Road (BORR — Sentul Selatan – Yasmin Bogor)',
    shortName: 'Tol BORR Bogor',
    corridorNote: 'Sentul Selatan – Tanah Baru – Kedung Halang – Yasmin',
    oneWayFare: 16000,
    roundTripFare: 32000,
  },
  {
    id: 'tol-cipularang-padaleunyi',
    name: 'Tol Cipularang + Padaleunyi (Cikampek – Pasteur / Buah Batu Bandung)',
    shortName: 'Tol Cipularang–Bandung',
    corridorNote: 'Sadang – Jatiluhur – Padalarang – Pasteur – Cileunyi',
    oneWayFare: 72500,
    roundTripFare: 145000,
  },
];

export function detectPassedTollSegments(params: {
  routeSummary?: string;
  stepTexts?: string[];
  destinationAddress?: string;
  destinationLatLng?: { lat: number; lng: number } | null;
  oneWayDistanceKm: number;
  useToll?: boolean;
}): {
  segments: TollSegmentItem[];
  combinedRouteName: string;
  oneWayTollFare: number;
  roundTripTollFare: number;
} {
  const {
    routeSummary = '',
    stepTexts = [],
    destinationAddress = '',
    destinationLatLng = null,
    oneWayDistanceKm,
    useToll = true,
  } = params;

  if (!useToll) {
    return {
      segments: [],
      combinedRouteName: 'Tanpa Tol (Rute Jalan Arteri Non-Tol)',
      oneWayTollFare: 0,
      roundTripTollFare: 0,
    };
  }

  const combinedRouteText = `${routeSummary} ${stepTexts.join(' ')}`.toLowerCase();
  const destLower = destinationAddress.toLowerCase();
  const fullContext = `${combinedRouteText} ${destLower}`;

  const matchedIds = new Set<string>();

  // 1. Direct keyword detection from Google Maps route description & turn-by-turn steps
  if (
    combinedRouteText.includes('depok - antasari') ||
    combinedRouteText.includes('depok-antasari') ||
    combinedRouteText.includes('desari') ||
    combinedRouteText.includes('brigif') ||
    combinedRouteText.includes('andara') ||
    combinedRouteText.includes('krukut')
  ) {
    matchedIds.add('tol-desari');
  }

  if (
    combinedRouteText.includes('cinere - jagorawi') ||
    combinedRouteText.includes('cinere-jagorawi') ||
    combinedRouteText.includes('cijago') ||
    combinedRouteText.includes('kukusan') ||
    combinedRouteText.includes('cisalak')
  ) {
    matchedIds.add('tol-cijago');
  }

  if (
    combinedRouteText.includes('cinere - serpong') ||
    combinedRouteText.includes('cinere-serpong') ||
    combinedRouteText.includes('serpong - cinere') ||
    combinedRouteText.includes('pamulang')
  ) {
    matchedIds.add('tol-cinere-serpong');
  }

  if (
    combinedRouteText.includes('jakarta - serpong') ||
    combinedRouteText.includes('pondok aren') ||
    combinedRouteText.includes('ulujami')
  ) {
    matchedIds.add('tol-serpong-pondok-aren');
  }

  if (
    combinedRouteText.includes('lingkar luar') ||
    combinedRouteText.includes('jorr') ||
    combinedRouteText.includes('simatupang') ||
    combinedRouteText.includes('pondok pinang') ||
    combinedRouteText.includes('w2') ||
    combinedRouteText.includes('cikunir')
  ) {
    matchedIds.add('tol-jorr');
  }

  if (
    combinedRouteText.includes('dalam kota') ||
    combinedRouteText.includes('cawang - grogol') ||
    combinedRouteText.includes('grogol') ||
    combinedRouteText.includes('gatot subroto') ||
    combinedRouteText.includes('semanggi') ||
    combinedRouteText.includes('tomang') ||
    combinedRouteText.includes('harbour') ||
    combinedRouteText.includes('ir. wiyoto') ||
    combinedRouteText.includes('wiyoto wiyono')
  ) {
    matchedIds.add('tol-dalam-kota');
  }

  if (
    combinedRouteText.includes('jagorawi') ||
    combinedRouteText.includes('jakarta - bogor') ||
    combinedRouteText.includes('ciawi')
  ) {
    matchedIds.add('tol-jagorawi');
  }

  if (
    combinedRouteText.includes('sedyatmo') ||
    combinedRouteText.includes('bandara') ||
    combinedRouteText.includes('soekarno')
  ) {
    matchedIds.add('tol-sedyatmo-bandara');
  }

  if (
    combinedRouteText.includes('jakarta - tangerang') ||
    combinedRouteText.includes('kebon jeruk') ||
    combinedRouteText.includes('karang tengah') ||
    combinedRouteText.includes('meruya')
  ) {
    matchedIds.add('tol-janger');
  }

  if (
    combinedRouteText.includes('jakarta - cikampek') ||
    combinedRouteText.includes('cikampek') ||
    combinedRouteText.includes('japek') ||
    combinedRouteText.includes('mbz')
  ) {
    matchedIds.add('tol-japek');
  }

  if (combinedRouteText.includes('becakayu')) {
    matchedIds.add('tol-becakayu');
  }

  if (
    combinedRouteText.includes('cimanggis - cibitung') ||
    combinedRouteText.includes('jatikarya') ||
    combinedRouteText.includes('narogong')
  ) {
    matchedIds.add('tol-cimanggis-cibitung');
  }

  if (
    combinedRouteText.includes('lingkar luar bogor') ||
    combinedRouteText.includes('borr')
  ) {
    matchedIds.add('tol-borr');
  }

  if (
    combinedRouteText.includes('cipularang') ||
    combinedRouteText.includes('padaleunyi') ||
    combinedRouteText.includes('purbaleunyi')
  ) {
    matchedIds.add('tol-cipularang-padaleunyi');
  }

  // 2. Check if the route actually passes a toll road vs a non-toll arterial route
  const routeMentionsTollKeyword =
    matchedIds.size > 0 ||
    combinedRouteText.includes('tol ') ||
    combinedRouteText.includes('jalan tol') ||
    combinedRouteText.includes('jl. tol') ||
    combinedRouteText.includes('toll');

  const isLocalNonTollArea =
    !routeMentionsTollKeyword &&
    oneWayDistanceKm < 11 &&
    (destLower.includes('cinere') ||
      destLower.includes('gandul') ||
      destLower.includes('limo') ||
      destLower.includes('meruyung') ||
      destLower.includes('pangkalan jati') ||
      destLower.includes('pondok labu') ||
      destLower.includes('pondok cabe') ||
      destLower.includes('cirendeu') ||
      destLower.includes('karang tengah') ||
      destLower.includes('lebak bulus') ||
      destLower.includes('ciganjur') ||
      destLower.includes('jagakarsa') ||
      destLower.includes('ragunan') ||
      destLower.includes('sawangan') ||
      destLower.includes('bojongsari') ||
      destLower.includes('parung') ||
      destLower.includes('ciputat') ||
      destLower.includes('pamulang'));

  const isShortNonTollRoute =
    !routeMentionsTollKeyword && oneWayDistanceKm < 6.5;

  const isExplicitNonTollTurnByTurn =
    stepTexts.length > 0 && !routeMentionsTollKeyword && oneWayDistanceKm < 12;

  if (
    !isLocalNonTollArea &&
    !isShortNonTollRoute &&
    !isExplicitNonTollTurnByTurn
  ) {
    // Bandung / Purwakarta / Lembang
    if (
      fullContext.includes('bandung') ||
      fullContext.includes('lembang') ||
      fullContext.includes('cimahi') ||
      fullContext.includes('pasteur') ||
      fullContext.includes('buah batu') ||
      oneWayDistanceKm >= 90
    ) {
      matchedIds.add('tol-cijago');
      matchedIds.add('tol-jorr');
      matchedIds.add('tol-japek');
      matchedIds.add('tol-cipularang-padaleunyi');
    }
    // Bogor / Sentul / Puncak / Ciawi
    else if (
      fullContext.includes('bogor') ||
      fullContext.includes('sentul') ||
      fullContext.includes('puncak') ||
      fullContext.includes('ciawi') ||
      fullContext.includes('cibinong')
    ) {
      matchedIds.add('tol-cijago');
      matchedIds.add('tol-jagorawi');
      if (fullContext.includes('yasmin') || fullContext.includes('dramaga')) {
        matchedIds.add('tol-borr');
      }
    }
    // Cibubur / Kota Wisata / Jatikarya / Cimanggis
    else if (
      fullContext.includes('cibubur') ||
      fullContext.includes('kota wisata') ||
      fullContext.includes('jatikarya') ||
      fullContext.includes('cimanggis') ||
      fullContext.includes('transyogi')
    ) {
      matchedIds.add('tol-cijago');
      matchedIds.add('tol-jagorawi');
      if (
        fullContext.includes('kota wisata') ||
        fullContext.includes('jatikarya') ||
        fullContext.includes('cileungsi')
      ) {
        matchedIds.add('tol-cimanggis-cibitung');
      }
    }
    // Bekasi / Cikarang / Tambun / Summarecon Bekasi / Galaxy
    else if (
      fullContext.includes('bekasi') ||
      fullContext.includes('cikarang') ||
      fullContext.includes('tambun') ||
      fullContext.includes('jatibening') ||
      fullContext.includes('grand galaxy') ||
      fullContext.includes('harapan indah')
    ) {
      matchedIds.add('tol-desari');
      matchedIds.add('tol-jorr');
      matchedIds.add('tol-japek');
    }
    // BSD / Serpong / Bintaro / Alam Sutera / Karawaci / Tangerang
    else if (
      fullContext.includes('bsd') ||
      fullContext.includes('serpong') ||
      fullContext.includes('bintaro') ||
      fullContext.includes('tangerang') ||
      fullContext.includes('alam sutera') ||
      fullContext.includes('karawaci') ||
      fullContext.includes('gading serpong') ||
      (destinationLatLng && destinationLatLng.lng < 106.72)
    ) {
      matchedIds.add('tol-cinere-serpong');
      if (
        fullContext.includes('bsd') ||
        fullContext.includes('bintaro') ||
        fullContext.includes('pondok aren') ||
        fullContext.includes('gading serpong')
      ) {
        matchedIds.add('tol-serpong-pondok-aren');
      }
      if (
        fullContext.includes('alam sutera') ||
        fullContext.includes('karawaci') ||
        fullContext.includes('cikokol') ||
        (destinationLatLng &&
          destinationLatLng.lat > -6.24 &&
          destinationLatLng.lng < 106.68)
      ) {
        matchedIds.add('tol-janger');
      }
    }
    // PIK / Bandara Soekarno-Hatta / Pluit / Muara Karang / Cengkareng
    else if (
      fullContext.includes('pantai indah kapuk') ||
      fullContext.includes('pik') ||
      fullContext.includes('pluit') ||
      fullContext.includes('muara karang') ||
      fullContext.includes('bandara') ||
      fullContext.includes('cengkareng')
    ) {
      matchedIds.add('tol-desari');
      matchedIds.add('tol-jorr');
      matchedIds.add('tol-dalam-kota');
      matchedIds.add('tol-sedyatmo-bandara');
    }
    // Jakarta Utara / Kelapa Gading / Sunter / Ancol / Tanjung Priok
    else if (
      fullContext.includes('jakarta utara') ||
      fullContext.includes('kelapa gading') ||
      fullContext.includes('sunter') ||
      fullContext.includes('ancol') ||
      fullContext.includes('priok')
    ) {
      matchedIds.add('tol-desari');
      matchedIds.add('tol-jorr');
      matchedIds.add('tol-dalam-kota');
    }
    // Jakarta Barat (Puri Indah, Kebon Jeruk, Tomang, Grogol, Slipi, Palmerah)
    else if (
      fullContext.includes('jakarta barat') ||
      fullContext.includes('puri indah') ||
      fullContext.includes('kembangan') ||
      fullContext.includes('kebon jeruk') ||
      fullContext.includes('grogol') ||
      fullContext.includes('tomang') ||
      fullContext.includes('slipi')
    ) {
      matchedIds.add('tol-desari');
      matchedIds.add('tol-jorr');
      if (
        fullContext.includes('tomang') ||
        fullContext.includes('grogol') ||
        fullContext.includes('slipi')
      ) {
        matchedIds.add('tol-dalam-kota');
      } else {
        matchedIds.add('tol-janger');
      }
    }
    // Jakarta Pusat (Menteng, Senayan, Sudirman, Thamrin, Kuningan, Tanah Abang, Kemayoran)
    else if (
      fullContext.includes('jakarta pusat') ||
      fullContext.includes('menteng') ||
      fullContext.includes('senayan') ||
      fullContext.includes('sudirman') ||
      fullContext.includes('thamrin') ||
      fullContext.includes('kuningan') ||
      fullContext.includes('setiabudi') ||
      fullContext.includes('scbd') ||
      fullContext.includes('gatot subroto') ||
      fullContext.includes('tanah abang') ||
      fullContext.includes('kemayoran') ||
      (destinationLatLng &&
        destinationLatLng.lat > -6.235 &&
        destinationLatLng.lat < -6.15 &&
        destinationLatLng.lng >= 106.79 &&
        destinationLatLng.lng <= 106.87)
    ) {
      matchedIds.add('tol-desari');
      matchedIds.add('tol-dalam-kota');
    }
    // Jakarta Timur (Rawamangun, Pulomas, Cawang, Halim, Jatinegara, Duren Sawit, Kramat Jati)
    else if (
      fullContext.includes('jakarta timur') ||
      fullContext.includes('rawamangun') ||
      fullContext.includes('pulomas') ||
      fullContext.includes('cawang') ||
      fullContext.includes('halim') ||
      fullContext.includes('jatinegara') ||
      fullContext.includes('duren sawit') ||
      fullContext.includes('pondok bambu') ||
      fullContext.includes('cijantung') ||
      fullContext.includes('pasar rebo')
    ) {
      matchedIds.add('tol-desari');
      matchedIds.add('tol-jorr');
      if (
        fullContext.includes('rawamangun') ||
        fullContext.includes('pulomas') ||
        fullContext.includes('cempaka putih')
      ) {
        matchedIds.add('tol-dalam-kota');
      }
    }
    // Depok via Tol Cijago (Margonda, Beji, Kukusan, Sukmajaya, Cilodong)
    else if (
      fullContext.includes('margonda') ||
      fullContext.includes('beji') ||
      fullContext.includes('kukusan') ||
      fullContext.includes('sukmajaya') ||
      fullContext.includes('cilodong')
    ) {
      matchedIds.add('tol-cijago');
    }
    // Jakarta Selatan via Tol Desari (Cilandak, Kemang, Kebayoran, Pondok Indah, Pancoran, Tebet, Mampang)
    else if (
      fullContext.includes('kebayoran') ||
      fullContext.includes('kemang') ||
      fullContext.includes('cilandak') ||
      fullContext.includes('cipete') ||
      fullContext.includes('dharmawangsa') ||
      fullContext.includes('senopati') ||
      fullContext.includes('wijaya') ||
      fullContext.includes('pondok indah') ||
      fullContext.includes('tebet') ||
      fullContext.includes('pancoran') ||
      fullContext.includes('mampang') ||
      fullContext.includes('pejaten') ||
      fullContext.includes('pasar minggu')
    ) {
      matchedIds.add('tol-desari');
      if (
        fullContext.includes('pondok indah') ||
        fullContext.includes('kebayoran lama') ||
        fullContext.includes('bintaro') ||
        oneWayDistanceKm >= 16
      ) {
        matchedIds.add('tol-jorr');
      }
    }

    // If Tol JORR or Tol Dalam Kota was detected from step text, make sure feeder Tol Desari/Cijago is also included
    if (
      (matchedIds.has('tol-jorr') || matchedIds.has('tol-dalam-kota')) &&
      !matchedIds.has('tol-desari') &&
      !matchedIds.has('tol-cijago') &&
      !matchedIds.has('tol-cinere-serpong')
    ) {
      matchedIds.add('tol-desari');
    }

    // Fallback for medium/long routes (>= 11 km) where toll is mandatory on that corridor
    if (matchedIds.size === 0 && oneWayDistanceKm >= 11) {
      matchedIds.add('tol-desari');
      if (oneWayDistanceKm >= 18) {
        matchedIds.add('tol-jorr');
      }
      if (oneWayDistanceKm >= 26) {
        matchedIds.add('tol-dalam-kota');
      }
    }
  }

  const segments = TOLL_SEGMENTS_CATALOG.filter((seg) =>
    matchedIds.has(seg.id)
  );
  const oneWayTollFare = segments.reduce((sum, seg) => sum + seg.oneWayFare, 0);
  const roundTripTollFare = oneWayTollFare * 2;
  const combinedRouteName =
    segments.length > 0
      ? segments.map((s) => s.shortName).join(' + ')
      : 'Tidak Lewat Tol';

  return {
    segments,
    combinedRouteName,
    oneWayTollFare,
    roundTripTollFare,
  };
}

export function calculateTransportPP(params: {
  isStudioVisit?: boolean;
  oneWayKm: number;
  useToll: boolean;
  tollRouteName?: string;
  oneWayTollFare: number;
  passedTollSegments?: TollSegmentItem[];
  formulaMode?: TransportFormulaMode;
  baseRatePerKm?: number;
  minKm?: number;
  discountPct?: number;
  initialFare4Km?: number;
  platformFee?: number;
  minOneWayFare?: number;
  originName?: string;
}): TransportBreakdown {
  const {
    isStudioVisit = false,
    oneWayKm,
    useToll,
    tollRouteName = 'Tanpa Tol (Jalan Arteri)',
    oneWayTollFare,
    passedTollSegments = [],
    formulaMode = 'net_per_km',
    baseRatePerKm = TRANSPORT_BASE_RATE,
    minKm = TRANSPORT_MIN_KM,
    discountPct = TRANSPORT_DISCOUNT_PCT,
    initialFare4Km = 14000,
    platformFee = 3000,
    minOneWayFare = 20000,
    originName = HOME_BASE_ORIGIN,
  } = params;

  if (isStudioVisit || oneWayKm <= 0) {
    return {
      originName,
      isStudioVisit: true,
      rawOneWayKm: 0,
      billableOneWayKm: 0,
      roundTripKm: 0,
      baseRatePerKm,
      discountPercent: discountPct,
      formulaMode,
      modeLabel: 'Datang ke Studio (Bebas Transport)',
      effectiveRatePerKm: 0,
      distanceCostOneWay: 0,
      distanceCostRoundTrip: 0,
      useToll: false,
      tollRouteName: `Studio (Tanpa Transport)`,
      oneWayTollFare: 0,
      roundTripTollFare: 0,
      totalTransportFee: 0,
      passedTollSegments: [],
      studioNetOneWayRide: 0,
      studioNetRoundTripRide: 0,
      studioNetTotalWithTollPP: 0,
      grabCarOneWayRide: 0,
      grabCarRoundTripRide: 0,
      grabCarTotalWithTollPP: 0,
      goRideOneWayRide: 0,
      goRideRoundTripRide: 0,
      goRideTotalWithTollPP: 0,
    };
  }

  const cleanOneWayKm = Math.max(0.5, Number(oneWayKm) || minKm);
  const billableOneWayKm = Math.max(minKm, cleanOneWayKm);
  const roundTripKm = Number((billableOneWayKm * 2).toFixed(1));

  // Tarif Perjalanan Mobil (1 Arah & PP), lalu dikurangi Diskon % (Perjalanan PP - 12%)
  const extraKmCar = Math.max(0, cleanOneWayKm - 4);
  const safeInitialFare = Math.max(0, Number(initialFare4Km) ?? 14000);
  const safePlatformFee = Math.max(0, Number(platformFee) ?? 3000);
  const safeMinOneWayFare = Math.max(0, Number(minOneWayFare) ?? 20000);

  const rawCarOneWay = Math.max(
    safeMinOneWayFare,
    Math.round((safeInitialFare + extraKmCar * baseRatePerKm + safePlatformFee) / 500) * 500
  );
  const rawCarRoundTrip = rawCarOneWay * 2;

  const discountedCarOneWay = Math.round(
    rawCarOneWay * (1 - discountPct / 100)
  );
  const discountedCarRoundTrip = Math.round(
    rawCarRoundTrip * (1 - discountPct / 100)
  );

  // Tarif Murni Per KM (untuk mode alternatif jika dipilih di Pengaturan)
  const pureKmOneWay = Math.round(billableOneWayKm * baseRatePerKm);
  const pureKmRoundTrip = Math.round(
    pureKmOneWay * 2 * (1 - discountPct / 100)
  );

  // Tarif Tol yang Dilewati (PP x 2) — dihitung langsung otomatis jika rute lewat tol, Rp 0 jika rute tidak lewat tol
  const segmentsOneWaySum = passedTollSegments.reduce(
    (sum, s) => sum + s.oneWayFare,
    0
  );
  const resolvedOneWayToll =
    passedTollSegments.length > 0 ? segmentsOneWaySum : oneWayTollFare;
  const hasTollOnRoute = Boolean(useToll && resolvedOneWayToll > 0);
  const cleanOneWayToll = hasTollOnRoute
    ? Math.max(0, Math.round(resolvedOneWayToll))
    : 0;
  const roundTripTollFare = cleanOneWayToll * 2;

  let distanceCostOneWay = discountedCarOneWay;
  let distanceCostRoundTrip = discountedCarRoundTrip;
  let modeLabel = hasTollOnRoute
    ? `Transport (Perjalanan PP - ${discountPct}% + Tol)`
    : `Transport (Perjalanan PP - ${discountPct}%)`;

  if (formulaMode === 'grab_gocar_pp') {
    distanceCostOneWay = rawCarOneWay;
    distanceCostRoundTrip = rawCarRoundTrip;
    modeLabel = hasTollOnRoute
      ? `Transport (Tarif Mobil PP Penuh + Tol)`
      : `Transport (Tarif Mobil PP Penuh)`;
  } else if (formulaMode === 'gojek_goride_pp') {
    distanceCostOneWay = Math.round(pureKmRoundTrip / 2);
    distanceCostRoundTrip = pureKmRoundTrip;
    modeLabel = hasTollOnRoute
      ? `Transport (Jarak PP × Rp ${baseRatePerKm.toLocaleString('id-ID')}/km - ${discountPct}% + Tol)`
      : `Transport (Jarak PP × Rp ${baseRatePerKm.toLocaleString('id-ID')}/km - ${discountPct}%)`;
  }

  const effectiveRatePerKm = Math.round(
    distanceCostOneWay / Math.max(1, billableOneWayKm)
  );

  const totalTransportFee = distanceCostRoundTrip + roundTripTollFare;

  return {
    originName,
    isStudioVisit: false,
    rawOneWayKm: Number(cleanOneWayKm.toFixed(1)),
    billableOneWayKm: Number(billableOneWayKm.toFixed(1)),
    roundTripKm,
    baseRatePerKm,
    discountPercent: discountPct,
    formulaMode,
    modeLabel,
    effectiveRatePerKm,
    distanceCostOneWay,
    distanceCostRoundTrip,
    useToll: hasTollOnRoute,
    tollRouteName: hasTollOnRoute ? tollRouteName : 'Rute Non-Tol (Tanpa Tol)',
    oneWayTollFare: cleanOneWayToll,
    roundTripTollFare,
    totalTransportFee,
    passedTollSegments: hasTollOnRoute ? passedTollSegments : [],
    studioNetOneWayRide: discountedCarOneWay,
    studioNetRoundTripRide: discountedCarRoundTrip,
    studioNetTotalWithTollPP: totalTransportFee,
    grabCarOneWayRide: rawCarOneWay,
    grabCarRoundTripRide: rawCarRoundTrip,
    grabCarTotalWithTollPP: totalTransportFee,
    goRideOneWayRide: 0,
    goRideRoundTripRide: 0,
    goRideTotalWithTollPP: totalTransportFee,
  };
}

export const HERO_IMAGE_URL =
  '/src/assets/images/hero_bridal_editorial_1791384212880.jpg';
export const KIT_IMAGE_URL =
  '/src/assets/images/kit_luxury_cosmetics_1791384269467.jpg';

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'look-royal-jasmine',
    title: 'Ningrat Glass Skin & Siger Melati Modern',
    subtitle: 'Akad Nikah & Resepsi Adat Kontemporer',
    category: 'wedding',
    categoryLabel: 'Wedding & Pengantin',
    clientName: 'Anindya Pramesti & Raka',
    eventVenue: 'The Dharmawangsa, Jakarta Selatan',
    dateLabel: 'September 2026',
    durationMinutes: 180,
    skinTypeCompatibility: 'Normal hingga Kombinasi Tropis',
    longevityHours: 16,
    imageUrl: '/src/assets/images/portfolio_royal_bridal_1791384226182.jpg',
    featuredBento: true,
    recommendedPackageId: 'pkg-royal-bridal',
    complexionRecipe: {
      skinPrep:
        'Hydrating Bio-Cellulose Sheet Mask 15 menit + Ceramide Barrier Emulsion + Pore-Blurring Silk Primer di area T-Zone',
      baseFormula:
        'Custom Mix 60% Luminous Silk Warm Olive + 40% Waterproof Longwear Velvet Foundation dengan teknik spatula tipis berlapis',
      eyeAndCheek:
        'Soft Warm Bronze & Champagne Shimmer pada kelopak, tightline tahan air mata, serta Liquid Blusher Terracotta Peach',
      lipFinish:
        'Ombre Rosewood Nude dengan lapisan Satin Lip Lock Coat anti-transfer',
      settingTechnique:
        'Triple Micro-Mesh Setting: Loose Translucent Powder dengan puff beludru + Dual Polymer Setting Spray',
    },
    lightingNotes:
      'Dirancang untuk transisi pencahayaan natural garden saat akad pagi menuju lampu kristal ballroom hangat di malam hari tanpa flashback putih.',
    clientQuote: {
      quote:
        'Mulai dari prosesi sungkeman yang penuh air mata pukul 07.00 pagi hingga resepsi selesai pukul 22.00 malam, complexion sama sekali tidak retak di garis senyum dan tetap terlihat seperti kulit asli yang sehat di kamera dekat.',
      author: 'dr. Anindya Pramesti, Sp.KK',
      roleAndEvent: 'Pengantin Akad & Resepsi · Jakarta Selatan',
    },
  },
  {
    id: 'look-champagne-velvet',
    title: 'Luminous Alabaster & Champagne Gold Veil',
    subtitle: 'Akad Nikah / Pemberkatan Intimate Bridal',
    category: 'wedding',
    categoryLabel: 'Wedding & Pengantin',
    clientName: 'Clarissa Wijaya',
    eventVenue: 'Plataran Kinandari, Cilandak',
    dateLabel: 'Agustus 2026',
    durationMinutes: 150,
    skinTypeCompatibility: 'Kering & Sensitif',
    longevityHours: 14,
    imageUrl: '/src/assets/images/hero_bridal_editorial_1791384212880.jpg',
    featuredBento: false,
    recommendedPackageId: 'pkg-wedding-akad',
    complexionRecipe: {
      skinPrep:
        'Thermal Spring Mist + Squalane Facial Oil Drop pada titik tulang pipi + Gripping Hydro-Primer',
      baseFormula:
        'Sheer-to-Medium Radiant Serum Foundation diaplikasikan dengan kuas duo-fiber lembap',
      eyeAndCheek:
        'Wet-Look Champagne Gold Pigment di tengah kelopak + Feathered Brow Lamination + Cream Rosebud Blush',
      lipFinish:
        'Velvet Rosewood Stain dengan sentuhan Peptida Gloss di bagian tengah bibir',
      settingTechnique:
        'Targeted Powdering hanya di bawah mata dan cuping hidung untuk menjaga kilau dewy alami',
    },
    lightingNotes:
      'Dioptimalkan untuk pencahayaan natural pagi dan sore hari agar kilau kulit menyatu dengan cahaya alami tanpa terlihat berminyak.',
    clientQuote: {
      quote:
        'Riasan saya tetap ringan dan menyatu sempurna seharian. Semua tamu mengira kulit saya memang sebening kaca tanpa dempul tebal.',
      author: 'Clarissa Wijaya',
      roleAndEvent: 'Pengantin Akad Intimate · Cilandak',
    },
  },
  {
    id: 'look-rosewater-engagement',
    title: 'Rosewater Dew & Feathered Whisper Lash',
    subtitle: 'Rias Lamaran Pagi, Sangjit & Wisuda Eksklusif',
    category: 'engagement',
    categoryLabel: 'Engagement, Lamaran & Adat',
    clientName: 'Nadia Kusumawardhani',
    eventVenue: 'Plataran Menteng, Jakarta Pusat',
    dateLabel: 'Juli 2026',
    durationMinutes: 90,
    skinTypeCompatibility: 'Berminyak & Rentan Berjerawat (Acne-Safe)',
    longevityHours: 12,
    imageUrl: '/src/assets/images/portfolio_soft_engagement_1791384255808.jpg',
    featuredBento: false,
    recommendedPackageId: 'pkg-intimate-engagement',
    complexionRecipe: {
      skinPrep:
        'Centella Calming Toner Pad + Oil-Control Niacinamide Serum + Non-Comedogenic Blur Primer',
      baseFormula:
        'Breathable Mineral Liquid Cushion Layering + Color-Correcting Green & Peach Concealer khusus bekas jerawat tanpa tebal',
      eyeAndCheek:
        'Soft Coral-Pink Watercolor Blush menyambung ke kelopak mata + Jahit Bulu Mata Helai Tunggal (Individual Knot-Free Cluster)',
      lipFinish:
        'Hydrated Rose Petal Tint dengan pinggiran bibir dibaur halus (Blurred Lip Edge)',
      settingTechnique:
        'Sebum-Locking Mist + Pressed Finisher Powder bebas talkum yang aman untuk kulit sensitif',
    },
    lightingNotes:
      'Sangat segar untuk acara pagi hingga siang hari di ruangan semi-terbuka dengan banyak cahaya jendela.',
    clientQuote: {
      quote:
        'Kulit saya sedang breakout menjelang hari lamaran, namun teknik color-correcting menutup kemerahan 100% dengan rasa seringan memakai skincare.',
      author: 'Nadia Kusumawardhani, S.Ars',
      roleAndEvent: 'Klien Lamaran Resmi · Menteng',
    },
  },
  {
    id: 'look-gilded-chiaroscuro',
    title: 'Gilded Chiaroscuro & Berry Satin Sculpt',
    subtitle: 'Prewedding, Maternity & Pemotretan Editorial',
    category: 'photoshoot',
    categoryLabel: 'Prewedding, Maternity & Editorial',
    clientName: 'Majalah Mode Nusantara',
    eventVenue: 'Studio Kalyana, Kemang Timur',
    dateLabel: 'September 2026',
    durationMinutes: 120,
    skinTypeCompatibility: 'Semua Jenis Kulit (High-Definition Studio)',
    longevityHours: 12,
    imageUrl: '/src/assets/images/portfolio_editorial_glam_1791384238691.jpg',
    featuredBento: false,
    recommendedPackageId: 'pkg-editorial-commercial',
    complexionRecipe: {
      skinPrep:
        'Cryo-Cooling Metal Massage untuk mempertegas kontur rahang + Matte Velvet Skin Balancer',
      baseFormula:
        'HD Micro-Pigment Stick Foundation dengan teknik underpainting kontur dingin sebelum bedak',
      eyeAndCheek:
        '24K Gold Leaf Foil Gloss pada kelopak mata + Sculpted Hollow Cheek Bronzer tanpa shimmer berlebih',
      lipFinish:
        'Deep Berry Crushed Satin dengan garis bibir presisi kuas mikro',
      settingTechnique:
        'HD Silica-Free Micro Powder khusus untuk lensa makro dan lampu strobe studio jarak dekat',
    },
    lightingNotes:
      'Tahan terhadap panas lampu studio continuous dan blitz keras tanpa memantulkan minyak berlebih di area dahi.',
    clientQuote: {
      quote:
        'Waktu retouching pasca-produksi kami berkurang drastis karena tekstur kulit sudah sangat rapi sejak di set.',
      author: 'Baskara Mahendra',
      roleAndEvent: 'Fotografer Prewedding & Mode · Kemang',
    },
  },
  {
    id: 'look-travertine-atelier',
    title: 'Protokol Sanitasi UV-C & Kurasi Kosmetik High-End',
    subtitle: 'Standar Higienitas Studio & Rias Pesta / Bridesmaid',
    category: 'graduation',
    categoryLabel: 'Graduation, Wisuda & Party',
    clientName: 'Standar Operasional Alya Dara',
    eventVenue: 'Home Studio Cinere Park View, Depok',
    dateLabel: 'Protokol Permanen 2026',
    durationMinutes: 90,
    skinTypeCompatibility: 'Hypoallergenic & Dermatologically Tested',
    longevityHours: 14,
    imageUrl: '/src/assets/images/kit_luxury_cosmetics_1791384269467.jpg',
    featuredBento: false,
    recommendedPackageId: 'pkg-radiant-gala',
    complexionRecipe: {
      skinPrep:
        'Seluruh produk krim diambil menggunakan spatula stainless steel steril; tidak ada aplikator bibir/maskara yang dipakai langsung ke wajah klien',
      baseFormula:
        'Kurasi lini kosmetik global & lokal premium (Armani Beauty, NARS, Cle de Peau, Dior Backstage, Make Over Pro)',
      eyeAndCheek:
        'Satu set kuas bulu alami Jepang yang dicuci dan disterilisasi UV-C khusus untuk setiap 1 klien',
      lipFinish:
        'Disposable Lip Brush & Mascara Spoolie sekali pakai untuk menjamin kebersihan nol kontaminasi silang',
      settingTechnique:
        'Uji ketahanan oksidasi warna (Zero-Greyish Oxidation) untuk kulit kuning langsat hingga sawo matang eksotis',
    },
    lightingNotes:
      'Setiap klien berhak meminta uji kecocokan shade di rahang bawah dengan pencahayaan siang (5600K) dan malam (3200K).',
    clientQuote: {
      quote:
        'Sebagai pemilik kulit sangat reaktif, melihat kuas yang baru disterilisasi dan memakai palet mixing stainless membuat saya tenang sepenuhnya.',
      author: 'Farah Diba Nasution',
      roleAndEvent: 'Klien Wisuda & Gala Dinner · Depok',
    },
  },
];

export const SERVICE_PACKAGES: ServicePackage[] = [
  // KATEGORI 1: WEDDING & PENGANTIN
  {
    id: 'pkg-wedding-akad',
    indexNumber: '01',
    categoryId: 'wedding',
    name: 'Make-Up Pengantin Akad / Pemberkatan',
    categoryLabel: 'Wedding & Pengantin',
    price: 1500000,
    durationMinutes: 150,
    longevityClaim: 'Tahan 14 Jam · Waterproof & Tear-Proof',
    idealFor: 'Akad Nikah atau Pemberkatan Pengantin Utama',
    description:
      'Rias pengantin khusus sesi Akad atau Pemberkatan dengan skin prep intensif, complexion tahan air mata, dan penataan hijab/hairdo pengantin.',
    includes: [
      'Skin Prep Hydrating Mask & Serum sebelum riasan dimulai',
      'Complexion Flawless Glass Skin / Matte Velvet tahan 14 jam',
      'Hijab Styling Pengantin atau Hairdo Sanggul Modern + Pasang Veil',
      'Bulu Mata Premium 3D Natural (Jahit Bulu Mata Tanpa Perih)',
      'Free Softlens Normal / Minus & Pemasangan Melati / Crown',
    ],
    productsHighlight:
      'Dior Backstage · NARS · Make Over Pro · Laura Mercier',
  },
  {
    id: 'pkg-royal-bridal',
    indexNumber: '02',
    categoryId: 'wedding',
    name: 'Wedding All-In (Akad + Resepsi & Retouch)',
    categoryLabel: 'Wedding & Pengantin',
    price: 2800000,
    durationMinutes: 240,
    longevityClaim: 'Tahan 16 Jam · Standby Retouch Resepsi',
    idealFor: 'Pengantin Akad Nikah + Resepsi di Hari yang Sama',
    description:
      'Paket lengkap pengantin untuk Akad/Pemberkatan dilanjutkan standby retouch dan ganti look (warna bibir/mata & hijab/hairdo) untuk Resepsi.',
    includes: [
      'Make-Up Pengantin Akad / Pemberkatan + 1x Retouch Ganti Look Resepsi',
      'Hijab Styling / Hairdo Pengantin 2x (Akad & Resepsi)',
      'Skin Prep Bio-Cellulose Mask & Primer Khusus Cuaca Tropis',
      'Bulu Mata Individual Mink 3 Dimensi & Free Softlens',
      'Touch-Up Kit Pengantin (Lip cream, blotting paper, sponge puff)',
    ],
    productsHighlight:
      'Giorgio Armani Luminous Silk · Clé de Peau · Dior Forever · Charlotte Tilbury',
  },

  // KATEGORI 2: ENGAGEMENT, LAMARAN & ACARA ADAT
  {
    id: 'pkg-intimate-engagement',
    indexNumber: '03',
    categoryId: 'engagement',
    name: 'Make-Up Engagement / Lamaran & Tunangan',
    categoryLabel: 'Engagement, Lamaran & Adat',
    price: 500000,
    durationMinutes: 90,
    longevityClaim: 'Tahan 12 Jam · Soft Flawless Glow',
    idealFor: 'Acara Lamaran Resmi, Tunangan, atau Sangjit',
    description:
      'Riasan segar bercahaya (Soft Romantic Dewy / Peach Glow) yang menonjolkan kecantikan alami untuk dokumentasi foto jarak dekat.',
    includes: [
      'Skin Prep & Koreksi Warna Kemerahan/Bekas Jerawat (Acne-Safe)',
      'Complexion Flawless anti-oksidasi (tidak berubah abu-abu)',
      'Hijab Styling Rapi atau Simple Hairdo (Sleek Bun / Soft Wave)',
      'Bulu Mata Helai Natural yang ringan dan nyaman',
    ],
    productsHighlight:
      'NARS Light Reflecting · Hourglass · Shu Uemura · Make Over Powerstay',
  },
  {
    id: 'pkg-pengajian-siraman',
    indexNumber: '04',
    categoryId: 'engagement',
    name: 'Make-Up Pengajian / Siraman / Midodareni',
    categoryLabel: 'Engagement, Lamaran & Adat',
    price: 450000,
    durationMinutes: 90,
    longevityClaim: 'Tahan 12 Jam · Segar & Anggun',
    idealFor: 'Acara Pengajian Pra-Nikah, Siraman, atau Midodareni',
    description:
      'Riasan lembut bernuansa hangat dan sopan yang tahan terhadap kelembapan acara pengajian maupun prosesi siraman.',
    includes: [
      'Hydrating Skin Prep & Waterproof Base Formula',
      'Hijab Styling Syar’i / Kerudung Renda atau Hairdo Sanggul Siraman',
      'Bulu Mata Natural & Lip Tint Anti-Transfer',
    ],
    productsHighlight:
      'Laura Mercier · MAC Cosmetics · Studio Tropik · Wardah Instaperfect Pro',
  },

  // KATEGORI 3: WISUDA / GRADUATION, BRIDESMAID & PARTY
  {
    id: 'pkg-radiant-gala',
    indexNumber: '05',
    categoryId: 'graduation',
    name: 'Make-Up Wisuda / Graduation & Promnight',
    categoryLabel: 'Graduation, Wisuda & Party',
    price: 350000,
    durationMinutes: 120,
    longevityClaim: 'Tahan 12 Jam · Anti-Kilap Indoor & Outdoor',
    idealFor: 'Wisuda Universitas/Sekolah, Yudisium, atau Promnight',
    description:
      'Riasan presisi yang tahan sejak sesi subuh/pagi hingga foto outdoor siang hari tanpa luntur dan bebas oksidasi (Estimasi Pengerjaan 2 Jam).',
    includes: [
      'Skin Prep & Oil-Control Primer khusus aktivitas seharian',
      'Custom-blended foundation sesuai undertone kulit Indonesia',
      'Hijab Do Wisuda (termasuk pasang toga) atau Simple Hairdo',
      'Bulu Mata Natural nyaman dipakai seharian',
    ],
    productsHighlight:
      'Estée Lauder Double Wear Mix · Dior Forever · Make Over Pro · Luxcrime',
  },
  {
    id: 'pkg-bridesmaid-party',
    indexNumber: '06',
    categoryId: 'graduation',
    name: 'Make-Up Bridesmaid / Pesta / Kondangan',
    categoryLabel: 'Graduation, Wisuda & Party',
    price: 300000,
    durationMinutes: 60,
    longevityClaim: 'Tahan 10–12 Jam · Flawless Party Look',
    idealFor: 'Bridesmaid, Gala Dinner, Ulang Tahun, atau Tamu VIP',
    description:
      'Tampilan glamor modern maupun soft Korean look untuk mendampingi pengantin atau menghadiri acara pesta.',
    includes: [
      'Skin Prep & Longwear Complexion',
      'Hijab Styling Modern atau Simple Blow/Curly Hairdo',
      'Bulu Mata Premium & Setting Spray Pengunci Riasan',
    ],
    productsHighlight:
      'MAC Cosmetics · NARS · Make Over Pro · Rose All Day',
  },

  // KATEGORI 4: IBU PENGANTIN & KELUARGA (REGULER)
  {
    id: 'pkg-mom-of-bride',
    indexNumber: '07',
    categoryId: 'family',
    name: 'Make-Up Ibu Pengantin / Besan (Mom Makeup)',
    categoryLabel: 'Ibu Pengantin & Keluarga (Reguler)',
    price: 450000,
    durationMinutes: 90,
    longevityClaim: 'Tahan 14 Jam · Teknik Mature Skin Lifting',
    idealFor: 'Ibu Kandung Pengantin atau Ibu Mertua / Besan',
    description:
      'Teknik khusus kulit dewasa (mature skin) dengan formula menghidrasi yang menyamarkan garis halus tanpa menumpuk di kerutan.',
    includes: [
      'Lifting Skin Prep & Hydrating Serum khusus kulit dewasa',
      'Complexion halus bebas crack di garis senyum dan bawah mata',
      'Hijab Styling Ibu Pengantin atau Sanggul Modern/Tradisional',
      'Bulu Mata Lembut (tidak berat di kelopak mata)',
    ],
    productsHighlight:
      'Clé de Peau · Armani Luminous Silk · Bobbi Brown · Kanebo',
  },
  {
    id: 'pkg-reguler-family',
    indexNumber: '08',
    categoryId: 'family',
    name: 'Make-Up Reguler / Keluarga Inti / Among Tamu',
    categoryLabel: 'Ibu Pengantin & Keluarga (Reguler)',
    price: 250000,
    durationMinutes: 60,
    longevityClaim: 'Tahan 10 Jam · Rapi & Segar',
    idealFor: 'Saudara Kandung, Keluarga Inti, Buku Tamu, atau Among Tamu',
    description:
      'Riasan rapi dan tahan lama untuk anggota keluarga pengantin maupun acara formal harian.',
    includes: [
      'Skin Prep & Complexion Tahan Keringat',
      'Hijab Do Rapi atau Simple Hairdo',
      'Bulu Mata Natural & Setting Spray',
    ],
    productsHighlight:
      'Make Over Pro · LT Pro · Wardah Instaperfect · Studio Tropik',
  },

  // KATEGORI 5: PREWEDDING, MATERNITY & PHOTOSHOOT
  {
    id: 'pkg-editorial-commercial',
    indexNumber: '09',
    categoryId: 'photoshoot',
    name: 'Make-Up Prewedding / Maternity & Photoshoot',
    categoryLabel: 'Prewedding, Maternity & Editorial',
    price: 650000,
    durationMinutes: 120,
    longevityClaim: 'HD Camera Ready · Bebas Flashback',
    idealFor: 'Foto Prewedding, Maternity Shoot, Buku Tahunan, atau Katalog',
    description:
      'Make-up berdefinisi tinggi yang dirancang khusus untuk kamera studio maupun pencahayaan outdoor agar wajah tampak berdimensi.',
    includes: [
      'High-Definition Complexion bebas pantulan kilap lampu blitz',
      'Hijab Styling / Hairdo sesuai konsep pemotretan',
      'Free Grooming ringan untuk pasangan pria (koreksi kilap & alis)',
      'Bulu Mata 3D Camera-Ready',
    ],
    productsHighlight:
      'Makeup Forever HD Skin · Dior Backstage · NARS · MAC Studio Fix',
  },
];

export const ADD_ON_OPTIONS: AddOnOption[] = [
  {
    id: 'addon-family-makeup',
    name: 'Tambahan Make-Up Keluarga / Saudara (Include Hijab/Hairdo)',
    price: 250000,
    unitLabel: 'per orang',
    allowQuantity: true,
    maxQuantity: 8,
    description:
      'Rias tambahan untuk anggota keluarga di lokasi yang sama',
  },
  {
    id: 'addon-hairdo-hijab-extra',
    name: 'Upgrade Hairdo Sanggul Adat / Paes / Siger Lengkap',
    price: 350000,
    unitLabel: 'per set',
    allowQuantity: false,
    description:
      'Pemasangan siger/paes lengkap beserta bunga melati segar',
  },
  {
    id: 'addon-afternoon-retouch',
    name: 'Standby Retouch / Ganti Look Sesi Kedua',
    price: 400000,
    unitLabel: 'per sesi',
    allowQuantity: false,
    description:
      'Pendampingan touch-up dan ganti warna bibir/hijab/hairdo untuk sesi kedua',
  },
  {
    id: 'addon-early-call',
    name: 'Early Morning Call (Mulai Rias Pukul 02:30 – 04:30 WIB)',
    price: 100000,
    unitLabel: 'per jadwal',
    allowQuantity: false,
    description:
      'Biaya tambahan keberangkatan subuh tim dari Cinere Park View',
  },
  {
    id: 'addon-softlens',
    name: 'Tambahan Softlens Premium (Normal / Minus)',
    price: 85000,
    unitLabel: 'per pasang',
    allowQuantity: true,
    maxQuantity: 4,
    description:
      'Softlens nyaman warna natural brown/grey (termasuk cairan & tempat)',
  },
];

export const LOCATION_ZONES: LocationZone[] = [
  {
    id: 'zone-studio-cinere',
    name: 'Datang ke Home Studio — Cinere Park View, Depok',
    isStudioVisit: true,
    defaultOneWayKm: 0,
    defaultUseToll: false,
    tollRouteName: 'Tanpa Tol (Lokasi di Studio Cinere Park View)',
    oneWayTollFare: 0,
    defaultTollSegmentIds: [],
    estimatedTravelNote:
      'Klien datang ke Cinere Park View, Depok · Bebas biaya transport',
  },
  {
    id: 'zone-cinere-nearby',
    name: 'Home Service — Sekitar Cinere, Gandul, Limo & Pondok Labu (Non-Tol)',
    defaultOneWayKm: 3.5,
    defaultUseToll: false,
    tollRouteName: 'Tidak Lewat Tol',
    oneWayTollFare: 0,
    defaultTollSegmentIds: [],
    estimatedTravelNote:
      'Rute jalan arteri lokal tidak melewati jalan tol · Tol Rp 0',
  },
  {
    id: 'zone-depok-margonda',
    name: 'Home Service — Margonda, Beji & Sukmajaya Depok',
    defaultOneWayKm: 11,
    defaultUseToll: true,
    tollRouteName: 'Tol Cijago',
    oneWayTollFare: 11000,
    defaultTollSegmentIds: ['tol-cijago'],
    estimatedTravelNote:
      'Perjalanan PP - 12% + Tol Cijago otomatis',
  },
  {
    id: 'zone-jaksel',
    name: 'Home Service — Jakarta Selatan (Cilandak, Kemang, Kebayoran, Senopati)',
    defaultOneWayKm: 12,
    defaultUseToll: true,
    tollRouteName: 'Tol Desari',
    oneWayTollFare: 8500,
    defaultTollSegmentIds: ['tol-desari'],
    estimatedTravelNote:
      'Perjalanan PP - 12% + Tol Desari otomatis',
  },
  {
    id: 'zone-jakpus',
    name: 'Home Service — Jakarta Pusat (Menteng, Senayan, Sudirman, Kuningan)',
    defaultOneWayKm: 19,
    defaultUseToll: true,
    tollRouteName: 'Tol Desari + Tol Dalam Kota',
    oneWayTollFare: 19500,
    defaultTollSegmentIds: ['tol-desari', 'tol-dalam-kota'],
    estimatedTravelNote:
      'Perjalanan PP - 12% + Tol Desari & Dalam Kota otomatis',
  },
  {
    id: 'zone-tangsel-bsd',
    name: 'Home Service — Tangerang Selatan, Bintaro & BSD City',
    defaultOneWayKm: 22,
    defaultUseToll: true,
    tollRouteName: 'Tol Cinere–Serpong + Tol BSD–Pondok Aren',
    oneWayTollFare: 26500,
    defaultTollSegmentIds: ['tol-cinere-serpong', 'tol-serpong-pondok-aren'],
    estimatedTravelNote:
      'Perjalanan PP - 12% + Tol Cinere–Serpong & BSD otomatis',
  },
  {
    id: 'zone-jakbar-jaktim-jakut',
    name: 'Home Service — Jakarta Barat, Timur & Utara (Puri, Kelapa Gading, PIK)',
    defaultOneWayKm: 29,
    defaultUseToll: true,
    tollRouteName: 'Tol Desari + Tol JORR + Tol Dalam Kota',
    oneWayTollFare: 36500,
    defaultTollSegmentIds: ['tol-desari', 'tol-jorr', 'tol-dalam-kota'],
    estimatedTravelNote:
      'Perjalanan PP - 12% + Tol Desari, JORR & Dalam Kota otomatis',
  },
  {
    id: 'zone-bogor-sentul',
    name: 'Home Service — Bogor Kota, Sentul City, Cibubur & Cimanggis',
    defaultOneWayKm: 34,
    defaultUseToll: true,
    tollRouteName: 'Tol Cijago + Tol Jagorawi',
    oneWayTollFare: 18500,
    defaultTollSegmentIds: ['tol-cijago', 'tol-jagorawi'],
    estimatedTravelNote:
      'Perjalanan PP - 12% + Tol Cijago & Jagorawi otomatis',
  },
  {
    id: 'zone-bekasi',
    name: 'Home Service — Bekasi Barat, Summarecon Bekasi & Grand Galaxy',
    defaultOneWayKm: 36,
    defaultUseToll: true,
    tollRouteName: 'Tol Desari + Tol JORR + Tol Japek / Bekasi',
    oneWayTollFare: 32500,
    defaultTollSegmentIds: ['tol-desari', 'tol-jorr', 'tol-japek'],
    estimatedTravelNote:
      'Perjalanan PP - 12% + Tol Desari, JORR & Japek otomatis',
  },
  {
    id: 'zone-bandung-puncak',
    name: 'Luar Kota — Bandung, Lembang & Puncak Cipanas',
    defaultOneWayKm: 145,
    defaultUseToll: true,
    tollRouteName: 'Tol Cijago + Tol JORR + Tol Japek / Bekasi + Tol Cipularang–Bandung',
    oneWayTollFare: 107500,
    defaultTollSegmentIds: [
      'tol-cijago',
      'tol-jorr',
      'tol-japek',
      'tol-cipularang-padaleunyi',
    ],
    estimatedTravelNote:
      'Perjalanan PP - 12% + Semua Tol Cipularang otomatis',
  },
];

export const TIME_SLOTS: TimeSlotOption[] = FINISH_TIME_OPTIONS.map((opt) => ({
  id: opt.id,
  label: `Selesai ${opt.finishTime} WIB`,
  startTime: opt.startTime,
  endTime: opt.finishTime,
  timeRange: `Mulai jam ${opt.startTime} – Selesai jam ${opt.finishTime} WIB`,
  note: `Mulai jam ${opt.startTime} – Selesai jam ${opt.finishTime} WIB (2 Jam 30 Menit sebelumnya)`,
  isActive: true,
}));

export const INITIAL_BOOKED_SLOTS: Record<string, TimeSlotOption['id'][]> = {
  '2026-10-17': ['jam_04', 'jam_05', 'jam_06', 'jam_07', 'jam_08', 'jam_09'],
  '2026-10-18': ['jam_05', 'jam_06', 'jam_07', 'jam_08', 'jam_09', 'jam_10'],
  '2026-10-24': ['jam_04', 'jam_05', 'jam_06', 'jam_07'],
};

const sampleTransport1 = calculateTransportPP({
  isStudioVisit: false,
  oneWayKm: 12,
  useToll: true,
  tollRouteName: 'Tol Desari (1 Tol PP)',
  oneWayTollFare: 8500,
  passedTollSegments: TOLL_SEGMENTS_CATALOG.filter(
    (s) => s.id === 'tol-desari'
  ),
  formulaMode: 'net_per_km',
});

const sampleTransport2 = calculateTransportPP({
  isStudioVisit: false,
  oneWayKm: 3.5,
  useToll: false,
  tollRouteName: 'Jalan Arteri Cinere Raya (Non-Tol)',
  oneWayTollFare: 0,
  passedTollSegments: [],
  formulaMode: 'net_per_km',
});

const sampleTransport3 = calculateTransportPP({
  isStudioVisit: false,
  oneWayKm: 19,
  useToll: true,
  tollRouteName: 'Tol Desari + Tol Dalam Kota (2 Tol PP)',
  oneWayTollFare: 19500,
  passedTollSegments: TOLL_SEGMENTS_CATALOG.filter((s) =>
    ['tol-desari', 'tol-dalam-kota'].includes(s.id)
  ),
  formulaMode: 'net_per_km',
});

function createSampleReceiptSvgDataUrl(params: {
  title: string;
  bookingCode: string;
  clientName: string;
  amountText: string;
  dateText: string;
  rrnText: string;
}): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="760" viewBox="0 0 600 760">
    <rect width="600" height="760" fill="#F7F6F2"/>
    <rect x="36" y="36" width="528" height="688" rx="20" fill="#FFFFFF" stroke="#141413" stroke-opacity="0.18" stroke-width="2"/>
    <rect x="36" y="36" width="528" height="110" rx="20" fill="#141413"/>
    <text x="300" y="82" font-family="monospace" font-size="18" font-weight="bold" fill="#F7F6F2" text-anchor="middle">BUKTI TRANSFER QRIS / BANK</text>
    <text x="300" y="114" font-family="monospace" font-size="14" fill="#E5E0D8" text-anchor="middle">${params.title}</text>
    <circle cx="300" cy="205" r="32" fill="#065F46" fill-opacity="0.12"/>
    <text x="300" y="215" font-family="sans-serif" font-size="28" font-weight="bold" fill="#065F46" text-anchor="middle">✓</text>
    <text x="300" y="268" font-family="sans-serif" font-size="14" fill="#5C5A55" text-anchor="middle">NOMINAL PEMBAYARAN</text>
    <text x="300" y="308" font-family="monospace" font-size="30" font-weight="bold" fill="#141413" text-anchor="middle">${params.amountText}</text>
    <line x1="76" y1="345" x2="524" y2="345" stroke="#141413" stroke-opacity="0.15" stroke-dasharray="6,6"/>
    <text x="76" y="395" font-family="sans-serif" font-size="14" fill="#5C5A55">Kode Booking</text>
    <text x="524" y="395" font-family="monospace" font-size="15" font-weight="bold" fill="#141413" text-anchor="end">${params.bookingCode}</text>
    <text x="76" y="445" font-family="sans-serif" font-size="14" fill="#5C5A55">Nama Pengirim / Client</text>
    <text x="524" y="445" font-family="sans-serif" font-size="15" font-weight="bold" fill="#141413" text-anchor="end">${params.clientName}</text>
    <text x="76" y="495" font-family="sans-serif" font-size="14" fill="#5C5A55">Merchant Tujuan</text>
    <text x="524" y="495" font-family="monospace" font-size="14" font-weight="bold" fill="#141413" text-anchor="end">bythrift.21 / Alya Dara</text>
    <text x="76" y="545" font-family="sans-serif" font-size="14" fill="#5C5A55">Waktu Transaksi</text>
    <text x="524" y="545" font-family="monospace" font-size="14" fill="#141413" text-anchor="end">${params.dateText}</text>
    <text x="76" y="595" font-family="sans-serif" font-size="14" fill="#5C5A55">No. Referensi / RRN</text>
    <text x="524" y="595" font-family="monospace" font-size="14" font-weight="bold" fill="#9E2A2B" text-anchor="end">${params.rrnText}</text>
    <rect x="76" y="635" width="448" height="52" rx="10" fill="#EFECE6"/>
    <text x="300" y="666" font-family="sans-serif" font-size="12" fill="#5C5A55" text-anchor="middle">Lampiran Resmi Client · Hanya Lihat (Read-Only untuk Admin)</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const INITIAL_SAMPLE_BOOKINGS: BookingRecord[] = [
  {
    id: 'sample-booking-1',
    bookingCode: 'ALYA-2610-842',
    createdAt: '2026-10-05T14:20:00+07:00',
    clientName: 'Sekar Ayuningtyas',
    whatsapp: '0812-8894-3310',
    email: 'sekar.ayu@email.id',
    eventDate: '2026-10-17',
    timeSlotId: 'jam_09',
    timeSlotLabel:
      'Selesai 09:00 WIB (Mulai jam 04:30 – Selesai jam 09:00 WIB · 2 Jam 30 Menit + 2 Jam Tambahan Keluarga)',
    scheduleMode: 'jam_selesai',
    targetFinishTime: '09:00',
    makeupStartTime: '04:30',
    prepLockTime: '04:30',
    personCount: 1,
    extraTwoHoursLocked: true,
    lockedAdjacentSessionIds: [
      'jam_04',
      'jam_05',
      'jam_06',
      'jam_07',
      'jam_08',
      'jam_09',
    ],
    lockedFinishHours: ['04:00', '05:00', '06:00', '07:00', '08:00', '09:00'],
    packageId: 'pkg-intimate-engagement',
    packageName: 'Make-Up Engagement / Lamaran & Tunangan',
    basePrice: 500000,
    locationZoneId: 'zone-jaksel',
    locationZoneName:
      'Home Service — Jakarta Selatan (Cilandak, Kemang, Kebayoran, Senopati)',
    venueAddress: 'Jl. Wijaya II No. 48, Kebayoran Baru, Jakarta Selatan',
    transportFee: sampleTransport1.totalTransportFee,
    transportBreakdown: sampleTransport1,
    selectedAddOns: [
      {
        id: 'addon-family-makeup',
        name: 'Tambahan Make-Up Keluarga / Saudara (Include Hijab/Hairdo)',
        quantity: 1,
        unitPrice: 250000,
        subtotal: 250000,
      },
      {
        id: 'addon-early-call',
        name: 'Early Morning Call (Mulai Rias Pukul 02:30 – 04:30 WIB)',
        quantity: 1,
        unitPrice: 100000,
        subtotal: 100000,
      },
    ],
    referenceLookId: 'look-rosewater-engagement',
    referenceLookTitle: 'Rosewater Dew & Feathered Whisper Lash',
    skinProfileSummary:
      'Kombinasi · Warm Kuning Langsat · Glass Skin Dewy Glow',
    specialNotes:
      '1 orang pengantin lamaran + 1 orang ibu pengantin (hijab syar’i warna dusty rose).',
    paymentPlan: 'dp_50',
    paymentMethod: 'qris_studio',
    totalAmount: 500000 + 350000 + sampleTransport1.totalTransportFee,
    amountDueNow: Math.round(
      (500000 + 350000 + sampleTransport1.totalTransportFee) * 0.5
    ),
    dpPaidAmount: Math.round(
      (500000 + 350000 + sampleTransport1.totalTransportFee) * 0.5
    ),
    paymentProofType: 'DP_50',
    paymentProofFileName: 'bukti-dp-sekar-ayuningtyas.jpg',
    paymentProofUploadedAt: '2026-10-05T14:25:00+07:00',
    paymentProofImageUrl: createSampleReceiptSvgDataUrl({
      title: 'BUKTI PEMBAYARAN DP 50%',
      bookingCode: 'ALYA-2610-842',
      clientName: 'Sekar Ayuningtyas',
      amountText: formatIDR(
        Math.round((500000 + 350000 + sampleTransport1.totalTransportFee) * 0.5)
      ),
      dateText: '05 Okt 2026 · 14:25 WIB',
      rrnText: '936088412094',
    }),
    dpProofFileName: 'bukti-dp-sekar-ayuningtyas.jpg',
    dpProofImageUrl: createSampleReceiptSvgDataUrl({
      title: 'BUKTI PEMBAYARAN DP 50%',
      bookingCode: 'ALYA-2610-842',
      clientName: 'Sekar Ayuningtyas',
      amountText: formatIDR(
        Math.round((500000 + 350000 + sampleTransport1.totalTransportFee) * 0.5)
      ),
      dateText: '05 Okt 2026 · 14:25 WIB',
      rrnText: '936088412094',
    }),
    status: 'Jadwal Terkunci (DP Lunas)',
    qrisRrn: '936088412094',
    whatsappNotification: {
      messageId: 'WA-API-842109-412',
      sentAt: '2026-10-05T14:20:05+07:00',
      recipientPhone: '6281288943310',
      status: 'TERKIRIM_OTOMATIS',
      hMinusOneDate: '2026-10-16',
      hMinusOneDeadlineLabel: 'Jumat, 16 Oktober 2026 · Pukul 18:00 WIB',
      scheduledSendTime: '2026-10-16 Pukul 09:00 WIB',
      remainingBalanceH1:
        500000 +
        350000 +
        sampleTransport1.totalTransportFee -
        Math.round(
          (500000 + 350000 + sampleTransport1.totalTransportFee) * 0.5
        ),
      h1ReminderStatus: 'TERJADWAL_OTOMATIS',
    },
  },
  {
    id: 'sample-booking-2',
    bookingCode: 'ALYA-2610-915',
    createdAt: '2026-10-06T19:45:00+07:00',
    clientName: 'Amanda Pratiwi',
    whatsapp: '0813-1044-7721',
    email: 'amanda.pratiwi@email.id',
    eventDate: '2026-10-24',
    timeSlotId: 'jam_07',
    timeSlotLabel:
      'Selesai 07:00 WIB (Mulai jam 04:30 – Selesai jam 07:00 WIB · 2 Jam 30 Menit Sebelumnya)',
    scheduleMode: 'jam_selesai',
    targetFinishTime: '07:00',
    makeupStartTime: '04:30',
    prepLockTime: '04:30',
    personCount: 1,
    extraTwoHoursLocked: false,
    lockedAdjacentSessionIds: ['jam_04', 'jam_05', 'jam_06', 'jam_07'],
    lockedFinishHours: ['04:00', '05:00', '06:00', '07:00'],
    packageId: 'pkg-radiant-gala',
    packageName: 'Make-Up Wisuda / Graduation & Promnight',
    basePrice: 350000,
    locationZoneId: 'zone-cinere-nearby',
    locationZoneName:
      'Home Service — Sekitar Cinere, Gandul, Limo & Pondok Labu (Radius Dekat)',
    venueAddress: 'Jl. Bukit Cinere Indah No. 12, Cinere, Depok',
    transportFee: sampleTransport2.totalTransportFee,
    transportBreakdown: sampleTransport2,
    selectedAddOns: [],
    referenceLookId: 'look-rosewater-engagement',
    referenceLookTitle: 'Rosewater Dew & Feathered Whisper Lash',
    skinProfileSummary:
      'Normal / Kombinasi · Warm Kuning Langsat · Soft Velvet Satin',
    specialNotes:
      '1 orang wisuda pagi Universitas Indonesia, kebaya kutubaru hijau sage.',
    paymentPlan: 'dp_50',
    paymentMethod: 'qris_studio',
    totalAmount: 350000 + sampleTransport2.totalTransportFee,
    amountDueNow: Math.round(
      (350000 + sampleTransport2.totalTransportFee) * 0.5
    ),
    dpPaidAmount: Math.round(
      (350000 + sampleTransport2.totalTransportFee) * 0.5
    ),
    paymentProofType: 'DP_50',
    paymentProofFileName: 'bukti-dp-amanda-pratiwi.jpg',
    paymentProofUploadedAt: '2026-10-06T19:48:00+07:00',
    paymentProofImageUrl: createSampleReceiptSvgDataUrl({
      title: 'BUKTI PEMBAYARAN DP 50%',
      bookingCode: 'ALYA-2610-915',
      clientName: 'Amanda Pratiwi',
      amountText: formatIDR(
        Math.round((350000 + sampleTransport2.totalTransportFee) * 0.5)
      ),
      dateText: '06 Okt 2026 · 19:48 WIB',
      rrnText: '936091538870',
    }),
    dpProofFileName: 'bukti-dp-amanda-pratiwi.jpg',
    dpProofImageUrl: createSampleReceiptSvgDataUrl({
      title: 'BUKTI PEMBAYARAN DP 50%',
      bookingCode: 'ALYA-2610-915',
      clientName: 'Amanda Pratiwi',
      amountText: formatIDR(
        Math.round((350000 + sampleTransport2.totalTransportFee) * 0.5)
      ),
      dateText: '06 Okt 2026 · 19:48 WIB',
      rrnText: '936091538870',
    }),
    status: 'Menunggu Konfirmasi DP',
    whatsappNotification: {
      messageId: 'WA-API-915388-704',
      sentAt: '2026-10-06T19:45:04+07:00',
      recipientPhone: '6281310447721',
      status: 'TERKIRIM_OTOMATIS',
      hMinusOneDate: '2026-10-23',
      hMinusOneDeadlineLabel: 'Jumat, 23 Oktober 2026 · Pukul 18:00 WIB',
      scheduledSendTime: '2026-10-23 Pukul 09:00 WIB',
      remainingBalanceH1:
        350000 +
        sampleTransport2.totalTransportFee -
        Math.round((350000 + sampleTransport2.totalTransportFee) * 0.5),
      h1ReminderStatus: 'TERJADWAL_OTOMATIS',
    },
  },
  {
    id: 'sample-booking-3',
    bookingCode: 'ALYA-2610-960',
    createdAt: '2026-10-07T06:15:00+07:00',
    clientName: 'Kezia Maharani & Dion',
    whatsapp: '0811-9203-4488',
    email: 'kezia.m@email.id',
    eventDate: '2026-10-18',
    timeSlotId: 'jam_10',
    timeSlotLabel:
      'Akad & Resepsi (Mulai jam 05:00 – Selesai jam 10:00 WIB)',
    scheduleMode: 'jam_mulai_selesai',
    targetFinishTime: '10:00',
    makeupStartTime: '05:00',
    prepLockTime: '05:00',
    personCount: 1,
    extraTwoHoursLocked: false,
    lockedAdjacentSessionIds: [
      'jam_05',
      'jam_06',
      'jam_07',
      'jam_08',
      'jam_09',
      'jam_10',
    ],
    lockedFinishHours: ['05:00', '06:00', '07:00', '08:00', '09:00', '10:00'],
    packageId: 'pkg-royal-bridal',
    packageName: 'Wedding All-In (Akad + Resepsi & Retouch)',
    basePrice: 2800000,
    locationZoneId: 'zone-jakpus',
    locationZoneName:
      'Home Service — Jakarta Pusat (Menteng, Senayan, Sudirman, Kuningan)',
    venueAddress: 'Hotel Mulia Senayan, Kamar Bridal Suite Lt. 14, Jakarta Pusat',
    transportFee: sampleTransport3.totalTransportFee,
    transportBreakdown: sampleTransport3,
    selectedAddOns: [
      {
        id: 'addon-family-makeup',
        name: 'Tambahan Make-Up Keluarga / Saudara (Include Hijab/Hairdo)',
        quantity: 2,
        unitPrice: 250000,
        subtotal: 500000,
      },
    ],
    referenceLookId: 'look-royal-jasmine',
    referenceLookTitle: 'Ningrat Glass Skin & Siger Melati Modern',
    skinProfileSummary:
      'Kering / Dehidrasi · Cool Cerah Rosy Ivory · Luminous Glass Skin',
    specialNotes:
      '1 orang pengantin akad & resepsi + 2 orang ibu pengantin di kamar bridal suite yang sama.',
    paymentPlan: 'full_100',
    paymentMethod: 'qris_studio',
    totalAmount: 2800000 + 500000 + sampleTransport3.totalTransportFee,
    amountDueNow: 2800000 + 500000 + sampleTransport3.totalTransportFee,
    pelunasanPaidAmount: 2800000 + 500000 + sampleTransport3.totalTransportFee,
    paymentProofType: 'PELUNASAN_100',
    paymentProofFileName: 'bukti-lunas-kezia-maharani.jpg',
    paymentProofUploadedAt: '2026-10-07T06:20:00+07:00',
    paymentProofImageUrl: createSampleReceiptSvgDataUrl({
      title: 'BUKTI PEMBAYARAN LUNAS 100% (TANPA DP)',
      bookingCode: 'ALYA-2610-960',
      clientName: 'Kezia Maharani & Dion',
      amountText: formatIDR(2800000 + 500000 + sampleTransport3.totalTransportFee),
      dateText: '07 Okt 2026 · 06:20 WIB',
      rrnText: '936077291042',
    }),
    pelunasanProofFileName: 'bukti-lunas-kezia-maharani.jpg',
    pelunasanProofImageUrl: createSampleReceiptSvgDataUrl({
      title: 'BUKTI PEMBAYARAN LUNAS 100% (TANPA DP)',
      bookingCode: 'ALYA-2610-960',
      clientName: 'Kezia Maharani & Dion',
      amountText: formatIDR(2800000 + 500000 + sampleTransport3.totalTransportFee),
      dateText: '07 Okt 2026 · 06:20 WIB',
      rrnText: '936077291042',
    }),
    pelunasanUploadedAt: '2026-10-07T06:20:00+07:00',
    status: 'Lunas 100%',
    qrisRrn: '936077291042',
    whatsappNotification: {
      messageId: 'WA-API-960512-289',
      sentAt: '2026-10-07T06:15:03+07:00',
      recipientPhone: '6281192034488',
      status: 'TERKIRIM_OTOMATIS',
      hMinusOneDate: '2026-10-17',
      hMinusOneDeadlineLabel: 'Sabtu, 17 Oktober 2026 · Pukul 18:00 WIB',
      scheduledSendTime: '2026-10-17 Pukul 09:00 WIB',
      remainingBalanceH1: 0,
      h1ReminderStatus: 'LUNAS_TIDAK_PERLU',
    },
  },
  {
    id: 'sample-booking-4',
    bookingCode: 'ALYA-2610-994',
    createdAt: '2026-10-08T11:20:00+07:00',
    clientName: 'Dinda Clarissa & Farhan',
    whatsapp: '0812-7711-5522',
    email: 'dinda.clarissa@email.id',
    eventDate: '2026-10-17', // Hari yang sama dengan Sekar Ayuningtyas (Jeda tunggu > 6 jam: selesai 09:00 ke mulai 16:30 = 7.5 jam)
    timeSlotId: 'jam_19',
    timeSlotLabel:
      'Selesai 19:00 WIB (Mulai jam 16:30 – Selesai jam 19:00 WIB)',
    scheduleMode: 'jam_selesai',
    targetFinishTime: '19:00',
    makeupStartTime: '16:30',
    prepLockTime: '16:30',
    personCount: 1,
    extraTwoHoursLocked: false,
    lockedAdjacentSessionIds: ['jam_17', 'jam_18', 'jam_19'],
    lockedFinishHours: ['17:00', '18:00', '19:00'],
    packageId: 'pkg-intimate-engagement',
    packageName: 'Make-Up Engagement / Lamaran & Tunangan',
    basePrice: 500000,
    locationZoneId: 'zone-jakpus',
    locationZoneName:
      'Home Service — Jakarta Pusat (Menteng, Senayan, Sudirman, Kuningan)',
    venueAddress: 'Plataran Menteng, Jl. HOS Cokroaminoto No. 42, Menteng, Jakarta Pusat',
    transportFee: sampleTransport3.totalTransportFee,
    transportBreakdown: sampleTransport3,
    selectedAddOns: [],
    referenceLookId: 'look-rosewater-engagement',
    referenceLookTitle: 'Rosewater Dew & Feathered Whisper Lash',
    skinProfileSummary: 'Kombinasi · Warm Kuning Langsat · Dewy Finish',
    specialNotes: 'Rias lamaran malam intimate keluarga di Plataran Menteng.',
    paymentPlan: 'dp_50',
    paymentMethod: 'qris_studio',
    totalAmount: 500000 + sampleTransport3.totalTransportFee,
    amountDueNow: Math.round((500000 + sampleTransport3.totalTransportFee) * 0.5),
    dpPaidAmount: Math.round((500000 + sampleTransport3.totalTransportFee) * 0.5),
    paymentProofType: 'DP_50',
    paymentProofFileName: 'bukti-dp-dinda-clarissa.jpg',
    paymentProofUploadedAt: '2026-10-08T11:25:00+07:00',
    paymentProofImageUrl: createSampleReceiptSvgDataUrl({
      title: 'BUKTI PEMBAYARAN DP 50%',
      bookingCode: 'ALYA-2610-994',
      clientName: 'Dinda Clarissa & Farhan',
      amountText: formatIDR(Math.round((500000 + sampleTransport3.totalTransportFee) * 0.5)),
      dateText: '08 Okt 2026 · 11:25 WIB',
      rrnText: '936099411802',
    }),
    dpProofFileName: 'bukti-dp-dinda-clarissa.jpg',
    dpProofImageUrl: createSampleReceiptSvgDataUrl({
      title: 'BUKTI PEMBAYARAN DP 50%',
      bookingCode: 'ALYA-2610-994',
      clientName: 'Dinda Clarissa & Farhan',
      amountText: formatIDR(Math.round((500000 + sampleTransport3.totalTransportFee) * 0.5)),
      dateText: '08 Okt 2026 · 11:25 WIB',
      rrnText: '936099411802',
    }),
    status: 'Jadwal Terkunci (DP Lunas)',
    qrisRrn: '936099411802',
  },
  {
    id: 'sample-booking-5',
    bookingCode: 'ALYA-2610-918',
    createdAt: '2026-10-08T14:10:00+07:00',
    clientName: 'Nabila Syahrani',
    whatsapp: '0812-9933-1144',
    email: 'nabila.syahrani@email.id',
    eventDate: '2026-10-24', // Hari yang sama dengan Amanda Pratiwi (Jeda tunggu <= 6 jam: selesai 07:00 ke mulai 10:30 = 3.5 jam)
    timeSlotId: 'jam_13',
    timeSlotLabel:
      'Selesai 13:00 WIB (Mulai jam 10:30 – Selesai jam 13:00 WIB)',
    scheduleMode: 'jam_selesai',
    targetFinishTime: '13:00',
    makeupStartTime: '10:30',
    prepLockTime: '10:30',
    personCount: 1,
    extraTwoHoursLocked: false,
    lockedAdjacentSessionIds: ['jam_11', 'jam_12', 'jam_13'],
    lockedFinishHours: ['11:00', '12:00', '13:00'],
    packageId: 'pkg-radiant-gala',
    packageName: 'Make-Up Wisuda / Graduation & Promnight',
    basePrice: 350000,
    locationZoneId: 'zone-depok-margonda',
    locationZoneName:
      'Home Service — Margonda, Beji & Sukmajaya Depok',
    venueAddress: 'Apartemen Margonda Residence 2, Tower J, Beji, Depok',
    transportFee: sampleTransport1.totalTransportFee,
    transportBreakdown: sampleTransport1,
    selectedAddOns: [],
    referenceLookId: 'look-rosewater-engagement',
    referenceLookTitle: 'Rosewater Dew & Feathered Whisper Lash',
    skinProfileSummary: 'Normal · Kuning Langsat · Flawless Natural',
    specialNotes: 'Wisuda siang sesi 2 Universitas Indonesia Balairung.',
    paymentPlan: 'full_100',
    paymentMethod: 'qris_studio',
    totalAmount: 350000 + sampleTransport1.totalTransportFee,
    amountDueNow: 350000 + sampleTransport1.totalTransportFee,
    pelunasanPaidAmount: 350000 + sampleTransport1.totalTransportFee,
    paymentProofType: 'PELUNASAN_100',
    paymentProofFileName: 'bukti-lunas-nabila-syahrani.jpg',
    paymentProofUploadedAt: '2026-10-08T14:15:00+07:00',
    paymentProofImageUrl: createSampleReceiptSvgDataUrl({
      title: 'BUKTI PEMBAYARAN LUNAS 100%',
      bookingCode: 'ALYA-2610-918',
      clientName: 'Nabila Syahrani',
      amountText: formatIDR(350000 + sampleTransport1.totalTransportFee),
      dateText: '08 Okt 2026 · 14:15 WIB',
      rrnText: '936091844201',
    }),
    status: 'Lunas 100%',
    qrisRrn: '936091844201',
  },
];

export const MIN_PORTFOLIO_PER_CATEGORY = 5;
export const MAX_PORTFOLIO_PER_CATEGORY = 10;

export type ExpenseCategory =
  | 'Kosmetik & Skincare'
  | 'Alat & Sanitasi'
  | 'Tim & Hairdo'
  | 'Operasional Lainnya';

export interface ExpenseRecord {
  id: string;
  month: string; // YYYY-MM, e.g. '2026-10'
  date: string; // YYYY-MM-DD
  title: string;
  category: ExpenseCategory;
  amount: number;
  notes?: string;
}

export const INITIAL_EXPENSES: ExpenseRecord[] = [
  {
    id: 'exp-1',
    month: '2026-10',
    date: '2026-10-03',
    title: 'Restock Foundation Luminous Silk & Setting Spray',
    category: 'Kosmetik & Skincare',
    amount: 650000,
    notes: 'Stok complexion pengantin bulan Oktober',
  },
  {
    id: 'exp-2',
    month: '2026-10',
    date: '2026-10-05',
    title: 'Bulu Mata 3D Premium, Lem Bulu Mata & Sponge Baru',
    category: 'Alat & Sanitasi',
    amount: 225000,
    notes: 'Kebutuhan sekali pakai klien',
  },
  {
    id: 'exp-3',
    month: '2026-10',
    date: '2026-10-07',
    title: 'Cairan Pembersih Kuas, Alkohol 70% & Kapas',
    category: 'Alat & Sanitasi',
    amount: 110000,
    notes: 'Sanitasi rutin peralatan make-up',
  },
];

/**
 * Menghitung penghasilan murni dari Make-Up (Harga Paket + Add-On Make-Up).
 * Biaya Transport dan Tol TIDAK dihitung dalam penghasilan make-up.
 */
export function getBookingMakeupRevenue(b: BookingRecord): {
  makeupGrossTotal: number;
  makeupCashIn: number;
  excludedTransportAndToll: number;
} {
  const excludedTransportAndToll = Math.max(0, b.transportFee || 0);
  const addOnsSubtotal = (b.selectedAddOns || []).reduce(
    (sum, a) => sum + (a.subtotal || 0),
    0
  );
  const loyaltyDiscount = Math.max(0, b.loyaltyFreeDiscountAmount || 0);
  const promoDiscount = Math.max(0, b.promoDiscountAmount || 0);
  const rawMakeupOnly = Math.max(0, (b.basePrice || 0) + addOnsSubtotal);
  const computedMakeupOnly = Math.max(
    0,
    rawMakeupOnly - loyaltyDiscount - promoDiscount
  );
  const makeupGrossTotal = b.isLoyaltyFreeRewardClaimed
    ? computedMakeupOnly
    : computedMakeupOnly > 0
    ? computedMakeupOnly
    : Math.max(0, (b.totalAmount || 0) - excludedTransportAndToll);

  let makeupCashIn = 0;
  if (b.status === 'Lunas 100%') {
    makeupCashIn = makeupGrossTotal;
  } else if (
    b.status === 'Jadwal Terkunci (DP Lunas)' ||
    b.status === 'Bukti Pelunasan Masuk (Menunggu Klik Lunas)'
  ) {
    makeupCashIn = Math.round(makeupGrossTotal * 0.5);
  }

  return {
    makeupGrossTotal,
    makeupCashIn,
    excludedTransportAndToll,
  };
}

export function resolveTermsAndConditionsList(
  config?: Partial<StudioConfig>
): string[] {
  if (
    typeof config?.termsAndConditionsText === 'string' &&
    config.termsAndConditionsText.trim().length > 0
  ) {
    const parsed = config.termsAndConditionsText
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*(?:\d+[\.\)]\s*|[•\-]\s*)/, '').trim())
      .filter(Boolean);
    if (parsed.length > 0) {
      return parsed;
    }
  }
  if (
    Array.isArray(config?.bookingPolicyNotes) &&
    config.bookingPolicyNotes.filter((n) => n && n.trim()).length > 0
  ) {
    return config.bookingPolicyNotes.map((n) => n.trim()).filter(Boolean);
  }
  return DEFAULT_STUDIO_CONFIG.bookingPolicyNotes;
}

export function formatIDR(amount: number): string {
  return IDR_FORMATTER.format(amount || 0);
}

export interface DriverRouteLeg {
  id: string;
  fromLabel: string;
  fromAddress: string;
  toLabel: string;
  toAddress: string;
  distanceKm: number;
  travelType:
    | 'BASE_TO_FIRST'
    | 'INTER_VENUE_AB'
    | 'RETURN_TO_BASE_PP'
    | 'DEPART_BASE_SECOND'
    | 'FINAL_TO_BASE';
  waitTimeMinutes?: number;
  waitTimeLabel?: string;
  isWaitOver6Hours?: boolean;
  ruleExplanation: string;
  legTransportFee?: number; // Nilai rupiah transport untuk segmen rute ini
  mapSourceLabel?: string; // e.g. "Sesuai Map Jalan Raya"
  isDirectInterVenue?: boolean; // True jika segmen langsung dari Titik A ke Titik B
}

export interface DriverDailyPayrollCalculation {
  date: string; // YYYY-MM-DD
  dateFormatted: string; // e.g. "Sabtu, 17 Oktober 2026"
  bookings: BookingRecord[];
  driverId: string;
  driverName: string;
  driverPhone: string;
  driverVehicle: string;
  driverLicensePlate: string;
  driverBank: string;
  driverAccountNo: string;
  driverAccountHolder: string;
  legs: DriverRouteLeg[];
  totalDistanceKm: number;
  hasMultiBookingsSameDay: boolean;
  hasWaitOver6Hours: boolean;
  routeSummaryLabel: string;

  // Rincian Lokasi Acara & Syarat Bonus
  locationsCount: number;
  isOverTwoLocations: boolean; // True jika > 2 lokasi
  bonusKmAmount: number; // 5 KM jika > 2 lokasi
  bonus5KmFare: number; // Nilai rupiah 5 KM harga transport jika > 2 lokasi
  driverMealAllowance: number; // Uang makan supir Rp 30.000 jika > 2 lokasi

  // Rincian Keuangan & Gaji Supir
  totalGrossTransportFee: number; // Total uang transport dari client
  totalTollFee: number; // Total uang toll (tidak dihitung dengan gaji persentase)
  totalPureTransportFee: number; // Hasil uang transport saja (gross - toll)
  driverSalaryRatePct: number; // Default 50% atau dari pengaturan studio
  driverRoutePureTransportFee: number; // Uang transport rute aktual supir sesuai map real jarak
  driverBaseSalary: number; // Persentase gaji supir pokok dari rute real
  driverSalaryAmount: number; // driverBaseSalary + bonus5KmFare + driverMealAllowance
  totalDriverPayable: number; // driverSalaryAmount + totalTollFee (Hak total ditransfer ke supir)

  // Bensin: dikurangi dari real jarak sebesar 25%
  fuelRatePct: number; // Persentase bensin (default: 20%)
  fuelDiscountPct: number; // Diskon efisiensi real jarak (25%)
  fuelCostAmount: number; // Biaya bensin yang dialokasikan (hemat 25%)

  // Manajemen Risiko / Service Mobil: 15% untuk semua jenis uang transport
  serviceCarPct: number; // 15%
  serviceCarAmount: number; // 15% * totalPureTransportFee

  // Uang Sisa dari Hitungan Transport & Bagi Hasil 50/50 MUA & Adji (pembuat website)
  totalOperationalExpenses: number; // driverSalaryAmount + fuelCostAmount + serviceCarAmount
  remainingSurplus: number; // Sisa uang transport (totalPureTransportFee - totalOperationalExpenses)
  surplusMuaSplitPct: number; // 50% untuk MUA
  surplusAdjiSplitPct: number; // 50% untuk Adji (pembuat website)
  muaSurplusShare: number; // Bagian MUA (50% dari sisa)
  adjiSurplusShare: number; // Bagian Adji (50% dari sisa)

  // Tambahan Sisa Uang Transport untuk Pemilik Studio (User):
  ownerTransportSurplus: number; // Sisa uang transport bersih yang menjadi hak pemilik studio & partner
  ownerSavingsFromDirectRoute: number; // Penghematan rute langsung Titik A -> B vs tarif PP terpisah dari base

  paymentStatus: 'BELUM_DIBAYAR' | 'SUDAH_DITRANSFER';
  paidAt?: string;
  paymentProofNote?: string;
  notes?: string;
}

/**
 * Menghitung nilai uang transport 1 arah untuk jarak tertentu (KM)
 * berdasarkan rumus tarif studio: 4 KM awal (Rp 14.000) + platform fee (Rp 3.000) + (KM - 4) * Rp 4.064/km, diskon 12%.
 */
export function calculateOneWayLegTransportFee(
  distanceKm: number,
  baseRatePerKm = 4064,
  initialFare4Km = 14000,
  platformFee = 3000,
  minOneWayFare = 20000,
  discountPct = 12
): number {
  const cleanKm = Math.max(0.5, Number(distanceKm) || 1);
  const extraKm = Math.max(0, cleanKm - 4);
  const rawFare = Math.max(
    minOneWayFare,
    Math.round((initialFare4Km + extraKm * baseRatePerKm + platformFee) / 500) * 500
  );
  return Math.round(rawFare * (1 - discountPct / 100));
}

/**
 * Estimasi jarak jalan raya (KM) antara dua titik venue di Jabodetabek & Jawa Barat.
 * Menggunakan pendekatan triangulasi koridor riil, pemetaan area terkalibrasi Google Maps,
 * dan deteksi koordinat GPS presisi.
 */
export function estimateDistanceBetweenLocations(
  addrA: string,
  addrB: string,
  distAFromBase: number,
  distBFromBase: number
): number {
  const cleanDistA = Math.max(0, Number(distAFromBase) || 0);
  const cleanDistB = Math.max(0, Number(distBFromBase) || 0);

  // Jika salah satu titik berada di Base Studio (Cinere)
  if (cleanDistA <= 1.5 && cleanDistB > 1.5) {
    return Number(cleanDistB.toFixed(1));
  }
  if (cleanDistB <= 1.5 && cleanDistA > 1.5) {
    return Number(cleanDistA.toFixed(1));
  }
  if (cleanDistA <= 1.5 && cleanDistB <= 1.5) {
    return 1.5;
  }

  const textA = (addrA || '').toLowerCase();
  const textB = (addrB || '').toLowerCase();

  // 0. Cek apakah ada koordinat GPS dalam teks alamat, misal: (-6.1234, 106.1234)
  const coordRegex = /(-?\d+\.\d{3,8})[\s,]+(-?\d+\.\d{3,8})/;
  const matchA = textA.match(coordRegex);
  const matchB = textB.match(coordRegex);
  if (matchA && matchB) {
    const latA = parseFloat(matchA[1]);
    const lngA = parseFloat(matchA[2]);
    const latB = parseFloat(matchB[1]);
    const lngB = parseFloat(matchB[2]);
    if (
      !Number.isNaN(latA) &&
      !Number.isNaN(lngA) &&
      !Number.isNaN(latB) &&
      !Number.isNaN(lngB)
    ) {
      const toRad = (d: number) => (d * Math.PI) / 180;
      const R = 6371;
      const dLat = toRad(latB - latA);
      const dLng = toRad(lngB - lngA);
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(latA)) * Math.cos(toRad(latB)) * Math.sin(dLng / 2) ** 2;
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const straight = R * c;
      // Multiplier jalan raya riil Jabodetabek (tol/arteri) rata-rata 1.35x
      const drivingKm = Math.max(1.2, straight * 1.35);
      return Number(drivingKm.toFixed(1));
    }
  }

  // 1. ATURAN KHUSUS UTAMA: Monas ke Hotel Borobudur (Lapangan Banteng):
  // Jarak jalan raya langsung melewati Jl. Medan Merdeka Timur / Pejambon / Lapangan Banteng Selatan HANYA 1.5 KM!
  const isMonasA =
    textA.includes('monas') ||
    textA.includes('monumen nasional') ||
    textA.includes('medan merdeka') ||
    textA.includes('gambir');
  const isBorobudurB =
    textB.includes('borobudur') ||
    textB.includes('lapangan banteng');
  const isMonasB =
    textB.includes('monas') ||
    textB.includes('monumen nasional') ||
    textB.includes('medan merdeka') ||
    textB.includes('gambir');
  const isBorobudurA =
    textA.includes('borobudur') ||
    textA.includes('lapangan banteng');

  if ((isMonasA && isBorobudurB) || (isMonasB && isBorobudurA)) {
    return 1.5;
  }

  // Monas / Hotel Borobudur ke Masjid Istiqlal / Gereja Katedral / Pasar Baru (~1.2 - 1.5 km)
  const isNearLapBantengB =
    textB.includes('istiqlal') ||
    textB.includes('katedral') ||
    textB.includes('pasar baru') ||
    textB.includes('sawah besar');
  const isNearLapBantengA =
    textA.includes('istiqlal') ||
    textA.includes('katedral') ||
    textA.includes('pasar baru') ||
    textA.includes('sawah besar');

  if (
    ((isMonasA || isBorobudurA) && isNearLapBantengB) ||
    ((isMonasB || isBorobudurB) && isNearLapBantengA)
  ) {
    return 1.4;
  }

  // Monas / Borobudur ke Plataran Menteng / Menteng (~3.8 km)
  if (
    ((isMonasA || isBorobudurA) &&
      (textB.includes('menteng') || textB.includes('plataran menteng'))) ||
    ((isMonasB || isBorobudurB) &&
      (textA.includes('menteng') || textA.includes('plataran menteng')))
  ) {
    return 3.8;
  }

  // 2. KORIDOR CAKUNG / PULOGADUNG / PULOGEBANG / JAKARTA TIMUR:
  const isCakungA =
    textA.includes('cakung') ||
    textA.includes('pulogadung') ||
    textA.includes('pulo gadung') ||
    textA.includes('pulogebang') ||
    textA.includes('pulo gebang') ||
    textA.includes('duren sawit') ||
    textA.includes('buaran') ||
    textA.includes('penggilingan');
  const isCakungB =
    textB.includes('cakung') ||
    textB.includes('pulogadung') ||
    textB.includes('pulo gadung') ||
    textB.includes('pulogebang') ||
    textB.includes('pulo gebang') ||
    textB.includes('duren sawit') ||
    textB.includes('buaran') ||
    textB.includes('penggilingan');

  const isCinereA =
    textA.includes('cinere') ||
    textA.includes('limo') ||
    textA.includes('gandul') ||
    textA.includes('krukut') ||
    textA.includes('pangkalan jati');
  const isCinereB =
    textB.includes('cinere') ||
    textB.includes('limo') ||
    textB.includes('gandul') ||
    textB.includes('krukut') ||
    textB.includes('pangkalan jati');

  const isDepokA =
    isCinereA ||
    textA.includes('margonda') ||
    textA.includes('beji') ||
    textA.includes('depok') ||
    textA.includes('sawangan') ||
    textA.includes('sukmajaya');
  const isDepokB =
    isCinereB ||
    textB.includes('margonda') ||
    textB.includes('beji') ||
    textB.includes('depok') ||
    textB.includes('sawangan') ||
    textB.includes('sukmajaya');

  const isJakselA =
    textA.includes('kebayoran') ||
    textA.includes('cilandak') ||
    textA.includes('kemang') ||
    textA.includes('darmawangsa') ||
    textA.includes('dharmawangsa') ||
    textA.includes('pondok indah') ||
    textA.includes('senopati') ||
    textA.includes('blok m') ||
    textA.includes('fatmawati') ||
    textA.includes('tebet') ||
    textA.includes('mampang') ||
    textA.includes('pancoran') ||
    textA.includes('wijaya');
  const isJakselB =
    textB.includes('kebayoran') ||
    textB.includes('cilandak') ||
    textB.includes('kemang') ||
    textB.includes('darmawangsa') ||
    textB.includes('dharmawangsa') ||
    textB.includes('pondok indah') ||
    textB.includes('senopati') ||
    textB.includes('blok m') ||
    textB.includes('fatmawati') ||
    textB.includes('tebet') ||
    textB.includes('mampang') ||
    textB.includes('pancoran') ||
    textB.includes('wijaya');

  const isJakpusA =
    isMonasA ||
    isBorobudurA ||
    textA.includes('menteng') ||
    textA.includes('senayan') ||
    textA.includes('sudirman') ||
    textA.includes('thamrin') ||
    textA.includes('kuningan') ||
    textA.includes('tanah abang') ||
    textA.includes('kemayoran');
  const isJakpusB =
    isMonasB ||
    isBorobudurB ||
    textB.includes('menteng') ||
    textB.includes('senayan') ||
    textB.includes('sudirman') ||
    textB.includes('thamrin') ||
    textB.includes('kuningan') ||
    textB.includes('tanah abang') ||
    textB.includes('kemayoran');

  const isJakbarA =
    textA.includes('puri') ||
    textA.includes('kebon jeruk') ||
    textA.includes('kembangan') ||
    textA.includes('meruya') ||
    textA.includes('kedoya') ||
    textA.includes('tanjung duren') ||
    textA.includes('cengkareng') ||
    textA.includes('grogol') ||
    textA.includes('daan mogot') ||
    textA.includes('kalideres') ||
    textA.includes('jakarta barat');
  const isJakbarB =
    textB.includes('puri') ||
    textB.includes('kebon jeruk') ||
    textB.includes('kembangan') ||
    textB.includes('meruya') ||
    textB.includes('kedoya') ||
    textB.includes('tanjung duren') ||
    textB.includes('cengkareng') ||
    textB.includes('grogol') ||
    textB.includes('daan mogot') ||
    textB.includes('kalideres') ||
    textB.includes('jakarta barat');

  const isJakutA =
    textA.includes('kelapa gading') ||
    textA.includes('sunter') ||
    textA.includes('pluit') ||
    textA.includes('pantai indah kapuk') ||
    textA.includes('ancol') ||
    textA.includes('tanjung priok') ||
    (textA.includes('pik') && !isCakungA);
  const isJakutB =
    textB.includes('kelapa gading') ||
    textB.includes('sunter') ||
    textB.includes('pluit') ||
    textB.includes('pantai indah kapuk') ||
    textB.includes('ancol') ||
    textB.includes('tanjung priok') ||
    (textB.includes('pik') && !isCakungB);

  const isTangerangA =
    textA.includes('bintaro') ||
    textA.includes('bsd') ||
    textA.includes('serpong') ||
    textA.includes('tangerang') ||
    textA.includes('karawaci') ||
    textA.includes('alam sutera') ||
    textA.includes('ciputat') ||
    textA.includes('pamulang');
  const isTangerangB =
    textB.includes('bintaro') ||
    textB.includes('bsd') ||
    textB.includes('serpong') ||
    textB.includes('tangerang') ||
    textB.includes('karawaci') ||
    textB.includes('alam sutera') ||
    textB.includes('ciputat') ||
    textB.includes('pamulang');

  const isBekasiA =
    textA.includes('bekasi') ||
    textA.includes('tambun') ||
    textA.includes('cikarang') ||
    textA.includes('galaxy') ||
    textA.includes('harapan indah') ||
    textA.includes('pekayon');
  const isBekasiB =
    textB.includes('bekasi') ||
    textB.includes('tambun') ||
    textB.includes('cikarang') ||
    textB.includes('galaxy') ||
    textB.includes('harapan indah') ||
    textB.includes('pekayon');

  const isBogorA =
    textA.includes('bogor') ||
    textA.includes('sentul') ||
    textA.includes('cibinong') ||
    textA.includes('cibubur') ||
    textA.includes('cikeas');
  const isBogorB =
    textB.includes('bogor') ||
    textB.includes('sentul') ||
    textB.includes('cibinong') ||
    textB.includes('cibubur') ||
    textB.includes('cikeas');

  // 3. JIKA KEDUA ALAMAT DI KECAMATAN / LINGKUNGAN YANG SAMA
  const commonKeywords = [
    'cinere',
    'gandul',
    'limo',
    'margonda',
    'beji',
    'kebayoran',
    'menteng',
    'senayan',
    'cilandak',
    'kemang',
    'tebet',
    'kuningan',
    'bsd',
    'bintaro',
    'kelapa gading',
    'bekasi',
    'bogor',
    'cakung',
    'puri',
  ];

  for (const kw of commonKeywords) {
    if (textA.includes(kw) && textB.includes(kw)) {
      return Number(
        Math.max(
          2.5,
          Math.min(6.5, Math.abs(cleanDistA - cleanDistB) + 2.0)
        ).toFixed(1)
      );
    }
  }

  // 4. KORIDOR TERKALIBRASI GOOGLE MAPS ANTARA REGION POPULER:
  // Cinere / Depok <-> Cakung / Pulogadung: ~35.3 KM
  if ((isDepokA && isCakungB) || (isDepokB && isCakungA)) {
    return 35.3;
  }
  // Cinere / Depok <-> Bekasi: ~36.5 KM
  if ((isDepokA && isBekasiB) || (isDepokB && isBekasiA)) {
    return 36.5;
  }
  // Cinere / Depok <-> Jakut (PIK / Kelapa Gading): ~36.0 KM
  if ((isDepokA && isJakutB) || (isDepokB && isJakutA)) {
    return 36.0;
  }
  // Cinere / Depok <-> Jakbar (Puri / Kebon Jeruk): ~28.5 KM
  if ((isDepokA && isJakbarB) || (isDepokB && isJakbarA)) {
    return 28.5;
  }

  // Jakbar <-> Bekasi (Puri ke Bekasi via Tol JORR / Japek): ~38.5 KM
  if ((isJakbarA && isBekasiB) || (isJakbarB && isBekasiA)) {
    return 38.5;
  }
  // Jakbar <-> Cakung / Pulogadung: ~36.5 KM
  if ((isJakbarA && isCakungB) || (isJakbarB && isCakungA)) {
    return 36.5;
  }
  // Jakbar <-> Jakut (Puri ke PIK / Kelapa Gading): ~22.0 KM
  if ((isJakbarA && isJakutB) || (isJakbarB && isJakutA)) {
    return 22.0;
  }

  // Tangsel / BSD / Bintaro <-> Cakung: ~46.0 KM
  if ((isTangerangA && isCakungB) || (isTangerangB && isCakungA)) {
    return 46.0;
  }
  // Tangsel / BSD / Bintaro <-> Bekasi: ~48.0 KM
  if ((isTangerangA && isBekasiB) || (isTangerangB && isBekasiA)) {
    return 48.0;
  }
  // Tangsel / BSD / Bintaro <-> Jakut (PIK / Kelapa Gading): ~38.0 KM
  if ((isTangerangA && isJakutB) || (isTangerangB && isJakutA)) {
    return 38.0;
  }
  // Tangsel <-> Jakbar: ~24.0 KM
  if ((isTangerangA && isJakbarB) || (isTangerangB && isJakbarA)) {
    return 24.0;
  }

  // Jaksel <-> Cakung / Pulogadung: ~31.5 KM
  if ((isJakselA && isCakungB) || (isJakselB && isCakungA)) {
    return 31.5;
  }
  // Jaksel <-> Bekasi: ~33.0 KM
  if ((isJakselA && isBekasiB) || (isJakselB && isBekasiA)) {
    return 33.0;
  }
  // Jaksel <-> Jakut: ~28.5 KM
  if ((isJakselA && isJakutB) || (isJakselB && isJakutA)) {
    return 28.5;
  }

  // Jakpus (Monas / Menteng) <-> Cakung / Pulogadung: ~21.5 KM
  if ((isJakpusA && isCakungB) || (isJakpusB && isCakungA)) {
    return 21.5;
  }
  // Jakpus (Monas / Menteng) <-> Bekasi: ~26.5 KM
  if ((isJakpusA && isBekasiB) || (isJakpusB && isBekasiA)) {
    return 26.5;
  }
  // Jakpus <-> Jaksel: ~10.5 KM
  if ((isJakpusA && isJakselB) || (isJakpusB && isJakselA)) {
    return 10.5;
  }

  // Jakut <-> Bekasi: ~32.5 KM
  if ((isJakutA && isBekasiB) || (isJakutB && isBekasiA)) {
    return 32.5;
  }
  // Jakut <-> Cakung: ~26.0 KM
  if ((isJakutA && isCakungB) || (isJakutB && isCakungA)) {
    return 26.0;
  }

  // Bogor & Sekitarnya
  if ((isBogorA && isBekasiB) || (isBogorB && isBekasiA)) {
    return 52.0;
  }
  if ((isBogorA && isCakungB) || (isBogorB && isCakungA)) {
    return 55.0;
  }
  if ((isBogorA && isJakutB) || (isBogorB && isJakutA)) {
    return 58.0;
  }
  if ((isBogorA && isJakbarB) || (isBogorB && isJakbarA)) {
    return 48.0;
  }
  if ((isBogorA && isTangerangB) || (isBogorB && isTangerangA)) {
    return 48.0;
  }
  if ((isBogorA && isJakpusB) || (isBogorB && isJakpusA)) {
    return 48.0;
  }
  if ((isBogorA && isJakselB) || (isBogorB && isJakselA)) {
    return 38.0;
  }
  if ((isBogorA && isDepokB) || (isBogorB && isDepokA)) {
    return 28.0;
  }

  // Jalur khusus intra-selatan:
  // Cinere ke Margonda Depok: ~11.2 km
  if (
    (textA.includes('cinere') && textB.includes('margonda')) ||
    (textB.includes('cinere') && textA.includes('margonda'))
  ) {
    return 11.2;
  }
  // Kebayoran ke Margonda/Beji Depok: ~16.5 km
  if (
    (isJakselA && (textB.includes('margonda') || textB.includes('beji'))) ||
    (isJakselB && (textA.includes('margonda') || textA.includes('beji')))
  ) {
    return 16.5;
  }
  // Kebayoran ke Bintaro: ~12.0 km
  if ((isJakselA && textB.includes('bintaro')) || (isJakselB && textA.includes('bintaro'))) {
    return 12.0;
  }
  // Kebayoran ke TMII: ~17.5 km
  if ((isJakselA && textB.includes('tmii')) || (isJakselB && textA.includes('tmii'))) {
    return 17.5;
  }
  // Margonda Depok ke TMII: ~18.5 km
  if ((textA.includes('depok') && textB.includes('tmii')) || (textB.includes('depok') && textA.includes('tmii'))) {
    return 18.5;
  }
  // Menteng ke Margonda: ~24.5 km
  if ((textA.includes('menteng') && textB.includes('depok')) || (textB.includes('menteng') && textA.includes('depok'))) {
    return 24.5;
  }

  // 5. TRIANGULASI GEOMETRIS METROPOLITAN CERDAS:
  // Base Studio di Cinere (perbatasan selatan Jakarta-Depok).
  // Dua lokasi pada jadwal multi-order hampir pasti berada di arah/sudut berbeda (lintas kuadran).
  // Menggunakan hukum kosinus dengan perkiraan sudut jalan raya ~75°-90°:
  // c^2 = a^2 + b^2 - 2ab*cos(θ), road network factor ~1.18x
  if (cleanDistA > 0 && cleanDistB > 0) {
    const rawTriangulated = Math.sqrt(
      cleanDistA * cleanDistA +
        cleanDistB * cleanDistB -
        0.25 * cleanDistA * cleanDistB
    ) * 1.18;
    const boundedDistance = Math.max(12.0, Math.min(85.0, rawTriangulated));
    return Number(boundedDistance.toFixed(1));
  }

  // Fallback absolut
  const fallback = Math.max(15.0, cleanDistA + cleanDistB * 0.8);
  return Number(fallback.toFixed(1));
}

/**
 * Menghitung penggajian supir dan rute perjalanan di hari yang sama:
 * - Menghitung jarak dari titik A ke titik B dan seterusnya di hari yang sama sesuai map.
 * - ATURAN UTAMA: Jika tunggu lebih dari 6 jam dari selesai makeup ke pesanan makeup selanjutnya,
 *   maka dihitung PP (Pulang-Pergi) jaraknya ke Base Studio.
 * - PERHITUNGAN GAJI SUPIR: 60% dari hasil uang transport rute riil saja (tidak dihitung dengan uang toll).
 * - Uang toll operasional tetap utuh untuk operasional/reimbursement supir.
 * - TAMBAHAN UANG TRANSPORT PEMILIK STUDIO:
 *   Karena supir hanya jalan dari Titik A ke Titik B (dan seterusnya) sesuai map dan dibayar 60% rute riil,
 *   maka pemilik studio mendapatkan sisa uang transport dari klien (Owner Transport Surplus).
 */
export function calculateDriverDailyPayroll(params: {
  date: string;
  bookingsOnDate: BookingRecord[];
  driver?: DriverProfile;
  ratePct?: number; // default 50%
  savedPayrollRecord?: DriverDailyPayrollRecord;
  customLegKmMap?: Record<string, number>;
  baseOriginName?: string;
  studioConfig?: StudioConfig;
}): DriverDailyPayrollCalculation {
  const {
    date,
    bookingsOnDate,
    driver,
    ratePct = 50,
    savedPayrollRecord,
    customLegKmMap = {},
    baseOriginName = '(studio) Cinere Park View, Depok',
    studioConfig,
  } = params;

  // Gabungkan custom KM overrides dari studioConfig, saved record, dan parameter langsung
  const mergedCustomLegKmMap: Record<string, number> = {
    ...(studioConfig?.driverLegKmOverrides || {}),
    ...(savedPayrollRecord?.customLegKmMap || {}),
    ...customLegKmMap,
  };

  const defaultDriver: DriverProfile = driver || {
    id: 'driver-1',
    name: 'Pak Bambang (Driver Utama)',
    phone: '081287654321',
    vehicleType: 'Toyota Avanza Veloz (Silver)',
    licensePlate: 'B 1420 SRA',
    bankName: 'BCA',
    accountNumber: '8730998212',
    accountHolder: 'Bambang Supriyanto',
    isActive: true,
  };

  const [y, m, d] = date.split('-').map(Number);
  const dateObj = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
  const dateFormatted = ID_DATE_FORMATTER.format(dateObj);

  // Urutkan pesanan pada hari tersebut secara kronologis (berdasarkan jam mulai/selesai rias)
  const sortedBookings = [...bookingsOnDate].sort((a, b) => {
    const startA = parseTimeToMinutes(
      a.makeupStartTime || a.prepLockTime || '05:00'
    );
    const startB = parseTimeToMinutes(
      b.makeupStartTime || b.prepLockTime || '05:00'
    );
    if (startA !== startB) return startA - startB;
    const finishA = parseTimeToMinutes(a.targetFinishTime || '08:00');
    const finishB = parseTimeToMinutes(b.targetFinishTime || '08:00');
    return finishA - finishB;
  });

  const legs: DriverRouteLeg[] = [];
  let hasWaitOver6Hours = false;

  const salaryRate = studioConfig?.driverSalaryRatePct ?? ratePct ?? 50;
  const fuelRate = studioConfig?.fuelRatePct ?? 20;
  const serviceRate = studioConfig?.serviceCarPct ?? 15;
  const surplusMuaRate = studioConfig?.surplusMuaSplitPct ?? 50;
  const surplusAdjiRate = studioConfig?.surplusAdjiSplitPct ?? 50;

  if (sortedBookings.length === 0) {
    return {
      date,
      dateFormatted,
      bookings: [],
      driverId: defaultDriver.id,
      driverName: defaultDriver.name,
      driverPhone: defaultDriver.phone,
      driverVehicle: defaultDriver.vehicleType,
      driverLicensePlate: defaultDriver.licensePlate,
      driverBank: defaultDriver.bankName,
      driverAccountNo: defaultDriver.accountNumber,
      driverAccountHolder: defaultDriver.accountHolder,
      legs: [],
      totalDistanceKm: 0,
      hasMultiBookingsSameDay: false,
      hasWaitOver6Hours: false,
      routeSummaryLabel: 'Tidak ada jadwal pesanan pada tanggal ini',
      locationsCount: 0,
      isOverTwoLocations: false,
      bonusKmAmount: 0,
      bonus5KmFare: 0,
      driverMealAllowance: 0,
      totalGrossTransportFee: 0,
      totalTollFee: 0,
      totalPureTransportFee: 0,
      driverSalaryRatePct: salaryRate,
      driverRoutePureTransportFee: 0,
      driverBaseSalary: 0,
      driverSalaryAmount: 0,
      totalDriverPayable: 0,
      fuelRatePct: fuelRate,
      fuelDiscountPct: 25,
      fuelCostAmount: 0,
      serviceCarPct: serviceRate,
      serviceCarAmount: 0,
      totalOperationalExpenses: 0,
      remainingSurplus: 0,
      surplusMuaSplitPct: surplusMuaRate,
      surplusAdjiSplitPct: surplusAdjiRate,
      muaSurplusShare: 0,
      adjiSurplusShare: 0,
      ownerTransportSurplus: 0,
      ownerSavingsFromDirectRoute: 0,
      paymentStatus: 'BELUM_DIBAYAR',
    };
  }

  // KASUS 1: HANYA 1 PESANAN PADA HARI TERSEBUT (RUTE PP BIASA KE TITIK A)
  if (sortedBookings.length === 1) {
    const b1 = sortedBookings[0];
    const oneWayKm = Math.max(
      0.5,
      Number(
        b1.transportBreakdown?.billableOneWayKm ||
          b1.transportBreakdown?.rawOneWayKm ||
          5
      )
    );
    const leg1Km = mergedCustomLegKmMap[`leg-0`] ?? oneWayKm;
    const leg2Km = mergedCustomLegKmMap[`leg-return`] ?? oneWayKm;

    legs.push({
      id: 'leg-0',
      fromLabel: 'Base Studio',
      fromAddress: baseOriginName,
      toLabel: `Titik A: ${b1.clientName}`,
      toAddress: b1.venueAddress || b1.locationZoneName,
      distanceKm: leg1Km,
      travelType: 'BASE_TO_FIRST',
      ruleExplanation: `Berangkat dari Base ke lokasi rias ${b1.clientName}`,
      mapSourceLabel: 'Sesuai Jarak Map',
      legTransportFee: calculateOneWayLegTransportFee(leg1Km),
    });

    legs.push({
      id: 'leg-return',
      fromLabel: `Titik A: ${b1.clientName}`,
      fromAddress: b1.venueAddress || b1.locationZoneName,
      toLabel: 'Base Studio',
      toAddress: baseOriginName,
      distanceKm: leg2Km,
      travelType: 'FINAL_TO_BASE',
      ruleExplanation: `Kembali pulang ke Base Studio (Rute PP Tunggal)`,
      mapSourceLabel: 'Sesuai Jarak Map',
      legTransportFee: calculateOneWayLegTransportFee(leg2Km),
    });
  } else {
    // KASUS 2: MULTI-PESANAN DI HARI YANG SAMA (TITIK A KE B DAN SETERUSNYA)
    // Cek jeda waktu tunggu dari selesai makeup pesanan i ke pesanan selanjutnya i+1
    for (let i = 0; i < sortedBookings.length; i++) {
      const currentBooking = sortedBookings[i];
      const isFirst = i === 0;
      const isLast = i === sortedBookings.length - 1;

      const currentOneWayKm = Math.max(
        0.5,
        Number(
          currentBooking.transportBreakdown?.billableOneWayKm ||
            currentBooking.transportBreakdown?.rawOneWayKm ||
            5
        )
      );

      // Leg Keberangkatan Pertama dari Base ke Titik A
      if (isFirst) {
        const legKm = mergedCustomLegKmMap[`leg-0`] ?? currentOneWayKm;
        legs.push({
          id: 'leg-0',
          fromLabel: 'Base Studio',
          fromAddress: baseOriginName,
          toLabel: `Titik A (${currentBooking.clientName})`,
          toAddress: currentBooking.venueAddress || currentBooking.locationZoneName,
          distanceKm: legKm,
          travelType: 'BASE_TO_FIRST',
          ruleExplanation: `Berangkat dari Base ke Titik A (${currentBooking.clientName})`,
          mapSourceLabel: 'Sesuai Jarak Map',
          legTransportFee: calculateOneWayLegTransportFee(legKm),
        });
      }

      // Evaluasi transisi ke pesanan berikutnya (Titik i ke Titik i+1, misal Titik A ke Titik B)
      if (!isLast) {
        const nextBooking = sortedBookings[i + 1];
        const nextOneWayKm = Math.max(
          0.5,
          Number(
            nextBooking.transportBreakdown?.billableOneWayKm ||
              nextBooking.transportBreakdown?.rawOneWayKm ||
              5
          )
        );

        const currentFinishTime =
          currentBooking.targetFinishTime || '09:00';
        const nextStartTime =
          nextBooking.makeupStartTime || nextBooking.prepLockTime || '15:00';

        const finishMin = parseTimeToMinutes(currentFinishTime);
        const startMin = parseTimeToMinutes(nextStartTime);

        const waitMinutes = Math.max(0, startMin - finishMin);
        const waitHours = Math.floor(waitMinutes / 60);
        const waitRemainingMins = waitMinutes % 60;
        const waitTimeLabel =
          waitRemainingMins > 0
            ? `${waitHours} Jam ${waitRemainingMins} Menit`
            : `${waitHours} Jam`;

        if (waitMinutes > 360) {
          hasWaitOver6Hours = true;
          const returnKm = mergedCustomLegKmMap[`leg-pp-return-${i}`] ?? currentOneWayKm;
          const nextDepartKm = mergedCustomLegKmMap[`leg-pp-depart-${i + 1}`] ?? nextOneWayKm;

          legs.push({
            id: `leg-pp-return-${i}`,
            fromLabel: `Titik ${String.fromCharCode(65 + i)} (${currentBooking.clientName})`,
            fromAddress: currentBooking.venueAddress || currentBooking.locationZoneName,
            toLabel: 'Base Studio (Pulang)',
            toAddress: baseOriginName,
            distanceKm: returnKm,
            travelType: 'RETURN_TO_BASE_PP',
            waitTimeMinutes: waitMinutes,
            waitTimeLabel,
            isWaitOver6Hours: true,
            ruleExplanation: `⚡ Tunggu > 6 Jam (${waitTimeLabel}): Supir pulang ke Base dulu (Dihitung Pulang-Pergi / PP untuk Titik ${String.fromCharCode(65 + i)})`,
            mapSourceLabel: 'Sesuai Jarak Map',
            legTransportFee: calculateOneWayLegTransportFee(returnKm),
          });

          legs.push({
            id: `leg-pp-depart-${i + 1}`,
            fromLabel: 'Base Studio (Berangkat Baru)',
            fromAddress: baseOriginName,
            toLabel: `Titik ${String.fromCharCode(65 + i + 1)} (${nextBooking.clientName})`,
            toAddress: nextBooking.venueAddress || nextBooking.locationZoneName,
            distanceKm: nextDepartKm,
            travelType: 'DEPART_BASE_SECOND',
            ruleExplanation: `Berangkat kembali dari Base ke Titik ${String.fromCharCode(65 + i + 1)} (${nextBooking.clientName})`,
            mapSourceLabel: 'Sesuai Jarak Map',
            legTransportFee: calculateOneWayLegTransportFee(nextDepartKm),
          });
        } else {
          const estimatedBetweenKm = estimateDistanceBetweenLocations(
            currentBooking.venueAddress || currentBooking.locationZoneName,
            nextBooking.venueAddress || nextBooking.locationZoneName,
            currentOneWayKm,
            nextOneWayKm
          );
          const interLegKm = mergedCustomLegKmMap[`leg-inter-${i}`] ?? estimatedBetweenKm;

          legs.push({
            id: `leg-inter-${i}`,
            fromLabel: `Titik ${String.fromCharCode(65 + i)} (${currentBooking.clientName})`,
            fromAddress: currentBooking.venueAddress || currentBooking.locationZoneName,
            toLabel: `Titik ${String.fromCharCode(65 + i + 1)} (${nextBooking.clientName})`,
            toAddress: nextBooking.venueAddress || nextBooking.locationZoneName,
            distanceKm: interLegKm,
            travelType: 'INTER_VENUE_AB',
            waitTimeMinutes: waitMinutes,
            waitTimeLabel,
            isWaitOver6Hours: false,
            isDirectInterVenue: true,
            ruleExplanation: `🚗 Sesuai Jarak Map: Dari Titik ${String.fromCharCode(65 + i)} langsung ke Titik ${String.fromCharCode(65 + i + 1)} (Tunggu ≤ 6 Jam: ${waitTimeLabel})`,
            mapSourceLabel: 'Sesuai Jarak Map (Langsung A ke B)',
            legTransportFee: calculateOneWayLegTransportFee(interLegKm),
          });
        }
      } else {
        const lastReturnKm = mergedCustomLegKmMap[`leg-final`] ?? currentOneWayKm;
        legs.push({
          id: 'leg-final',
          fromLabel: `Titik ${String.fromCharCode(65 + i)} (${currentBooking.clientName})`,
          fromAddress: currentBooking.venueAddress || currentBooking.locationZoneName,
          toLabel: 'Base Studio (Selesai Hari)',
          toAddress: baseOriginName,
          distanceKm: lastReturnKm,
          travelType: 'FINAL_TO_BASE',
          ruleExplanation: `Kembali pulang ke Base Studio setelah menyelesaikan seluruh pesanan hari ini`,
          mapSourceLabel: 'Sesuai Jarak Map',
          legTransportFee: calculateOneWayLegTransportFee(lastReturnKm),
        });
      }
    }
  }

  const totalDistanceKm = Number(
    legs.reduce((sum, leg) => sum + (leg.distanceKm || 0), 0).toFixed(1)
  );

  // Pastikan setiap leg memiliki legTransportFee
  legs.forEach((leg) => {
    if (!leg.legTransportFee) {
      leg.legTransportFee = calculateOneWayLegTransportFee(leg.distanceKm);
    }
  });

  // 1. Akumulasi biaya transport & toll yang diterima studio dari klien
  let totalGrossTransportFee = 0;
  let totalTollFee = 0;

  sortedBookings.forEach((b) => {
    const grossTransport = Math.max(0, b.transportFee || 0);
    const tollRoundTrip = Math.max(
      0,
      b.transportBreakdown?.roundTripTollFare ||
        (b.transportBreakdown?.oneWayTollFare ? b.transportBreakdown.oneWayTollFare * 2 : 0)
    );
    totalGrossTransportFee += grossTransport;
    totalTollFee += tollRoundTrip;
  });

  // Uang transport murni yang dibayar klien (tanpa toll):
  const totalPureTransportFee = Math.max(
    0,
    totalGrossTransportFee - totalTollFee
  );

  // 2. PERHITUNGAN BIAYA TRANSPORT RUTE RIIL SUPIR (SESUAI MAP):
  let driverRoutePureTransportFee = 0;
  if (sortedBookings.length === 1 || hasWaitOver6Hours) {
    driverRoutePureTransportFee = totalPureTransportFee;
  } else {
    driverRoutePureTransportFee = legs.reduce(
      (sum, leg) => sum + (leg.legTransportFee || 0),
      0
    );
  }

  // 3. JUMLAH LOKASI & SYARAT BONUS (> 2 LOKASI):
  // "dan untuk gaji di tambah sebesar 5 km harga transport jika lebih dari 2 lokasi, jika hanya 1 lokasi maka gaji supir tetap sama"
  // "untuk gaji supir mohon di tambah uang makan jika lebih dari 2 lokasi sebesar 30.000"
  const locationsCount = sortedBookings.length;
  const isOverTwoLocations = locationsCount > 2;

  const baseRatePerKm = studioConfig?.transportBaseRate || 4064;
  const bonusKmAmount = isOverTwoLocations ? (studioConfig?.driverBonusKmAmount ?? 5) : 0;
  const bonus5KmFare = isOverTwoLocations ? Math.round(bonusKmAmount * baseRatePerKm) : 0;
  const driverMealAllowance = isOverTwoLocations ? (studioConfig?.driverMealAllowance ?? 30000) : 0;

  // Gaji Pokok Supir: Persentase (default 50% atau configurable) dari biaya rute riil
  const driverBaseSalary = Math.round(
    driverRoutePureTransportFee * (salaryRate / 100)
  );
  // Total Gaji Supir: Gaji Pokok + Bonus 5 KM + Uang Makan (jika > 2 lokasi)
  const driverSalaryAmount = driverBaseSalary + bonus5KmFare + driverMealAllowance;

  // 4. BENSIN: MURNI DARI REAL JARAK (tidak dipotong 25% dari jarak real)
  // "dan untuk bensin tidak udah di potong otomatis 25% dari jarak real"
  const fuelDiscountPct = 0;
  const fuelCostAmount = Math.round(
    driverRoutePureTransportFee * (fuelRate / 100)
  );

  // 5. MANAJEMEN RISIKO / SERVICE MOBIL: 15% UNTUK SEMUA JENIS UANG TRANSPORT
  // "untuk manajemen resiko/service sebesar 15 persen untuk semua jenis uang trasnport"
  const serviceCarAmount = Math.round(
    totalPureTransportFee * (serviceRate / 100)
  );

  // 6. TOTAL PENGELUARAN OPERASIONAL TRANSPORT
  const totalOperationalExpenses = driverSalaryAmount + fuelCostAmount + serviceCarAmount;

  // 7. SISA UANG DARI HITUNGAN TRANSPORT (SURPLUS) & BAGI HASIL 50/50 MUA & ADJI
  // "jika ada uang sisa dari hitungan transport maka Langsung di tambah ke penghasilan MUA dan Adji ( pembuat website) jadi 50/50"
  const remainingSurplus = Math.max(0, totalPureTransportFee - totalOperationalExpenses);
  const muaSurplusShare = Math.round(remainingSurplus * (surplusMuaRate / 100));
  const adjiSurplusShare = Math.max(0, remainingSurplus - muaSurplusShare);

  // 8. TOTAL DITERIMA SUPIR = Gaji Supir Total (termasuk bonus & uang makan) + Reimbursement Tol Utuh 100%
  const totalDriverPayable = driverSalaryAmount + totalTollFee;

  const ownerTransportSurplus = remainingSurplus;
  const ownerSavingsFromDirectRoute = Math.max(
    0,
    totalPureTransportFee - driverRoutePureTransportFee
  );

  const routeSummaryLabel =
    sortedBookings.length === 1
      ? 'Rute 1 Pesanan (Pulang-Pergi / PP ke Titik A)'
      : hasWaitOver6Hours
      ? 'Rute Multi-Jadwal dengan Jeda > 6 Jam (Dihitung PP ke Base)'
      : `Rute Multi-Jadwal ${locationsCount} Lokasi (${isOverTwoLocations ? 'Bonus +5 KM & Uang Makan Aktif' : 'Tarif Standar'})`;

  return {
    date,
    dateFormatted,
    bookings: sortedBookings,
    driverId: defaultDriver.id,
    driverName: defaultDriver.name,
    driverPhone: defaultDriver.phone,
    driverVehicle: defaultDriver.vehicleType,
    driverLicensePlate: defaultDriver.licensePlate,
    driverBank: defaultDriver.bankName,
    driverAccountNo: defaultDriver.accountNumber,
    driverAccountHolder: defaultDriver.accountHolder,
    legs,
    totalDistanceKm,
    hasMultiBookingsSameDay: sortedBookings.length > 1,
    hasWaitOver6Hours,
    routeSummaryLabel,
    locationsCount,
    isOverTwoLocations,
    bonusKmAmount,
    bonus5KmFare,
    driverMealAllowance,
    totalGrossTransportFee,
    totalTollFee,
    totalPureTransportFee,
    driverSalaryRatePct: salaryRate,
    driverRoutePureTransportFee,
    driverBaseSalary,
    driverSalaryAmount,
    totalDriverPayable,
    fuelRatePct: fuelRate,
    fuelDiscountPct,
    fuelCostAmount,
    serviceCarPct: serviceRate,
    serviceCarAmount,
    totalOperationalExpenses,
    remainingSurplus,
    surplusMuaSplitPct: surplusMuaRate,
    surplusAdjiSplitPct: surplusAdjiRate,
    muaSurplusShare,
    adjiSurplusShare,
    ownerTransportSurplus,
    ownerSavingsFromDirectRoute,
    paymentStatus: savedPayrollRecord?.paymentStatus || 'BELUM_DIBAYAR',
    paidAt: savedPayrollRecord?.paidAt,
    paymentProofNote: savedPayrollRecord?.paymentProofNote,
    notes: savedPayrollRecord?.notes,
  };
}

/**
 * Format pesan WhatsApp resmi untuk slip gaji & rute penugasan supir.
 */
export function buildDriverPayrollWhatsAppMessage(
  calc: DriverDailyPayrollCalculation,
  brandName: string = 'Alya Dara Make-Up'
): string {
  const lines: (string | null)[] = [
    `Halo *${calc.driverName}*, berikut rincian penggajian & rute tugas supir resmi dari *${brandName}*:`,
    ``,
    `🗓 *TANGGAL TUGAS*: *${calc.dateFormatted}*`,
    `🚗 *KENDARAAN*: ${calc.driverVehicle} (${calc.driverLicensePlate})`,
    `📍 *STATUS RUTE*: *${calc.routeSummaryLabel}*`,
    `📍 *JUMLAH LOKASI*: *${calc.locationsCount} Lokasi* ${calc.isOverTwoLocations ? '*(> 2 Lokasi: Berhak Bonus +5 KM & Uang Makan)*' : ''}`,
    `📏 *TOTAL JARAK TEMPUH*: *${calc.totalDistanceKm} KM*`,
    ``,
    `🗺 *RINCIAN SEGMEN RUTE PERJALANAN*:`,
    ...calc.legs.map((leg, idx) => {
      return [
        `*${idx + 1}. ${leg.fromLabel} ➔ ${leg.toLabel}* (${leg.distanceKm} KM)`,
        `   • Keterangan: ${leg.ruleExplanation}`,
      ].join('\n');
    }),
    ``,
    `💰 *RINCIAN PERHITUNGAN GAJI SUPIR*:`,
    `• Total Uang Transport Klien: ${formatIDR(calc.totalGrossTransportFee)}`,
    `• Biaya Transport Rute Riil (Sesuai Map): ${formatIDR(calc.driverRoutePureTransportFee)}`,
    `• Gaji Pokok Supir (${calc.driverSalaryRatePct}%): *${formatIDR(calc.driverBaseSalary)}*`,
    calc.isOverTwoLocations
      ? `• Bonus Lebih dari 2 Lokasi (+5 KM Transport): *+${formatIDR(calc.bonus5KmFare)}*`
      : null,
    calc.isOverTwoLocations
      ? `• Uang Makan Supir (> 2 Lokasi): *+${formatIDR(calc.driverMealAllowance)}*`
      : null,
    `• Total Gaji Supir: *${formatIDR(calc.driverSalaryAmount)}*`,
    `• Reimbursement Uang Toll (Utuh 100%): +${formatIDR(calc.totalTollFee)}`,
    `───────────────────────────────`,
    `💵 *TOTAL DITERIMA SUPIR*: *${formatIDR(calc.totalDriverPayable)}*`,
    `💳 *REKENING TUJUAN*: ${calc.driverBank} ${calc.driverAccountNo} (a.n. ${calc.driverAccountHolder})`,
    `📌 *STATUS PEMBAYARAN*: *${
      calc.paymentStatus === 'SUDAH_DITRANSFER'
        ? `SUDAH DITRANSFER${calc.paidAt ? ` (${calc.paidAt})` : ''}`
        : 'BELUM DITRANSFER / MENUNGGU PENCAIRAN'
    }*`,
    ``,
    `📊 *ALOKASI KEUANGAN OPERASIONAL TRANSPORT (100%)*:`,
    `• Gaji Supir: ${formatIDR(calc.driverSalaryAmount)}`,
    `• Alokasi Bensin: ${formatIDR(calc.fuelCostAmount)}`,
    `• Manajemen Risiko & Service Mobil (15%): ${formatIDR(calc.serviceCarAmount)}`,
    `• Sisa Transport Bersih: ${formatIDR(calc.remainingSurplus)} (Bagi Hasil 50/50: MUA ${formatIDR(calc.muaSurplusShare)} & Adji ${formatIDR(calc.adjiSurplusShare)})`,
    ``,
    `Terima kasih atas dedikasi dan kerja sama mengantar tim make-up dengan aman & tepat waktu! ✨`,
  ];

  return lines.filter((l) => l !== null).join('\n');
}

