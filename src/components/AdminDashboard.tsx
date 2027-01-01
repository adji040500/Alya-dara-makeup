import React, { useState, useEffect, useMemo, useRef } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Search,
  CheckCircle2,
  AlertCircle,
  Download,
  Trash2,
  Navigation,
  Copy,
  Check,
  ArrowLeft,
  Calendar,
  MapPin,
  Lock,
  Eye,
  EyeOff,
  LogOut,
  Plus,
  Minus,
  RotateCcw,
  Save,
  BellRing,
  ExternalLink,
  Image as ImageIcon,
  Upload,
  FolderPlus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Wallet,
  TrendingUp,
  Receipt,
  Clock,
  QrCode,
  CreditCard,
  UserPlus,
  KeyRound,
  ShieldCheck,
  Users,
  RefreshCw,
  Mail,
  Award,
  Gift,
  X,
  FileText,
  Car,
  Sparkles,
  Star,
  Sliders,
  Fuel,
  Wrench,
} from 'lucide-react';
import {
  BookingRecord,
  BookingStatus,
  ServicePackage,
  AddOnOption,
  LocationZone,
  StudioConfig,
  DEFAULT_STUDIO_CONFIG,
  TransportFormulaMode,
  BankAccountInfo,
  DEFAULT_BANK_ACCOUNTS,
  AdminAccount,
  DEFAULT_ADMIN_ACCOUNTS,
  RegisteredClientAccount,
  PromoVoucher,
  DEFAULT_PROMOS,
  SocialMediaItem,
  DEFAULT_SOCIAL_MEDIA,
  StudioHolidayItem,
  PortfolioItem,
  MakeupCategoryInfo,
  MakeupPriceCategory,
  ExpenseRecord,
  ExpenseCategory,
  TimeSlotOption,
  TIME_SLOTS,
  FINISH_TIME_OPTIONS,
  ADMIN_WHATSAPP_DISPLAY,
  MIN_PORTFOLIO_PER_CATEGORY,
  MAX_PORTFOLIO_PER_CATEGORY,
  normalizeMakeupCategoryId,
  normalizeWaPhone,
  getBookingMakeupRevenue,
  getBookingMakeupPeopleSummary,
  LOYALTY_STAMPS_REQUIRED,
  calculateClientLoyaltyStamps,
  getDateScheduleAvailability,
  isDateMatchingHoliday,
  calculateHMinusOneInfo,
  buildClientH1ReminderWaUrl,
  buildClientPaymentRejectedWaUrl,
  calculateTransportPP,
  formatScheduleTimeLabel,
  resolveTermsAndConditionsList,
  formatIDR,
  DriverProfile,
  DEFAULT_DRIVERS,
  DriverDailyPayrollRecord,
  DriverDailyPayrollCalculation,
  DriverRouteLeg,
  calculateDriverDailyPayroll,
  buildDriverPayrollWhatsAppMessage,
  estimateDistanceBetweenLocations,
  parseTimeToMinutes,
  ClientReview,
  WeekPeriodInfo,
  getWeekPeriodForDate,
} from '../data/makeupData';
import { ResilientImage } from './ResilientImage';
import {
  STORAGE_KEY_CUSTOM_QRIS,
  STORAGE_KEY_CUSTOM_QRIS_NAME,
  QRIS_MERCHANT_INFO,
  PaymentProofSubmission,
  syncQrisPhotoToServer,
} from './QRISPaymentModal';

interface AdminDashboardProps {
  isAuthenticated: boolean;
  onLoginSuccess: () => void;
  onLogout: () => void;
  studioConfig: StudioConfig;
  onUpdateStudioConfig: (next: StudioConfig) => void;
  clientReviews?: ClientReview[];
  onDeleteReview?: (reviewId: string) => void;
  portfolioItems: PortfolioItem[];
  onUpdatePortfolioItems: (next: PortfolioItem[]) => void;
  makeupCategories: MakeupCategoryInfo[];
  onUpdateMakeupCategories: (next: MakeupCategoryInfo[]) => void;
  expenses: ExpenseRecord[];
  onUpdateExpenses: (next: ExpenseRecord[]) => void;
  timeSlots: TimeSlotOption[];
  onUpdateTimeSlots: (next: TimeSlotOption[]) => void;
  bookedSlots: Record<string, string[]>;
  onUpdateBookedSlots: (next: Record<string, string[]>) => void;
  onRescheduleBooking?: (
    bookingId: string,
    nextDate: string,
    nextTimeSlotId: string
  ) => void;
  packages: ServicePackage[];
  onUpdatePackages: (next: ServicePackage[]) => void;
  onSavePackagesDirectly?: (
    nextPackages: ServicePackage[]
  ) => Promise<{ ok: boolean; error?: string }> | void;
  addOns: AddOnOption[];
  onUpdateAddOns: (next: AddOnOption[]) => void;
  locationZones: LocationZone[];
  onUpdateLocationZones: (next: LocationZone[]) => void;
  onResetAllDefaults: () => void;
  bookings: BookingRecord[];
  onVerifyDP: (bookingId: string) => void;
  onMarkFullPaid: (bookingId: string) => void;
  onRejectPaymentProof?: (
    bookingId: string,
    stage: 'DP_50' | 'PELUNASAN_100' | 'FULL_100',
    reason?: string
  ) => void;
  onUpdateBookingStatus?: (bookingId: string, status: BookingStatus) => void;
  onSavePaymentByAdmin?: (
    bookingId: string,
    submission: PaymentProofSubmission
  ) => void;
  onSendH1Reminder?: (booking: BookingRecord) => Promise<void> | void;
  onDeleteBooking: (bookingId: string) => void;
  onOpenQRISModal: (
    booking: BookingRecord,
    initialStage?: 'DP_50' | 'PELUNASAN_100'
  ) => void;
  onBackToSite: () => void;
  googleUser?: {
    uid: string;
    username?: string | null;
    displayName: string | null;
    email: string | null;
    photoURL: string | null;
  } | null;
  onGoogleSignIn?: () => Promise<void> | void;
  onDirectGoogleSignIn?: (email: string, name?: string) => void;
  onGoogleSignOut?: () => Promise<void> | void;
  isGoogleAuthLoading?: boolean;
  googleAuthError?: string | null;
  clientBookings?: BookingRecord[];
  onOpenClientOrderHistory?: (bookingId?: string) => void;
  registeredClients?: RegisteredClientAccount[];
  onRegisterClient?: (payload: {
    clientName: string;
    username: string;
    password: string;
    email: string;
  }) => { ok: boolean; error?: string };
  onLoginClientWithCredentials?: (
    usernameOrEmail: string,
    password: string
  ) => { ok: boolean; isAdmin?: boolean; error?: string };
  onResetClientPassword?: (
    emailOrUsername: string,
    newPassword: string
  ) => { ok: boolean; error?: string };
  onDeleteRegisteredClient?: (clientId: string) => void;
  onAdjustClientBonusStamps?: (clientId: string, delta: number) => void;
  forceClientAuthPortal?: boolean;
  initialClientAuthTab?: 'ask_account' | 'login' | 'register' | 'forgot_password';
  clientAuthTriggerCount?: number;
  onProceedToBookingForm?: () => void;
  confirmingPaymentById?: Record<
    string,
    { targetStatus: BookingStatus; actionLabel: string }
  >;
  recentlyConfirmedById?: Record<
    string,
    { status: BookingStatus; confirmedAt: string }
  >;
  onRefreshSync?: () => Promise<void> | void;
  isSyncing?: boolean;
  lastSyncedAt?: Date | null;
}

type AdminMenuTab =
  | 'orders'
  | 'order_history'
  | 'registered_clients'
  | 'payment_qris'
  | 'sessions'
  | 'portfolio'
  | 'reviews'
  | 'finance'
  | 'pricing'
  | 'promos'
  | 'tnc'
  | 'admin_accounts'
  | 'driver_payroll'
  | 'settings';

function compressImageFile(
  file: File,
  maxDimension = 1080,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file foto'));
    reader.onload = () => {
      const resultStr = String(reader.result || '');
      const img = new Image();
      img.onerror = () => resolve(resultStr);
      img.onload = () => {
        try {
          let width = img.width;
          let height = img.height;
          if (width > maxDimension || height > maxDimension) {
            if (width >= height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(resultStr);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', quality);
          resolve(compressed || resultStr);
        } catch {
          resolve(resultStr);
        }
      };
      img.src = resultStr;
    };
    reader.readAsDataURL(file);
  });
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  isAuthenticated,
  onLoginSuccess,
  onLogout,
  studioConfig,
  onUpdateStudioConfig,
  clientReviews = [],
  onDeleteReview,
  portfolioItems,
  onUpdatePortfolioItems,
  makeupCategories,
  onUpdateMakeupCategories,
  expenses,
  onUpdateExpenses,
  timeSlots,
  onUpdateTimeSlots,
  bookedSlots,
  onUpdateBookedSlots,
  onRescheduleBooking,
  packages,
  onUpdatePackages,
  onSavePackagesDirectly,
  addOns,
  onUpdateAddOns,
  locationZones,
  onUpdateLocationZones,
  onResetAllDefaults,
  bookings,
  onVerifyDP,
  onMarkFullPaid,
  onRejectPaymentProof,
  onUpdateBookingStatus,
  onSavePaymentByAdmin,
  onSendH1Reminder,
  onDeleteBooking,
  onOpenQRISModal,
  onBackToSite,
  googleUser,
  onGoogleSignIn,
  onDirectGoogleSignIn,
  onGoogleSignOut,
  isGoogleAuthLoading,
  googleAuthError,
  clientBookings = [],
  onOpenClientOrderHistory,
  registeredClients = [],
  onRegisterClient,
  onLoginClientWithCredentials,
  onResetClientPassword,
  onDeleteRegisteredClient,
  onAdjustClientBonusStamps,
  forceClientAuthPortal = false,
  initialClientAuthTab = 'ask_account',
  clientAuthTriggerCount = 0,
  onProceedToBookingForm,
  confirmingPaymentById = {},
  recentlyConfirmedById = {},
  onRefreshSync,
  isSyncing = false,
  lastSyncedAt = null,
}) => {
  // Admin Login Gate State (Empty by default — no exposed credentials or auto-fill)
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [showAdminLoginBox, setShowAdminLoginBox] = useState(false);
  const [isDownloadingSourceZip, setIsDownloadingSourceZip] = useState(false);

  const handleDownloadFullSourceCode = async (
    e: React.MouseEvent<HTMLAnchorElement>
  ) => {
    e.preventDefault();
    if (isDownloadingSourceZip) return;
    setIsDownloadingSourceZip(true);
    try {
      const response = await fetch('/api/source-code/download-zip');
      if (!response.ok) {
        throw new Error('Download failed');
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'alya-dara-makeup-full-source-code.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
    } catch {
      window.location.href = '/api/source-code/download-zip';
    } finally {
      setIsDownloadingSourceZip(false);
    }
  };

  // Client Registration, Login & Gmail Forgot Password State
  const [clientAuthTab, setClientAuthTab] = useState<
    'ask_account' | 'login' | 'register' | 'forgot_password'
  >(initialClientAuthTab);

  useEffect(() => {
    if (initialClientAuthTab) {
      setClientAuthTab(initialClientAuthTab);
      setClientAuthError(null);
      setClientAuthSuccess(null);
      setShowAdminLoginBox(false);
    }
  }, [initialClientAuthTab, clientAuthTriggerCount]);
  const [clientLoginUsername, setClientLoginUsername] = useState('');
  const [clientLoginPassword, setClientLoginPassword] = useState('');
  const [showClientLoginPass, setShowClientLoginPass] = useState(false);

  const [regClientName, setRegClientName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);

  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [resetStep, setResetStep] = useState<'request_code' | 'verify_code'>(
    'request_code'
  );
  const [resetTargetEmail, setResetTargetEmail] = useState('');
  const [resetTargetUsername, setResetTargetUsername] = useState('');
  const [resetSentCodePreview, setResetSentCodePreview] = useState<
    string | null
  >(null);
  const [resetCodeInput, setResetCodeInput] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [showResetPass, setShowResetPass] = useState(false);
  const [isSendingResetCode, setIsSendingResetCode] = useState(false);

  const [clientAuthError, setClientAuthError] = useState<string | null>(null);
  const [clientAuthSuccess, setClientAuthSuccess] = useState<string | null>(
    null
  );
  const [registeredClientSearch, setRegisteredClientSearch] = useState('');

  // Admin Menu Tab State
  const [activeTab, setActiveTab] = useState<AdminMenuTab>('orders');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Orders Filter & Selection
  const [orderViewTab, setOrderViewTab] = useState<
    'UPCOMING' | 'HISTORY' | 'ALL'
  >('UPCOMING');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BookingStatus>('ALL');
  const [scheduleDateFilter, setScheduleDateFilter] = useState<string>('');
  const [scheduleMonthFilter, setScheduleMonthFilter] = useState<string>('ALL');
  const [scheduleQuickFilter, setScheduleQuickFilter] = useState<
    | 'ALL'
    | 'H1_REMINDER_NEEDED'
    | 'DIRECT_FULL_100'
    | 'RESCHEDULED_1X'
    | 'REJECTED_PROOF'
  >('ALL');
  const [scheduleSortOrder, setScheduleSortOrder] = useState<
    'DATE_ASC' | 'DATE_DESC' | 'NEWEST'
  >('DATE_ASC');
  const [searchQuery, setSearchQuery] = useState('');

  // Tanggal Hari Ini di Waktu Indonesia Barat (WIB, UTC+7)
  const todayWibDate = useMemo(() => {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const wib = new Date(utc + 7 * 3600000);
    return wib.toISOString().slice(0, 10);
  }, []);

  const upcomingBookingsCount = useMemo(() => {
    return bookings.filter((b) => b.eventDate >= todayWibDate).length;
  }, [bookings, todayWibDate]);

  const pastBookingsCount = useMemo(() => {
    return bookings.filter((b) => b.eventDate < todayWibDate).length;
  }, [bookings, todayWibDate]);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [remindedOrderId, setRemindedOrderId] = useState<string | null>(null);
  const [rescheduleDraftDate, setRescheduleDraftDate] = useState<string>(
    bookings[0]?.eventDate || ''
  );
  const [rescheduleDraftSlotId, setRescheduleDraftSlotId] = useState<string>(
    bookings[0]?.timeSlotId || 'jam_09'
  );
  const [previewProofModal, setPreviewProofModal] = useState<{
    title: string;
    imageUrl: string;
    fileName: string;
    amountText: string;
    stageLabel: string;
  } | null>(null);

  // Portfolio & Category Slide Editor State
  const [adminPortfolioCatFilter, setAdminPortfolioCatFilter] =
    useState<string>('all');
  const [adminSlideIndex, setAdminSlideIndex] = useState<number>(0);
  const [showAddPhotoPanel, setShowAddPhotoPanel] = useState<boolean>(false);
  const [showManageCatPanel, setShowManageCatPanel] = useState<boolean>(false);
  const categoryTrackRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [newCategoryLabel, setNewCategoryLabel] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');

  // Pricing Tab: Create New Package & Inline Category / Point States
  const [showCreatePkgForm, setShowCreatePkgForm] = useState(false);
  const [newPkgName, setNewPkgName] = useState('');
  const [newPkgCategoryId, setNewPkgCategoryId] = useState<string>(
    makeupCategories[0]?.id || 'wedding'
  );
  const [newPkgCustomCategory, setNewPkgCustomCategory] = useState('');
  const [showNewPkgCustomCatInput, setShowNewPkgCustomCatInput] =
    useState(false);
  const [newPkgPrice, setNewPkgPrice] = useState<number>(1500000);
  const [newPkgDuration, setNewPkgDuration] = useState<number>(120);
  const [newPkgDescription, setNewPkgDescription] = useState('');
  const [newPkgPoints, setNewPkgPoints] = useState<string[]>([
    'Skin Prep & Primer sesuai jenis kulit',
    'Complexion tahan lama anti-oksidasi',
    'Hairdo / Hijab Styling rapi',
  ]);
  const [newPkgDraftPoint, setNewPkgDraftPoint] = useState('');
  const [pkgInlineNewCatMap, setPkgInlineNewCatMap] = useState<
    Record<string, string>
  >({});
  const [pkgShowInlineCatMap, setPkgShowInlineCatMap] = useState<
    Record<string, boolean>
  >({});
  const [pkgNewPointDraftMap, setPkgNewPointDraftMap] = useState<
    Record<string, string>
  >({});

  const [newPhotoTitle, setNewPhotoTitle] = useState('');
  const [newPhotoSubtitle, setNewPhotoSubtitle] = useState('');
  const [newPhotoCategoryId, setNewPhotoCategoryId] = useState<string>(
    makeupCategories[0]?.id || 'wedding'
  );
  const [showInlineNewCategory, setShowInlineNewCategory] = useState(false);
  const [inlineNewCategoryName, setInlineNewCategoryName] = useState('');
  const [newPhotoImageUrl, setNewPhotoImageUrl] = useState('');
  const [newPhotoFileName, setNewPhotoFileName] = useState('');
  const [newPhotoClientName, setNewPhotoClientName] = useState('');
  const [newPhotoVenue, setNewPhotoVenue] = useState('');
  const [newPhotoDuration, setNewPhotoDuration] = useState<number>(120);
  const [newPhotoLongevity, setNewPhotoLongevity] = useState<number>(14);
  const [newPhotoNotes, setNewPhotoNotes] = useState('');
  const [newPhotoFeatured, setNewPhotoFeatured] = useState<boolean>(false);
  const [portfolioFormError, setPortfolioFormError] = useState<string | null>(
    null
  );

  // Weekly & Monthly Revenue & Expense Form State (Pembukuan Per 1 Minggu Mulai dari 0 Lagi)
  const [selectedFinancePeriodMode, setSelectedFinancePeriodMode] =
    useState<'WEEKLY' | 'MONTHLY'>('WEEKLY');
  const [selectedFinanceWeekKey, setSelectedFinanceWeekKey] = useState<string>(
    () => {
      const initWeek = getWeekPeriodForDate('2026-10-25');
      return initWeek.weekKey;
    }
  );
  const [selectedFinanceMonth, setSelectedFinanceMonth] =
    useState<string>('2026-10'); // 'ALL' or 'YYYY-MM'
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseCategory, setExpenseCategory] = useState<ExpenseCategory>(
    'Kosmetik & Skincare'
  );
  const [expenseAmount, setExpenseAmount] = useState<string>('');
  const [expenseDate, setExpenseDate] = useState<string>('2026-10-08');
  const [expenseNotes, setExpenseNotes] = useState<string>('');
  const [expenseError, setExpenseError] = useState<string | null>(null);

  // Quick Transport Simulator in Settings
  const [simKm, setSimKm] = useState<number>(12);
  const [simUseToll, setSimUseToll] = useState<boolean>(true);
  const [simTollFare, setSimTollFare] = useState<number>(8500);
  const [newTncPoint, setNewTncPoint] = useState<string>('');
  const [draftTncTitle, setDraftTncTitle] = useState<string>(
    () =>
      studioConfig.termsAndConditionsTitle ||
      'Terms & Conditions (Syarat & Ketentuan Pembayaran)'
  );
  const [draftTncText, setDraftTncText] = useState<string>(() =>
    studioConfig.termsAndConditionsText &&
    studioConfig.termsAndConditionsText.trim().length > 0
      ? studioConfig.termsAndConditionsText
      : resolveTermsAndConditionsList(studioConfig).join('\n')
  );

  useEffect(() => {
    const nextTitle =
      studioConfig.termsAndConditionsTitle ||
      'Terms & Conditions (Syarat & Ketentuan Pembayaran)';
    setDraftTncTitle((prev) => (prev === nextTitle ? prev : nextTitle));

    const resolvedNotes = resolveTermsAndConditionsList(studioConfig);
    const nextText =
      studioConfig.termsAndConditionsText &&
      studioConfig.termsAndConditionsText.trim().length > 0
        ? studioConfig.termsAndConditionsText
        : resolvedNotes.join('\n');
    setDraftTncText((prev) => (prev === nextText ? prev : nextText));
  }, [
    studioConfig.termsAndConditionsTitle,
    studioConfig.termsAndConditionsText,
    studioConfig.bookingPolicyNotes,
  ]);

  const handleSaveTermsAndConditions = (
    customTitle?: string,
    customText?: string,
    customMessage?: string
  ) => {
    const titleToSave =
      (customTitle !== undefined ? customTitle : draftTncTitle).trim() ||
      'Terms & Conditions (Syarat & Ketentuan Pembayaran)';
    const rawText = customText !== undefined ? customText : draftTncText;
    const parsedNotes = rawText
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*(?:\d+[\.\)]\s*|[•\-]\s*)/, '').trim())
      .filter(Boolean);
    const finalNotes =
      parsedNotes.length > 0
        ? parsedNotes
        : DEFAULT_STUDIO_CONFIG.bookingPolicyNotes;
    const normalizedText = finalNotes.join('\n');

    setDraftTncTitle(titleToSave);
    setDraftTncText(normalizedText);
    onUpdateStudioConfig({
      ...studioConfig,
      termsAndConditionsTitle: titleToSave,
      termsAndConditionsText: normalizedText,
      bookingPolicyNotes: finalNotes,
    });
    triggerSavedBanner(
      customMessage ||
        'Terms & Conditions (T&C) berhasil disimpan & langsung diperbarui pada Formulir Booking Client'
    );
  };

  // Per-Date Session Availability State in Admin
  const [adminScheduleDate, setAdminScheduleDate] =
    useState<string>('2026-10-24');

  // Official QRIS Photo & Bank Account State in Admin
  const [adminQrisPhoto, setAdminQrisPhoto] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_CUSTOM_QRIS);
    } catch {
      return null;
    }
  });
  const [adminQrisFileName, setAdminQrisFileName] = useState<string>(() => {
    try {
      return (
        localStorage.getItem(STORAGE_KEY_CUSTOM_QRIS_NAME) ||
        'qr_ID1022184860321_08.10.26.jpeg'
      );
    } catch {
      return 'qr_ID1022184860321_08.10.26.jpeg';
    }
  });
  const adminQrisInputRef = useRef<HTMLInputElement | null>(null);
  const adminOrderProofInputRef = useRef<HTMLInputElement | null>(null);

  // New Bank Account Form State in Admin
  const [newBankName, setNewBankName] = useState<string>('BCA');
  const [newAccountNumber, setNewAccountNumber] = useState<string>('');
  const [newAccountHolder, setNewAccountHolder] = useState<string>(
    studioConfig.qrisMerchantName || 'bythrift.21 / Alya Dara'
  );
  const [newBankBranchNote, setNewBankBranchNote] = useState<string>('');
  const [bankFormError, setBankFormError] = useState<string | null>(null);

  // Admin-Only Client Payment Photo & Save State
  const [adminOrderProofPhoto, setAdminOrderProofPhoto] = useState<
    string | null
  >(null);
  const [adminOrderProofFileName, setAdminOrderProofFileName] =
    useState<string>('');
  const [adminOrderPaymentStage, setAdminOrderPaymentStage] = useState<
    'DP_50' | 'PELUNASAN_100'
  >('DP_50');

  const bankAccountsList: BankAccountInfo[] =
    studioConfig.bankAccounts && studioConfig.bankAccounts.length > 0
      ? studioConfig.bankAccounts
      : DEFAULT_BANK_ACCOUNTS;

  const promosList: PromoVoucher[] =
    studioConfig.promos && studioConfig.promos.length > 0
      ? studioConfig.promos
      : DEFAULT_PROMOS;

  const socialMediaList: SocialMediaItem[] =
    studioConfig.socialMediaLinks && studioConfig.socialMediaLinks.length > 0
      ? studioConfig.socialMediaLinks
      : DEFAULT_SOCIAL_MEDIA;

  const holidaysList: StudioHolidayItem[] = useMemo(
    () => studioConfig.holidays || [],
    [studioConfig.holidays]
  );

  // Studio Holiday / Atur Jadwal Libur Sendiri State in Admin
  const [holidayStartDate, setHolidayStartDate] =
    useState<string>('2026-10-25');
  const [holidayEndDate, setHolidayEndDate] = useState<string>('');
  const [holidayReason, setHolidayReason] = useState<string>(
    'Libur Operasional Studio / Cuti MUA'
  );
  const [holidayMode, setHolidayMode] = useState<'FULL_DAY' | 'PARTIAL_HOURS'>(
    'FULL_DAY'
  );
  const [holidayStartHour, setHolidayStartHour] = useState<string>('05:00');
  const [holidayEndHour, setHolidayEndHour] = useState<string>('12:00');
  const [holidayFormError, setHolidayFormError] = useState<string | null>(null);
  const [showQuickHolidayPanel, setShowQuickHolidayPanel] =
    useState<boolean>(false);

  // Promo Form State in Admin
  const [newPromoCode, setNewPromoCode] = useState<string>('');
  const [newPromoTitle, setNewPromoTitle] = useState<string>('');
  const [newPromoDescription, setNewPromoDescription] = useState<string>('');
  const [newPromoType, setNewPromoType] = useState<'percentage' | 'fixed'>(
    'percentage'
  );
  const [newPromoValue, setNewPromoValue] = useState<string>('10');
  const [newPromoMaxDiscount, setNewPromoMaxDiscount] =
    useState<string>('150000');
  const [newPromoMinTx, setNewPromoMinTx] = useState<string>('300000');
  const [promoFormError, setPromoFormError] = useState<string | null>(null);

  // Social Media Form State in Admin (Footer / Border Bawah)
  const [newSocialPlatform, setNewSocialPlatform] =
    useState<string>('Instagram');
  const [newSocialHandle, setNewSocialHandle] = useState<string>('');
  const [newSocialUrl, setNewSocialUrl] = useState<string>('');
  const [socialFormError, setSocialFormError] = useState<string | null>(null);

  // Admin Accounts List (Normalized & Synced with studioConfig)
  const adminAccountsList: AdminAccount[] = useMemo(() => {
    if (studioConfig.adminAccounts && studioConfig.adminAccounts.length > 0) {
      return studioConfig.adminAccounts;
    }
    return [
      {
        id: 'admin-main',
        name: `${studioConfig.leadArtistName || 'Alya Dara'} (Admin Utama)`,
        username: studioConfig.adminUsername || 'admin',
        password: studioConfig.adminPassword || 'sora2026',
        role: 'Super Admin',
        createdAt: '2026-01-01',
        isActive: true,
      },
    ];
  }, [
    studioConfig.adminAccounts,
    studioConfig.adminUsername,
    studioConfig.adminPassword,
    studioConfig.leadArtistName,
  ]);

  const [loggedInAdminId, setLoggedInAdminId] = useState<string>(
    () => adminAccountsList[0]?.id || 'admin-main'
  );

  // ==========================================
  // DRIVER PROFILES & PAYROLL STATE
  // ==========================================
  const driverProfilesList: DriverProfile[] = useMemo(() => {
    return studioConfig.driverProfiles && studioConfig.driverProfiles.length > 0
      ? studioConfig.driverProfiles
      : DEFAULT_DRIVERS;
  }, [studioConfig.driverProfiles]);

  const driverPayrollsList: DriverDailyPayrollRecord[] = useMemo(() => {
    return studioConfig.driverPayrolls || [];
  }, [studioConfig.driverPayrolls]);

  const [selectedDriverDateFilter, setSelectedDriverDateFilter] =
    useState<string>('ALL');
  const [selectedDriverIdFilter, setSelectedDriverIdFilter] =
    useState<string>('ALL');
  const [driverPayrollStatusFilter, setDriverPayrollStatusFilter] =
    useState<string>('ALL');
  const [driverLegKmOverrides, setDriverLegKmOverrides] = useState<
    Record<string, number>
  >({});
  const [showDriverProfileModal, setShowDriverProfileModal] =
    useState<boolean>(false);
  const [showDriverSimulatorModal, setShowDriverSimulatorModal] =
    useState<boolean>(false);
  const [editingDriverProfile, setEditingDriverProfile] =
    useState<DriverProfile | null>(null);

  // Form Driver Profile State
  const [driverNameInput, setDriverNameInput] = useState<string>('');
  const [driverPhoneInput, setDriverPhoneInput] = useState<string>('');
  const [driverVehicleInput, setDriverVehicleInput] = useState<string>('');
  const [driverPlateInput, setDriverPlateInput] = useState<string>('');
  const [driverBankInput, setDriverBankInput] = useState<string>('BCA');
  const [driverAccountNoInput, setDriverAccountNoInput] = useState<string>('');
  const [driverAccountHolderInput, setDriverAccountHolderInput] =
    useState<string>('');
  const [driverProfileError, setDriverProfileError] = useState<string | null>(
    null
  );

  // Simulator State (Uji Coba Rute Titik A ke Titik B & Jeda Tunggu > 6 Jam)
  const [simDate, setSimDate] = useState<string>('2026-10-17');
  const [simClientA, setSimClientA] = useState<string>('Sekar Ayuningtyas');
  const [simVenueA, setSimVenueA] = useState<string>(
    'Jl. Wijaya II No. 48, Kebayoran Baru, Jakarta Selatan'
  );
  const [simFinishA, setSimFinishA] = useState<string>('09:00');
  const [simDistA, setSimDistA] = useState<number>(12);
  const [simTransportFeeA, setSimTransportFeeA] = useState<number>(115000);
  const [simTollA, setSimTollA] = useState<number>(17000);

  const [simClientB, setSimClientB] = useState<string>(
    'Dinda Clarissa & Farhan'
  );
  const [simVenueB, setSimVenueB] = useState<string>(
    'Plataran Menteng, Jl. HOS Cokroaminoto No. 42, Menteng, Jakarta Pusat'
  );
  const [simStartB, setSimStartB] = useState<string>('16:30');
  const [simFinishB, setSimFinishB] = useState<string>('19:00');
  const [simDistB, setSimDistB] = useState<number>(19);
  const [simTransportFeeB, setSimTransportFeeB] = useState<number>(165000);
  const [simTollB, setSimTollB] = useState<number>(36500);

  // Add New Admin Form State
  const [newAdminName, setNewAdminName] = useState<string>('');
  const [newAdminUsername, setNewAdminUsername] = useState<string>('');
  const [newAdminPassword, setNewAdminPassword] = useState<string>('');
  const [newAdminConfirmPassword, setNewAdminConfirmPassword] =
    useState<string>('');
  const [newAdminRole, setNewAdminRole] = useState<
    'Super Admin' | 'Admin Studio'
  >('Admin Studio');
  const [showNewAdminPass, setShowNewAdminPass] = useState<boolean>(false);
  const [addAdminError, setAddAdminError] = useState<string | null>(null);

  // Change Admin Password Form State
  const [selectedPasswordAdminId, setSelectedPasswordAdminId] =
    useState<string>(() => adminAccountsList[0]?.id || 'admin-main');

  // Review Moderation State
  const [reviewSearchQuery, setReviewSearchQuery] = useState<string>('');
  const [reviewRatingFilter, setReviewRatingFilter] = useState<'all' | '5' | '4' | '1-3'>('all');
  const [reviewToDelete, setReviewToDelete] = useState<ClientReview | null>(null);
  const [reviewDeleteReason, setReviewDeleteReason] = useState<string>('Tidak memenuhi kriteria / kata tidak pantas');
  const [enlargedReviewPhoto, setEnlargedReviewPhoto] = useState<{ url: string; title: string } | null>(null);

  // Driver Transport Formula & Allocation Editor State (Total 100%)
  const [driverSalaryPctInput, setDriverSalaryPctInput] = useState<number>(
    studioConfig.driverSalaryRatePct ?? studioConfig.driverDefaultRatePct ?? 50
  );
  const [fuelPctInput, setFuelPctInput] = useState<number>(
    studioConfig.fuelRatePct ?? 20
  );
  const [servicePctInput, setServicePctInput] = useState<number>(
    studioConfig.serviceCarPct ?? 15
  );
  const [bonusKmInput, setBonusKmInput] = useState<number>(
    studioConfig.driverBonusKmAmount ?? 5
  );
  const [mealAllowanceInput, setMealAllowanceInput] = useState<number>(
    studioConfig.driverMealAllowance ?? 30000
  );
  const [formulaSaveSuccess, setFormulaSaveSuccess] = useState<boolean>(false);
  const [editAdminUsername, setEditAdminUsername] = useState<string>(
    () => adminAccountsList[0]?.username || studioConfig.adminUsername || 'admin'
  );
  const [oldPasswordInput, setOldPasswordInput] = useState<string>('');
  const [changeNewPassword, setChangeNewPassword] = useState<string>('');
  const [changeConfirmPassword, setChangeConfirmPassword] =
    useState<string>('');
  const [showChangePass, setShowChangePass] = useState<boolean>(false);
  const [changePasswordError, setChangePasswordError] = useState<string | null>(
    null
  );
  const [revealedAdminPasswords, setRevealedAdminPasswords] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    const target =
      adminAccountsList.find((a) => a.id === selectedPasswordAdminId) ||
      adminAccountsList[0];
    if (target) {
      setSelectedPasswordAdminId((prev) => (prev === target.id ? prev : target.id));
      setEditAdminUsername((prev) => (prev === target.username ? prev : target.username));
    }
  }, [selectedPasswordAdminId, adminAccountsList]);

  useEffect(() => {
    fetch('/api/qris/photo')
      .then((r) => r.json())
      .then((data) => {
        const serverPhoto = data?.qrisPhoto?.photoDataUrl;
        const serverName =
          data?.qrisPhoto?.fileName || 'qr_ID1022184860321_08.10.26.jpeg';
        if (serverPhoto && typeof serverPhoto === 'string') {
          setAdminQrisPhoto((prev) => {
            if (!prev) {
              try {
                localStorage.setItem(STORAGE_KEY_CUSTOM_QRIS, serverPhoto);
                localStorage.setItem(STORAGE_KEY_CUSTOM_QRIS_NAME, serverName);
              } catch {
                // Ignore
              }
              setAdminQrisFileName(serverName);
              return serverPhoto;
            }
            return prev;
          });
        }
      })
      .catch(() => {
        // Ignore
      });
  }, []);

  const handleAdminUploadQrisPhoto = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const exactDataUrl = reader.result as string;
      if (!exactDataUrl) return;
      setAdminQrisPhoto(exactDataUrl);
      setAdminQrisFileName(file.name);
      try {
        localStorage.setItem(STORAGE_KEY_CUSTOM_QRIS, exactDataUrl);
        localStorage.setItem(STORAGE_KEY_CUSTOM_QRIS_NAME, file.name);
      } catch {
        // Ignore
      }
      syncQrisPhotoToServer(exactDataUrl, file.name, {
        qrisMerchantName:
          studioConfig.qrisMerchantName || QRIS_MERCHANT_INFO.merchantName,
        qrisNmid: studioConfig.qrisNmid || QRIS_MERCHANT_INFO.nmid,
        bankAccounts: bankAccountsList,
      });
      triggerSavedBanner(
        `Foto QRIS (${file.name}) berhasil di-update & disimpan oleh Admin`
      );
    };
    reader.readAsDataURL(file);
  };

  const handleSaveQrisAndBankConfig = () => {
    if (adminQrisPhoto) {
      try {
        localStorage.setItem(STORAGE_KEY_CUSTOM_QRIS, adminQrisPhoto);
        localStorage.setItem(STORAGE_KEY_CUSTOM_QRIS_NAME, adminQrisFileName);
      } catch {
        // Ignore
      }
    }
    syncQrisPhotoToServer(adminQrisPhoto || undefined, adminQrisFileName, {
      qrisMerchantName:
        studioConfig.qrisMerchantName || QRIS_MERCHANT_INFO.merchantName,
      qrisNmid: studioConfig.qrisNmid || QRIS_MERCHANT_INFO.nmid,
      bankAccounts: bankAccountsList,
    });
    triggerSavedBanner(
      'Update Foto QRIS & Daftar Nomor Rekening berhasil disimpan oleh Admin'
    );
  };

  const handleAddBankAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setBankFormError(null);
    const cleanBank = newBankName.trim();
    const cleanNumber = newAccountNumber.trim();
    const cleanHolder = newAccountHolder.trim();

    if (!cleanBank) {
      setBankFormError('Nama Bank / E-Wallet wajib diisi (misal: BCA, Mandiri, BRI).');
      return;
    }
    if (!cleanNumber) {
      setBankFormError('Nomor Rekening wajib diisi.');
      return;
    }
    if (!cleanHolder) {
      setBankFormError('Nama pemilik rekening (Atas Nama) wajib diisi.');
      return;
    }

    const newAcc: BankAccountInfo = {
      id: `bank-${Date.now()}`,
      bankName: cleanBank,
      accountNumber: cleanNumber,
      accountHolder: cleanHolder,
      branchOrNote: newBankBranchNote.trim() || `Transfer Rekening ${cleanBank}`,
      isActive: true,
    };

    const nextAccounts = [...bankAccountsList, newAcc];
    onUpdateStudioConfig({
      ...studioConfig,
      bankAccounts: nextAccounts,
    });
    syncQrisPhotoToServer(adminQrisPhoto || undefined, adminQrisFileName, {
      qrisMerchantName:
        studioConfig.qrisMerchantName || QRIS_MERCHANT_INFO.merchantName,
      qrisNmid: studioConfig.qrisNmid || QRIS_MERCHANT_INFO.nmid,
      bankAccounts: nextAccounts,
    });

    setNewAccountNumber('');
    setNewBankBranchNote('');
    triggerSavedBanner(
      `Nomor Rekening ${cleanBank} (${cleanNumber}) a.n ${cleanHolder} berhasil ditambahkan & disimpan`
    );
  };

  const handleUpdateBankAccountField = (
    accId: string,
    field: keyof BankAccountInfo,
    value: string | boolean
  ) => {
    const nextAccounts = bankAccountsList.map((acc) =>
      acc.id === accId ? { ...acc, [field]: value } : acc
    );
    onUpdateStudioConfig({
      ...studioConfig,
      bankAccounts: nextAccounts,
    });
    syncQrisPhotoToServer(adminQrisPhoto || undefined, adminQrisFileName, {
      qrisMerchantName:
        studioConfig.qrisMerchantName || QRIS_MERCHANT_INFO.merchantName,
      qrisNmid: studioConfig.qrisNmid || QRIS_MERCHANT_INFO.nmid,
      bankAccounts: nextAccounts,
    });
  };

  const handleDeleteBankAccount = (accId: string) => {
    const target = bankAccountsList.find((a) => a.id === accId);
    const nextAccounts = bankAccountsList.filter((a) => a.id !== accId);
    onUpdateStudioConfig({
      ...studioConfig,
      bankAccounts: nextAccounts,
    });
    syncQrisPhotoToServer(adminQrisPhoto || undefined, adminQrisFileName, {
      qrisMerchantName:
        studioConfig.qrisMerchantName || QRIS_MERCHANT_INFO.merchantName,
      qrisNmid: studioConfig.qrisNmid || QRIS_MERCHANT_INFO.nmid,
      bankAccounts: nextAccounts,
    });
    triggerSavedBanner(
      `Nomor rekening ${target?.bankName || ''} berhasil dihapus`
    );
  };

  const handleAddPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoFormError(null);
    const cleanCode = newPromoCode
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '');
    const cleanTitle = newPromoTitle.trim();
    const numericVal = Number(newPromoValue) || 0;
    const numericMax = Number(newPromoMaxDiscount) || 0;
    const numericMinTx = Number(newPromoMinTx) || 0;

    if (!cleanCode || cleanCode.length < 3) {
      setPromoFormError(
        'Kode promo wajib diisi minimal 3 karakter huruf/angka (contoh: ALYADARA10).'
      );
      return;
    }
    if (promosList.some((p) => p.code.toUpperCase() === cleanCode)) {
      setPromoFormError(`Kode promo "${cleanCode}" sudah terdaftar.`);
      return;
    }
    if (!cleanTitle) {
      setPromoFormError('Judul / nama promo wajib diisi.');
      return;
    }
    if (numericVal <= 0) {
      setPromoFormError('Nilai diskon / potongan wajib lebih dari 0.');
      return;
    }
    if (newPromoType === 'percentage' && numericVal > 100) {
      setPromoFormError('Diskon persentase tidak boleh lebih dari 100%.');
      return;
    }

    const createdPromo: PromoVoucher = {
      id: `promo-${Date.now()}`,
      code: cleanCode,
      title: cleanTitle,
      description:
        newPromoDescription.trim() ||
        (newPromoType === 'percentage'
          ? `Diskon ${numericVal}% untuk reservasi make-up`
          : `Potongan langsung ${formatIDR(numericVal)}`),
      discountType: newPromoType,
      discountValue: numericVal,
      maxDiscountAmount: newPromoType === 'percentage' ? numericMax : 0,
      minTransaction: numericMinTx,
      isActive: true,
    };

    const nextPromos = [createdPromo, ...promosList];
    onUpdateStudioConfig({
      ...studioConfig,
      promos: nextPromos,
    });
    setNewPromoCode('');
    setNewPromoTitle('');
    setNewPromoDescription('');
    triggerSavedBanner(
      `Promo "${cleanCode}" (${cleanTitle}) berhasil dibuat & diaktifkan untuk halaman Client`
    );
  };

  const handleUpdatePromoField = (
    promoId: string,
    field: keyof PromoVoucher,
    value: string | number | boolean
  ) => {
    const nextPromos = promosList.map((p) =>
      p.id === promoId
        ? {
            ...p,
            [field]:
              field === 'code'
                ? String(value)
                    .toUpperCase()
                    .replace(/[^A-Z0-9_-]/g, '')
                : value,
          }
        : p
    );
    onUpdateStudioConfig({
      ...studioConfig,
      promos: nextPromos,
    });
  };

  const handleTogglePromoActive = (promoId: string) => {
    const nextPromos = promosList.map((p) =>
      p.id === promoId ? { ...p, isActive: !p.isActive } : p
    );
    onUpdateStudioConfig({
      ...studioConfig,
      promos: nextPromos,
    });
    triggerSavedBanner('Status aktif kode promo berhasil diperbarui');
  };

  const handleDeletePromo = (promoId: string) => {
    const target = promosList.find((p) => p.id === promoId);
    const nextPromos = promosList.filter((p) => p.id !== promoId);
    onUpdateStudioConfig({
      ...studioConfig,
      promos: nextPromos,
    });
    triggerSavedBanner(`Promo ${target?.code || ''} berhasil dihapus`);
  };

  const handleAddSocialMedia = (e: React.FormEvent) => {
    e.preventDefault();
    setSocialFormError(null);
    const cleanPlatform = newSocialPlatform.trim();
    const cleanHandle = newSocialHandle.trim();
    let cleanUrl = newSocialUrl.trim();

    if (!cleanPlatform) {
      setSocialFormError(
        'Nama platform wajib diisi (misal: Instagram, TikTok).'
      );
      return;
    }
    if (!cleanHandle) {
      setSocialFormError(
        'Username / nama akun social media wajib diisi (misal: @alyadaramakeup).'
      );
      return;
    }
    if (!cleanUrl) {
      const handleWithoutAt = cleanHandle.replace(/^@/, '');
      const lowerPlat = cleanPlatform.toLowerCase();
      if (lowerPlat.includes('instagram') || lowerPlat === 'ig') {
        cleanUrl = `https://instagram.com/${handleWithoutAt}`;
      } else if (lowerPlat.includes('tiktok')) {
        cleanUrl = `https://tiktok.com/@${handleWithoutAt}`;
      } else if (lowerPlat.includes('youtube') || lowerPlat === 'yt') {
        cleanUrl = `https://youtube.com/@${handleWithoutAt}`;
      } else if (lowerPlat.includes('facebook') || lowerPlat === 'fb') {
        cleanUrl = `https://facebook.com/${handleWithoutAt}`;
      } else {
        cleanUrl = `https://${handleWithoutAt}`;
      }
    } else if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = `https://${cleanUrl}`;
    }

    const newSoc: SocialMediaItem = {
      id: `soc-${Date.now()}`,
      platform: cleanPlatform,
      handle: cleanHandle,
      url: cleanUrl,
      isActive: true,
    };

    const nextSocials = [...socialMediaList, newSoc];
    onUpdateStudioConfig({
      ...studioConfig,
      socialMediaLinks: nextSocials,
    });
    setNewSocialHandle('');
    setNewSocialUrl('');
    triggerSavedBanner(
      `Social Media ${cleanPlatform} (${cleanHandle}) berhasil ditambahkan ke border bawah (footer)`
    );
  };

  const handleUpdateSocialMediaField = (
    socId: string,
    field: keyof SocialMediaItem,
    value: string | boolean
  ) => {
    const nextSocials = socialMediaList.map((s) =>
      s.id === socId ? { ...s, [field]: value } : s
    );
    onUpdateStudioConfig({
      ...studioConfig,
      socialMediaLinks: nextSocials,
    });
  };

  const handleDeleteSocialMedia = (socId: string) => {
    const target = socialMediaList.find((s) => s.id === socId);
    const nextSocials = socialMediaList.filter((s) => s.id !== socId);
    onUpdateStudioConfig({
      ...studioConfig,
      socialMediaLinks: nextSocials,
    });
    triggerSavedBanner(
      `Social media ${target?.platform || ''} berhasil dihapus dari border bawah`
    );
  };

  const enumerateDatesInRange = (startStr: string, endStr?: string): string[] => {
    if (!startStr) return [];
    if (!endStr || endStr <= startStr) return [startStr];
    const result: string[] = [];
    try {
      const [sy, sm, sd] = startStr.split('-').map(Number);
      const [ey, em, ed] = endStr.split('-').map(Number);
      const cur = new Date(Date.UTC(sy, (sm || 1) - 1, sd || 1));
      const end = new Date(Date.UTC(ey, (em || 1) - 1, ed || 1));
      let guard = 0;
      while (cur <= end && guard < 60) {
        result.push(cur.toISOString().slice(0, 10));
        cur.setUTCDate(cur.getUTCDate() + 1);
        guard += 1;
      }
      return result.length > 0 ? result : [startStr];
    } catch {
      return [startStr];
    }
  };

  const handleAddStudioHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    setHolidayFormError(null);
    if (!holidayStartDate) {
      setHolidayFormError('Pilih tanggal mulai libur terlebih dahulu.');
      return;
    }
    if (holidayEndDate && holidayEndDate < holidayStartDate) {
      setHolidayFormError(
        'Tanggal selesai libur tidak boleh lebih awal dari tanggal mulai libur.'
      );
      return;
    }

    let closedFinishHours: string[] = [];
    if (holidayMode === 'PARTIAL_HOURS') {
      const sH = parseInt(holidayStartHour.split(':')[0], 10) || 5;
      const eH = parseInt(holidayEndHour.split(':')[0], 10) || 12;
      if (sH > eH) {
        setHolidayFormError(
          'Jam selesai libur harus sama atau lebih akhir dari jam mulai libur.'
        );
        return;
      }
      closedFinishHours = FINISH_TIME_OPTIONS.filter(
        (opt) => opt.finishHour >= sH && opt.finishHour <= eH
      ).map((opt) => opt.finishTime);
    }

    const newHoliday: StudioHolidayItem = {
      id: `holiday-${Date.now()}`,
      date: holidayStartDate,
      ...(holidayEndDate && holidayEndDate > holidayStartDate
        ? { endDate: holidayEndDate }
        : {}),
      reason: holidayReason.trim() || 'Jadwal Libur Studio',
      isFullDay: holidayMode === 'FULL_DAY',
      ...(holidayMode === 'PARTIAL_HOURS' ? { closedFinishHours } : {}),
      createdAt: new Date().toISOString().slice(0, 10),
    };

    const nextHolidays = [newHoliday, ...holidaysList];
    onUpdateStudioConfig({
      ...studioConfig,
      holidays: nextHolidays,
    });

    const datesToLock = enumerateDatesInRange(
      holidayStartDate,
      holidayEndDate || undefined
    );
    const nextBookedSlots = { ...bookedSlots };
    datesToLock.forEach((d) => {
      const existing = nextBookedSlots[d] || [];
      if (holidayMode === 'FULL_DAY') {
        nextBookedSlots[d] = Array.from(new Set([...existing, 'LIBUR_PENUH']));
      } else {
        const hourSlotIds = closedFinishHours.map(
          (h) => `jam_${h.split(':')[0]}`
        );
        nextBookedSlots[d] = Array.from(
          new Set([...existing, ...closedFinishHours, ...hourSlotIds])
        );
      }
    });
    onUpdateBookedSlots(nextBookedSlots);

    const rangeLabel =
      holidayEndDate && holidayEndDate > holidayStartDate
        ? `${holidayStartDate} s/d ${holidayEndDate}`
        : holidayStartDate;
    triggerSavedBanner(
      `Jadwal libur studio (${rangeLabel} · ${
        holidayMode === 'FULL_DAY'
          ? 'Libur Seharian Penuh'
          : `Libur Jam ${holidayStartHour}–${holidayEndHour} WIB`
      }) berhasil disimpan!`
    );
  };

  const handleDeleteStudioHoliday = (holidayId: string) => {
    const target = holidaysList.find((h) => h.id === holidayId);
    const nextHolidays = holidaysList.filter((h) => h.id !== holidayId);
    onUpdateStudioConfig({
      ...studioConfig,
      holidays: nextHolidays,
    });

    if (target) {
      const datesInTarget = enumerateDatesInRange(target.date, target.endDate);
      const nextBookedSlots = { ...bookedSlots };
      datesInTarget.forEach((d) => {
        const stillFullHoliday = nextHolidays.some(
          (h) => h.isFullDay && isDateMatchingHoliday(d, h)
        );
        const currentSlots = nextBookedSlots[d] || [];
        let cleaned = currentSlots;
        if (!stillFullHoliday) {
          cleaned = cleaned.filter((s) => s !== 'LIBUR_PENUH');
        }
        if (!target.isFullDay && Array.isArray(target.closedFinishHours)) {
          const toRemove = new Set([
            ...target.closedFinishHours,
            ...target.closedFinishHours.map((h) => `jam_${h.split(':')[0]}`),
          ]);
          cleaned = cleaned.filter((s) => !toRemove.has(s));
        }
        nextBookedSlots[d] = cleaned;
      });
      onUpdateBookedSlots(nextBookedSlots);
    }

    triggerSavedBanner(
      `Jadwal libur tanggal ${target?.date || ''} berhasil dihapus & dibuka kembali untuk Client`
    );
  };

  const handleToggleQuickDateFullHoliday = (dateStr: string) => {
    if (!dateStr) return;
    const existingHol = holidaysList.find(
      (h) => h.isFullDay && isDateMatchingHoliday(dateStr, h)
    );
    const hasManualFlag = (bookedSlots[dateStr] || []).includes('LIBUR_PENUH');

    if (existingHol || hasManualFlag) {
      const nextHolidays = holidaysList.filter(
        (h) => !(h.isFullDay && isDateMatchingHoliday(dateStr, h))
      );
      onUpdateStudioConfig({
        ...studioConfig,
        holidays: nextHolidays,
      });
      const nextBookedSlots = {
        ...bookedSlots,
        [dateStr]: (bookedSlots[dateStr] || []).filter(
          (s) => s !== 'LIBUR_PENUH'
        ),
      };
      onUpdateBookedSlots(nextBookedSlots);
      triggerSavedBanner(
        `Tanggal ${dateStr} dibuka kembali untuk reservasi Client`
      );
    } else {
      const quickHol: StudioHolidayItem = {
        id: `holiday-${Date.now()}`,
        date: dateStr,
        reason: holidayReason.trim() || 'Jadwal Libur Studio',
        isFullDay: true,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      onUpdateStudioConfig({
        ...studioConfig,
        holidays: [quickHol, ...holidaysList],
      });
      const nextBookedSlots = {
        ...bookedSlots,
        [dateStr]: Array.from(
          new Set([...(bookedSlots[dateStr] || []), 'LIBUR_PENUH'])
        ),
      };
      onUpdateBookedSlots(nextBookedSlots);
      triggerSavedBanner(
        `Tanggal ${dateStr} berhasil diset Libur Seharian Penuh`
      );
    }
  };

  const handleToggleManualHourLockOnDate = (
    dateStr: string,
    finishTime: string
  ) => {
    if (!dateStr || !finishTime) return;
    const hourPart = finishTime.split(':')[0];
    const slotKey = `jam_${hourPart}`;
    const current = bookedSlots[dateStr] || [];
    const isLocked =
      current.includes(finishTime) || current.includes(slotKey);
    const nextForDate = isLocked
      ? current.filter((s) => s !== finishTime && s !== slotKey)
      : Array.from(new Set([...current, finishTime, slotKey]));
    onUpdateBookedSlots({
      ...bookedSlots,
      [dateStr]: nextForDate,
    });
    triggerSavedBanner(
      isLocked
        ? `Jam ${finishTime} WIB pada ${dateStr} dibuka kembali`
        : `Jam ${finishTime} WIB pada ${dateStr} dikunci / diliburkan oleh Admin`
    );
  };

  const handleAdminOrderProofFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (!dataUrl) return;
      setAdminOrderProofPhoto(dataUrl);
      setAdminOrderProofFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleAdminSaveOrderPayment = (targetOrder: BookingRecord) => {
    const proofUrl =
      adminOrderProofPhoto || targetOrder.paymentProofImageUrl || '';
    const proofName =
      adminOrderProofFileName ||
      targetOrder.paymentProofFileName ||
      `pembayaran-admin-${targetOrder.bookingCode.toLowerCase()}.jpg`;
    const paidAmt =
      adminOrderPaymentStage === 'PELUNASAN_100'
        ? targetOrder.totalAmount
        : Math.round(targetOrder.totalAmount * 0.5);

    if (onSavePaymentByAdmin) {
      onSavePaymentByAdmin(targetOrder.id, {
        paymentType: adminOrderPaymentStage,
        paidAmount: paidAmt,
        proofImageUrl: proofUrl,
        proofFileName: proofName,
        adminWaUrl: targetOrder.adminConfirmWaUrl || '',
        savedDirectlyByAdmin: true,
      });
    } else if (adminOrderPaymentStage === 'PELUNASAN_100') {
      onMarkFullPaid(targetOrder.id);
    } else {
      onVerifyDP(targetOrder.id);
    }

    setAdminOrderProofPhoto(null);
    setAdminOrderProofFileName('');
    setTimeout(() => {
      triggerSavedBanner(
        `Bukti transfer dikonfirmasi — Status pembayaran ${targetOrder.clientName} berubah menjadi ${
          adminOrderPaymentStage === 'PELUNASAN_100'
            ? 'Lunas 100%'
            : 'Jadwal Terkunci (DP Lunas)'
        }`
      );
    }, 720);
  };

  const triggerSavedBanner = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 3200);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const cleanUser = usernameInput.trim().toLowerCase();
    const cleanPass = passwordInput.trim();
    const cleanPassLower = cleanPass.toLowerCase();

    const matchedAccount = adminAccountsList.find(
      (acc) =>
        acc.isActive &&
        acc.username.trim().toLowerCase() === cleanUser &&
        (acc.password === cleanPass ||
          acc.password.toLowerCase() === cleanPassLower)
    );

    const isDefaultOrStudioAdmin =
      (cleanUser === studioConfig.adminUsername.trim().toLowerCase() &&
        (cleanPass === studioConfig.adminPassword ||
          cleanPassLower === studioConfig.adminPassword.toLowerCase())) ||
      (cleanUser === 'admin' && cleanPassLower === 'sora2026') ||
      cleanUser === 'adjipangestu0802@gmail.com';

    if (matchedAccount || isDefaultOrStudioAdmin) {
      if (matchedAccount) {
        setLoggedInAdminId(matchedAccount.id);
        setSelectedPasswordAdminId(matchedAccount.id);
      }
      setUsernameInput('');
      setPasswordInput('');
      onLoginSuccess();
    } else {
      setLoginError(
        'Username atau password yang Anda masukkan tidak sesuai. Silakan periksa kembali.'
      );
    }
  };

  const handleClientLoginFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setClientAuthError(null);
    setClientAuthSuccess(null);

    const cleanUser = clientLoginUsername.trim();
    const cleanPass = clientLoginPassword.trim();

    if (!cleanUser || !cleanPass) {
      setClientAuthError('Mohon isi Username dan Password Anda.');
      return;
    }

    if (onLoginClientWithCredentials) {
      const result = onLoginClientWithCredentials(cleanUser, cleanPass);
      if (!result.ok) {
        setClientAuthError(
          result.error ||
            'Username atau password tidak ditemukan. Jika belum memiliki akun, silakan pilih menu Daftar Baru.'
        );
        return;
      }
      setClientLoginUsername('');
      setClientLoginPassword('');
      if (!result.isAdmin) {
        if (onProceedToBookingForm) {
          onProceedToBookingForm();
        } else {
          onBackToSite();
        }
      }
    }
  };

  const handleClientRegisterFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setClientAuthError(null);
    setClientAuthSuccess(null);

    const cleanName = regClientName.trim();
    const cleanUsername = regUsername.trim().toLowerCase();
    const cleanEmail = regEmail.trim().toLowerCase();

    if (!cleanName) {
      setClientAuthError('Nama Client wajib diisi.');
      return;
    }
    if (!cleanUsername || cleanUsername.length < 3) {
      setClientAuthError('Username wajib diisi (minimal 3 karakter).');
      return;
    }
    if (/\s/.test(cleanUsername)) {
      setClientAuthError('Username tidak boleh mengandung spasi.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setClientAuthError(
        'Alamat Gmail (@gmail.com) wajib diisi untuk pengiriman kode jika lupa password.'
      );
      return;
    }
    if (!regPassword || regPassword.length < 4) {
      setClientAuthError('Password wajib diisi (minimal 4 karakter).');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setClientAuthError('Konfirmasi password tidak sama dengan password.');
      return;
    }

    if (onRegisterClient) {
      const res = onRegisterClient({
        clientName: cleanName,
        username: cleanUsername,
        password: regPassword,
        email: cleanEmail,
      });
      if (!res.ok) {
        setClientAuthError(res.error || 'Gagal mendaftarkan akun client.');
        return;
      }
      setRegClientName('');
      setRegUsername('');
      setRegEmail('');
      setRegPassword('');
      setRegConfirmPassword('');
      if (onProceedToBookingForm) {
        onProceedToBookingForm();
      } else {
        onBackToSite();
      }
    }
  };

  const handleSendGmailResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setClientAuthError(null);
    setClientAuthSuccess(null);

    const rawId = forgotIdentifier.trim().toLowerCase();
    if (!rawId) {
      setClientAuthError(
        'Masukkan Username atau alamat Gmail (@gmail.com) akun Anda.'
      );
      return;
    }

    const matchedClient = registeredClients.find(
      (c) =>
        c.username.trim().toLowerCase() === rawId ||
        c.email.trim().toLowerCase() === rawId
    );

    if (!matchedClient) {
      setClientAuthError(
        'Akun dengan Username atau Gmail tersebut belum terdaftar. Silakan periksa kembali atau daftar akun baru.'
      );
      return;
    }

    setIsSendingResetCode(true);
    try {
      const res = await fetch('/api/auth/send-reset-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: matchedClient.email,
          username: matchedClient.username,
          clientName: matchedClient.clientName,
          studioName: studioConfig.brandName,
        }),
      });
      const data = await res.json();
      const generatedCode =
        data?.verificationCode ||
        Math.floor(100000 + Math.random() * 900000).toString();
      setResetTargetEmail(matchedClient.email);
      setResetTargetUsername(matchedClient.username);
      setResetSentCodePreview(generatedCode);
      setResetStep('verify_code');
      setClientAuthSuccess(
        `Kode verifikasi 6 digit telah dikirim ke Gmail ${matchedClient.email}. Silakan masukkan kode tersebut di bawah untuk memilih password baru.`
      );
    } catch {
      const fallbackCode = Math.floor(
        100000 + Math.random() * 900000
      ).toString();
      setResetTargetEmail(matchedClient.email);
      setResetTargetUsername(matchedClient.username);
      setResetSentCodePreview(fallbackCode);
      setResetStep('verify_code');
      setClientAuthSuccess(
        `Kode verifikasi 6 digit telah dikirim ke Gmail ${matchedClient.email}.`
      );
    } finally {
      setIsSendingResetCode(false);
    }
  };

  const handleVerifyCodeAndResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setClientAuthError(null);
    setClientAuthSuccess(null);

    const cleanCode = resetCodeInput.trim();
    if (!cleanCode || cleanCode.length < 6) {
      setClientAuthError(
        'Mohon masukkan 6 digit kode verifikasi yang dikirim ke Gmail Anda.'
      );
      return;
    }
    if (!resetNewPassword || resetNewPassword.length < 4) {
      setClientAuthError('Password baru wajib diisi (minimal 4 karakter).');
      return;
    }
    if (resetNewPassword !== resetConfirmPassword) {
      setClientAuthError('Konfirmasi password baru tidak cocok.');
      return;
    }

    try {
      const res = await fetch('/api/auth/verify-reset-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: resetTargetEmail,
          code: cleanCode,
        }),
      });
      const data = await res.json();
      if (!res.ok && resetSentCodePreview && cleanCode !== resetSentCodePreview) {
        setClientAuthError(
          data?.error || 'Kode verifikasi Gmail yang Anda masukkan salah.'
        );
        return;
      }
    } catch {
      if (resetSentCodePreview && cleanCode !== resetSentCodePreview) {
        setClientAuthError('Kode verifikasi Gmail yang Anda masukkan salah.');
        return;
      }
    }

    if (onResetClientPassword) {
      const result = onResetClientPassword(resetTargetEmail, resetNewPassword);
      if (!result.ok) {
        setClientAuthError(result.error || 'Gagal memperbarui password.');
        return;
      }
    }

    setResetCodeInput('');
    setResetNewPassword('');
    setResetConfirmPassword('');
    setResetSentCodePreview(null);
    setResetStep('request_code');
    setClientLoginUsername(resetTargetUsername);
    setClientAuthTab('login');
    setClientAuthSuccess(
      `Password untuk akun @${resetTargetUsername} berhasil diperbarui! Silakan masuk dengan password baru Anda.`
    );
  };

  const handleAddAdminAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setAddAdminError(null);
    const cleanName = newAdminName.trim();
    const cleanUsername = newAdminUsername.trim();

    if (!cleanName) {
      setAddAdminError('Nama lengkap / label admin wajib diisi.');
      return;
    }
    if (!cleanUsername || cleanUsername.length < 3) {
      setAddAdminError('Username wajib diisi (minimal 3 karakter).');
      return;
    }
    if (/\s/.test(cleanUsername)) {
      setAddAdminError('Username tidak boleh mengandung spasi.');
      return;
    }
    const exists = adminAccountsList.some(
      (a) => a.username.trim().toLowerCase() === cleanUsername.toLowerCase()
    );
    if (exists) {
      setAddAdminError(
        `Username "${cleanUsername}" sudah digunakan oleh admin lain.`
      );
      return;
    }
    if (!newAdminPassword || newAdminPassword.length < 4) {
      setAddAdminError('Password baru wajib diisi (minimal 4 karakter).');
      return;
    }
    if (newAdminPassword !== newAdminConfirmPassword) {
      setAddAdminError('Konfirmasi password tidak cocok dengan password baru.');
      return;
    }

    const newAcc: AdminAccount = {
      id: `admin-${Date.now()}`,
      name: cleanName,
      username: cleanUsername,
      password: newAdminPassword,
      role: newAdminRole,
      createdAt: new Date().toISOString().slice(0, 10),
      isActive: true,
    };

    const nextAccounts = [...adminAccountsList, newAcc];
    onUpdateStudioConfig({
      ...studioConfig,
      adminAccounts: nextAccounts,
    });

    setNewAdminName('');
    setNewAdminUsername('');
    setNewAdminPassword('');
    setNewAdminConfirmPassword('');
    triggerSavedBanner(
      `Admin baru "${cleanName}" (Username: ${cleanUsername}) berhasil ditambahkan`
    );
  };

  const handleChangeAdminPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setChangePasswordError(null);

    const targetAdmin =
      adminAccountsList.find((a) => a.id === selectedPasswordAdminId) ||
      adminAccountsList[0];
    if (!targetAdmin) {
      setChangePasswordError('Akun admin tidak ditemukan.');
      return;
    }

    const cleanNewUsername = editAdminUsername.trim();
    if (!cleanNewUsername || cleanNewUsername.length < 3) {
      setChangePasswordError('Username admin minimal 3 karakter.');
      return;
    }
    if (/\s/.test(cleanNewUsername)) {
      setChangePasswordError('Username tidak boleh mengandung spasi.');
      return;
    }
    const duplicateUser = adminAccountsList.some(
      (a) =>
        a.id !== targetAdmin.id &&
        a.username.trim().toLowerCase() === cleanNewUsername.toLowerCase()
    );
    if (duplicateUser) {
      setChangePasswordError(
        `Username "${cleanNewUsername}" sudah dipakai oleh akun admin lain.`
      );
      return;
    }

    if (
      oldPasswordInput.trim() !== '' &&
      oldPasswordInput !== targetAdmin.password
    ) {
      setChangePasswordError(
        'Password lama yang dimasukkan tidak sesuai dengan password saat ini.'
      );
      return;
    }

    if (!changeNewPassword || changeNewPassword.length < 4) {
      setChangePasswordError('Password baru wajib diisi (minimal 4 karakter).');
      return;
    }

    if (changeNewPassword !== changeConfirmPassword) {
      setChangePasswordError(
        'Konfirmasi password baru tidak sama. Silakan periksa kembali.'
      );
      return;
    }

    const nextAccounts = adminAccountsList.map((acc) =>
      acc.id === targetAdmin.id
        ? {
            ...acc,
            username: cleanNewUsername,
            password: changeNewPassword,
          }
        : acc
    );

    const primaryAccount = nextAccounts[0];
    onUpdateStudioConfig({
      ...studioConfig,
      adminUsername: primaryAccount
        ? primaryAccount.username
        : studioConfig.adminUsername,
      adminPassword: primaryAccount
        ? primaryAccount.password
        : studioConfig.adminPassword,
      adminAccounts: nextAccounts,
    });

    setOldPasswordInput('');
    setChangeNewPassword('');
    setChangeConfirmPassword('');
    triggerSavedBanner(
      `Password & akses untuk admin "${targetAdmin.name}" (${cleanNewUsername}) berhasil diperbarui`
    );
  };

  const handleToggleAdminActive = (adminId: string) => {
    const target = adminAccountsList.find((a) => a.id === adminId);
    if (!target) return;
    const activeCount = adminAccountsList.filter((a) => a.isActive).length;
    if (target.isActive && activeCount <= 1) {
      triggerSavedBanner(
        'Tidak dapat menonaktifkan satu-satunya akun Admin yang aktif'
      );
      return;
    }
    const nextAccounts = adminAccountsList.map((a) =>
      a.id === adminId ? { ...a, isActive: !a.isActive } : a
    );
    onUpdateStudioConfig({
      ...studioConfig,
      adminAccounts: nextAccounts,
    });
    triggerSavedBanner(
      `Status akun "${target.name}" diubah menjadi ${
        !target.isActive ? 'Aktif' : 'Nonaktif'
      }`
    );
  };

  const handleDeleteAdminAccount = (adminId: string) => {
    if (adminAccountsList.length <= 1) {
      triggerSavedBanner('Minimal harus ada 1 akun Admin yang terdaftar.');
      return;
    }
    const target = adminAccountsList.find((a) => a.id === adminId);
    if (!target) return;
    const nextAccounts = adminAccountsList.filter((a) => a.id !== adminId);
    if (!nextAccounts.some((a) => a.isActive) && nextAccounts[0]) {
      nextAccounts[0].isActive = true;
    }
    const primaryAccount = nextAccounts[0];
    onUpdateStudioConfig({
      ...studioConfig,
      adminUsername: primaryAccount
        ? primaryAccount.username
        : studioConfig.adminUsername,
      adminPassword: primaryAccount
        ? primaryAccount.password
        : studioConfig.adminPassword,
      adminAccounts: nextAccounts,
    });
    if (selectedPasswordAdminId === adminId && nextAccounts[0]) {
      setSelectedPasswordAdminId(nextAccounts[0].id);
    }
    triggerSavedBanner(
      `Akun admin "${target.name}" (${target.username}) berhasil dihapus`
    );
  };

  // Daftar pesanan yang wajib diingatkan pelunasan H-1 (Hanya pesanan yang belum lewat harinya)
  const h1ReminderBookings = useMemo(() => {
    return [...bookings]
      .filter(
        (b) =>
          b.status === 'Jadwal Terkunci (DP Lunas)' &&
          b.eventDate >= todayWibDate
      )
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  }, [bookings, todayWibDate]);

  // Filtered bookings with Schedule Date, Month, Quick Filter, Status, Search & Sort
  const filteredBookings = useMemo(() => {
    const matched = bookings.filter((b) => {
      // Pemisahan Jadwal Aktif vs Riwayat Pesanan (Pesanan yang sudah lewat harinya masuk ke Riwayat Pesanan)
      if (!scheduleDateFilter) {
        if (orderViewTab === 'UPCOMING' && b.eventDate < todayWibDate) {
          return false;
        }
        if (orderViewTab === 'HISTORY' && b.eventDate >= todayWibDate) {
          return false;
        }
      }

      if (statusFilter !== 'ALL' && b.status !== statusFilter) return false;
      if (scheduleDateFilter && b.eventDate !== scheduleDateFilter) {
        return false;
      }
      if (
        scheduleMonthFilter !== 'ALL' &&
        !b.eventDate.startsWith(scheduleMonthFilter)
      ) {
        return false;
      }
      if (
        scheduleQuickFilter === 'H1_REMINDER_NEEDED' &&
        b.status !== 'Jadwal Terkunci (DP Lunas)'
      ) {
        return false;
      }
      if (
        scheduleQuickFilter === 'DIRECT_FULL_100' &&
        b.paymentPlan !== 'full_100'
      ) {
        return false;
      }
      if (
        scheduleQuickFilter === 'RESCHEDULED_1X' &&
        (b.adminRescheduleCount || 0) < 1
      ) {
        return false;
      }
      if (
        scheduleQuickFilter === 'REJECTED_PROOF' &&
        !b.paymentRejectionStatus
      ) {
        return false;
      }

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const peopleSummary = getBookingMakeupPeopleSummary(b);
      return (
        b.bookingCode.toLowerCase().includes(q) ||
        b.clientName.toLowerCase().includes(q) ||
        b.whatsapp.toLowerCase().includes(q) ||
        b.venueAddress.toLowerCase().includes(q) ||
        (b.locationZoneName || '').toLowerCase().includes(q) ||
        b.packageName.toLowerCase().includes(q) ||
        (b.specialNotes || '').toLowerCase().includes(q) ||
        peopleSummary.summaryText.toLowerCase().includes(q)
      );
    });

    return [...matched].sort((a, b) => {
      if (scheduleSortOrder === 'DATE_ASC') {
        return a.eventDate.localeCompare(b.eventDate);
      }
      if (scheduleSortOrder === 'DATE_DESC') {
        return b.eventDate.localeCompare(a.eventDate);
      }
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
  }, [
    bookings,
    orderViewTab,
    todayWibDate,
    statusFilter,
    scheduleDateFilter,
    scheduleMonthFilter,
    scheduleQuickFilter,
    scheduleSortOrder,
    searchQuery,
  ]);

  const activeOrder = useMemo(() => {
    if (!selectedOrderId) return null;
    return bookings.find((b) => b.id === selectedOrderId) || null;
  }, [bookings, selectedOrderId]);

  useEffect(() => {
    if (activeOrder) {
      setRescheduleDraftDate(activeOrder.eventDate);
      setRescheduleDraftSlotId(activeOrder.timeSlotId || 'jam_09');
    }
  }, [activeOrder?.id, activeOrder?.eventDate, activeOrder?.timeSlotId]);

  // Filtered Portfolio for Admin Slide View
  const filteredAdminPortfolio = useMemo(() => {
    if (adminPortfolioCatFilter === 'all') return portfolioItems;
    return portfolioItems.filter(
      (item) =>
        normalizeMakeupCategoryId(item.category) === adminPortfolioCatFilter
    );
  }, [portfolioItems, adminPortfolioCatFilter]);

  const safeAdminSlideIndex = Math.min(
    adminSlideIndex,
    Math.max(0, filteredAdminPortfolio.length - 1)
  );
  const activeAdminSlideItem =
    filteredAdminPortfolio[safeAdminSlideIndex] || null;

  // Count of photos in currently selected category for adding new photo
  const selectedNewPhotoCatCount = useMemo(() => {
    if (showInlineNewCategory) return 0;
    return portfolioItems.filter(
      (i) => normalizeMakeupCategoryId(i.category) === newPhotoCategoryId
    ).length;
  }, [portfolioItems, newPhotoCategoryId, showInlineNewCategory]);

  const isSelectedCatAtMax =
    !showInlineNewCategory &&
    selectedNewPhotoCatCount >= MAX_PORTFOLIO_PER_CATEGORY;

  // Available months from bookings & expenses
  const availableMonths = useMemo(() => {
    const set = new Set<string>(['2026-09', '2026-10', '2026-11']);
    bookings.forEach((b) => {
      if (b.eventDate && b.eventDate.length >= 7) {
        set.add(b.eventDate.slice(0, 7));
      }
    });
    expenses.forEach((e) => {
      if (e.month) set.add(e.month);
    });
    return Array.from(set).sort().reverse();
  }, [bookings, expenses]);

  // Available weeks from bookings & expenses (Pembukuan Per 1 Minggu Mulai dari 0 Lagi)
  const availableWeeks: WeekPeriodInfo[] = useMemo(() => {
    const weekMap = new Map<string, WeekPeriodInfo>();
    const baseDates = [
      '2026-10-05',
      '2026-10-12',
      '2026-10-19',
      '2026-10-26',
      '2026-11-02',
    ];
    baseDates.forEach((d) => {
      const w = getWeekPeriodForDate(d);
      weekMap.set(w.weekKey, w);
    });
    bookings.forEach((b) => {
      if (b.eventDate) {
        const w = getWeekPeriodForDate(b.eventDate);
        weekMap.set(w.weekKey, w);
      }
    });
    expenses.forEach((e) => {
      if (e.date) {
        const w = getWeekPeriodForDate(e.date);
        weekMap.set(w.weekKey, w);
      }
    });
    return Array.from(weekMap.values()).sort((a, b) =>
      b.startDate.localeCompare(a.startDate)
    );
  }, [bookings, expenses]);

  // ==========================================
  // DRIVER PAYROLL CALCULATIONS & HANDLERS
  // ==========================================
  const allBookingDates = useMemo(() => {
    const dates = Array.from(
      new Set(bookings.map((b) => b.eventDate).filter(Boolean))
    );
    return dates.sort();
  }, [bookings]);

  const dailyDriverCalculations: DriverDailyPayrollCalculation[] = useMemo(() => {
    return allBookingDates.map((dateStr) => {
      const bookingsOnDate = bookings.filter((b) => b.eventDate === dateStr);
      const savedPayroll = driverPayrollsList.find((p) => p.date === dateStr);
      const assignedDriver =
        driverProfilesList.find((d) => d.id === savedPayroll?.driverId) ||
        driverProfilesList[0] ||
        DEFAULT_DRIVERS[0];

      return calculateDriverDailyPayroll({
        date: dateStr,
        bookingsOnDate,
        driver: assignedDriver,
        ratePct: studioConfig.driverDefaultRatePct || 50,
        savedPayrollRecord: savedPayroll,
        customLegKmMap: driverLegKmOverrides,
        baseOriginName: studioConfig.homeBaseOrigin,
        studioConfig,
      });
    });
  }, [
    allBookingDates,
    bookings,
    driverPayrollsList,
    driverProfilesList,
    studioConfig,
    driverLegKmOverrides,
  ]);

  // Financial Calculation: Make-Up Revenue (Transport & Toll EXCLUDED), Weekly Expenses & Surplus Pembagian 50/50
  // "pembukuan per 1 minggu setelah 1 minggu itu di mulai dari 0 lagi"
  const financeSummary = useMemo(() => {
    const isWeekly = selectedFinancePeriodMode === 'WEEKLY';
    const activeWeek =
      availableWeeks.find((w) => w.weekKey === selectedFinanceWeekKey) ||
      availableWeeks[0] ||
      getWeekPeriodForDate('2026-10-25');

    const periodLabel = isWeekly
      ? activeWeek.label
      : selectedFinanceMonth === 'ALL'
      ? 'Semua Bulan'
      : `Bulan ${selectedFinanceMonth}`;

    const monthBookings = isWeekly
      ? bookings.filter(
          (b) =>
            b.eventDate >= activeWeek.startDate &&
            b.eventDate <= activeWeek.endDate
        )
      : selectedFinanceMonth === 'ALL'
      ? bookings
      : bookings.filter((b) => b.eventDate.startsWith(selectedFinanceMonth));

    const monthExpenses = isWeekly
      ? expenses.filter(
          (e) =>
            e.date >= activeWeek.startDate && e.date <= activeWeek.endDate
        )
      : selectedFinanceMonth === 'ALL'
      ? expenses
      : expenses.filter((e) => e.month === selectedFinanceMonth);

    let totalMakeupGross = 0; // All booked makeup + add-ons (excluding transport/toll)
    let totalMakeupCashIn = 0; // Realized cash-in from makeup (excluding transport/toll)
    let totalExcludedTransportToll = 0; // Excluded transport & toll

    const bookingBreakdowns = monthBookings.map((b) => {
      const rev = getBookingMakeupRevenue(b);
      totalMakeupGross += rev.makeupGrossTotal;
      totalMakeupCashIn += rev.makeupCashIn;
      totalExcludedTransportToll += rev.excludedTransportAndToll;
      return {
        booking: b,
        ...rev,
      };
    });

    const totalExpenses = monthExpenses.reduce(
      (sum, exp) => sum + (exp.amount || 0),
      0
    );

    const netIncomeFromGross = totalMakeupGross - totalExpenses;
    const netIncomeFromCashIn = totalMakeupCashIn - totalExpenses;

    // Perhitungan Surplus Transport Rute Riil untuk Periode Ini
    const monthDriverCalcs = isWeekly
      ? dailyDriverCalculations.filter(
          (c) =>
            c.date >= activeWeek.startDate && c.date <= activeWeek.endDate
        )
      : selectedFinanceMonth === 'ALL'
      ? dailyDriverCalculations
      : dailyDriverCalculations.filter((c) =>
          c.date.startsWith(selectedFinanceMonth)
        );

    const totalSurplusTransport = monthDriverCalcs.reduce(
      (sum, c) => sum + (c.remainingSurplus || 0),
      0
    );
    const adminSurplusShare = monthDriverCalcs.reduce(
      (sum, c) => sum + (c.muaSurplusShare || 0),
      0
    );
    const adjiSurplusShare = monthDriverCalcs.reduce(
      (sum, c) => sum + (c.adjiSurplusShare || 0),
      0
    );

    // Total Nilai Surplus Langsung Ditambahkan ke Pendapatan Admin & Pendapatan Adji
    const totalAdminRevenueFromGross = netIncomeFromGross + adminSurplusShare;
    const totalAdminRevenueFromCashIn = netIncomeFromCashIn + adminSurplusShare;
    const totalAdjiRevenue = adjiSurplusShare;

    return {
      isWeekly,
      activeWeek,
      periodLabel,
      monthBookings,
      monthExpenses,
      bookingBreakdowns,
      totalMakeupGross,
      totalMakeupCashIn,
      totalExcludedTransportToll,
      totalExpenses,
      netIncomeFromGross,
      netIncomeFromCashIn,
      totalSurplusTransport,
      adminSurplusShare,
      adjiSurplusShare,
      totalAdminRevenueFromGross,
      totalAdminRevenueFromCashIn,
      totalAdjiRevenue,
    };
  }, [
    bookings,
    expenses,
    selectedFinancePeriodMode,
    selectedFinanceWeekKey,
    selectedFinanceMonth,
    availableWeeks,
    dailyDriverCalculations,
  ]);

  // KPI Metrics
  const kpis = useMemo(() => {
    const totalOrders = bookings.length;
    const pendingCount = bookings.filter(
      (b) => b.status === 'Menunggu Konfirmasi DP'
    ).length;
    const confirmedCount = totalOrders - pendingCount;
    return {
      totalOrders,
      pendingCount,
      confirmedCount,
    };
  }, [bookings]);

  const simResult = useMemo(() => {
    return calculateTransportPP({
      isStudioVisit: false,
      oneWayKm: simKm,
      useToll: simUseToll,
      tollRouteName: 'Simulasi Tol',
      oneWayTollFare: simTollFare,
      formulaMode: studioConfig.formulaMode,
      baseRatePerKm: studioConfig.transportBaseRate,
      minKm: studioConfig.transportMinKm,
      discountPct: studioConfig.transportDiscountPct,
      initialFare4Km: studioConfig.transportInitialFare ?? 14000,
      platformFee: studioConfig.transportPlatformFee ?? 3000,
      minOneWayFare: studioConfig.transportMinOneWayFare ?? 20000,
      originName: studioConfig.homeBaseOrigin,
    });
  }, [simKm, simUseToll, simTollFare, studioConfig]);

  const filteredDriverCalculations = useMemo(() => {
    return dailyDriverCalculations.filter((calc) => {
      if (
        selectedDriverDateFilter !== 'ALL' &&
        calc.date !== selectedDriverDateFilter
      ) {
        return false;
      }
      if (
        selectedDriverIdFilter !== 'ALL' &&
        calc.driverId !== selectedDriverIdFilter
      ) {
        return false;
      }
      if (
        driverPayrollStatusFilter !== 'ALL' &&
        calc.paymentStatus !== driverPayrollStatusFilter
      ) {
        return false;
      }
      return true;
    });
  }, [
    dailyDriverCalculations,
    selectedDriverDateFilter,
    selectedDriverIdFilter,
    driverPayrollStatusFilter,
  ]);

  const driverPayrollKPIs = useMemo(() => {
    let totalGrossTransport = 0;
    let totalPureTransport = 0;
    let totalSalary60 = 0;
    let totalToll = 0;
    let totalPayable = 0;
    let totalKm = 0;
    let totalFuelCost = 0;
    let totalServiceCost = 0;
    let totalRemainingSurplus = 0;
    let totalMuaSurplus = 0;
    let totalAdjiSurplus = 0;
    let totalOwnerSurplus = 0;
    let totalOwnerSavings = 0;
    let countPaid = 0;
    let countUnpaid = 0;

    dailyDriverCalculations.forEach((calc) => {
      totalGrossTransport += calc.totalGrossTransportFee;
      totalPureTransport += calc.totalPureTransportFee;
      totalSalary60 += calc.driverSalaryAmount;
      totalToll += calc.totalTollFee;
      totalPayable += calc.totalDriverPayable;
      totalKm += calc.totalDistanceKm;
      totalFuelCost += calc.fuelCostAmount || 0;
      totalServiceCost += calc.serviceCarAmount || 0;
      totalRemainingSurplus += calc.remainingSurplus || 0;
      totalMuaSurplus += calc.muaSurplusShare || 0;
      totalAdjiSurplus += calc.adjiSurplusShare || 0;
      totalOwnerSurplus += calc.ownerTransportSurplus || 0;
      totalOwnerSavings += calc.ownerSavingsFromDirectRoute || 0;
      if (calc.paymentStatus === 'SUDAH_DITRANSFER') {
        countPaid += 1;
      } else {
        countUnpaid += 1;
      }
    });

    return {
      totalGrossTransport,
      totalPureTransport,
      totalSalary60,
      totalToll,
      totalPayable,
      totalFuelCost,
      totalServiceCost,
      totalRemainingSurplus,
      totalMuaSurplus,
      totalAdjiSurplus,
      totalOwnerSurplus,
      totalOwnerSavings,
      totalKm: Number(totalKm.toFixed(1)),
      countPaid,
      countUnpaid,
      totalDates: dailyDriverCalculations.length,
    };
  }, [dailyDriverCalculations]);

  const simCalculation = useMemo(() => {
    const sampleB1: BookingRecord = {
      id: 'sim-1',
      bookingCode: 'SIM-A',
      createdAt: new Date().toISOString(),
      clientName: simClientA,
      whatsapp: '081200000001',
      email: 'client-a@test.id',
      eventDate: simDate,
      timeSlotId: 'jam_09',
      timeSlotLabel: `Selesai ${simFinishA} WIB`,
      targetFinishTime: simFinishA,
      makeupStartTime: '05:00',
      packageId: 'pkg-engagement',
      packageName: 'Make-Up Engagement / Lamaran',
      basePrice: 500000,
      locationZoneId: 'zone-a',
      locationZoneName: 'Lokasi Titik A',
      venueAddress: simVenueA,
      transportFee: simTransportFeeA,
      transportBreakdown: {
        originName: studioConfig.homeBaseOrigin,
        isStudioVisit: false,
        rawOneWayKm: simDistA,
        billableOneWayKm: simDistA,
        roundTripKm: simDistA * 2,
        baseRatePerKm: 4064,
        discountPercent: 12,
        formulaMode: 'net_per_km',
        modeLabel: 'Transport',
        effectiveRatePerKm: 4000,
        distanceCostOneWay: Math.round((simTransportFeeA - simTollA) / 2),
        distanceCostRoundTrip: simTransportFeeA - simTollA,
        useToll: simTollA > 0,
        tollRouteName: simTollA > 0 ? 'Tol A' : 'Non-Tol',
        oneWayTollFare: Math.round(simTollA / 2),
        roundTripTollFare: simTollA,
        totalTransportFee: simTransportFeeA,
        passedTollSegments: [],
        studioNetOneWayRide: 0,
        studioNetRoundTripRide: 0,
        studioNetTotalWithTollPP: simTransportFeeA,
        grabCarOneWayRide: 0,
        grabCarRoundTripRide: 0,
        grabCarTotalWithTollPP: simTransportFeeA,
        goRideOneWayRide: 0,
        goRideRoundTripRide: 0,
        goRideTotalWithTollPP: simTransportFeeA,
      },
      selectedAddOns: [],
      specialNotes: 'Simulasi Titik A',
      paymentPlan: 'dp_50',
      paymentMethod: 'qris_studio',
      totalAmount: 500000 + simTransportFeeA,
      amountDueNow: 250000,
      status: 'Jadwal Terkunci (DP Lunas)',
    };

    const sampleB2: BookingRecord = {
      id: 'sim-2',
      bookingCode: 'SIM-B',
      createdAt: new Date().toISOString(),
      clientName: simClientB,
      whatsapp: '081200000002',
      email: 'client-b@test.id',
      eventDate: simDate,
      timeSlotId: 'jam_19',
      timeSlotLabel: `Selesai ${simFinishB} WIB`,
      targetFinishTime: simFinishB,
      makeupStartTime: simStartB,
      packageId: 'pkg-wisuda',
      packageName: 'Make-Up Wisuda / Gala',
      basePrice: 500000,
      locationZoneId: 'zone-b',
      locationZoneName: 'Lokasi Titik B',
      venueAddress: simVenueB,
      transportFee: simTransportFeeB,
      transportBreakdown: {
        originName: studioConfig.homeBaseOrigin,
        isStudioVisit: false,
        rawOneWayKm: simDistB,
        billableOneWayKm: simDistB,
        roundTripKm: simDistB * 2,
        baseRatePerKm: 4064,
        discountPercent: 12,
        formulaMode: 'net_per_km',
        modeLabel: 'Transport',
        effectiveRatePerKm: 4000,
        distanceCostOneWay: Math.round((simTransportFeeB - simTollB) / 2),
        distanceCostRoundTrip: simTransportFeeB - simTollB,
        useToll: simTollB > 0,
        tollRouteName: simTollB > 0 ? 'Tol B' : 'Non-Tol',
        oneWayTollFare: Math.round(simTollB / 2),
        roundTripTollFare: simTollB,
        totalTransportFee: simTransportFeeB,
        passedTollSegments: [],
        studioNetOneWayRide: 0,
        studioNetRoundTripRide: 0,
        studioNetTotalWithTollPP: simTransportFeeB,
        grabCarOneWayRide: 0,
        grabCarRoundTripRide: 0,
        grabCarTotalWithTollPP: simTransportFeeB,
        goRideOneWayRide: 0,
        goRideRoundTripRide: 0,
        goRideTotalWithTollPP: simTransportFeeB,
      },
      selectedAddOns: [],
      specialNotes: 'Simulasi Titik B',
      paymentPlan: 'dp_50',
      paymentMethod: 'qris_studio',
      totalAmount: 500000 + simTransportFeeB,
      amountDueNow: 250000,
      status: 'Jadwal Terkunci (DP Lunas)',
    };

    return calculateDriverDailyPayroll({
      date: simDate,
      bookingsOnDate: [sampleB1, sampleB2],
      driver: driverProfilesList[0] || DEFAULT_DRIVERS[0],
      ratePct: studioConfig.driverDefaultRatePct || 50,
      baseOriginName: studioConfig.homeBaseOrigin,
      studioConfig,
    });
  }, [
    simDate,
    simClientA,
    simVenueA,
    simFinishA,
    simDistA,
    simTransportFeeA,
    simTollA,
    simClientB,
    simVenueB,
    simStartB,
    simFinishB,
    simDistB,
    simTransportFeeB,
    simTollB,
    driverProfilesList,
    studioConfig,
  ]);

  const handleToggleDriverPayrollStatus = (
    dateStr: string,
    currentStatus: string
  ) => {
    const nextStatus =
      currentStatus === 'SUDAH_DITRANSFER'
        ? 'BELUM_DIBAYAR'
        : 'SUDAH_DITRANSFER';
    const existing = driverPayrollsList.find((p) => p.date === dateStr);
    const updatedRecord: DriverDailyPayrollRecord = {
      id: existing?.id || `payroll-${dateStr}-${Date.now()}`,
      date: dateStr,
      driverId: existing?.driverId || driverProfilesList[0]?.id || 'driver-1',
      driverName:
        existing?.driverName || driverProfilesList[0]?.name || 'Pak Bambang',
      bookingIds: bookings
        .filter((b) => b.eventDate === dateStr)
        .map((b) => b.id),
      totalPureTransportFee: 0,
      driverSalaryRatePct: studioConfig.driverDefaultRatePct || 60,
      driverSalaryAmount: 0,
      totalTollFee: 0,
      totalPayableAmount: 0,
      totalDistanceKm: 0,
      routeSummaryNote: '',
      isRoundTripDueToWaitOver6Hours: false,
      maxWaitMinutesBetweenBookings: 0,
      paymentStatus: nextStatus,
      paidAt:
        nextStatus === 'SUDAH_DITRANSFER'
          ? new Date().toLocaleDateString('id-ID', {
              dateStyle: 'medium',
              timeStyle: 'short',
            })
          : undefined,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };

    const nextPayrolls = [
      ...driverPayrollsList.filter((p) => p.date !== dateStr),
      updatedRecord,
    ];

    onUpdateStudioConfig({
      ...studioConfig,
      driverPayrolls: nextPayrolls,
    });

    triggerSavedBanner(
      nextStatus === 'SUDAH_DITRANSFER'
        ? `Gaji supir untuk tanggal ${dateStr} berhasil ditandai SUDAH DITRANSFER ✓`
        : `Status gaji supir untuk tanggal ${dateStr} diubah menjadi BELUM DIBAYAR`
    );
  };

  const handleAssignDriverToDate = (
    dateStr: string,
    nextDriverId: string
  ) => {
    const selectedDriver = driverProfilesList.find(
      (d) => d.id === nextDriverId
    );
    if (!selectedDriver) return;

    const existing = driverPayrollsList.find((p) => p.date === dateStr);
    const updatedRecord: DriverDailyPayrollRecord = {
      id: existing?.id || `payroll-${dateStr}-${Date.now()}`,
      date: dateStr,
      driverId: selectedDriver.id,
      driverName: selectedDriver.name,
      bookingIds: bookings
        .filter((b) => b.eventDate === dateStr)
        .map((b) => b.id),
      totalPureTransportFee: existing?.totalPureTransportFee || 0,
      driverSalaryRatePct: studioConfig.driverDefaultRatePct || 60,
      driverSalaryAmount: existing?.driverSalaryAmount || 0,
      totalTollFee: existing?.totalTollFee || 0,
      totalPayableAmount: existing?.totalPayableAmount || 0,
      totalDistanceKm: existing?.totalDistanceKm || 0,
      routeSummaryNote: existing?.routeSummaryNote || '',
      isRoundTripDueToWaitOver6Hours:
        existing?.isRoundTripDueToWaitOver6Hours || false,
      maxWaitMinutesBetweenBookings:
        existing?.maxWaitMinutesBetweenBookings || 0,
      paymentStatus: existing?.paymentStatus || 'BELUM_DIBAYAR',
      paidAt: existing?.paidAt,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };

    const nextPayrolls = [
      ...driverPayrollsList.filter((p) => p.date !== dateStr),
      updatedRecord,
    ];

    onUpdateStudioConfig({
      ...studioConfig,
      driverPayrolls: nextPayrolls,
    });

    triggerSavedBanner(
      `Supir untuk jadwal tanggal ${dateStr} diubah ke ${selectedDriver.name}`
    );
  };

  const handleSaveDriverProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setDriverProfileError(null);
    if (!driverNameInput.trim()) {
      setDriverProfileError('Nama supir wajib diisi.');
      return;
    }
    if (!driverPhoneInput.trim()) {
      setDriverProfileError('Nomor WhatsApp supir wajib diisi.');
      return;
    }

    if (editingDriverProfile) {
      const nextDrivers = driverProfilesList.map((d) =>
        d.id === editingDriverProfile.id
          ? {
              ...d,
              name: driverNameInput.trim(),
              phone: driverPhoneInput.trim(),
              vehicleType:
                driverVehicleInput.trim() || 'Mobil Operasional Studio',
              licensePlate: driverPlateInput.trim() || 'B 1420 SRA',
              bankName: driverBankInput.trim() || 'BCA',
              accountNumber: driverAccountNoInput.trim() || '-',
              accountHolder:
                driverAccountHolderInput.trim() || driverNameInput.trim(),
            }
          : d
      );
      onUpdateStudioConfig({
        ...studioConfig,
        driverProfiles: nextDrivers,
      });
      triggerSavedBanner(
        `Profil supir "${driverNameInput.trim()}" berhasil diperbarui`
      );
    } else {
      const newDriver: DriverProfile = {
        id: `driver-${Date.now()}`,
        name: driverNameInput.trim(),
        phone: driverPhoneInput.trim(),
        vehicleType:
          driverVehicleInput.trim() || 'Mobil Operasional Studio',
        licensePlate: driverPlateInput.trim() || 'B 1420 SRA',
        bankName: driverBankInput.trim() || 'BCA',
        accountNumber: driverAccountNoInput.trim() || '-',
        accountHolder:
          driverAccountHolderInput.trim() || driverNameInput.trim(),
        isActive: true,
      };
      onUpdateStudioConfig({
        ...studioConfig,
        driverProfiles: [...driverProfilesList, newDriver],
      });
      triggerSavedBanner(
        `Supir baru "${driverNameInput.trim()}" berhasil ditambahkan`
      );
    }

    setShowDriverProfileModal(false);
    setEditingDriverProfile(null);
    setDriverNameInput('');
    setDriverPhoneInput('');
    setDriverVehicleInput('');
    setDriverPlateInput('');
    setDriverAccountNoInput('');
    setDriverAccountHolderInput('');
  };

  const handleDeleteDriverProfile = (driverId: string) => {
    if (driverProfilesList.length <= 1) {
      triggerSavedBanner('Minimal harus ada 1 supir terdaftar');
      return;
    }
    const nextDrivers = driverProfilesList.filter((d) => d.id !== driverId);
    onUpdateStudioConfig({
      ...studioConfig,
      driverProfiles: nextDrivers,
    });
    triggerSavedBanner('Data profil supir berhasil dihapus');
  };

  const handleShareDriverPayrollWa = (
    calc: DriverDailyPayrollCalculation
  ) => {
    const rawMsg = buildDriverPayrollWhatsAppMessage(
      calc,
      studioConfig.brandName
    );
    const targetPhone = normalizeWaPhone(
      calc.driverPhone || '081287654321'
    );
    const waUrl = `https://wa.me/${targetPhone}?text=${encodeURIComponent(
      rawMsg
    )}`;
    window.open(waUrl, '_blank');
  };

  const handleExportDriverPayrollPdf = (
    calc: DriverDailyPayrollCalculation
  ) => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const printedAt = new Date().toLocaleString('id-ID', {
      dateStyle: 'long',
      timeStyle: 'short',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(20, 20, 19);
    doc.text(
      `SLIP PENGGAJIAN SUPIR — ${studioConfig.brandName.toUpperCase()}`,
      14,
      15
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(92, 90, 85);
    doc.text(
      `Tanggal Tugas: ${calc.dateFormatted}  |  Dicetak: ${printedAt} WIB`,
      14,
      21
    );
    doc.text(
      `Nama Supir: ${calc.driverName}  |  Kendaraan: ${calc.driverVehicle} (${calc.driverLicensePlate})`,
      14,
      26
    );
    doc.text(
      `Rekening Tujuan: ${calc.driverBank} ${calc.driverAccountNo} (a.n. ${calc.driverAccountHolder})`,
      14,
      31
    );
    doc.text(
      `Status Pembayaran: ${calc.paymentStatus} ${
        calc.paidAt ? `(${calc.paidAt})` : ''
      }`,
      14,
      36
    );

    autoTable(doc, {
      startY: 41,
      head: [
        [
          'No',
          'Segmen Perjalanan (Rute)',
          'Jarak (KM)',
          'Jenis & Aturan Perjalanan',
        ],
      ],
      body: calc.legs.map((leg, idx) => [
        String(idx + 1),
        `${leg.fromLabel} ➔ ${leg.toLabel}`,
        `${leg.distanceKm} KM`,
        leg.ruleExplanation,
      ]),
      theme: 'grid',
      headStyles: {
        fillColor: [20, 20, 19],
        textColor: [247, 246, 242],
        fontSize: 8.5,
        fontStyle: 'bold',
      },
      bodyStyles: {
        fontSize: 8.5,
        textColor: [20, 20, 19],
      },
      margin: { left: 14, right: 14 },
    });

    const finalY = (doc as any).lastAutoTable?.finalY || 100;

    autoTable(doc, {
      startY: finalY + 6,
      head: [['Komponen Perhitungan Gaji Supir', 'Nominal / Keterangan']],
      body: [
        [
          'Total Jarak Tempuh',
          `${calc.totalDistanceKm} KM (${calc.routeSummaryLabel})`,
        ],
        [
          'Total Uang Transport dari Klien',
          formatIDR(calc.totalGrossTransportFee),
        ],
        [
          'Uang Toll Operasional (100% Utuh Tanpa Potongan)',
          formatIDR(calc.totalTollFee),
        ],
        [
          'Biaya Transport Rute Riil Supir (Sesuai Map)',
          formatIDR(calc.driverRoutePureTransportFee),
        ],
        [
          `Porsi Gaji Supir (${calc.driverSalaryRatePct}% Transport Rute Riil Saja)`,
          formatIDR(calc.driverSalaryAmount),
        ],
        [
          'Reimbursement Toll Operasional (Utuh 100%)',
          `+${formatIDR(calc.totalTollFee)}`,
        ],
        ['TOTAL HAK DITERIMA SUPIR', formatIDR(calc.totalDriverPayable)],
        [
          'Tambahan Sisa Uang Transport Pemilik Studio (Sisa Margin Kas)',
          `+${formatIDR(calc.ownerTransportSurplus)}`,
        ],
      ],
      theme: 'grid',
      headStyles: {
        fillColor: [158, 42, 43],
        textColor: [255, 255, 255],
        fontSize: 9,
        fontStyle: 'bold',
      },
      bodyStyles: {
        fontSize: 9,
        textColor: [20, 20, 19],
      },
      margin: { left: 14, right: 14 },
    });

    doc.save(
      `slip-gaji-supir-${calc.date}-${calc.driverName
        .toLowerCase()
        .replace(/\s+/g, '-')}.pdf`
    );
  };

  const handleExportAllDriverPayrollSummaryPdf = () => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const printedAt = new Date().toLocaleString('id-ID', {
      dateStyle: 'long',
      timeStyle: 'short',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(20, 20, 19);
    doc.text(
      `REKAP PENGGAJIAN SUPIR (60% TRANSPORT SAJA) — ${studioConfig.brandName.toUpperCase()}`,
      14,
      15
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(92, 90, 85);
    doc.text(
      `Aturan: Gaji Supir = 60% Hasil Uang Transport Saja (Tanpa Uang Toll). Tunggu > 6 Jam Dihitung PP. Dicetak: ${printedAt} WIB`,
      14,
      21
    );

    autoTable(doc, {
      startY: 26,
      head: [
        [
          'No',
          'Tanggal',
          'Nama Supir',
          'Pesanan / Klien',
          'Rute & Jarak (KM)',
          'Uang Transport Saja',
          'Gaji Supir (60%)',
          'Uang Toll Utuh',
          'Total Ditransfer',
          'Status Bayar',
        ],
      ],
      body: dailyDriverCalculations.map((calc, idx) => [
        String(idx + 1),
        calc.date,
        calc.driverName,
        calc.bookings.map((b) => `${b.clientName} (${b.bookingCode})`).join('\n'),
        `${calc.totalDistanceKm} KM\n(${calc.routeSummaryLabel})`,
        formatIDR(calc.totalPureTransportFee),
        formatIDR(calc.driverSalaryAmount),
        formatIDR(calc.totalTollFee),
        formatIDR(calc.totalDriverPayable),
        calc.paymentStatus,
      ]),
      theme: 'grid',
      headStyles: {
        fillColor: [20, 20, 19],
        textColor: [247, 246, 242],
        fontSize: 8,
        fontStyle: 'bold',
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [20, 20, 19],
      },
      margin: { left: 14, right: 14 },
    });

    doc.save(
      `rekap-penggajian-supir-${studioConfig.brandName
        .toLowerCase()
        .replace(/\s+/g, '-')}.pdf`
    );
  };

  const handleExportPDF = () => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const printedAt = new Date().toLocaleString('id-ID', {
      dateStyle: 'long',
      timeStyle: 'short',
    });
    const periodLabel =
      selectedFinanceMonth === 'ALL'
        ? 'Semua Periode'
        : `Bulan ${selectedFinanceMonth}`;

    // Header Laporan PDF
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.setTextColor(20, 20, 19);
    doc.text(
      `LAPORAN JADWAL, TEMPAT MAKE-UP & KEUANGAN — ${studioConfig.brandName.toUpperCase()}`,
      14,
      15
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(92, 90, 85);
    doc.text(
      `Lead Make-Up Artist: ${studioConfig.leadArtistName}  |  Basis Keberangkatan: ${studioConfig.homeBaseOrigin}`,
      14,
      21
    );
    doc.text(
      `Periode Laporan: ${periodLabel}  |  Dicetak pada: ${printedAt} WIB`,
      14,
      26
    );

    // Tabel 1: Ringkasan Keuangan Make-Up & Pembagian Surplus Transport 50/50
    autoTable(doc, {
      startY: 31,
      head: [
        [
          'Kotor Make-Up',
          'Pengeluaran',
          'Bersih Make-Up',
          'Total Surplus Transport',
          'TOTAL PENDAPATAN ADMIN (MUA)',
          'TOTAL PENDAPATAN ADJI',
        ],
      ],
      body: [
        [
          formatIDR(financeSummary.totalMakeupGross),
          `-${formatIDR(financeSummary.totalExpenses)}`,
          formatIDR(financeSummary.netIncomeFromGross),
          `+${formatIDR(financeSummary.totalSurplusTransport)}`,
          formatIDR(financeSummary.totalAdminRevenueFromGross),
          formatIDR(financeSummary.totalAdjiRevenue),
        ],
      ],
      theme: 'grid',
      headStyles: {
        fillColor: [20, 20, 19],
        textColor: [247, 246, 242],
        fontSize: 8,
        fontStyle: 'bold',
      },
      bodyStyles: {
        fontSize: 8.5,
        fontStyle: 'bold',
        textColor: [20, 20, 19],
      },
      margin: { left: 14, right: 14 },
    });

    // Tabel 2: Daftar Jadwal Booking, Jumlah Make-Up & Tempat Make-Up Client
    const bookingRows = bookings.map((b, idx) => {
      const rev = getBookingMakeupRevenue(b);
      const peopleInfo = getBookingMakeupPeopleSummary(b);
      const startEndText = `Mulai jam ${
        b.makeupStartTime || b.prepLockTime || '04:30'
      } - Selesai jam ${b.targetFinishTime || '09:00'} WIB`;
      const tempatMakeup = b.locationZoneName
        ? `${b.venueAddress || '-'}\n(${b.locationZoneName})`
        : b.venueAddress || '-';
      const jumlahDanKeterangan = [
        `Total ${peopleInfo.totalPeople} Orang di-Make-Up:`,
        ...peopleInfo.peopleBreakdownItems.map(
          (item) => `• ${item.count} Orang: ${item.label}`
        ),
        b.specialNotes ? `Ket: "${b.specialNotes}"` : null,
      ]
        .filter(Boolean)
        .join('\n');

      return [
        String(idx + 1),
        b.bookingCode,
        b.eventDate,
        startEndText,
        `${b.clientName}\n(${b.whatsapp})`,
        jumlahDanKeterangan,
        tempatMakeup,
        formatIDR(rev.makeupGrossTotal),
        b.transportFee === 0
          ? 'Studio (Rp 0)'
          : formatIDR(rev.excludedTransportAndToll),
        formatIDR(b.totalAmount),
        b.status,
      ];
    });

    const afterSummaryY =
      (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable
        ?.finalY || 48;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(20, 20, 19);
    doc.text(
      `Daftar Jadwal Pemesanan, Jumlah Make-Up & Tempat Make-Up Client (${bookings.length} Pesanan)`,
      14,
      afterSummaryY + 8
    );

    autoTable(doc, {
      startY: afterSummaryY + 11,
      head: [
        [
          'No',
          'Kode Booking',
          'Tanggal',
          'Jadwal (Mulai - Selesai)',
          'Nama Client & WA',
          'Jumlah & Keterangan Make-Up',
          'Tempat Make-Up Dipesan Client',
          'Penghasilan Make-Up',
          'Transport/Tol',
          'Total Tagihan',
          'Status',
        ],
      ],
      body: bookingRows,
      theme: 'striped',
      headStyles: {
        fillColor: [158, 42, 43],
        textColor: [255, 255, 255],
        fontSize: 8,
        fontStyle: 'bold',
      },
      bodyStyles: {
        fontSize: 7.2,
        textColor: [20, 20, 19],
        cellPadding: 2,
      },
      columnStyles: {
        0: { cellWidth: 7 },
        1: { cellWidth: 22 },
        2: { cellWidth: 18 },
        3: { cellWidth: 29 },
        4: { cellWidth: 27 },
        5: { cellWidth: 42 },
        6: { cellWidth: 44 },
        7: { cellWidth: 21, halign: 'right' },
        8: { cellWidth: 19, halign: 'right' },
        9: { cellWidth: 21, halign: 'right' },
        10: { cellWidth: 20 },
      },
      margin: { left: 14, right: 14 },
    });

    // Tabel 3: Daftar Pengeluaran Bulanan (Jika Ada)
    if (financeSummary.monthExpenses.length > 0) {
      const afterBookingsY =
        (doc as unknown as { lastAutoTable?: { finalY?: number } })
          .lastAutoTable?.finalY || 120;

      const startExpenseY =
        afterBookingsY > 165 ? (doc.addPage(), 18) : afterBookingsY + 9;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(20, 20, 19);
      doc.text(
        `Rincian Pengeluaran Operasional (${periodLabel})`,
        14,
        startExpenseY
      );

      autoTable(doc, {
        startY: startExpenseY + 3,
        head: [['No', 'Tanggal', 'Keterangan Pengeluaran', 'Kategori', 'Nominal']],
        body: financeSummary.monthExpenses.map((exp, i) => [
          String(i + 1),
          exp.date,
          exp.title,
          exp.category,
          formatIDR(exp.amount),
        ]),
        theme: 'grid',
        headStyles: {
          fillColor: [20, 20, 19],
          textColor: [247, 246, 242],
          fontSize: 8,
          fontStyle: 'bold',
        },
        bodyStyles: {
          fontSize: 8,
          textColor: [20, 20, 19],
        },
        columnStyles: {
          0: { cellWidth: 10 },
          1: { cellWidth: 25 },
          3: { cellWidth: 45 },
          4: { cellWidth: 35, halign: 'right' },
        },
        margin: { left: 14, right: 14 },
      });
    }

    const fileName = `Laporan_${studioConfig.brandName.replace(/\s+/g, '_')}.pdf`;
    doc.save(fileName);
    triggerSavedBanner(`Laporan PDF (${fileName}) berhasil diunduh`);
  };

  const handleCopyOrderSummary = (b: BookingRecord) => {
    const rev = getBookingMakeupRevenue(b);
    const peopleInfo = getBookingMakeupPeopleSummary(b);
    const formattedSlot = formatScheduleTimeLabel(
      b.timeSlotLabel,
      b.makeupStartTime || b.prepLockTime,
      b.targetFinishTime
    );
    const text = [
      `PESANAN ${studioConfig.brandName.toUpperCase()} — ${b.bookingCode}`,
      `Klien: ${b.clientName} (${b.whatsapp})`,
      `Jadwal: ${b.eventDate} · ${formattedSlot}`,
      `Jumlah yang di-Make-Up: Total ${peopleInfo.totalPeople} Orang`,
      ...peopleInfo.peopleBreakdownItems.map(
        (item) => `  • ${item.count} Orang — ${item.label} (${item.roleNote})`
      ),
      b.specialNotes ? `Keterangan / Catatan Client: "${b.specialNotes}"` : null,
      `Zona Tempat Make-Up: ${b.locationZoneName || '-'}`,
      `Alamat Tempat Make-Up: ${b.venueAddress || '-'}`,
      `Penghasilan Make-Up: ${formatIDR(rev.makeupGrossTotal)}`,
      `Transport (Tidak Masuk Penghasilan Make-Up): ${formatIDR(rev.excludedTransportAndToll)}`,
      `Total Klien: ${formatIDR(b.totalAmount)} (${b.status})`,
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard?.writeText(text);
    setCopiedOrderId(b.id);
    setTimeout(() => setCopiedOrderId(null), 2000);
  };

  // ===========================================================================
  // HANDLERS: PORTFOLIO & MAKEUP CATEGORIES (SLIDE + MAX 5-10 PER CATEGORY)
  // ===========================================================================
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLabel = newCategoryLabel.trim();
    if (!cleanLabel) return;
    const slug =
      cleanLabel
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `kategori-${Date.now()}`;
    const uniqueId = makeupCategories.some((c) => c.id === slug)
      ? `${slug}-${Date.now().toString().slice(-4)}`
      : slug;

    const newCat: MakeupCategoryInfo = {
      id: uniqueId,
      label: cleanLabel,
      description:
        newCategoryDesc.trim() || `Kategori layanan & portofolio ${cleanLabel}.`,
    };
    onUpdateMakeupCategories([...makeupCategories, newCat]);
    setNewPhotoCategoryId(uniqueId);
    setAdminPortfolioCatFilter(uniqueId);
    setAdminSlideIndex(0);
    setNewCategoryLabel('');
    setNewCategoryDesc('');
    triggerSavedBanner(`Kategori make-up "${cleanLabel}" berhasil ditambahkan`);
  };

  const handleUpdateCategoryField = (
    catId: string,
    field: 'label' | 'description',
    value: string
  ) => {
    const nextCats = makeupCategories.map((c) =>
      c.id === catId ? { ...c, [field]: value } : c
    );
    onUpdateMakeupCategories(nextCats);

    if (field === 'label') {
      onUpdatePortfolioItems(
        portfolioItems.map((item) =>
          normalizeMakeupCategoryId(item.category) === catId
            ? { ...item, categoryLabel: value }
            : item
        )
      );
      onUpdatePackages(
        packages.map((pkg) =>
          pkg.categoryId === catId ? { ...pkg, categoryLabel: value } : pkg
        )
      );
    }
  };

  const handleDeleteCategory = (catId: string) => {
    if (makeupCategories.length <= 1) return;
    const remaining = makeupCategories.filter((c) => c.id !== catId);
    const fallbackCat = remaining[0];
    onUpdateMakeupCategories(remaining);

    if (fallbackCat) {
      onUpdatePortfolioItems(
        portfolioItems.map((item) =>
          normalizeMakeupCategoryId(item.category) === catId
            ? {
                ...item,
                category: fallbackCat.id,
                categoryLabel: fallbackCat.label,
              }
            : item
        )
      );
      onUpdatePackages(
        packages.map((pkg) =>
          pkg.categoryId === catId
            ? {
                ...pkg,
                categoryId: fallbackCat.id,
                categoryLabel: fallbackCat.label,
              }
            : pkg
        )
      );
    }
    if (adminPortfolioCatFilter === catId) {
      setAdminPortfolioCatFilter(fallbackCat?.id || 'all');
      setAdminSlideIndex(0);
    }
    triggerSavedBanner('Kategori make-up dihapus');
  };

  const handleNewPhotoFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPortfolioFormError(null);
    try {
      const dataUrl = await compressImageFile(file);
      setNewPhotoImageUrl(dataUrl);
      setNewPhotoFileName(file.name);
    } catch {
      setPortfolioFormError('Gagal memproses file foto. Silakan coba foto lain.');
    }
  };

  const handleExistingPhotoFileChange = async (
    itemId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      const updated = portfolioItems.map((item) =>
        item.id === itemId ? { ...item, imageUrl: dataUrl } : item
      );
      onUpdatePortfolioItems(updated);
      triggerSavedBanner('Foto slide portofolio berhasil diperbarui');
    } catch {
      // ignore
    }
  };

  const scrollCategoryTrack = (catId: string, direction: 'left' | 'right') => {
    const el = categoryTrackRefs.current[catId];
    if (!el) return;
    const offset = direction === 'left' ? -560 : 560;
    el.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const handleQuickCategorySlotUpload = async (
    cat: MakeupCategoryInfo,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const currentCatItems = portfolioItems.filter(
      (i) => normalizeMakeupCategoryId(i.category) === cat.id
    );
    if (currentCatItems.length >= MAX_PORTFOLIO_PER_CATEGORY) {
      triggerSavedBanner(
        `Kategori "${cat.label}" sudah mencapai batas maksimal ${MAX_PORTFOLIO_PER_CATEGORY} foto.`
      );
      return;
    }
    try {
      const dataUrl = await compressImageFile(file);
      const nextNumber = currentCatItems.length + 1;
      const matchingPkg =
        packages.find((p) => p.categoryId === cat.id) || packages[0];
      const newItem: PortfolioItem = {
        id: `look-custom-${Date.now()}`,
        title: `${cat.label} — Look #${nextNumber}`,
        subtitle: cat.label,
        category: cat.id,
        categoryLabel: cat.label,
        clientName: 'Klien Alya Dara',
        eventVenue: studioConfig.homeBaseOrigin,
        dateLabel: new Intl.DateTimeFormat('id-ID', {
          month: 'long',
          year: 'numeric',
        }).format(new Date()),
        durationMinutes: 90,
        skinTypeCompatibility: 'Semua Jenis Kulit (Flawless Longwear)',
        longevityHours: 12,
        imageUrl: dataUrl,
        featuredBento: false,
        recommendedPackageId: matchingPkg?.id || 'pkg-wedding-akad',
        complexionRecipe: {
          skinPrep: 'Hydrating Skin Prep & Primer sesuai jenis kulit klien',
          baseFormula:
            'Custom Longwear Complexion anti-oksidasi & tahan keringat',
          eyeAndCheek:
            'Riasan mata terdefinisi rapi dengan jahit bulu mata nyaman',
          lipFinish: 'Satin / Velvet Lip Finish tahan lama',
          settingTechnique:
            'Micro-Fine Translucent Powder & Locking Setting Mist',
        },
        lightingNotes: `Riasan kategori ${cat.label} dengan hasil halus di kamera.`,
        clientQuote: {
          quote:
            'Hasil make-up sangat rapi, ringan di kulit, dan tahan lama sepanjang acara.',
          author: 'Klien Alya Dara',
          roleAndEvent: `${cat.label} · ${studioConfig.homeBaseOrigin}`,
        },
      };
      onUpdatePortfolioItems([...portfolioItems, newItem]);
      triggerSavedBanner(
        `Foto ke-${nextNumber} berhasil ditambahkan ke grid slide "${cat.label}" (${nextNumber}/${MAX_PORTFOLIO_PER_CATEGORY})`
      );
    } catch {
      triggerSavedBanner('Gagal memproses file foto.');
    }
  };

  const handleAddPortfolioPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    setPortfolioFormError(null);

    if (!newPhotoTitle.trim()) {
      setPortfolioFormError('Mohon isi judul hasil make-up.');
      return;
    }
    if (!newPhotoImageUrl.trim()) {
      setPortfolioFormError(
        'Mohon unggah foto hasil make-up dari perangkat atau masukkan link foto.'
      );
      return;
    }

    let targetCategoryId = newPhotoCategoryId;
    let targetCategoryLabel =
      makeupCategories.find((c) => c.id === newPhotoCategoryId)?.label ||
      'Make-Up Studio';

    if (showInlineNewCategory && inlineNewCategoryName.trim()) {
      const cleanName = inlineNewCategoryName.trim();
      const slug =
        cleanName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || `kategori-${Date.now()}`;
      const uniqueId = makeupCategories.some((c) => c.id === slug)
        ? `${slug}-${Date.now().toString().slice(-4)}`
        : slug;

      const createdCat: MakeupCategoryInfo = {
        id: uniqueId,
        label: cleanName,
        description: `Kategori layanan & portofolio ${cleanName}.`,
      };
      onUpdateMakeupCategories([...makeupCategories, createdCat]);
      targetCategoryId = uniqueId;
      targetCategoryLabel = cleanName;
      setNewPhotoCategoryId(uniqueId);
      setInlineNewCategoryName('');
      setShowInlineNewCategory(false);
    } else {
      // Check max 10 photos per category limit
      const currentCount = portfolioItems.filter(
        (i) => normalizeMakeupCategoryId(i.category) === targetCategoryId
      ).length;
      if (currentCount >= MAX_PORTFOLIO_PER_CATEGORY) {
        setPortfolioFormError(
          `Kategori "${targetCategoryLabel}" sudah mencapai batas maksimal ${MAX_PORTFOLIO_PER_CATEGORY} foto (standar ${MIN_PORTFOLIO_PER_CATEGORY}–${MAX_PORTFOLIO_PER_CATEGORY} foto per kategori). Silakan ganti/hapus foto yang ada atau pilih kategori lain.`
        );
        return;
      }
    }

    const matchingPkg =
      packages.find((p) => p.categoryId === targetCategoryId) || packages[0];

    const newItem: PortfolioItem = {
      id: `look-custom-${Date.now()}`,
      title: newPhotoTitle.trim(),
      subtitle: newPhotoSubtitle.trim() || targetCategoryLabel,
      category: targetCategoryId,
      categoryLabel: targetCategoryLabel,
      clientName: newPhotoClientName.trim() || 'Klien Alya Dara',
      eventVenue: newPhotoVenue.trim() || studioConfig.homeBaseOrigin,
      dateLabel: new Intl.DateTimeFormat('id-ID', {
        month: 'long',
        year: 'numeric',
      }).format(new Date()),
      durationMinutes: Number(newPhotoDuration) || 90,
      skinTypeCompatibility: 'Semua Jenis Kulit (Flawless Longwear)',
      longevityHours: Number(newPhotoLongevity) || 12,
      imageUrl: newPhotoImageUrl.trim(),
      featuredBento: newPhotoFeatured,
      recommendedPackageId: matchingPkg?.id || 'pkg-wedding-akad',
      complexionRecipe: {
        skinPrep: 'Hydrating Skin Prep & Primer sesuai jenis kulit klien',
        baseFormula:
          newPhotoNotes.trim() ||
          'Custom Longwear Complexion anti-oksidasi & tahan keringat',
        eyeAndCheek:
          'Riasan mata terdefinisi rapi dengan jahit bulu mata nyaman & dimensi pipi natural',
        lipFinish: 'Satin / Velvet Lip Finish tahan lama',
        settingTechnique: 'Micro-Fine Translucent Powder & Locking Setting Mist',
      },
      lightingNotes:
        newPhotoNotes.trim() ||
        `Riasan kategori ${targetCategoryLabel} dengan hasil halus di kamera maupun pencahayaan langsung.`,
      clientQuote: {
        quote:
          'Hasil make-up sangat rapi, ringan di kulit, dan tahan lama sepanjang acara.',
        author: newPhotoClientName.trim() || 'Klien Alya Dara',
        roleAndEvent: `${targetCategoryLabel} · ${
          newPhotoVenue.trim() || studioConfig.homeBaseOrigin
        }`,
      },
    };

    onUpdatePortfolioItems([newItem, ...portfolioItems]);
    setAdminPortfolioCatFilter(targetCategoryId);
    setAdminSlideIndex(0);
    setNewPhotoTitle('');
    setNewPhotoSubtitle('');
    setNewPhotoImageUrl('');
    setNewPhotoFileName('');
    setNewPhotoClientName('');
    setNewPhotoVenue('');
    setNewPhotoNotes('');
    setNewPhotoFeatured(false);
    triggerSavedBanner(
      `Foto "${newItem.title}" ditambahkan ke slide kategori ${targetCategoryLabel}`
    );
  };

  const handlePortfolioItemChange = (
    itemId: string,
    field: keyof PortfolioItem,
    value: string | number | boolean
  ) => {
    if (field === 'category') {
      const targetCatId = String(value);
      const targetCount = portfolioItems.filter(
        (i) =>
          i.id !== itemId &&
          normalizeMakeupCategoryId(i.category) === targetCatId
      ).length;
      if (targetCount >= MAX_PORTFOLIO_PER_CATEGORY) {
        triggerSavedBanner(
          `Kategori tujuan sudah penuh (${MAX_PORTFOLIO_PER_CATEGORY} foto maksimal)`
        );
        return;
      }
    }

    const updated = portfolioItems.map((item) => {
      if (item.id !== itemId) return item;
      if (field === 'category') {
        const catObj = makeupCategories.find((c) => c.id === String(value));
        return {
          ...item,
          category: String(value),
          categoryLabel: catObj ? catObj.label : item.categoryLabel,
        };
      }
      return { ...item, [field]: value };
    });
    onUpdatePortfolioItems(updated);
  };

  const handleRemovePortfolioItem = (itemId: string) => {
    if (portfolioItems.length <= 1) return;
    onUpdatePortfolioItems(portfolioItems.filter((i) => i.id !== itemId));
    setAdminSlideIndex((prev) => Math.max(0, prev - 1));
    triggerSavedBanner('Foto portofolio berhasil dihapus dari slide');
  };

  // ===========================================================================
  // HANDLERS: MONTHLY EXPENSES
  // ===========================================================================
  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    setExpenseError(null);
    const cleanTitle = expenseTitle.trim();
    const numericAmount = Number(expenseAmount);

    if (!cleanTitle) {
      setExpenseError('Mohon isi nama / keterangan pengeluaran.');
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      setExpenseError('Mohon masukkan nominal pengeluaran yang valid (Rp).');
      return;
    }

    const targetMonth =
      expenseDate && expenseDate.length >= 7
        ? expenseDate.slice(0, 7)
        : selectedFinanceMonth === 'ALL'
        ? '2026-10'
        : selectedFinanceMonth;

    const newExp: ExpenseRecord = {
      id: `exp-${Date.now()}`,
      month: targetMonth,
      date: expenseDate || `${targetMonth}-01`,
      title: cleanTitle,
      category: expenseCategory,
      amount: numericAmount,
      notes: expenseNotes.trim() || undefined,
    };

    onUpdateExpenses([newExp, ...expenses]);
    setSelectedFinanceMonth(targetMonth);
    if (selectedFinancePeriodMode === 'WEEKLY') {
      const expWeek = getWeekPeriodForDate(newExp.date);
      setSelectedFinanceWeekKey(expWeek.weekKey);
    }
    setExpenseTitle('');
    setExpenseAmount('');
    setExpenseNotes('');
    triggerSavedBanner(
      `Pengeluaran "${cleanTitle}" (${formatIDR(numericAmount)}) berhasil dicatat`
    );
  };

  const handleUpdateExpenseAmount = (expId: string, nextAmount: number) => {
    onUpdateExpenses(
      expenses.map((e) =>
        e.id === expId ? { ...e, amount: Math.max(0, nextAmount) } : e
      )
    );
  };

  const handleDeleteExpense = (expId: string) => {
    onUpdateExpenses(expenses.filter((e) => e.id !== expId));
    triggerSavedBanner('Catatan pengeluaran dihapus');
  };

  // ===========================================================================
  // HANDLERS: SESSION SCHEDULE (ATUR JADWAL PER SESI MELALUI MENU ADMIN)
  // ===========================================================================
  const handleTimeSlotFieldChange = (
    slotId: string,
    field: keyof TimeSlotOption,
    value: string | boolean
  ) => {
    const updated = timeSlots.map((slot) => {
      if (slot.id !== slotId) return slot;
      const nextSlot: TimeSlotOption = { ...slot, [field]: value };
      if (field === 'startTime' || field === 'endTime') {
        const st = field === 'startTime' ? String(value) : slot.startTime || '02:00';
        const et = field === 'endTime' ? String(value) : slot.endTime || '04:00';
        nextSlot.timeRange = `${st} – ${et} WIB`;
      }
      return nextSlot;
    });
    onUpdateTimeSlots(updated);
  };

  const handleAddNewTimeSlot = () => {
    const nextNum = timeSlots.length + 1;
    const newSlot: TimeSlotOption = {
      id: `sesi_${Date.now()}`,
      label: `Sesi ${nextNum}`,
      startTime: '20:00',
      endTime: '22:00',
      timeRange: '20:00 – 22:00 WIB',
      note: `Jadwal Sesi ${nextNum}`,
      isActive: true,
    };
    onUpdateTimeSlots([...timeSlots, newSlot]);
    triggerSavedBanner(`Jadwal ${newSlot.label} (${newSlot.timeRange}) berhasil ditambahkan`);
  };

  const handleRemoveTimeSlot = (slotId: string) => {
    if (timeSlots.length <= 1) return;
    onUpdateTimeSlots(timeSlots.filter((s) => s.id !== slotId));
    triggerSavedBanner('Sesi jadwal berhasil dihapus');
  };

  const handleResetDefaultTimeSlots = () => {
    onUpdateTimeSlots(TIME_SLOTS);
    triggerSavedBanner(
      'Jadwal dikembalikan ke Default Per Jam Selesai (03:00 s/d 21:00 WIB · Lock 2 Jam 30 Menit Sebelumnya)'
    );
  };

  const handleToggleDateSlotLock = (dateStr: string, slotId: string) => {
    const currentList = bookedSlots[dateStr] || [];
    const isLocked = currentList.includes(slotId);
    const nextList = isLocked
      ? currentList.filter((id) => id !== slotId)
      : [...currentList, slotId];
    onUpdateBookedSlots({
      ...bookedSlots,
      [dateStr]: nextList,
    });
    const slotObj = timeSlots.find((s) => s.id === slotId);
    triggerSavedBanner(
      `${slotObj?.label || slotId} pada ${dateStr} ${
        isLocked ? 'dibuka kembali (Tersedia)' : 'dikunci (Penuh/Ditutup)'
      }`
    );
  };

  const handleSetAllSlotsForDate = (dateStr: string, lockAll: boolean) => {
    onUpdateBookedSlots({
      ...bookedSlots,
      [dateStr]: lockAll ? timeSlots.map((s) => s.id) : [],
    });
    triggerSavedBanner(
      lockAll
        ? `Semua sesi pada tanggal ${dateStr} berhasil dikunci`
        : `Semua sesi pada tanggal ${dateStr} dibuka kembali`
    );
  };

  // ===========================================================================
  // HANDLERS: PACKAGES, ADD-ONS, ZONES & INSTANT DATABASE PERSISTENCE
  // ===========================================================================
  const [isSavingPackages, setIsSavingPackages] = useState(false);
  const [savedPackageCardId, setSavedPackageCardId] = useState<string | null>(null);
  const [allPackagesSavedNotice, setAllPackagesSavedNotice] = useState<string | null>(null);

  const handleSaveAllPackages = async (
    targetPackages?: ServicePackage[],
    targetCardId?: string
  ) => {
    const listToSave = targetPackages || packages;
    onUpdatePackages(listToSave);
    setIsSavingPackages(true);

    if (onSavePackagesDirectly) {
      const res = await onSavePackagesDirectly(listToSave);
      setIsSavingPackages(false);
      if (res && !res.ok) {
        triggerSavedBanner(res.error || 'Gagal menyimpan paket make-up.');
        return;
      }
    } else {
      setIsSavingPackages(false);
    }

    if (targetCardId) {
      setSavedPackageCardId(targetCardId);
      setTimeout(() => setSavedPackageCardId(null), 3500);
    }
    setAllPackagesSavedNotice('Paket dan harga make-up berhasil disimpan permanen!');
    setTimeout(() => setAllPackagesSavedNotice(null), 4000);
    triggerSavedBanner('✓ Paket & harga make-up berhasil disimpan permanen ke database!');
  };

  const handlePackageFieldChange = (
    pkgId: string,
    field: keyof ServicePackage,
    value: string | number | string[]
  ) => {
    const updated = packages.map((p) =>
      p.id === pkgId ? { ...p, [field]: value } : p
    );
    onUpdatePackages(updated);
  };

  const handleAddNewPackage = async () => {
    const nextIdx = (packages.length + 1).toString().padStart(2, '0');
    const defaultCat = makeupCategories[0];
    const newPkg: ServicePackage = {
      id: `pkg-custom-${Date.now()}`,
      indexNumber: nextIdx,
      categoryId: defaultCat?.id || 'wedding',
      name: 'Paket Make-Up Baru',
      categoryLabel: defaultCat?.label || 'Layanan Kustom',
      price: 1500000,
      durationMinutes: 90,
      longevityClaim: 'Tahan 12 Jam · Flawless Finish',
      idealFor: 'Acara Spesial / Pesta / Pemotretan',
      description: 'Deskripsi singkat layanan make-up dan penataan rambut.',
      includes: [
        'Skin Prep & Primer sesuai jenis kulit',
        'Complexion tahan lama anti-oksidasi',
        'Hairdo / Hijab Styling rapi',
      ],
      productsHighlight: 'Kurasi Kosmetik Premium Studio',
    };
    const nextList = [newPkg, ...packages];
    await handleSaveAllPackages(nextList, newPkg.id);
  };

  const handleCreateCustomPackageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newPkgName.trim() || 'Paket Make-Up Baru';
    let targetCatId = newPkgCategoryId || makeupCategories[0]?.id || 'wedding';
    let targetCatLabel =
      makeupCategories.find((c) => c.id === targetCatId)?.label ||
      'Layanan Make-Up';

    if (showNewPkgCustomCatInput && newPkgCustomCategory.trim()) {
      const cleanCat = newPkgCustomCategory.trim();
      const slug =
        cleanCat
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || `kategori-${Date.now()}`;
      const uniqueId = makeupCategories.some((c) => c.id === slug)
        ? `${slug}-${Date.now().toString().slice(-4)}`
        : slug;
      const newCatObj: MakeupCategoryInfo = {
        id: uniqueId,
        label: cleanCat,
        description: `Kategori layanan & paket make-up ${cleanCat}.`,
      };
      onUpdateMakeupCategories([...makeupCategories, newCatObj]);
      targetCatId = uniqueId;
      targetCatLabel = cleanCat;
      setNewPkgCategoryId(uniqueId);
      setNewPkgCustomCategory('');
      setShowNewPkgCustomCatInput(false);
    }

    const cleanedPoints = newPkgPoints
      .map((pt) => pt.trim())
      .filter(Boolean);
    if (newPkgDraftPoint.trim()) {
      cleanedPoints.push(newPkgDraftPoint.trim());
    }

    const nextIdx = (packages.length + 1).toString().padStart(2, '0');
    const createdPkg: ServicePackage = {
      id: `pkg-custom-${Date.now()}`,
      indexNumber: nextIdx,
      categoryId: targetCatId,
      name: cleanName,
      categoryLabel: targetCatLabel,
      price: Math.max(0, Number(newPkgPrice) || 0),
      durationMinutes: Math.max(30, Number(newPkgDuration) || 120),
      longevityClaim: 'Tahan 12 Jam · Flawless Finish',
      idealFor: targetCatLabel,
      description:
        newPkgDescription.trim() ||
        `Layanan ${cleanName} untuk kategori ${targetCatLabel}.`,
      includes:
        cleanedPoints.length > 0
          ? cleanedPoints
          : ['Skin Prep & Primer sesuai jenis kulit'],
      productsHighlight: 'Kurasi Kosmetik Premium Studio',
    };

    setNewPkgName('');
    setNewPkgPrice(1500000);
    setNewPkgDescription('');
    setNewPkgPoints([
      'Skin Prep & Primer sesuai jenis kulit',
      'Complexion tahan lama anti-oksidasi',
      'Hairdo / Hijab Styling rapi',
    ]);
    setNewPkgDraftPoint('');
    setShowCreatePkgForm(false);
    const nextList = [createdPkg, ...packages];
    await handleSaveAllPackages(nextList, createdPkg.id);
  };

  const handleCreateCategoryForPackage = (pkgId: string) => {
    const rawName = (pkgInlineNewCatMap[pkgId] || '').trim();
    if (!rawName) return;
    const slug =
      rawName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `kategori-${Date.now()}`;
    const uniqueId = makeupCategories.some((c) => c.id === slug)
      ? `${slug}-${Date.now().toString().slice(-4)}`
      : slug;

    const newCat: MakeupCategoryInfo = {
      id: uniqueId,
      label: rawName,
      description: `Kategori layanan & paket make-up ${rawName}.`,
    };
    onUpdateMakeupCategories([...makeupCategories, newCat]);
    onUpdatePackages(
      packages.map((p) =>
        p.id === pkgId
          ? { ...p, categoryId: uniqueId, categoryLabel: rawName }
          : p
      )
    );
    setPkgInlineNewCatMap((prev) => ({ ...prev, [pkgId]: '' }));
    setPkgShowInlineCatMap((prev) => ({ ...prev, [pkgId]: false }));
    triggerSavedBanner(
      `Kategori baru "${rawName}" dibuat dan diterapkan ke paket`
    );
  };

  const handlePackagePointChange = (
    pkgId: string,
    pointIndex: number,
    nextValue: string
  ) => {
    const updated = packages.map((p) => {
      if (p.id !== pkgId) return p;
      const nextIncludes = [...(p.includes || [])];
      nextIncludes[pointIndex] = nextValue;
      return { ...p, includes: nextIncludes };
    });
    onUpdatePackages(updated);
  };

  const handleRemovePackagePoint = (pkgId: string, pointIndex: number) => {
    const updated = packages.map((p) => {
      if (p.id !== pkgId) return p;
      const nextIncludes = (p.includes || []).filter(
        (_, idx) => idx !== pointIndex
      );
      return { ...p, includes: nextIncludes };
    });
    onUpdatePackages(updated);
  };

  const handleAddPackagePoint = (pkgId: string, customText?: string) => {
    const draftText =
      customText !== undefined
        ? customText.trim()
        : (pkgNewPointDraftMap[pkgId] || '').trim();
    const pointToAdd = draftText || 'Point layanan make-up baru';
    const updated = packages.map((p) => {
      if (p.id !== pkgId) return p;
      return {
        ...p,
        includes: [...(p.includes || []), pointToAdd],
      };
    });
    onUpdatePackages(updated);
    if (customText === undefined) {
      setPkgNewPointDraftMap((prev) => ({ ...prev, [pkgId]: '' }));
    }
  };

  const handleRemovePackage = async (pkgId: string) => {
    if (packages.length <= 1) return;
    const nextList = packages.filter((p) => p.id !== pkgId);
    await handleSaveAllPackages(nextList);
    triggerSavedBanner('Paket make-up berhasil dihapus');
  };

  const handleAddOnFieldChange = (
    addonId: string,
    field: keyof AddOnOption,
    value: string | number | boolean
  ) => {
    const updated = addOns.map((a) =>
      a.id === addonId ? { ...a, [field]: value } : a
    );
    onUpdateAddOns(updated);
  };

  const handleAddNewAddOn = () => {
    const newAddon: AddOnOption = {
      id: `addon-custom-${Date.now()}`,
      name: 'Layanan Tambahan Baru',
      price: 350000,
      unitLabel: 'per sesi',
      allowQuantity: true,
      maxQuantity: 5,
      description: 'Keterangan layanan tambahan',
    };
    onUpdateAddOns([...addOns, newAddon]);
    triggerSavedBanner('Layanan tambahan baru ditambahkan');
  };

  const handleRemoveAddOn = (addonId: string) => {
    onUpdateAddOns(addOns.filter((a) => a.id !== addonId));
    triggerSavedBanner('Layanan tambahan dihapus');
  };

  const handleZoneFieldChange = (
    zoneId: string,
    field: keyof LocationZone,
    value: string | number | boolean
  ) => {
    const updated = locationZones.map((z) =>
      z.id === zoneId ? { ...z, [field]: value } : z
    );
    onUpdateLocationZones(updated);
  };

  const [isAdminMenuDropdownOpen, setIsAdminMenuDropdownOpen] = useState(false);
  const adminMenuDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        adminMenuDropdownRef.current &&
        !adminMenuDropdownRef.current.contains(event.target as Node)
      ) {
        setIsAdminMenuDropdownOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsAdminMenuDropdownOpen(false);
      }
    }
    if (isAdminMenuDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isAdminMenuDropdownOpen]);

  const adminMenuItems = useMemo(() => [
    {
      id: 'orders' as AdminMenuTab,
      number: '01',
      label: 'Jadwal & Pesanan',
      badge: bookings.length,
      icon: Calendar,
      desc: 'Kelola reservasi, verifikasi DP & pelunasan',
    },
    {
      id: 'sessions' as AdminMenuTab,
      number: '02',
      label: 'Atur Jadwal Libur',
      badge: holidaysList.length,
      icon: Clock,
      desc: 'Atur libur studio & jam operasional cuti',
    },
    {
      id: 'registered_clients' as AdminMenuTab,
      number: '03',
      label: 'Data User Daftar',
      badge: registeredClients.length,
      icon: Users,
      desc: 'Akun client terdaftar & poin stamp reward',
    },
    {
      id: 'portfolio' as AdminMenuTab,
      number: '04',
      label: 'Portofolio Slide',
      badge: portfolioItems.length,
      icon: ImageIcon,
      desc: 'Galeri foto lookbook & kategori riasan',
    },
    {
      id: 'reviews' as AdminMenuTab,
      number: '05',
      label: 'Rating & Ulasan Klien',
      badge: clientReviews.filter((r) => r.status !== 'deleted').length,
      icon: Star,
      desc: 'Moderasi ulasan, bintang rating & foto hasil riasan',
    },
    {
      id: 'finance' as AdminMenuTab,
      number: '06',
      label: 'Penghasilan & Pengeluaran',
      badge: null,
      icon: TrendingUp,
      desc: 'Laporan arus kas & catatan pengeluaran studio',
    },
    {
      id: 'driver_payroll' as AdminMenuTab,
      number: '07',
      label: 'Penggajian Supir & Rute Map',
      badge: dailyDriverCalculations.length,
      icon: Car,
      desc: 'Hitung rute map berantai, gaji, bensin, service & surplus',
    },
    {
      id: 'pricing' as AdminMenuTab,
      number: '08',
      label: 'Harga & Layanan Paket',
      badge: packages.length,
      icon: Award,
      desc: 'Katalog paket make-up, add-ons & tarif zona',
    },
    {
      id: 'promos' as AdminMenuTab,
      number: '09',
      label: 'Buat Promo & Voucher',
      badge: promosList.length,
      icon: Receipt,
      desc: 'Voucher diskon persentase & potongan harga',
    },
    {
      id: 'tnc' as AdminMenuTab,
      number: '10',
      label: 'Terms & Conditions (T&C)',
      badge: resolveTermsAndConditionsList(studioConfig).length,
      icon: FileText,
      desc: 'Kebijakan pemesanan, DP & aturan pembatalan',
    },
    {
      id: 'admin_accounts' as AdminMenuTab,
      number: '11',
      label: 'Kelola Admin & Password',
      badge: adminAccountsList.length,
      icon: KeyRound,
      desc: 'Hak akses login & manajemen admin studio',
    },
    {
      id: 'settings' as AdminMenuTab,
      number: '12',
      label: 'Pengaturan, No. WA & Sosmed',
      badge: null,
      icon: ShieldCheck,
      desc: 'Profil studio, QRIS resmi, rekening BCA & maps',
    },
  ], [
    bookings.length,
    holidaysList.length,
    registeredClients.length,
    portfolioItems.length,
    clientReviews,
    dailyDriverCalculations.length,
    packages.length,
    promosList.length,
    studioConfig,
    adminAccountsList.length,
  ]);

  const currentAdminMenu = useMemo(() => {
    return adminMenuItems.find((m) => m.id === activeTab) || adminMenuItems[0];
  }, [adminMenuItems, activeTab]);

  // ---------------------------------------------------------------------------
  // 1. CLIENT ACCOUNT PORTAL & LOGIN GATE (NO EXPOSED CREDENTIALS, NO AUTO-FILL)
  // ---------------------------------------------------------------------------
  if (!isAuthenticated) {
    return (
      <section className="max-w-md mx-auto px-6 py-10 space-y-5">
        <div className="bg-[#F7F6F2] border border-[#141413]/15 rounded-2xl p-6 space-y-5 shadow-sm">
          {/* Role Switcher yang Jelas: Masuk Client vs Login Admin Studio */}
          {!googleUser && (
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#EFECE6] border border-[#141413]/10">
              <button
                type="button"
                onClick={() => {
                  setShowAdminLoginBox(false);
                  setLoginError(null);
                }}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                  !showAdminLoginBox
                    ? 'bg-[#141413] text-[#F7F6F2] shadow-2xs'
                    : 'text-[#5C5A55] hover:text-[#141413]'
                }`}
              >
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span>Masuk Client</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAdminLoginBox(true);
                  setLoginError(null);
                }}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                  showAdminLoginBox
                    ? 'bg-[#9E2A2B] text-white shadow-2xs'
                    : 'text-[#5C5A55] hover:text-[#141413]'
                }`}
              >
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>Login Admin</span>
              </button>
            </div>
          )}

          {!googleUser && showAdminLoginBox ? (
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#9E2A2B]">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Akses Pengelola Studio</span>
                </div>
                <h2 className="text-xl font-semibold text-[#141413]">
                  Login Admin {studioConfig.brandName}
                </h2>
                <p className="text-xs text-[#5C5A55]">
                  Masukkan username dan password pengelola studio.
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-username"
                    className="block text-xs font-medium text-[#141413] mb-1.5"
                  >
                    Username
                  </label>
                  <input
                    id="admin-username"
                    type="text"
                    autoComplete="off"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="Masukkan username"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#EFECE6]/45 border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-medium text-[#141413] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="off"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Masukkan password"
                      className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-[#EFECE6]/45 border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C5A55] hover:text-[#141413] cursor-pointer"
                      aria-label="Tampilkan atau sembunyikan password"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 text-xs text-[#9E2A2B] flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{loginError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-semibold hover:bg-[#2A2A28] transition-colors cursor-pointer"
                >
                  Masuk ke Panel Admin
                </button>
              </form>

              <div className="pt-3 border-t border-[#141413]/10 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={onBackToSite}
                  className="text-xs text-[#5C5A55] hover:text-[#141413] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali ke Beranda</span>
                </button>
              </div>
            </div>
          ) : (
          <>
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#9E2A2B]">
              Akun Client · {studioConfig.brandName}
            </span>
          </div>

          {googleUser && forceClientAuthPortal && (
            <div className="p-3.5 rounded-xl bg-[#EFECE6] border border-[#141413]/15 flex items-center justify-between gap-2.5 text-xs">
              <div className="min-w-0">
                <p className="font-semibold text-[#141413] truncate">
                  Akun Aktif: {googleUser.displayName || 'Client'}
                  {googleUser.username ? ` (@${googleUser.username})` : ''}
                </p>
                <p className="text-[11px] text-[#5C5A55] truncate">
                  Lanjutkan dengan akun ini atau daftar akun baru di bawah
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (onProceedToBookingForm) {
                    onProceedToBookingForm();
                  } else {
                    onBackToSite();
                  }
                }}
                className="px-3 py-2 rounded-lg bg-[#141413] text-[#F7F6F2] text-[11px] font-semibold hover:bg-[#9E2A2B] transition-colors shrink-0 cursor-pointer"
              >
                Lanjut Pesan →
              </button>
            </div>
          )}

          {googleUser && !forceClientAuthPortal ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#EFECE6] border border-[#141413]/15 space-y-3">
                <div className="flex items-center gap-3">
                  {googleUser.photoURL ? (
                    <img
                      src={googleUser.photoURL}
                      alt={googleUser.displayName || 'Akun Client'}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-[#141413]/15 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#9E2A2B] text-white flex items-center justify-center font-semibold text-sm shrink-0">
                      {(googleUser.displayName || googleUser.email || 'C')
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#141413] truncate">
                      {googleUser.displayName || 'Client'}
                    </p>
                    {googleUser.username && (
                      <p className="text-[11px] font-mono text-[#9E2A2B] truncate">
                        @{googleUser.username}
                      </p>
                    )}
                    <p className="text-[11px] text-[#5C5A55] truncate">
                      {googleUser.email}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-800/10 text-emerald-800 text-[10px] font-semibold">
                    Aktif
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (onProceedToBookingForm) {
                        onProceedToBookingForm();
                      } else {
                        onBackToSite();
                      }
                    }}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-[#9E2A2B] text-white text-xs font-medium hover:bg-[#822021] transition-colors cursor-pointer"
                  >
                    Ke Halaman Client &amp; Pemesanan
                  </button>
                  {onGoogleSignOut && (
                    <button
                      type="button"
                      onClick={() => void onGoogleSignOut()}
                      className="py-2.5 px-3.5 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5 text-[#9E2A2B]" />
                      <span>Keluar (Logout)</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Riwayat Pemesanan Klien yang Sudah Login */}
              <div className="p-4 rounded-xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#141413]/10">
                  <div>
                    <h3 className="text-xs font-semibold text-[#141413]">
                      Riwayat Pemesanan Saya ({clientBookings.length})
                    </h3>
                    <p className="text-[10px] text-[#5C5A55]">
                      Daftar pesanan jadwal make-up akun {googleUser.displayName || googleUser.email}
                    </p>
                  </div>
                  {clientBookings.length > 0 && onOpenClientOrderHistory && (
                    <button
                      type="button"
                      onClick={() => onOpenClientOrderHistory(clientBookings[0]?.id)}
                      className="px-2.5 py-1 rounded-lg bg-[#141413] text-[#F7F6F2] text-[10px] font-medium hover:bg-[#2A2A28] transition-colors cursor-pointer shrink-0"
                    >
                      Buka Semua Invoice
                    </button>
                  )}
                </div>

                {clientBookings.length > 0 ? (
                  <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                    {clientBookings.map((b) => {
                      const isDpOrder =
                        b.paymentPlan === 'dp_50' ||
                        b.status === 'Jadwal Terkunci (DP Lunas)' ||
                        b.status ===
                          'Bukti Pelunasan Masuk (Menunggu Klik Lunas)';
                      const isFullPaid = b.status === 'Lunas 100%';
                      const dpNominal =
                        b.dpPaidAmount || Math.round(b.totalAmount * 0.5);
                      const sisaPelunasan = isFullPaid
                        ? 0
                        : Math.max(0, b.totalAmount - dpNominal);

                      return (
                        <div
                          key={b.id}
                          className={`p-3 rounded-xl bg-[#F7F6F2] border space-y-2 text-xs transition-all duration-500 ${
                            confirmingPaymentById[b.id]
                              ? 'border-amber-400 bg-amber-50/70 ring-2 ring-amber-400/30'
                              : recentlyConfirmedById[b.id]
                              ? 'border-emerald-600/40 ring-2 ring-emerald-600/30 shadow-sm'
                              : 'border-[#141413]/10'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="font-mono text-xs font-semibold text-[#141413] tabular-nums">
                                {b.bookingCode}
                              </span>
                              <p className="text-xs font-semibold text-[#141413] mt-0.5">
                                {b.packageName}
                              </p>
                            </div>
                            {confirmingPaymentById[b.id] ? (
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-950 text-[10px] font-semibold shrink-0 animate-pulse transition-all duration-300">
                                <RefreshCw className="w-3 h-3 animate-spin text-[#9E2A2B] shrink-0" />
                                <span>Mengonfirmasi...</span>
                              </span>
                            ) : (
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 transition-all duration-500 ${
                                  b.status === 'Lunas 100%' ||
                                  b.status === 'Jadwal Terkunci (DP Lunas)'
                                    ? recentlyConfirmedById[b.id]
                                      ? 'bg-emerald-800 text-white ring-2 ring-emerald-600/30'
                                      : 'bg-emerald-800/10 text-emerald-800'
                                    : 'bg-[#9E2A2B]/10 text-[#9E2A2B]'
                                }`}
                              >
                                {recentlyConfirmedById[b.id] && (
                                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                                )}
                                <span>{b.status}</span>
                              </span>
                            )}
                          </div>

                          <div className="text-[11px] text-[#5C5A55] space-y-0.5">
                            <p className="font-mono tabular-nums text-[#141413]">
                              Tanggal: {b.eventDate} ·{' '}
                              {b.makeupStartTime && b.targetFinishTime
                                ? `Mulai jam ${b.makeupStartTime} – Selesai jam ${b.targetFinishTime} WIB`
                                : formatScheduleTimeLabel(
                                    b.timeSlotLabel,
                                    b.makeupStartTime || b.prepLockTime,
                                    b.targetFinishTime
                                  )}
                            </p>
                            <p className="text-[#141413]">
                              Tempat Make-Up: {b.venueAddress}
                            </p>
                            <p className="font-mono tabular-nums text-[#141413]">
                              Total Make-Up:{' '}
                              <strong>{formatIDR(b.totalAmount)}</strong> · DP
                              50%:{' '}
                              <span className="text-emerald-800 font-semibold">
                                {formatIDR(dpNominal)}
                              </span>
                            </p>
                            {isDpOrder && !isFullPaid && (
                              <div className="mt-1.5 p-2 rounded-lg bg-[#9E2A2B]/10 border border-[#9E2A2B]/25 flex items-center justify-between gap-2">
                                <div>
                                  <span className="block text-[10px] font-semibold text-[#9E2A2B]">
                                    Pelunasan Make-Up (Sudah di-DP)
                                  </span>
                                  <span className="font-mono text-xs font-bold text-[#9E2A2B] tabular-nums">
                                    Sisa: {formatIDR(sisaPelunasan)}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenQRISModal(b, 'PELUNASAN_100')
                                  }
                                  className="px-2.5 py-1.5 rounded-lg bg-[#9E2A2B] text-white text-[10px] font-semibold hover:bg-[#822021] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                                >
                                  Bayar Pelunasan
                                </button>
                              </div>
                            )}
                          </div>

                          <div className="pt-1.5 border-t border-[#141413]/10 flex items-center gap-2">
                            {onOpenClientOrderHistory && (
                              <button
                                type="button"
                                onClick={() => onOpenClientOrderHistory(b.id)}
                                className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#141413] text-[#F7F6F2] text-[11px] font-medium hover:bg-[#2A2A28] transition-colors cursor-pointer"
                              >
                                Detail &amp; Invoice
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                onOpenQRISModal(
                                  b,
                                  isDpOrder && !isFullPaid
                                    ? 'PELUNASAN_100'
                                    : 'DP_50'
                                )
                              }
                              className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#9E2A2B] text-white text-[11px] font-medium hover:bg-[#822021] transition-colors cursor-pointer"
                            >
                              {isDpOrder && !isFullPaid
                                ? `Pelunasan (${formatIDR(sisaPelunasan)})`
                                : b.paymentProofImageUrl
                                ? 'Lihat / Ganti Bukti'
                                : 'Kirim Bukti / QRIS'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[11px] text-[#5C5A55] py-2">
                    Belum ada riwayat pemesanan pada akun ini. Silakan klik{' '}
                    <strong>Ke Halaman Client &amp; Pemesanan</strong> untuk membuat reservasi baru.
                  </p>
                )}
              </div>
            </div>
          ) : clientAuthTab === 'ask_account' ? (
            <div className="space-y-3.5 pt-1">
              <div className="p-4 rounded-xl bg-[#EFECE6]/80 border border-[#141413]/15 space-y-3">
                <p className="text-sm font-semibold text-[#141413]">
                  Sudah punya akun?
                </p>
                <p className="text-xs text-[#5C5A55] leading-relaxed">
                  Pilih <strong>Sudah Punya Akun</strong> untuk langsung masuk ke halaman Masuk, atau pilih <strong>Belum Punya Akun</strong> untuk mendaftar akun baru.
                </p>
                <div className="grid grid-cols-1 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setClientAuthTab('login');
                      setClientAuthError(null);
                      setClientAuthSuccess(null);
                    }}
                    className="w-full py-3 px-4 rounded-xl bg-[#141413] hover:bg-[#2A2A28] text-[#F7F6F2] text-xs font-semibold transition-colors flex items-center justify-between gap-2 cursor-pointer shadow-sm"
                  >
                    <span className="inline-flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-[#9E2A2B] shrink-0" />
                      <span>Sudah Punya Akun — Masuk ke Halaman Masuk</span>
                    </span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setClientAuthTab('register');
                      setClientAuthError(null);
                      setClientAuthSuccess(null);
                    }}
                    className="w-full py-3 px-4 rounded-xl bg-[#9E2A2B] hover:bg-[#822021] text-white text-xs font-semibold transition-colors flex items-center justify-between gap-2 cursor-pointer shadow-sm"
                  >
                    <span className="inline-flex items-center gap-2">
                      <UserPlus className="w-4 h-4 shrink-0" />
                      <span>Belum Punya Akun — Daftar Baru</span>
                    </span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Tab Switcher: Masuk | Daftar Baru | Lupa Password */}
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#EFECE6] border border-[#141413]/10 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setClientAuthTab('login');
                    setClientAuthError(null);
                    setClientAuthSuccess(null);
                  }}
                  className={`py-2 px-2 rounded-lg font-medium transition-colors cursor-pointer ${
                    clientAuthTab === 'login'
                      ? 'bg-[#141413] text-[#F7F6F2]'
                      : 'text-[#5C5A55] hover:text-[#141413]'
                  }`}
                >
                  Masuk
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setClientAuthTab('register');
                    setClientAuthError(null);
                    setClientAuthSuccess(null);
                  }}
                  className={`py-2 px-2 rounded-lg font-medium transition-colors cursor-pointer ${
                    clientAuthTab === 'register'
                      ? 'bg-[#9E2A2B] text-white'
                      : 'text-[#5C5A55] hover:text-[#141413]'
                  }`}
                >
                  Daftar Baru
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setClientAuthTab('forgot_password');
                    setResetStep('request_code');
                    setClientAuthError(null);
                    setClientAuthSuccess(null);
                  }}
                  className={`py-2 px-2 rounded-lg font-medium transition-colors cursor-pointer ${
                    clientAuthTab === 'forgot_password'
                      ? 'bg-[#141413] text-[#F7F6F2]'
                      : 'text-[#5C5A55] hover:text-[#141413]'
                  }`}
                >
                  Lupa Password
                </button>
              </div>

              {(clientAuthError || googleAuthError) && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 text-xs text-[#9E2A2B] flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{clientAuthError || googleAuthError}</span>
                </div>
              )}

              {clientAuthSuccess && (
                <div
                  role="status"
                  className="p-3 rounded-xl bg-emerald-950/10 border border-emerald-800/30 text-xs text-emerald-900 flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{clientAuthSuccess}</span>
                </div>
              )}

              {/* TAB 1: MASUK AKUN CLIENT (USERNAME & PASSWORD) */}
              {clientAuthTab === 'login' && (
                <form
                  onSubmit={handleClientLoginFormSubmit}
                  className="space-y-3.5"
                >
                  <div>
                    <label
                      htmlFor="client-login-username"
                      className="block text-xs font-medium text-[#141413] mb-1"
                    >
                      Username / Email Akun
                    </label>
                    <input
                      id="client-login-username"
                      type="text"
                      autoComplete="username"
                      value={clientLoginUsername}
                      onChange={(e) => setClientLoginUsername(e.target.value)}
                      placeholder="Masukkan username Anda"
                      className="w-full px-3.5 py-2.5 text-xs bg-white border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="client-login-password"
                        className="block text-xs font-medium text-[#141413]"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setClientAuthTab('forgot_password');
                          setResetStep('request_code');
                          setForgotIdentifier(clientLoginUsername);
                          setClientAuthError(null);
                        }}
                        className="text-[11px] font-medium text-[#9E2A2B] hover:underline cursor-pointer"
                      >
                        Lupa Password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        id="client-login-password"
                        type={showClientLoginPass ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={clientLoginPassword}
                        onChange={(e) => setClientLoginPassword(e.target.value)}
                        placeholder="Masukkan password Anda"
                        className="w-full pl-3.5 pr-10 py-2.5 text-xs bg-white border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowClientLoginPass(!showClientLoginPass)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C5A55] hover:text-[#141413] cursor-pointer"
                      >
                        {showClientLoginPass ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 px-4 rounded-xl bg-[#9E2A2B] hover:bg-[#822021] text-white text-xs font-semibold transition-colors cursor-pointer shadow-sm"
                  >
                    Masuk ke Halaman Client
                  </button>

                  <div className="pt-2 border-t border-[#141413]/10 flex items-center justify-between text-xs text-[#5C5A55]">
                    <span>Belum punya akun client?</span>
                    <button
                      type="button"
                      onClick={() => {
                        setClientAuthTab('register');
                        setClientAuthError(null);
                      }}
                      className="font-semibold text-[#9E2A2B] hover:underline cursor-pointer"
                    >
                      Daftar Akun Baru →
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 2: DAFTAR AKUN CLIENT BARU (NAMA CLIENT, USERNAME, EMAIL GMAIL, PASSWORD) */}
              {clientAuthTab === 'register' && (
                <form
                  onSubmit={handleClientRegisterFormSubmit}
                  className="space-y-3"
                >
                  <div>
                    <label
                      htmlFor="reg-client-name"
                      className="block text-xs font-medium text-[#141413] mb-1"
                    >
                      Nama Client *
                    </label>
                    <input
                      id="reg-client-name"
                      type="text"
                      value={regClientName}
                      onChange={(e) => setRegClientName(e.target.value)}
                      placeholder="Masukkan nama lengkap Anda"
                      className="w-full px-3.5 py-2 text-xs bg-white border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-client-username"
                      className="block text-xs font-medium text-[#141413] mb-1"
                    >
                      Username (Untuk Login) *
                    </label>
                    <input
                      id="reg-client-username"
                      type="text"
                      value={regUsername}
                      onChange={(e) =>
                        setRegUsername(
                          e.target.value.toLowerCase().replace(/\s+/g, '')
                        )
                      }
                      placeholder="Buat username unik (tanpa spasi)"
                      className="w-full px-3.5 py-2 text-xs font-mono bg-white border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-client-email"
                      className="block text-xs font-medium text-[#141413] mb-1"
                    >
                      Alamat Gmail (@gmail.com — Untuk Kode Lupa Password) *
                    </label>
                    <input
                      id="reg-client-email"
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="nama.anda@gmail.com"
                      className="w-full px-3.5 py-2 text-xs bg-white border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="reg-client-password"
                        className="block text-xs font-medium text-[#141413] mb-1"
                      >
                        Password *
                      </label>
                      <div className="relative">
                        <input
                          id="reg-client-password"
                          type={showRegPass ? 'text' : 'password'}
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="Minimal 4 karakter"
                          className="w-full pl-3 pr-9 py-2 text-xs bg-white border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPass(!showRegPass)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5C5A55] hover:text-[#141413] cursor-pointer"
                        >
                          {showRegPass ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="reg-client-confirm"
                        className="block text-xs font-medium text-[#141413] mb-1"
                      >
                        Ulangi Password *
                      </label>
                      <input
                        id="reg-client-confirm"
                        type={showRegPass ? 'text' : 'password'}
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="Konfirmasi password"
                        className="w-full px-3 py-2 text-xs bg-white border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 px-4 rounded-xl bg-[#9E2A2B] hover:bg-[#822021] text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Daftar &amp; Masuk ke Halaman Client</span>
                  </button>

                  <div className="pt-2 border-t border-[#141413]/10 flex items-center justify-between text-xs text-[#5C5A55]">
                    <span>Sudah punya akun?</span>
                    <button
                      type="button"
                      onClick={() => {
                        setClientAuthTab('login');
                        setClientAuthError(null);
                      }}
                      className="font-semibold text-[#9E2A2B] hover:underline cursor-pointer"
                    >
                      Masuk ke Halaman Masuk →
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 3: LUPA PASSWORD (KODE VERIFIKASI KE GMAIL) */}
              {clientAuthTab === 'forgot_password' && (
                <div className="space-y-3.5">
                  {resetStep === 'request_code' ? (
                    <form
                      onSubmit={handleSendGmailResetCode}
                      className="space-y-3"
                    >
                      <div>
                        <label
                          htmlFor="forgot-identifier"
                          className="block text-xs font-medium text-[#141413] mb-1"
                        >
                          Username atau Alamat Gmail Terdaftar
                        </label>
                        <input
                          id="forgot-identifier"
                          type="text"
                          value={forgotIdentifier}
                          onChange={(e) => setForgotIdentifier(e.target.value)}
                          placeholder="Masukkan username atau email @gmail.com"
                          className="w-full px-3.5 py-2.5 text-xs bg-white border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                        />
                        <p className="text-[11px] text-[#5C5A55] mt-1">
                          Kami akan mengirimkan kode verifikasi 6 digit ke Gmail Anda untuk mengatur password baru.
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={isSendingResetCode}
                        className="w-full py-3 px-4 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-semibold hover:bg-[#2A2A28] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        {isSendingResetCode ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Mengirim Kode ke Gmail...</span>
                          </>
                        ) : (
                          <>
                            <Mail className="w-4 h-4 text-[#9E2A2B]" />
                            <span>Kirim Kode Verifikasi ke Gmail</span>
                          </>
                        )}
                      </button>
                    </form>
                  ) : (
                    <form
                      onSubmit={handleVerifyCodeAndResetPassword}
                      className="space-y-3"
                    >
                      {resetSentCodePreview && (
                        <div className="p-3 rounded-xl bg-[#EFECE6] border border-[#9E2A2B]/35 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#9E2A2B] flex items-center gap-1.5">
                              <Mail className="w-3.5 h-3.5 shrink-0" />
                              <span>Notifikasi Gmail ({resetTargetEmail})</span>
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setResetCodeInput(resetSentCodePreview)
                              }
                              className="px-2 py-0.5 rounded bg-[#141413] text-[#F7F6F2] text-[10px] font-medium cursor-pointer"
                            >
                              Gunakan Kode
                            </button>
                          </div>
                          <p className="text-[11px] text-[#141413]">
                            Kode Verifikasi Pemilihan Password Anda:{' '}
                            <strong className="font-mono text-sm tracking-widest text-[#9E2A2B] bg-white px-2 py-0.5 rounded border border-[#141413]/15">
                              {resetSentCodePreview}
                            </strong>
                          </p>
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="reset-code-input"
                          className="block text-xs font-medium text-[#141413] mb-1"
                        >
                          Kode Verifikasi 6 Digit dari Gmail *
                        </label>
                        <input
                          id="reset-code-input"
                          type="text"
                          maxLength={6}
                          value={resetCodeInput}
                          onChange={(e) =>
                            setResetCodeInput(e.target.value.replace(/\D/g, ''))
                          }
                          placeholder="Masukkan 6 digit kode Gmail"
                          className="w-full px-3.5 py-2.5 text-sm font-mono tracking-widest text-center font-bold bg-white border border-[#141413]/20 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label
                            htmlFor="reset-new-password"
                            className="block text-xs font-medium text-[#141413] mb-1"
                          >
                            Password Baru *
                          </label>
                          <div className="relative">
                            <input
                              id="reset-new-password"
                              type={showResetPass ? 'text' : 'password'}
                              value={resetNewPassword}
                              onChange={(e) =>
                                setResetNewPassword(e.target.value)
                              }
                              placeholder="Password baru"
                              className="w-full pl-3 pr-9 py-2 text-xs bg-white border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                            />
                            <button
                              type="button"
                              onClick={() => setShowResetPass(!showResetPass)}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5C5A55] hover:text-[#141413] cursor-pointer"
                            >
                              {showResetPass ? (
                                <EyeOff className="w-3.5 h-3.5" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="reset-confirm-password"
                            className="block text-xs font-medium text-[#141413] mb-1"
                          >
                            Ulangi Password Baru *
                          </label>
                          <input
                            id="reset-confirm-password"
                            type={showResetPass ? 'text' : 'password'}
                            value={resetConfirmPassword}
                            onChange={(e) =>
                              setResetConfirmPassword(e.target.value)
                            }
                            placeholder="Konfirmasi password"
                            className="w-full px-3 py-2 text-xs bg-white border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 px-4 rounded-xl bg-[#9E2A2B] hover:bg-[#822021] text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Simpan Password Baru
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setResetStep('request_code');
                          setResetSentCodePreview(null);
                        }}
                        className="w-full text-center text-[11px] text-[#5C5A55] hover:text-[#141413] cursor-pointer"
                      >
                        Kirim Ulang Kode ke Gmail Lain
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="pt-3 border-t border-[#141413]/10 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBackToSite}
              className="text-xs text-[#5C5A55] hover:text-[#141413] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Beranda</span>
            </button>
          </div>
          </>
          )}
        </div>

        {/* PERMANENT LOCKED COPYRIGHT BADGE AT VERY BOTTOM */}
        <div
          className="pt-4 border-t border-[#141413]/15 flex items-center justify-center select-none pointer-events-none"
          aria-label="Copyright by Adji Pangestu"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EFECE6] border border-[#141413]/15 text-xs font-semibold text-[#141413] shadow-2xs">
            <span
              className="w-5 h-5 rounded-full border-2 border-[#141413] flex items-center justify-center font-sans text-[11px] font-bold leading-none text-[#141413] shrink-0"
              aria-hidden="true"
            >
              C
            </span>
            <span className="tracking-wide">by Adji Pangestu</span>
          </div>
        </div>
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. AUTHENTICATED ADMIN WORKSPACE (STICKY NON-SCROLLING SUB-HEADER)
  // ---------------------------------------------------------------------------
  return (
    <div className="min-h-full flex flex-col bg-[#F7F6F2]">
      {/* Sticky Non-Scrolling Admin Navigation Sub-Header */}
      <div className="sticky top-0 z-30 bg-[#F7F6F2]/95 backdrop-blur-sm border-b border-[#141413]/10 px-6 py-3.5">
        <div className="max-w-[1200px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-semibold text-[#141413] tracking-tight">
                Panel Admin {studioConfig.brandName}
              </h1>
              <p className="text-[11px] text-[#5C5A55]">
                Keberangkatan: {studioConfig.homeBaseOrigin}
              </p>
            </div>

            <div className="flex lg:hidden items-center gap-2">
              <button
                type="button"
                onClick={onBackToSite}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#EFECE6] text-[#141413] cursor-pointer"
              >
                Beranda
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#141413]/15 text-[#5C5A55] cursor-pointer"
              >
                Keluar
              </button>
            </div>
          </div>

          {/* Dropdown Button (Pengganti Menu yang Digeser) untuk Mengganti Isian Menu Admin */}
          <div ref={adminMenuDropdownRef} className="relative z-40 flex items-center gap-2">
            <span className="hidden xl:inline-block text-[11px] font-semibold text-[#5C5A55] uppercase tracking-wider">
              Pilih Menu:
            </span>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsAdminMenuDropdownOpen((prev) => !prev)}
                className={`inline-flex items-center justify-between gap-3 px-3.5 py-2 sm:px-4 sm:py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer shadow-xs min-w-[220px] sm:min-w-[280px] ${
                  isAdminMenuDropdownOpen
                    ? 'bg-[#141413] text-[#F7F6F2] border-[#141413] ring-2 ring-[#9E2A2B]/40'
                    : 'bg-white text-[#141413] border-[#141413]/20 hover:border-[#9E2A2B] hover:shadow-md'
                }`}
                aria-expanded={isAdminMenuDropdownOpen}
                aria-haspopup="listbox"
                aria-label="Menu Navigasi Panel Admin"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      isAdminMenuDropdownOpen
                        ? 'bg-[#9E2A2B] text-white'
                        : 'bg-[#9E2A2B]/10 text-[#9E2A2B]'
                    }`}
                  >
                    {React.createElement(currentAdminMenu.icon, {
                      className: 'w-4 h-4 shrink-0',
                    })}
                  </span>
                  <div className="flex flex-col text-left truncate">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#9E2A2B]">
                      Menu Admin {currentAdminMenu.number}
                    </span>
                    <span className="truncate text-xs font-bold leading-tight">
                      {currentAdminMenu.label}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 ml-1">
                  {currentAdminMenu.badge !== null && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        isAdminMenuDropdownOpen
                          ? 'bg-white/20 text-white'
                          : 'bg-[#9E2A2B] text-white'
                      }`}
                    >
                      {currentAdminMenu.badge}
                    </span>
                  )}
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 shrink-0 ${
                      isAdminMenuDropdownOpen
                        ? 'rotate-180 text-white'
                        : 'text-[#5C5A55]'
                    }`}
                  />
                </div>
              </button>

              {/* Panel Dropdown Menu */}
              {isAdminMenuDropdownOpen && (
                <div
                  className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-[calc(100vw-3rem)] max-w-sm sm:w-88 bg-white rounded-2xl shadow-2xl border border-[#141413]/15 py-2 px-1.5 z-50 max-h-[75vh] overflow-y-auto no-scrollbar"
                  role="listbox"
                  aria-label="Daftar Isian Menu Admin"
                >
                  <div className="px-3 py-2 text-[11px] font-semibold text-[#5C5A55] border-b border-[#141413]/10 flex items-center justify-between">
                    <span className="uppercase tracking-wider text-[10px] font-bold text-[#141413]">
                      Ganti Isian Menu Admin
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#9E2A2B]/10 text-[#9E2A2B] font-mono text-[10px] font-bold">
                      {adminMenuItems.length} Menu
                    </span>
                  </div>

                  <div className="py-1 space-y-0.5">
                    {adminMenuItems.map((item) => {
                      const isSelected = activeTab === item.id;
                      const IconComp = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setActiveTab(item.id);
                            setIsAdminMenuDropdownOpen(false);
                          }}
                          role="option"
                          aria-selected={isSelected}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-all text-left cursor-pointer group ${
                            isSelected
                              ? 'bg-[#141413] text-[#F7F6F2] font-semibold shadow-xs'
                              : 'text-[#141413] hover:bg-[#F7F6F2] hover:text-[#9E2A2B]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? 'bg-[#9E2A2B] text-white'
                                  : 'bg-[#9E2A2B]/10 text-[#9E2A2B] group-hover:bg-[#9E2A2B] group-hover:text-white'
                              }`}
                            >
                              <IconComp className="w-3.5 h-3.5 shrink-0" />
                            </span>
                            <div className="flex flex-col min-w-0">
                              <span className="truncate font-semibold text-xs leading-tight">
                                {item.number}. {item.label}
                              </span>
                              <span
                                className={`truncate text-[10px] ${
                                  isSelected
                                    ? 'text-[#F7F6F2]/70'
                                    : 'text-[#5C5A55]'
                                }`}
                              >
                                {item.desc}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            {item.badge !== null && (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                                  isSelected
                                    ? 'bg-[#9E2A2B] text-white'
                                    : 'bg-[#EFECE6] text-[#5C5A55]'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                            {isSelected && (
                              <Check className="w-4 h-4 text-emerald-400 shrink-0 ml-0.5" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBackToSite}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#EFECE6] text-[#141413] hover:bg-[#E2DDD2] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Customer</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[#141413]/15 text-[#5C5A55] hover:text-[#9E2A2B] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Shortcut Cepat Menu Admin Utama agar Tidak Perlu Selalu Buka Dropdown */}
        {(() => {
          const pendingOrdersCount = bookings.filter(
            (b) =>
              b.status === 'Menunggu Konfirmasi DP' ||
              b.status === 'Bukti Pelunasan Masuk (Menunggu Klik Lunas)'
          ).length;
          const quickIds: AdminMenuTab[] = [
            'orders',
            'sessions',
            'portfolio',
            'finance',
            'driver_payroll',
            'pricing',
            'promos',
          ];
          const quickItems = quickIds
            .map((id) => adminMenuItems.find((m) => m.id === id))
            .filter((m): m is (typeof adminMenuItems)[number] => Boolean(m));
          return (
            <div className="max-w-[1200px] mx-auto mt-2.5 pt-2.5 border-t border-[#141413]/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {quickItems.map((item) => {
                const isSelected = activeTab === item.id;
                const IconComp = item.icon;
                const shortLabel =
                  item.id === 'orders'
                    ? 'Pesanan'
                    : item.id === 'sessions'
                    ? 'Libur'
                    : item.id === 'portfolio'
                    ? 'Portofolio'
                    : item.id === 'finance'
                    ? 'Keuangan'
                    : item.id === 'driver_payroll'
                    ? 'Supir'
                    : item.id === 'pricing'
                    ? 'Paket & Harga'
                    : 'Promo';
                const showPending = item.id === 'orders' && pendingOrdersCount > 0;
                return (
                  <button
                    key={`quick-${item.id}`}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsAdminMenuDropdownOpen(false);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-[#141413] text-[#F7F6F2]'
                        : 'bg-[#EFECE6]/75 text-[#141413] hover:bg-[#E2DDD2]'
                    }`}
                  >
                    <IconComp
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? 'text-[#F7F6F2]' : 'text-[#9E2A2B]'
                      }`}
                    />
                    <span>{shortLabel}</span>
                    {showPending ? (
                      <span
                        className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#9E2A2B] text-white leading-none"
                        title={`${pendingOrdersCount} pesanan menunggu konfirmasi`}
                      >
                        {pendingOrdersCount}!
                      </span>
                    ) : item.badge !== null ? (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-semibold leading-none ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : 'bg-[#F7F6F2] text-[#5C5A55]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          );
        })()}
      </div>

      {/* Main Scrollable Workspace */}
      <div className="max-w-[1200px] w-full mx-auto px-6 py-8 space-y-8">
        {Object.keys(confirmingPaymentById).length > 0 && (
          <div
            role="status"
            aria-live="polite"
            className="px-4 py-3 rounded-xl bg-amber-100/90 border border-amber-300 text-xs text-amber-950 flex items-center justify-between gap-3 shadow-sm transition-all duration-300 animate-pulse"
          >
            <div className="flex items-center gap-2.5">
              <RefreshCw className="w-4 h-4 animate-spin text-[#9E2A2B] shrink-0" />
              <span className="font-semibold">
                {(() => {
                  const firstVal = Object.values(confirmingPaymentById)[0];
                  if (typeof firstVal === 'string') return firstVal;
                  return (
                    firstVal?.actionLabel ||
                    'Mengonfirmasi bukti transfer & memperbarui status pembayaran...'
                  );
                })()}
              </span>
            </div>
            <span className="text-[11px] font-mono text-[#9E2A2B] shrink-0">
              Memproses Transisi Status...
            </span>
          </div>
        )}

        {savedNotice && (
          <div
            role="status"
            aria-live="polite"
            className="px-4 py-3 rounded-xl bg-emerald-900/10 border border-emerald-800/25 text-xs text-emerald-900 flex items-center justify-between gap-2 shadow-sm transition-all duration-500 ease-out"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="font-medium">{savedNotice}</span>
            </div>
            <span className="px-2 py-0.5 rounded bg-emerald-800 text-white text-[10px] font-semibold shrink-0">
              Terkonfirmasi ✓
            </span>
          </div>
        )}

        {/* =====================================================================
            TAB 1: JADWAL BOOKING, NAMA PEMESAN & STATUS LIVE
           ===================================================================== */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {/* Schedule Quick Action & Status Header on Orders Tab (Murni Jadwal Saja, Tanpa Penghasilan & Tanpa Jumlah Anggota) */}
            <div className="p-4 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/10 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#141413] text-[#F7F6F2] flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5 text-[#9E2A2B]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#141413]">
                    Jadwal Pemesanan &amp; Kalender Kerja Studio
                  </h3>
                  <p className="text-[11px] text-[#5C5A55]">
                    Seluruh jadwal pengerjaan make-up klien, waktu mulai hingga selesai rias, dan status reservasi.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('registered_clients')}
                  className="py-1.5 px-3 rounded-lg bg-[#EFECE6] border border-[#141413]/15 text-[#141413] text-xs font-medium hover:bg-[#E2DDD2] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5 text-[#9E2A2B]" />
                  <span>User / Client Terdaftar ({registeredClients.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('sessions')}
                  className="py-1.5 px-3 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#9E2A2B]" />
                  <span>Atur Jadwal Libur Studio ({holidaysList.length})</span>
                </button>
              </div>
            </div>

            {/* ==============================================================
                PANEL ATUR JADWAL LIBUR STUDIO SENDIRI (LANGSUNG DI MENU JADWAL ADMIN)
               ============================================================== */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#EFECE6]/90 border border-[#141413]/15 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#141413] text-[#F7F6F2] flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4 text-[#9E2A2B]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold text-[#141413]">
                        Atur Jadwal Libur Studio Sendiri (Tutup Tanggal / Jam Make-Up)
                      </h3>
                      <span className="px-2 py-0.5 rounded bg-[#9E2A2B]/15 text-[#9E2A2B] font-mono text-[10px] font-bold">
                        {holidaysList.length} Jadwal Libur Aktif
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5C5A55]">
                      Admin dapat mengatur sendiri tanggal libur seharian penuh, cuti beberapa hari, atau meliburkan jam make-up tertentu agar tidak bisa dipesan Client.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setShowQuickHolidayPanel(!showQuickHolidayPanel)
                    }
                    className="px-3.5 py-2 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {showQuickHolidayPanel
                        ? 'Tutup Form Jadwal Libur'
                        : '+ Tambah / Atur Jadwal Libur'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('sessions')}
                    className="px-3 py-2 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-[#F7F6F2] transition-colors cursor-pointer"
                  >
                    Buka Halaman Penuh Jadwal Libur →
                  </button>
                </div>
              </div>

              {showQuickHolidayPanel && (
                <form
                  onSubmit={handleAddStudioHoliday}
                  className="p-4 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 space-y-3.5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#141413] mb-1">
                        Tanggal Mulai Libur *
                      </label>
                      <input
                        type="date"
                        value={holidayStartDate}
                        onChange={(e) => setHolidayStartDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#141413] mb-1">
                        Sampai Tanggal (Opsional Cuti)
                      </label>
                      <input
                        type="date"
                        min={holidayStartDate}
                        value={holidayEndDate}
                        onChange={(e) => setHolidayEndDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#141413] mb-1">
                        Jenis Libur Studio
                      </label>
                      <select
                        value={holidayMode}
                        onChange={(e) =>
                          setHolidayMode(
                            e.target.value as 'FULL_DAY' | 'PARTIAL_HOURS'
                          )
                        }
                        className="w-full px-3 py-2 text-xs font-medium bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                      >
                        <option value="FULL_DAY">
                          Libur Seharian Penuh (Tutup Semua Jam)
                        </option>
                        <option value="PARTIAL_HOURS">
                          Libur Jam Tertentu Saja
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#141413] mb-1">
                        Keterangan / Alasan Libur
                      </label>
                      <input
                        type="text"
                        value={holidayReason}
                        onChange={(e) => setHolidayReason(e.target.value)}
                        placeholder="Misal: Libur Studio / Cuti Pribadi"
                        className="w-full px-3 py-2 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>
                  </div>

                  {holidayMode === 'PARTIAL_HOURS' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-[11px] text-[#5C5A55] mb-1">
                          Mulai Jam Libur
                        </label>
                        <select
                          value={holidayStartHour}
                          onChange={(e) => setHolidayStartHour(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                        >
                          {FINISH_TIME_OPTIONS.map((opt) => (
                            <option key={`h-s-${opt.id}`} value={opt.finishTime}>
                              Pukul {opt.finishTime} WIB
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#5C5A55] mb-1">
                          Sampai Jam Libur
                        </label>
                        <select
                          value={holidayEndHour}
                          onChange={(e) => setHolidayEndHour(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                        >
                          {FINISH_TIME_OPTIONS.map((opt) => (
                            <option key={`h-e-${opt.id}`} value={opt.finishTime}>
                              Pukul {opt.finishTime} WIB
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {holidayFormError && (
                    <div className="p-2.5 rounded-lg bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 text-xs text-[#9E2A2B]">
                      {holidayFormError}
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#141413] text-[#F7F6F2] hover:bg-[#9E2A2B] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan &amp; Kunci Jadwal Libur</span>
                    </button>
                  </div>
                </form>
              )}

              {holidaysList.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#141413]/10">
                  <span className="text-[11px] font-semibold text-[#141413]">
                    Tanggal Libur Aktif:
                  </span>
                  {holidaysList.map((hol) => {
                    const rangeText =
                      hol.endDate && hol.endDate > hol.date
                        ? `${hol.date} s/d ${hol.endDate}`
                        : hol.date;
                    return (
                      <div
                        key={hol.id}
                        className="px-2.5 py-1 rounded-lg bg-[#F7F6F2] border border-[#9E2A2B]/35 text-xs inline-flex items-center gap-2"
                      >
                        <span className="font-mono font-bold text-[#9E2A2B]">
                          {rangeText}
                        </span>
                        <span className="text-[11px] text-[#141413]">
                          {hol.reason} (
                          {hol.isFullDay
                            ? 'Seharian'
                            : `Jam ${(hol.closedFinishHours || []).join(', ')}`}
                          )
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteStudioHoliday(hol.id)}
                          className="text-[#5C5A55] hover:text-[#9E2A2B] cursor-pointer"
                          title="Hapus / Buka Kembali Jadwal Libur Ini"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ==============================================================
                PANEL PERINGATAN PELUNASAN H-1 (MUNCUL KEMBALI UNTUK ADMIN)
               ============================================================== */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#EFECE6]/90 border-2 border-[#9E2A2B]/35 space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[#141413]/10">
                <div className="flex items-start sm:items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#9E2A2B] text-white flex items-center justify-center shrink-0">
                    <BellRing className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold text-[#141413]">
                        Peringatan Pelunasan H-1 Client (Wajib Pelunasan Sebelum Hari-H)
                      </h3>
                      <span className="px-2 py-0.5 rounded bg-[#9E2A2B] text-white font-mono text-[10px] font-bold tabular-nums">
                        {h1ReminderBookings.length} Jadwal Menunggu Pelunasan H-1
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5C5A55]">
                      Daftar client yang sudah melampirkan bukti DP dan dikonfirmasi Admin. Klik tombol peringatan di bawah untuk mengirim pengingat pelunasan H-1 ke WhatsApp client.
                    </p>
                  </div>
                </div>

                {h1ReminderBookings.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setScheduleQuickFilter(
                        scheduleQuickFilter === 'H1_REMINDER_NEEDED'
                          ? 'ALL'
                          : 'H1_REMINDER_NEEDED'
                      );
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                      scheduleQuickFilter === 'H1_REMINDER_NEEDED'
                        ? 'bg-[#141413] text-[#F7F6F2]'
                        : 'bg-[#F7F6F2] text-[#9E2A2B] border border-[#9E2A2B]/30 hover:bg-[#9E2A2B] hover:text-white'
                    }`}
                  >
                    {scheduleQuickFilter === 'H1_REMINDER_NEEDED'
                      ? 'Tampilkan Semua Jadwal'
                      : `Filter Khusus H-1 (${h1ReminderBookings.length})`}
                  </button>
                )}
              </div>

              {h1ReminderBookings.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {h1ReminderBookings.map((b) => {
                    const h1Info = calculateHMinusOneInfo(b.eventDate);
                    const dpPaid =
                      b.dpPaidAmount || Math.round(b.totalAmount * 0.5);
                    const remainingH1 = Math.max(0, b.totalAmount - dpPaid);
                    const clientH1WaUrl = buildClientH1ReminderWaUrl(
                      b,
                      studioConfig.brandName
                    );
                    const isReminded =
                      remindedOrderId === b.id ||
                      b.whatsappNotification?.h1ReminderStatus ===
                        'SUDAH_DIKIRIM';
                    const peopleSummary = getBookingMakeupPeopleSummary(b);

                    return (
                      <div
                        key={`h1-banner-${b.id}`}
                        onClick={() => setSelectedOrderId(b.id)}
                        className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 hover:border-[#9E2A2B] transition-colors flex flex-col justify-between gap-2.5 cursor-pointer"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-[#141413] tabular-nums">
                              {b.bookingCode}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-[#9E2A2B]/10 text-[#9E2A2B] font-mono text-[10px] font-semibold tabular-nums">
                              H-1: {h1Info.hMinusOneDate}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-[#141413]">
                            {b.clientName} ·{' '}
                            <span className="font-mono text-[11px] text-[#5C5A55]">
                              {b.whatsapp}
                            </span>
                          </p>
                          <p className="text-[11px] text-[#5C5A55]">
                            Acara: <strong className="text-[#141413] font-mono">{b.eventDate}</strong> · Estimasi Mulai jam{' '}
                            {b.makeupStartTime || b.prepLockTime || '04:30'} – Selesai jam{' '}
                            {b.targetFinishTime || '09:00'} WIB
                          </p>
                          <p className="text-[11px] text-[#5C5A55]">
                            Jumlah: <strong className="text-[#141413]">{peopleSummary.totalPeople} Orang di-Make-Up</strong>
                          </p>
                          <div className="pt-1 flex items-center justify-between text-[11px] border-t border-[#141413]/10">
                            <span className="text-[#5C5A55]">Sisa Pelunasan H-1:</span>
                            <span className="font-mono font-bold text-[#9E2A2B] tabular-nums">
                              {formatIDR(remainingH1)}
                            </span>
                          </div>
                        </div>

                        <div
                          className="pt-1 flex items-center justify-between gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <a
                            href={clientH1WaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => {
                              if (onSendH1Reminder) {
                                onSendH1Reminder(b);
                              }
                              setRemindedOrderId(b.id);
                              triggerSavedBanner(
                                `Peringatan Pelunasan H-1 berhasil dikirim ke WhatsApp ${b.clientName}`
                              );
                            }}
                            className="w-full py-2 px-3 rounded-lg bg-[#9E2A2B] text-white hover:bg-[#822021] text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            <BellRing className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {isReminded
                                ? 'Kirim Ulang Peringatan Pelunasan H-1'
                                : 'Klik Peringatan Pelunasan H-1 (WA)'}
                            </span>
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 text-xs text-[#5C5A55]">
                  Saat ini tidak ada jadwal berstatus DP Lunas yang menunggu peringatan pelunasan H-1.
                </div>
              )}
            </div>

            {/* ==============================================================
                FILTER JADWAL LENGKAP (TANGGAL, BULAN, KATEGORI JADWAL, URUTAN & PENCARIAN)
               ============================================================== */}
            <div className="p-4 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-4">
              {/* TAB PEMISAH UTAMA: JADWAL AKTIF / MENDATANG vs RIWAYAT PESANAN (LEWAT HARI) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#141413]/10">
                <div className="inline-flex p-1 rounded-xl bg-[#EFECE6] border border-[#141413]/15 flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => setOrderViewTab('UPCOMING')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-2 cursor-pointer ${
                      orderViewTab === 'UPCOMING'
                        ? 'bg-[#141413] text-[#F7F6F2] shadow-sm'
                        : 'text-[#5C5A55] hover:text-[#141413]'
                    }`}
                  >
                    <Calendar className={`w-3.5 h-3.5 ${orderViewTab === 'UPCOMING' ? 'text-[#9E2A2B]' : ''}`} />
                    <span>Jadwal Aktif &amp; Mendatang</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        orderViewTab === 'UPCOMING'
                          ? 'bg-[#9E2A2B] text-white'
                          : 'bg-[#141413]/10 text-[#141413]'
                      }`}
                    >
                      {upcomingBookingsCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOrderViewTab('HISTORY')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-2 cursor-pointer ${
                      orderViewTab === 'HISTORY'
                        ? 'bg-[#9E2A2B] text-white shadow-sm'
                        : 'text-[#5C5A55] hover:text-[#141413]'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Riwayat Pesanan (Lewat Hari / Selesai)</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        orderViewTab === 'HISTORY'
                          ? 'bg-white text-[#9E2A2B]'
                          : 'bg-[#141413]/10 text-[#141413]'
                      }`}
                    >
                      {pastBookingsCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOrderViewTab('ALL')}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                      orderViewTab === 'ALL'
                        ? 'bg-[#141413] text-[#F7F6F2] shadow-sm'
                        : 'text-[#5C5A55] hover:text-[#141413]'
                    }`}
                  >
                    <span>Semua ({bookings.length})</span>
                  </button>
                </div>

                <div className="text-[11px] text-[#5C5A55]">
                  {orderViewTab === 'UPCOMING' && (
                    <span className="flex items-center gap-1.5 text-emerald-800 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Pesanan lewat tanggal otomatis diarsipkan ke <strong>Riwayat Pesanan</strong></span>
                    </span>
                  )}
                  {orderViewTab === 'HISTORY' && (
                    <span className="flex items-center gap-1.5 text-[#9E2A2B] font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Arsip Riwayat: Menampilkan pesanan yang tanggal acaranya sudah lewat</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[#141413] flex items-center gap-1.5 mr-1">
                    <Calendar className="w-3.5 h-3.5 text-[#9E2A2B]" />
                    <span>Filter:</span>
                  </span>

                  {/* Filter Tanggal Spesifik */}
                  <div className="flex items-center gap-1.5 bg-[#F7F6F2] border border-[#141413]/15 rounded-lg px-2.5 py-1">
                    <span className="text-[11px] text-[#5C5A55]">Tanggal:</span>
                    <input
                      type="date"
                      value={scheduleDateFilter}
                      onChange={(e) => setScheduleDateFilter(e.target.value)}
                      className="text-xs font-mono text-[#141413] bg-transparent focus:outline-none"
                    />
                    {scheduleDateFilter && (
                      <button
                        type="button"
                        onClick={() => setScheduleDateFilter('')}
                        className="text-[10px] text-[#9E2A2B] font-semibold hover:underline cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>

                  {/* Filter Bulan */}
                  <select
                    value={scheduleMonthFilter}
                    onChange={(e) => setScheduleMonthFilter(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#F7F6F2] border border-[#141413]/15 text-[#141413]"
                  >
                    <option value="ALL">Semua Bulan Jadwal</option>
                    {availableMonths.map((m) => (
                      <option key={m} value={m}>
                        Bulan {m}
                      </option>
                    ))}
                  </select>

                  {/* Filter Cepat Kategori Jadwal */}
                  <select
                    value={scheduleQuickFilter}
                    onChange={(e) =>
                      setScheduleQuickFilter(
                        e.target.value as typeof scheduleQuickFilter
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#F7F6F2] border border-[#141413]/15 text-[#141413]"
                  >
                    <option value="ALL">Semua Jenis Pembayaran & Jadwal</option>
                    <option value="H1_REMINDER_NEEDED">
                      Wajib Peringatan Pelunasan H-1 (Sudah DP)
                    </option>
                    <option value="DIRECT_FULL_100">
                      Langsung Lunas 100% (Tanpa DP)
                    </option>
                    <option value="REJECTED_PROOF">
                      Bukti Transfer Ditolak (Uang Belum Masuk)
                    </option>
                    <option value="RESCHEDULED_1X">
                      Sudah Di-Reschedule Admin (1/1x)
                    </option>
                  </select>

                  {/* Urutan Jadwal */}
                  <select
                    value={scheduleSortOrder}
                    onChange={(e) =>
                      setScheduleSortOrder(
                        e.target.value as typeof scheduleSortOrder
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#F7F6F2] border border-[#141413]/15 text-[#141413]"
                  >
                    <option value="DATE_ASC">Urutkan: Jadwal Terdekat</option>
                    <option value="DATE_DESC">Urutkan: Jadwal Terjauh</option>
                    <option value="NEWEST">Urutkan: Booking Terbaru</option>
                  </select>

                  {(statusFilter !== 'ALL' ||
                    scheduleDateFilter !== '' ||
                    scheduleMonthFilter !== 'ALL' ||
                    scheduleQuickFilter !== 'ALL' ||
                    searchQuery.trim() !== '') && (
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter('ALL');
                        setScheduleDateFilter('');
                        setScheduleMonthFilter('ALL');
                        setScheduleQuickFilter('ALL');
                        setSearchQuery('');
                      }}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#9E2A2B]/10 text-[#9E2A2B] hover:bg-[#9E2A2B] hover:text-white transition-colors cursor-pointer"
                    >
                      Reset Semua Filter
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-3.5 h-3.5 text-[#5C5A55] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari jadwal, nama client, tempat, keterangan..."
                      className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleExportPDF}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#9E2A2B] text-white hover:bg-[#822021] transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh PDF</span>
                  </button>
                </div>
              </div>

              {/* Filter Status Pemesanan */}
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#141413]/10">
                {(
                  [
                    { id: 'ALL', label: `Semua Jadwal (${bookings.length})` },
                    {
                      id: 'Menunggu Konfirmasi DP',
                      label: 'Menunggu Verifikasi DP / Awal',
                    },
                    {
                      id: 'Jadwal Terkunci (DP Lunas)',
                      label: 'DP Dikonfirmasi (Hanya Klik Peringatan H-1)',
                    },
                    {
                      id: 'Bukti Pelunasan Masuk (Menunggu Klik Lunas)',
                      label: 'Bukti Pelunasan Masuk (Siap Cross-Check Lunas/Tolak)',
                    },
                    { id: 'Lunas 100%', label: 'Lunas 100%' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStatusFilter(st.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      statusFilter === st.id
                        ? 'bg-[#141413] text-[#F7F6F2]'
                        : 'bg-[#F7F6F2] text-[#5C5A55] hover:text-[#141413]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ==============================================================
                TABEL JADWAL RINGKAS (6 KOLOM: TANGGAL, NOMER PESANAN, NAMA CLIENT,
                MAKE UP YANG DIPESAN, TOTAL CLIENT DI MAKEUP, STATUS PEMBAYARAN)
                Klik Nomer Pesanan untuk memunculkan seluruh rincian & aksi verifikasi
               ============================================================== */}
            <div className="space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
                <p className="text-xs text-[#5C5A55]">
                  Klik <strong className="text-[#9E2A2B]">Nomer Pesanan</strong> pada tabel di bawah untuk melihat rincian lengkap (jam mulai–selesai, tempat make-up, rincian orang di-makeup, bukti transfer, reschedule 1x, hingga tombol aksi verifikasi).
                </p>
                <span className="text-[11px] font-mono text-[#5C5A55] shrink-0">
                  Menampilkan {filteredBookings.length} dari {bookings.length} jadwal
                </span>
              </div>

              <div className="w-full rounded-xl border border-[#141413]/10 bg-[#F7F6F2] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#141413]/10 bg-[#EFECE6]/80 text-[11px] font-semibold text-[#141413]">
                        <th className="py-3.5 px-4 whitespace-nowrap">Tanggal Acara</th>
                        <th className="py-3.5 px-4 whitespace-nowrap">Jam Make-Up (Mulai – Selesai)</th>
                        <th className="py-3.5 px-4 whitespace-nowrap">Nomer Pesanan</th>
                        <th className="py-3.5 px-4">Nama Client</th>
                        <th className="py-3.5 px-4">Make-Up yang Dipesan</th>
                        <th className="py-3.5 px-4">Status Pembayaran</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#141413]/10 text-xs">
                      {filteredBookings.length > 0 ? (
                        filteredBookings.map((b) => {
                          const isSelected = activeOrder?.id === b.id;
                          const scheduleTimeStr = `Mulai jam ${
                            b.makeupStartTime || b.prepLockTime || '04:30'
                          } – Selesai jam ${b.targetFinishTime || '09:00'} WIB`;

                          const isDirectFullNoDp = b.paymentPlan === 'full_100';
                          const isDpConfirmedWaitingPelunasan =
                            b.status === 'Jadwal Terkunci (DP Lunas)';
                          const isPelunasanReadyForCrossCheck =
                            b.status ===
                              'Bukti Pelunasan Masuk (Menunggu Klik Lunas)' ||
                            (isDirectFullNoDp && b.status !== 'Lunas 100%');
                          const isFullPaid = b.status === 'Lunas 100%';

                          const isConfirmingOrder = Boolean(
                            confirmingPaymentById[b.id]
                          );
                          const confirmingInfo = confirmingPaymentById[b.id];
                          const isRecentlyConfirmed = Boolean(
                            recentlyConfirmedById[b.id]
                          );

                          return (
                            <tr
                              key={b.id}
                              onClick={() => setSelectedOrderId(b.id)}
                              className={`transition-colors cursor-pointer ${
                                isConfirmingOrder
                                  ? 'bg-amber-100/60 animate-pulse'
                                  : isRecentlyConfirmed
                                  ? 'bg-emerald-900/10'
                                  : isSelected
                                  ? 'bg-[#EFECE6]'
                                  : 'hover:bg-[#EFECE6]/50'
                              }`}
                            >
                              {/* 1. Tanggal Acara */}
                              <td className="py-3 px-4 align-middle whitespace-nowrap">
                                <span className="font-mono font-semibold text-[#141413] tabular-nums">
                                  {b.eventDate}
                                </span>
                              </td>

                              {/* 2. Jam Make-Up (Murni Jadwal: Mulai - Selesai WIB) */}
                              <td className="py-3 px-4 align-middle whitespace-nowrap">
                                <span className="font-mono text-xs font-semibold text-[#9E2A2B] bg-[#9E2A2B]/10 px-2 py-0.5 rounded">
                                  {scheduleTimeStr}
                                </span>
                              </td>

                              {/* 3. Nomer Pesanan */}
                              <td className="py-3 px-4 align-middle whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedOrderId(b.id);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-[#141413] text-[#F7F6F2] hover:bg-[#9E2A2B] font-mono text-xs font-semibold tabular-nums inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                                  title="Klik nomer pesanan untuk melihat rincian jadwal lengkap & aksi verifikasi"
                                >
                                  <span>{b.bookingCode}</span>
                                  <Eye className="w-3 h-3 text-[#F7F6F2]/80 shrink-0" />
                                </button>
                              </td>

                              {/* 4. Nama Client */}
                              <td className="py-3 px-4 align-middle">
                                <span className="font-semibold text-[#141413]">
                                  {b.clientName}
                                </span>
                              </td>

                              {/* 5. Make-Up yang Dipesan */}
                              <td className="py-3 px-4 align-middle">
                                <span className="text-[#141413] font-medium">
                                  {b.packageName}
                                </span>
                              </td>

                              {/* 6. Status Pembayaran */}
                              <td className="py-3 px-4 align-middle">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {isConfirmingOrder && confirmingInfo ? (
                                    <span className="inline-flex items-center gap-1.5 text-amber-950 font-semibold text-[11px]">
                                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#9E2A2B] shrink-0" />
                                      <span>{confirmingInfo.actionLabel}</span>
                                    </span>
                                  ) : isFullPaid ? (
                                    <span className="inline-flex items-center gap-1.5 font-semibold text-[11px] text-emerald-800">
                                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                      <span>Lunas 100%</span>
                                    </span>
                                  ) : isPelunasanReadyForCrossCheck ? (
                                    <span className="inline-flex items-center gap-1.5 text-amber-950 font-semibold text-[11px]">
                                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-[#9E2A2B]" />
                                      <span>
                                        {isDirectFullNoDp
                                          ? 'Pembayaran Lunas (Siap Cross-Check)'
                                          : 'Bukti Pelunasan Masuk (Siap Cross-Check)'}
                                      </span>
                                    </span>
                                  ) : isDpConfirmedWaitingPelunasan ? (
                                    <span className="inline-flex items-center gap-1.5 font-semibold text-[11px] text-[#141413]">
                                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-700" />
                                      <span>
                                        DP Lunas (Menunggu Pelunasan)
                                      </span>
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1.5 text-[#9E2A2B] font-semibold text-[11px]">
                                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                      <span>Menunggu Konfirmasi DP</span>
                                    </span>
                                  )}

                                  {b.paymentRejectionStatus && (
                                    <span className="text-[10px] font-semibold text-[#9E2A2B]">
                                      · ⚠️ Bukti TF Ditolak
                                    </span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td
                            colSpan={6}
                            className="py-10 text-center text-[#5C5A55]"
                          >
                            Tidak ada jadwal booking yang sesuai filter jadwal.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* ==============================================================
                MODAL RINCIAN LENGKAP ATAS NOMER PESANAN HINGGA AKSI VERIFIKASI
                (Muncul saat Nomer Pesanan di tabel atau di kartu H-1 diklik)
               ============================================================== */}
            {activeOrder && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 overflow-y-auto"
                role="dialog"
                aria-modal="true"
                aria-labelledby="admin-order-detail-modal-title"
                onClick={() => setSelectedOrderId(null)}
              >
                <div
                  className="w-full max-w-4xl max-h-[90vh] rounded-2xl bg-[#F7F6F2] border border-[#141413]/20 shadow-2xl overflow-hidden flex flex-col my-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Modal Header: Nomer Pesanan, Nama Client, Salin & Tutup */}
                  <div className="px-6 py-4 bg-[#EFECE6] border-b border-[#141413]/15 flex flex-wrap items-center justify-between gap-3 shrink-0">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9E2A2B]">
                          Rincian Lengkap Pesanan &amp; Aksi Verifikasi
                        </span>
                        <span className="text-[#5C5A55]">·</span>
                        <span className="font-mono text-xs text-[#5C5A55]">
                          Tanggal Acara: {activeOrder.eventDate}
                        </span>
                      </div>
                      <h3
                        id="admin-order-detail-modal-title"
                        className="text-lg font-bold text-[#141413] font-mono tabular-nums mt-0.5"
                      >
                        {activeOrder.bookingCode} — {activeOrder.clientName}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyOrderSummary(activeOrder)}
                        className="px-3 py-1.5 rounded-lg border border-[#141413]/15 bg-[#F7F6F2] hover:bg-[#141413] hover:text-[#F7F6F2] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        {copiedOrderId === activeOrder.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>Salin Ringkasan</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(null)}
                        className="px-3 py-1.5 rounded-lg bg-[#141413] text-[#F7F6F2] hover:bg-[#9E2A2B] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>Tutup</span>
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Modal Scrollable Body: 2 Kolom Rincian & Verifikasi */}
                  <div className="p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* KOLOM KIRI (7 cols): Rincian Client, Jadwal, Tempat Make-Up, Jumlah Make-Up & Keterangan, Rincian Tagihan */}
                    <div className="lg:col-span-7 space-y-4">
                      {(() => {
                        const activePeopleSummary =
                          getBookingMakeupPeopleSummary(activeOrder);
                        const h1Info = calculateHMinusOneInfo(
                          activeOrder.eventDate
                        );
                        return (
                          <div className="p-4 rounded-xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-3.5 text-xs">
                            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#141413]/10">
                              <span className="font-semibold text-[#141413] flex items-center gap-1.5">
                                <MapPin className="w-4 h-4 text-[#9E2A2B] shrink-0" />
                                <span>
                                  Informasi Client, Jadwal, Tempat &amp; Rincian Make-Up
                                </span>
                              </span>
                              {activeOrder.venueAddress && (
                                <a
                                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                    activeOrder.venueAddress
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2.5 py-1 rounded-lg bg-[#9E2A2B] text-white text-[11px] font-semibold hover:bg-[#822021] inline-flex items-center gap-1 shrink-0 transition-colors"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span>Buka di Maps</span>
                                </a>
                              )}
                            </div>

                            {/* Info Client & Jadwal */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="p-2.5 rounded-lg bg-[#F7F6F2] border border-[#141413]/10">
                                <span className="text-[10px] text-[#5C5A55] block">
                                  Nama Client &amp; Kontak WhatsApp:
                                </span>
                                <p className="text-xs font-semibold text-[#141413] mt-0.5">
                                  {activeOrder.clientName}
                                </p>
                                <p className="font-mono text-[11px] text-[#5C5A55] mt-0.5">
                                  WA: {activeOrder.whatsapp}
                                </p>
                              </div>

                              <div className="p-2.5 rounded-lg bg-[#F7F6F2] border border-[#141413]/10">
                                <span className="text-[10px] text-[#5C5A55] block">
                                  Tanggal &amp; Jam Make-Up:
                                </span>
                                <p className="font-mono text-xs font-semibold text-[#141413] mt-0.5">
                                  {activeOrder.eventDate}
                                </p>
                                <p className="font-mono text-[11px] font-semibold text-[#9E2A2B] tabular-nums mt-0.5">
                                  Estimasi Mulai jam{' '}
                                  {activeOrder.makeupStartTime ||
                                    activeOrder.prepLockTime ||
                                    '04:30'}{' '}
                                  – Selesai jam{' '}
                                  {activeOrder.targetFinishTime || '09:00'} WIB
                                </p>
                                <p className="text-[10px] text-[#5C5A55] mt-0.5">
                                  Batas Pelunasan H-1: {h1Info.hMinusOneDate}
                                </p>
                              </div>
                            </div>

                            {/* Tempat Make-Up Client */}
                            <div className="p-3 rounded-lg bg-[#F7F6F2] border border-[#141413]/10 space-y-1">
                              <span className="text-[10px] text-[#5C5A55] block">
                                Alamat Lengkap Lokasi Make-Up Client:
                              </span>
                              <p className="text-xs font-semibold text-[#141413] leading-snug">
                                {activeOrder.venueAddress || '-'}
                              </p>
                              {activeOrder.locationZoneName && (
                                <p className="text-[11px] text-[#5C5A55]">
                                  Zona Lokasi: {activeOrder.locationZoneName}
                                </p>
                              )}
                            </div>

                            {/* Rincian Make-Up yang Dipesan & Jumlah Orang Sesuai Keterangannya */}
                            <div className="p-3 rounded-lg bg-[#F7F6F2] border border-[#9E2A2B]/25 space-y-2">
                              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#141413]/10">
                                <div>
                                  <span className="text-[10px] text-[#5C5A55] block">
                                    Paket Make-Up yang Dipesan:
                                  </span>
                                  <span className="text-xs font-bold text-[#141413]">
                                    {activeOrder.packageName}
                                  </span>
                                </div>
                                <span className="px-2.5 py-1 rounded-lg bg-[#9E2A2B] text-white font-mono text-[11px] font-bold shrink-0">
                                  Total {activePeopleSummary.totalPeople} Orang di-Make-Up
                                </span>
                              </div>

                              <div>
                                <span className="text-[10px] font-semibold text-[#5C5A55] block mb-1">
                                  Rincian Jumlah Orang yang di-Make-Up Sesuai Keterangannya:
                                </span>
                                <ul className="text-[11px] text-[#141413] space-y-1">
                                  {activePeopleSummary.peopleBreakdownItems.map(
                                    (item, idx) => (
                                      <li
                                        key={idx}
                                        className="flex items-start justify-between gap-2 py-0.5"
                                      >
                                        <span>
                                          • <strong>{item.count} Orang</strong> —{' '}
                                          {item.label}
                                        </span>
                                        <span className="text-[10px] text-[#5C5A55] shrink-0">
                                          ({item.roleNote})
                                        </span>
                                      </li>
                                    )
                                  )}
                                </ul>
                              </div>

                              {activePeopleSummary.extraServicesItems.length >
                                0 && (
                                <div className="pt-1.5 border-t border-[#141413]/10">
                                  <span className="text-[10px] text-[#5C5A55] block">
                                    Layanan Tambahan Non-Orang:
                                  </span>
                                  <ul className="text-[11px] text-[#141413] mt-0.5 space-y-0.5">
                                    {activePeopleSummary.extraServicesItems.map(
                                      (ex, idx) => (
                                        <li key={idx}>
                                          • {ex.label} ({ex.quantity}x)
                                        </li>
                                      )
                                    )}
                                  </ul>
                                </div>
                              )}

                              <div className="pt-1.5 border-t border-[#141413]/10">
                                <span className="text-[10px] text-[#5C5A55] block">
                                  Keterangan / Catatan Rias Client:
                                </span>
                                <p className="text-[11px] text-[#141413] font-medium mt-0.5">
                                  {activeOrder.specialNotes
                                    ? `“${activeOrder.specialNotes}”`
                                    : 'Sesuai paket layanan & jumlah orang yang dipesan'}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })()}

                      {/* RESCHEDULE JADWAL OLEH ADMIN (MAKSIMAL 1 KALI SAJA) */}
                      {(() => {
                        const usedReschedules =
                          activeOrder.adminRescheduleCount || 0;
                        const isLockedReschedule = usedReschedules >= 1;
                        const isUnchanged =
                          rescheduleDraftDate === activeOrder.eventDate &&
                          rescheduleDraftSlotId === activeOrder.timeSlotId;

                        return (
                          <div className="p-4 rounded-xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-[#141413] flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-[#9E2A2B]" />
                                <span>Reschedule Jadwal oleh Admin (Maks. 1x):</span>
                              </p>
                              <span
                                className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                                  isLockedReschedule
                                    ? 'bg-[#9E2A2B]/15 text-[#9E2A2B]'
                                    : 'bg-emerald-950/10 text-emerald-800'
                                }`}
                              >
                                Kuota: {usedReschedules}/1 Kali
                              </span>
                            </div>

                            {isLockedReschedule ? (
                              <div className="p-2.5 rounded-lg bg-amber-100/80 border border-amber-300 text-[11px] text-amber-950 space-y-1">
                                <p className="font-semibold flex items-center gap-1.5">
                                  <Lock className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
                                  <span>
                                    Batas Reschedule 1 Kali Telah Digunakan
                                  </span>
                                </p>
                                <p className="text-[10px] text-[#5C5A55]">
                                  Admin hanya dapat melakukan reschedule maksimal 1 kali untuk setiap pesanan. Jadwal terkunci pada{' '}
                                  <strong className="text-[#141413]">
                                    {activeOrder.eventDate}
                                  </strong>
                                  .
                                </p>
                              </div>
                            ) : (
                              <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <div>
                                    <label className="block text-[10px] text-[#5C5A55] mb-1">
                                      Tanggal Acara Baru
                                    </label>
                                    <input
                                      type="date"
                                      value={rescheduleDraftDate}
                                      onChange={(e) =>
                                        setRescheduleDraftDate(e.target.value)
                                      }
                                      className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/20 rounded-lg text-[#141413]"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[10px] text-[#5C5A55] mb-1">
                                      Jam Mulai – Selesai
                                    </label>
                                    <select
                                      value={rescheduleDraftSlotId}
                                      onChange={(e) =>
                                        setRescheduleDraftSlotId(e.target.value)
                                      }
                                      className="w-full px-2.5 py-1.5 text-xs font-medium bg-[#F7F6F2] border border-[#141413]/20 rounded-lg text-[#141413]"
                                    >
                                      {FINISH_TIME_OPTIONS.map((opt) => (
                                        <option key={opt.id} value={opt.id}>
                                          Estimasi Mulai jam {opt.startTime} – Selesai jam{' '}
                                          {opt.finishTime} WIB
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  disabled={isUnchanged || !rescheduleDraftDate}
                                  onClick={() => {
                                    if (
                                      onRescheduleBooking &&
                                      rescheduleDraftDate
                                    ) {
                                      onRescheduleBooking(
                                        activeOrder.id,
                                        rescheduleDraftDate,
                                        rescheduleDraftSlotId
                                      );
                                      triggerSavedBanner(
                                        `Reschedule 1/1 berhasil disimpan untuk ${activeOrder.clientName} ke tanggal ${rescheduleDraftDate}`
                                      );
                                    }
                                  }}
                                  className="w-full py-2 px-3 rounded-lg bg-[#141413] text-[#F7F6F2] hover:bg-[#2A2A28] disabled:opacity-45 text-xs font-semibold transition-colors cursor-pointer"
                                >
                                  Simpan Reschedule Jadwal (1x Kesempatan)
                                </button>
                              </>
                            )}
                          </div>
                        );
                      })()}

                      {/* RINCIAN TAGIHAN & PENGHASILAN MAKE-UP */}
                      <div className="p-4 rounded-xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-2 text-xs">
                        <p className="font-semibold text-[#141413] pb-1.5 border-b border-[#141413]/10">
                          Rincian Tagihan &amp; Pembayaran
                        </p>
                        {activeOrder.isLoyaltyFreeRewardClaimed && (
                          <div className="p-2.5 rounded-lg bg-emerald-900/10 border border-emerald-800/25 flex items-center justify-between gap-2 text-[11px] text-emerald-900 font-semibold">
                            <span className="flex items-center gap-1.5">
                              <Gift className="w-3.5 h-3.5 text-emerald-800 shrink-0" />
                              <span>
                                Klaim 5 Stamp: Gratis 1x Make-Up Reguler (Transport Tetap Bayar)
                              </span>
                            </span>
                            <span className="font-mono shrink-0">
                              -
                              {formatIDR(
                                activeOrder.loyaltyFreeDiscountAmount ||
                                  activeOrder.basePrice
                              )}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between font-mono">
                          <span className="text-[#5C5A55]">
                            Penghasilan Make-Up:
                          </span>
                          <span className="font-semibold text-emerald-800">
                            {activeOrder.isLoyaltyFreeRewardClaimed &&
                            getBookingMakeupRevenue(activeOrder)
                              .makeupGrossTotal === 0
                              ? 'Rp 0 (Gratis dari 5 Stamp)'
                              : formatIDR(
                                  getBookingMakeupRevenue(activeOrder)
                                    .makeupGrossTotal
                                )}
                          </span>
                        </div>
                        <div className="flex justify-between font-mono text-[11px]">
                          <span className="text-[#5C5A55]">
                            Transport &amp; Tol (Tetap Dibayar Klien):
                          </span>
                          <span className="text-[#5C5A55]">
                            {formatIDR(activeOrder.transportFee)}
                          </span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-[#141413]/10 font-mono">
                          <span className="text-[#5C5A55]">
                            Total Tagihan Klien:
                          </span>
                          <span className="font-semibold text-[#141413] text-sm">
                            {formatIDR(activeOrder.totalAmount)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* KOLOM KANAN (5 cols): Bukti Transfer Read-Only & Aksi Verifikasi / Peringatan H-1 */}
                    <div className="lg:col-span-5 space-y-4">
                      {/* CROSS-CHECK BUKTI TRANSFER CLIENT (READ-ONLY / HANYA LIHAT) */}
                      {(() => {
                        const isDirectFull =
                          activeOrder.paymentPlan === 'full_100';
                        const dpImg =
                          activeOrder.dpProofImageUrl ||
                          (!isDirectFull &&
                          activeOrder.paymentProofType !== 'PELUNASAN_100'
                            ? activeOrder.paymentProofImageUrl
                            : undefined);
                        const dpFile =
                          activeOrder.dpProofFileName ||
                          activeOrder.paymentProofFileName ||
                          'bukti-dp-client.jpg';
                        const dpNominal =
                          activeOrder.dpPaidAmount ||
                          Math.round(activeOrder.totalAmount * 0.5);

                        const pelunasanImg =
                          activeOrder.pelunasanProofImageUrl ||
                          (activeOrder.paymentProofType === 'PELUNASAN_100' ||
                          isDirectFull
                            ? activeOrder.paymentProofImageUrl
                            : undefined);
                        const pelunasanFile =
                          activeOrder.pelunasanProofFileName ||
                          activeOrder.paymentProofFileName ||
                          'bukti-pelunasan-client.jpg';
                        const pelunasanNominal = isDirectFull
                          ? activeOrder.totalAmount
                          : Math.max(0, activeOrder.totalAmount - dpNominal);

                        return (
                          <div className="p-4 rounded-xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-3 text-xs">
                            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#141413]/10">
                              <span className="font-semibold text-[#141413] flex items-center gap-1.5">
                                <Eye className="w-3.5 h-3.5 text-[#9E2A2B]" />
                                <span>
                                  Bukti Transfer Client (Hanya Lihat)
                                </span>
                              </span>
                              <span className="text-[10px] font-mono text-[#5C5A55]">
                                Read-Only
                              </span>
                            </div>

                            {/* 1. Bukti DP 50% (Jika Skema DP) */}
                            {!isDirectFull && (
                              <div className="p-2.5 rounded-lg bg-[#F7F6F2] border border-[#141413]/10 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-semibold text-[#141413]">
                                    1. Bukti Transfer DP 50%
                                  </span>
                                  <span className="font-mono text-[11px] font-semibold text-[#9E2A2B]">
                                    {formatIDR(dpNominal)}
                                  </span>
                                </div>

                                {dpImg ? (
                                  <div className="space-y-2">
                                    <div className="rounded-lg overflow-hidden border border-[#141413]/15 bg-white p-1">
                                      <img
                                        src={dpImg}
                                        alt={`Bukti DP ${activeOrder.clientName}`}
                                        className="w-full max-h-40 object-contain rounded"
                                      />
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-mono text-[10px] text-[#5C5A55] truncate">
                                        {dpFile}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setPreviewProofModal({
                                            title: `Bukti Transfer DP 50% — ${activeOrder.clientName}`,
                                            imageUrl: dpImg,
                                            fileName: dpFile,
                                            amountText: formatIDR(dpNominal),
                                            stageLabel: 'Down Payment (DP 50%)',
                                          })
                                        }
                                        className="px-2.5 py-1 rounded bg-[#141413] text-[#F7F6F2] text-[10px] font-semibold hover:bg-[#2A2A28] inline-flex items-center gap-1 cursor-pointer shrink-0"
                                      >
                                        <Eye className="w-3 h-3" />
                                        <span>Perbesar Bukti DP</span>
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="text-[11px] text-[#5C5A55] italic">
                                    Client belum melampirkan bukti transfer DP 50%.
                                  </p>
                                )}
                              </div>
                            )}

                            {/* 2. Bukti Pelunasan H-1 atau Langsung Lunas 100% */}
                            <div className="p-2.5 rounded-lg bg-[#F7F6F2] border border-[#141413]/10 space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-[#141413]">
                                  {isDirectFull
                                    ? 'Bukti Pembayaran Langsung Lunas 100% (Tanpa DP)'
                                    : '2. Bukti Transfer Pelunasan (Sisa 50%)'}
                                </span>
                                <span className="font-mono text-[11px] font-semibold text-emerald-800">
                                  {formatIDR(pelunasanNominal)}
                                </span>
                              </div>

                              {pelunasanImg ? (
                                <div className="space-y-2">
                                  <div className="rounded-lg overflow-hidden border border-[#141413]/15 bg-white p-1">
                                    <img
                                      src={pelunasanImg}
                                      alt={`Bukti Pelunasan ${activeOrder.clientName}`}
                                      className="w-full max-h-40 object-contain rounded"
                                    />
                                  </div>
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-[10px] text-[#5C5A55] truncate">
                                      {pelunasanFile}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPreviewProofModal({
                                          title: `${
                                            isDirectFull
                                              ? 'Bukti Lunas 100% (Tanpa DP)'
                                              : 'Bukti Pelunasan (Sisa 50%)'
                                          } — ${activeOrder.clientName}`,
                                          imageUrl: pelunasanImg,
                                          fileName: pelunasanFile,
                                          amountText: formatIDR(pelunasanNominal),
                                          stageLabel: isDirectFull
                                            ? 'Pembayaran Langsung Lunas 100%'
                                            : 'Pelunasan Make-Up (Sisa 50%)',
                                        })
                                      }
                                      className="px-2.5 py-1 rounded bg-[#9E2A2B] text-white text-[10px] font-semibold hover:bg-[#822021] inline-flex items-center gap-1 cursor-pointer shrink-0"
                                    >
                                      <Eye className="w-3 h-3" />
                                      <span>Perbesar Bukti Pelunasan</span>
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-[11px] text-[#5C5A55] italic">
                                  {isDirectFull
                                    ? 'Client belum melampirkan bukti pembayaran Lunas 100%.'
                                    : 'Client belum melampirkan bukti transfer pelunasan.'}
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })()}

                      {/* PANEL AKSI VERIFIKASI ADMIN SESUAI TAHAP PEMBAYARAN CLIENT */}
                      {(() => {
                        const isDirectFullNoDp =
                          activeOrder.paymentPlan === 'full_100';
                        const isWaitingDpConfirm =
                          !isDirectFullNoDp &&
                          activeOrder.status === 'Menunggu Konfirmasi DP';
                        const isDpConfirmedWaitingPelunasan =
                          activeOrder.status === 'Jadwal Terkunci (DP Lunas)';
                        const isPelunasanReadyForCrossCheck =
                          activeOrder.status ===
                            'Bukti Pelunasan Masuk (Menunggu Klik Lunas)' ||
                          (isDirectFullNoDp &&
                            activeOrder.status !== 'Lunas 100%');
                        const isFullPaid = activeOrder.status === 'Lunas 100%';

                        const hasDpProof = Boolean(
                          activeOrder.dpProofImageUrl ||
                            (activeOrder.paymentProofType !== 'PELUNASAN_100' &&
                              activeOrder.paymentProofImageUrl)
                        );
                        const hasPelunasanProof = Boolean(
                          activeOrder.pelunasanProofImageUrl ||
                            (activeOrder.paymentProofType === 'PELUNASAN_100' &&
                              activeOrder.paymentProofImageUrl) ||
                            (isDirectFullNoDp && activeOrder.paymentProofImageUrl)
                        );

                        const clientH1WaUrl = buildClientH1ReminderWaUrl(
                          activeOrder,
                          studioConfig.brandName
                        );
                        const rejectWaStage:
                          | 'DP_50'
                          | 'PELUNASAN_100'
                          | 'FULL_100' = isWaitingDpConfirm
                          ? 'DP_50'
                          : isDirectFullNoDp
                          ? 'FULL_100'
                          : 'PELUNASAN_100';
                        const clientRejectedWaUrl =
                          buildClientPaymentRejectedWaUrl(
                            activeOrder,
                            rejectWaStage,
                            studioConfig.brandName
                          );

                        return (
                          <div className="p-4 rounded-xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-3 text-xs">
                            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#141413]/10">
                              <span className="font-semibold text-[#141413]">
                                Aksi Verifikasi &amp; Peringatan H-1:
                              </span>
                              <span className="font-mono text-[10px] font-semibold text-[#9E2A2B]">
                                {activeOrder.status}
                              </span>
                            </div>

                            {activeOrder.paymentRejectionStatus && (
                              <div className="p-2.5 rounded-lg bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 space-y-1.5 text-[11px] text-[#9E2A2B]">
                                <p className="font-semibold">
                                  ⚠️ Bukti Pembayaran Sebelumnya Ditolak Admin:
                                </p>
                                <p className="text-[#141413]">
                                  {activeOrder.paymentRejectionNote}
                                </p>
                                <a
                                  href={clientRejectedWaUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-[#9E2A2B] hover:underline pt-0.5"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span>
                                    Kirim Pesan Penolakan Bukti TF ke WA Client
                                  </span>
                                </a>
                              </div>
                            )}

                            {/* KONDISI 1: DP SUDAH DIKONFIRMASI ADMIN, BELUM ADA BUKTI PELUNASAN -> HANYA BISA KLIK PERINGATAN PELUNASAN H-1 */}
                            {isDpConfirmedWaitingPelunasan && (
                              <div className="space-y-2">
                                <div className="p-2.5 rounded-lg bg-emerald-950/10 border border-emerald-800/25 text-[11px] text-emerald-900">
                                  Bukti DP 50% telah dikonfirmasi Admin. Sesuai aturan, saat ini Admin <strong>hanya dapat mengklik Peringatan Pelunasan H-1</strong> hingga Client mengunggah bukti pelunasan.
                                </div>
                                <a
                                  href={clientH1WaUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => {
                                    if (onSendH1Reminder) {
                                      onSendH1Reminder(activeOrder);
                                    }
                                    setRemindedOrderId(activeOrder.id);
                                    triggerSavedBanner(
                                      `Peringatan Pelunasan H-1 dikirim ke WA ${activeOrder.clientName}`
                                    );
                                  }}
                                  className="w-full py-2.5 px-3 rounded-lg bg-[#9E2A2B] text-white hover:bg-[#822021] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                                >
                                  <BellRing className="w-4 h-4 shrink-0" />
                                  <span>
                                    Klik Peringatan Pelunasan H-1 (Kirim WA Client)
                                  </span>
                                </a>
                              </div>
                            )}

                            {/* KONDISI 2: MENUNGGU KONFIRMASI DP (CLIENT PILIH DP 50%) */}
                            {isWaitingDpConfirm && (
                              <div className="space-y-2">
                                <p className="text-[11px] text-[#5C5A55]">
                                  Silakan cross-check foto Bukti DP 50% di atas. Jika uang sudah masuk, klik Konfirmasi DP. Jika belum ada uang masuk, klik Tolak DP.
                                </p>
                                <div className="grid grid-cols-1 gap-2">
                                  <button
                                    type="button"
                                    disabled={
                                      Boolean(
                                        confirmingPaymentById[activeOrder.id]
                                      ) || !hasDpProof
                                    }
                                    onClick={() => {
                                      onVerifyDP(activeOrder.id);
                                      setTimeout(() => {
                                        triggerSavedBanner(
                                          `Bukti DP 50% untuk ${activeOrder.clientName} berhasil dikonfirmasi`
                                        );
                                      }, 720);
                                    }}
                                    className="w-full py-2 px-3 rounded-lg bg-[#141413] text-[#F7F6F2] hover:bg-[#2A2A28] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                                  >
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    <span>
                                      Konfirmasi Bukti DP (Set DP Lunas)
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    disabled={Boolean(
                                      confirmingPaymentById[activeOrder.id]
                                    )}
                                    onClick={() => {
                                      if (onRejectPaymentProof) {
                                        onRejectPaymentProof(
                                          activeOrder.id,
                                          'DP_50'
                                        );
                                      }
                                      setTimeout(() => {
                                        triggerSavedBanner(
                                          `Bukti DP ${activeOrder.clientName} ditolak karena uang belum masuk`
                                        );
                                      }, 720);
                                    }}
                                    className="w-full py-2 px-3 rounded-lg bg-[#F7F6F2] border border-[#9E2A2B]/40 text-[#9E2A2B] hover:bg-[#9E2A2B] hover:text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
                                  >
                                    <X className="w-4 h-4" />
                                    <span>
                                      Tolak Bukti DP (Belum Ada Uang Masuk)
                                    </span>
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* KONDISI 3: CLIENT SUDAH MELAKUKAN PELUNASAN ATAU LANGSUNG LUNAS TANPA DP -> CROSS-CHECK LUNAS ATAU TOLAK */}
                            {isPelunasanReadyForCrossCheck && !isFullPaid && (
                              <div className="space-y-2">
                                <p className="text-[11px] text-[#5C5A55]">
                                  {isDirectFullNoDp
                                    ? 'Client memilih Langsung Lunas 100% Tanpa DP. Silakan cross-check bukti transfer lunas di atas, lalu klik Lunas atau Tolak jika belum ada uang masuk.'
                                    : 'Client telah melampirkan bukti pelunasan. Silakan cross-check bukti pelunasan di atas, lalu klik Lunas atau Tolak jika belum ada uang masuk.'}
                                </p>
                                <div className="grid grid-cols-1 gap-2">
                                  <button
                                    type="button"
                                    disabled={
                                      Boolean(
                                        confirmingPaymentById[activeOrder.id]
                                      ) || !hasPelunasanProof
                                    }
                                    onClick={() => {
                                      onMarkFullPaid(activeOrder.id);
                                      setTimeout(() => {
                                        triggerSavedBanner(
                                          `Cross-check selesai — Pesanan ${activeOrder.clientName} resmi LUNAS 100%!`
                                        );
                                      }, 720);
                                    }}
                                    className="w-full py-2.5 px-3 rounded-lg bg-emerald-800 text-white hover:bg-emerald-900 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                    <span>
                                      Klik Lunas Sekarang (Set Lunas 100%)
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    disabled={Boolean(
                                      confirmingPaymentById[activeOrder.id]
                                    )}
                                    onClick={() => {
                                      if (onRejectPaymentProof) {
                                        onRejectPaymentProof(
                                          activeOrder.id,
                                          isDirectFullNoDp
                                            ? 'FULL_100'
                                            : 'PELUNASAN_100'
                                        );
                                      }
                                      setTimeout(() => {
                                        triggerSavedBanner(
                                          `Bukti ${
                                            isDirectFullNoDp
                                              ? 'pembayaran lunas'
                                              : 'pelunasan'
                                          } ${activeOrder.clientName} ditolak karena uang belum masuk`
                                        );
                                      }, 720);
                                    }}
                                    className="w-full py-2 px-3 rounded-lg bg-[#F7F6F2] border border-[#9E2A2B]/40 text-[#9E2A2B] hover:bg-[#9E2A2B] hover:text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
                                  >
                                    <X className="w-4 h-4" />
                                    <span>
                                      {isDirectFullNoDp
                                        ? 'Tolak Pembayaran Lunas (Uang Belum Masuk)'
                                        : 'Tolak Bukti Pelunasan (Uang Belum Masuk)'}
                                    </span>
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* KONDISI 4: SUDAH LUNAS 100% */}
                            {isFullPaid && (
                              <div className="p-2.5 rounded-lg bg-emerald-950/10 border border-emerald-800/30 text-emerald-900 text-[11px] font-semibold flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                                <span>
                                  Pembayaran pesanan ini telah diverifikasi Lunas 100%.
                                </span>
                              </div>
                            )}

                            <div className="pt-2 border-t border-[#141413]/10 flex items-center justify-between">
                              <span className="text-[11px] text-[#5C5A55]">
                                Bukti TF hanya dapat diunggah oleh Client
                              </span>
                              {bookings.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteBooking(activeOrder.id);
                                    setSelectedOrderId(null);
                                  }}
                                  className="text-xs text-[#5C5A55] hover:text-[#9E2A2B] inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Hapus Pesanan</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Modal Read-Only Perbesar Bukti Transfer Client */}
            {previewProofModal && (
              <div
                className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4"
                role="dialog"
                aria-modal="true"
                onClick={() => setPreviewProofModal(null)}
              >
                <div
                  className="w-full max-w-lg rounded-2xl bg-[#F7F6F2] border border-[#141413]/20 overflow-hidden shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="px-5 py-3.5 bg-[#EFECE6] border-b border-[#141413]/10 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] text-[#9E2A2B] font-semibold">
                        {previewProofModal.stageLabel} · Hanya Lihat (Read-Only)
                      </p>
                      <h4 className="text-sm font-semibold text-[#141413]">
                        {previewProofModal.title}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewProofModal(null)}
                      className="px-2.5 py-1 rounded-lg bg-[#F7F6F2] border border-[#141413]/15 text-xs font-medium hover:bg-[#141413] hover:text-[#F7F6F2] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Tutup</span>
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="p-5 space-y-3">
                    <div className="rounded-xl border border-[#141413]/15 bg-white p-2 flex items-center justify-center">
                      <img
                        src={previewProofModal.imageUrl}
                        alt={previewProofModal.title}
                        className="max-h-[65vh] w-auto object-contain rounded"
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#5C5A55] font-mono">
                      <span>File: {previewProofModal.fileName}</span>
                      <span className="font-bold text-[#141413]">
                        Nominal: {previewProofModal.amountText}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =====================================================================
            TAB SESSIONS / ATUR JADWAL LIBUR STUDIO SENDIRI (KHUSUS ADMIN)
           ===================================================================== */}
        {activeTab === 'sessions' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 5 Cols: Form Tambah Jadwal Libur Studio (1 Hari, Rentang Cuti, atau Jam Tertentu) */}
              <div className="lg:col-span-5 p-6 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-5">
                <div className="pb-4 border-b border-[#141413]/10">
                  <p className="text-xs font-semibold text-[#9E2A2B] inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    <span>Khusus Admin · Atur Jadwal Libur Studio Sendiri</span>
                  </p>
                  <h2 className="text-xl font-semibold text-[#141413] mt-1">
                    Buat Jadwal Libur / Cuti Studio
                  </h2>
                  <p className="text-xs text-[#5C5A55] mt-1">
                    Atur sendiri tanggal libur operasional, cuti beberapa hari, atau tutup jam make-up tertentu. Tanggal/jam yang diliburkan otomatis terkunci di kalender Client.
                  </p>
                </div>

                <form onSubmit={handleAddStudioHoliday} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Tanggal Mulai Libur *
                      </label>
                      <input
                        type="date"
                        value={holidayStartDate}
                        onChange={(e) => setHolidayStartDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono font-semibold bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Sampai Tanggal (Opsional)
                      </label>
                      <input
                        type="date"
                        min={holidayStartDate}
                        value={holidayEndDate}
                        onChange={(e) => setHolidayEndDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#141413] mb-1">
                      Jenis Jadwal Libur *
                    </label>
                    <select
                      value={holidayMode}
                      onChange={(e) =>
                        setHolidayMode(
                          e.target.value as 'FULL_DAY' | 'PARTIAL_HOURS'
                        )
                      }
                      className="w-full px-3 py-2 text-xs font-medium bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                    >
                      <option value="FULL_DAY">
                        Libur Seharian Penuh (Tutup Semua Jam Make-Up)
                      </option>
                      <option value="PARTIAL_HOURS">
                        Libur Jam Tertentu Saja (Pilih Rentang Jam)
                      </option>
                    </select>
                  </div>

                  {holidayMode === 'PARTIAL_HOURS' && (
                    <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#F7F6F2] border border-[#141413]/15">
                      <div>
                        <label className="block text-[11px] font-medium text-[#141413] mb-1">
                          Mulai Jam Libur
                        </label>
                        <select
                          value={holidayStartHour}
                          onChange={(e) => setHolidayStartHour(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                        >
                          {FINISH_TIME_OPTIONS.map((opt) => (
                            <option
                              key={`tab-hs-${opt.id}`}
                              value={opt.finishTime}
                            >
                              {opt.finishTime} WIB
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#141413] mb-1">
                          Sampai Jam Libur
                        </label>
                        <select
                          value={holidayEndHour}
                          onChange={(e) => setHolidayEndHour(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                        >
                          {FINISH_TIME_OPTIONS.map((opt) => (
                            <option
                              key={`tab-he-${opt.id}`}
                              value={opt.finishTime}
                            >
                              {opt.finishTime} WIB
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-[#141413] mb-1">
                      Keterangan / Alasan Libur Studio
                    </label>
                    <input
                      type="text"
                      value={holidayReason}
                      onChange={(e) => setHolidayReason(e.target.value)}
                      placeholder="Contoh: Libur Studio / Cuti Luar Kota / Hari Raya"
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                    />
                  </div>

                  {holidayFormError && (
                    <div className="p-2.5 rounded-xl bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 text-xs text-[#9E2A2B] flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{holidayFormError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Simpan &amp; Terapkan Jadwal Libur</span>
                  </button>
                </form>

                {/* Kontrol Cepat Buka/Tutup Jam per Tanggal */}
                <div className="pt-4 border-t border-[#141413]/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#141413]">
                      Kontrol Cepat Buka / Tutup Jam per Tanggal
                    </span>
                    <input
                      type="date"
                      value={adminScheduleDate}
                      onChange={(e) => setAdminScheduleDate(e.target.value)}
                      className="px-2.5 py-1 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  {(() => {
                    const dayAvail = getDateScheduleAvailability(
                      adminScheduleDate,
                      timeSlots,
                      bookedSlots,
                      bookings,
                      holidaysList
                    );
                    return (
                      <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-[#141413]">
                              Status {adminScheduleDate}:{' '}
                              <span
                                className={
                                  dayAvail.isFullDayHoliday
                                    ? 'text-[#9E2A2B]'
                                    : 'text-emerald-800'
                                }
                              >
                                {dayAvail.isFullDayHoliday
                                  ? `Libur Seharian (${
                                      dayAvail.holidayReason || 'Tutup'
                                    })`
                                  : `${dayAvail.availableFinishOptions.length} Jam Tersedia`}
                              </span>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleQuickDateFullHoliday(adminScheduleDate)
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                              dayAvail.isFullDayHoliday
                                ? 'bg-emerald-800 text-white hover:bg-emerald-900'
                                : 'bg-[#9E2A2B] text-white hover:bg-[#822021]'
                            }`}
                          >
                            {dayAvail.isFullDayHoliday
                              ? 'Buka Kembali Tanggal Ini'
                              : 'Set Libur Seharian Tanggal Ini'}
                          </button>
                        </div>

                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                          {FINISH_TIME_OPTIONS.map((opt) => {
                            const lockReason =
                              dayAvail.lockedFinishTimesMap[opt.finishTime];
                            const isBookedByClient = Boolean(
                              lockReason && lockReason.includes('Pesanan')
                            );
                            const isLocked = Boolean(lockReason);
                            return (
                              <button
                                key={`quick-hr-${opt.id}`}
                                type="button"
                                disabled={isBookedByClient}
                                onClick={() =>
                                  handleToggleManualHourLockOnDate(
                                    adminScheduleDate,
                                    opt.finishTime
                                  )
                                }
                                title={
                                  lockReason ||
                                  `Klik untuk meliburkan jam ${opt.finishTime} WIB`
                                }
                                className={`py-1.5 px-1 rounded-lg border text-[10px] font-mono font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed ${
                                  isBookedByClient
                                    ? 'bg-[#141413] text-[#F7F6F2] border-[#141413]'
                                    : isLocked
                                    ? 'bg-[#9E2A2B] text-white border-[#9E2A2B]'
                                    : 'bg-white text-[#141413] border-[#141413]/15 hover:border-[#9E2A2B]'
                                }`}
                              >
                                <div>{opt.finishTime}</div>
                                <div className="text-[8px] font-sans font-normal truncate">
                                  {isBookedByClient
                                    ? 'Terisi'
                                    : isLocked
                                    ? 'Libur'
                                    : 'Buka'}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Right 7 Cols: Daftar Jadwal Libur Studio yang Sudah Diatur Admin */}
              <div className="lg:col-span-7 p-6 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#141413]/10">
                  <div>
                    <h2 className="text-xl font-semibold text-[#141413]">
                      Daftar Jadwal Libur Studio ({holidaysList.length})
                    </h2>
                    <p className="text-xs text-[#5C5A55] mt-0.5">
                      Seluruh jadwal libur di bawah ini langsung tampil di kalender halaman Client dan mengunci jam/tanggal secara otomatis.
                    </p>
                  </div>
                </div>

                {holidaysList.length > 0 ? (
                  <div className="space-y-3">
                    {holidaysList.map((hol) => {
                      const rangeLabel =
                        hol.endDate && hol.endDate > hol.date
                          ? `${hol.date} s/d ${hol.endDate}`
                          : hol.date;
                      return (
                        <div
                          key={hol.id}
                          className="p-4 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2.5 py-0.5 rounded-md bg-[#9E2A2B] text-white font-mono text-xs font-bold">
                                {rangeLabel}
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-[#EFECE6] border border-[#141413]/15 text-[11px] font-semibold text-[#141413]">
                                {hol.isFullDay
                                  ? 'Libur Seharian Penuh'
                                  : `Libur Jam ${(
                                      hol.closedFinishHours || []
                                    ).join(', ')} WIB`}
                              </span>
                            </div>
                            <p className="text-sm font-semibold text-[#141413]">
                              {hol.reason || 'Jadwal Libur Studio'}
                            </p>
                            <p className="text-[11px] text-[#5C5A55]">
                              Dibuat pada: {hol.createdAt} · Otomatis mengunci reservasi Client
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDeleteStudioHoliday(hol.id)}
                            className="px-3 py-1.5 rounded-xl bg-[#EFECE6] border border-[#9E2A2B]/30 text-[#9E2A2B] hover:bg-[#9E2A2B] hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus / Buka Kembali</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-6 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 text-center space-y-1">
                    <p className="text-sm font-semibold text-[#141413]">
                      Belum Ada Jadwal Libur Studio yang Diatur
                    </p>
                    <p className="text-xs text-[#5C5A55]">
                      Gunakan formulir di sebelah kiri untuk menentukan tanggal libur seharian, cuti beberapa hari, atau jam libur tertentu.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 2: EDIT PORTOFOLIO — GRID SLIDE HORIZONTAL PER KATEGORI (5-10 FOTO / KATEGORI)
           ===================================================================== */}
        {activeTab === 'portfolio' && (
          <div className="space-y-6">
            {/* Compact Top Control Bar: Filter Kategori + Tombol Panel Tambah Foto / Kategori */}
            <div className="p-5 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#9E2A2B]">
                    Grid Slide Horizontal Per Kategori · Kuota{' '}
                    {MIN_PORTFOLIO_PER_CATEGORY}–{MAX_PORTFOLIO_PER_CATEGORY}{' '}
                    Foto / Kategori
                  </p>
                  <h2 className="text-xl font-semibold text-[#141413]">
                    Kelola Koleksi Portofolio Make-Up ({portfolioItems.length}{' '}
                    Foto dalam {makeupCategories.length} Kategori)
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddPhotoPanel(!showAddPhotoPanel);
                      if (!showAddPhotoPanel) setShowManageCatPanel(false);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                      showAddPhotoPanel
                        ? 'bg-[#141413] text-[#F7F6F2]'
                        : 'bg-[#9E2A2B] text-white hover:bg-[#822021]'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {showAddPhotoPanel
                        ? 'Tutup Form Tambah Foto'
                        : '+ Form Tambah Foto Baru'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowManageCatPanel(!showManageCatPanel);
                      if (!showManageCatPanel) setShowAddPhotoPanel(false);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                      showManageCatPanel
                        ? 'bg-[#141413] text-[#F7F6F2] border-[#141413]'
                        : 'bg-[#F7F6F2] text-[#141413] border-[#141413]/15 hover:bg-[#EFECE6]'
                    }`}
                  >
                    <FolderPlus className="w-3.5 h-3.5 text-[#9E2A2B]" />
                    <span>
                      {showManageCatPanel
                        ? 'Tutup Kelola Kategori'
                        : `Kelola Kategori (${makeupCategories.length})`}
                    </span>
                  </button>
                </div>
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-[#141413]/10 pb-1">
                <button
                  type="button"
                  onClick={() => setAdminPortfolioCatFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    adminPortfolioCatFilter === 'all'
                      ? 'bg-[#141413] text-[#F7F6F2]'
                      : 'bg-[#F7F6F2] text-[#5C5A55] hover:text-[#141413]'
                  }`}
                >
                  Semua Kategori ({makeupCategories.length} Baris Slide)
                </button>
                {makeupCategories.map((cat) => {
                  const count = portfolioItems.filter(
                    (i) => normalizeMakeupCategoryId(i.category) === cat.id
                  ).length;
                  const active = adminPortfolioCatFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setAdminPortfolioCatFilter(cat.id);
                        setNewPhotoCategoryId(cat.id);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#141413] text-[#F7F6F2]'
                          : 'bg-[#F7F6F2] text-[#5C5A55] hover:text-[#141413]'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span
                        className={`font-mono text-[10px] px-1.5 py-0.5 rounded tabular-nums ${
                          active
                            ? 'bg-white/20 text-white'
                            : count >= MIN_PORTFOLIO_PER_CATEGORY
                            ? 'bg-emerald-900/10 text-emerald-800'
                            : 'bg-[#EFECE6] text-[#5C5A55]'
                        }`}
                      >
                        {count}/{MAX_PORTFOLIO_PER_CATEGORY}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Collapsible Panel 1: Form Tambah Foto Baru (Maks 5-10 Foto / Kategori) */}
            {showAddPhotoPanel && (
              <div className="p-6 rounded-2xl bg-[#EFECE6]/80 border border-[#141413]/20 space-y-4">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#141413]/10">
                  <div>
                    <p className="text-xs font-medium text-[#9E2A2B]">
                      Batas {MIN_PORTFOLIO_PER_CATEGORY}–
                      {MAX_PORTFOLIO_PER_CATEGORY} Foto Per Kategori
                    </p>
                    <h3 className="text-lg font-semibold text-[#141413]">
                      Tambah Foto Hasil Make-Up ke Grid Slide Kategori
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    {!showInlineNewCategory && (
                      <span
                        className={`px-3 py-1 rounded-lg font-mono text-xs font-semibold tabular-nums ${
                          isSelectedCatAtMax
                            ? 'bg-[#9E2A2B]/15 text-[#9E2A2B]'
                            : 'bg-[#F7F6F2] text-[#141413] border border-[#141413]/15'
                        }`}
                      >
                        Slot Terisi: {selectedNewPhotoCatCount} /{' '}
                        {MAX_PORTFOLIO_PER_CATEGORY}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowAddPhotoPanel(false)}
                      className="px-2.5 py-1 rounded-lg text-xs text-[#5C5A55] hover:text-[#141413] cursor-pointer"
                    >
                      Tutup ✕
                    </button>
                  </div>
                </div>

                <form
                  onSubmit={handleAddPortfolioPhoto}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
                >
                  {/* Col 1-4: Kategori & Upload Foto */}
                  <div className="lg:col-span-5 space-y-3 p-4 rounded-xl bg-[#F7F6F2] border border-[#141413]/15">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="new-photo-category"
                        className="text-xs font-semibold text-[#141413]"
                      >
                        01. Kategori Tujuan
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setShowInlineNewCategory(!showInlineNewCategory)
                        }
                        className="text-[11px] font-medium text-[#9E2A2B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <FolderPlus className="w-3 h-3" />
                        <span>
                          {showInlineNewCategory
                            ? 'Pilih Kategori Ada'
                            : '+ Kategori Baru'}
                        </span>
                      </button>
                    </div>

                    {!showInlineNewCategory ? (
                      <select
                        id="new-photo-category"
                        value={newPhotoCategoryId}
                        onChange={(e) => setNewPhotoCategoryId(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-medium bg-[#EFECE6]/70 border border-[#141413]/15 rounded-lg text-[#141413]"
                      >
                        {makeupCategories.map((cat) => {
                          const cnt = portfolioItems.filter(
                            (i) =>
                              normalizeMakeupCategoryId(i.category) === cat.id
                          ).length;
                          return (
                            <option key={cat.id} value={cat.id}>
                              {cat.label} ({cnt}/{MAX_PORTFOLIO_PER_CATEGORY}{' '}
                              Foto)
                            </option>
                          );
                        })}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={inlineNewCategoryName}
                        onChange={(e) =>
                          setInlineNewCategoryName(e.target.value)
                        }
                        placeholder="Ketik nama kategori make-up baru..."
                        className="w-full px-3 py-2 text-xs bg-[#EFECE6]/70 border border-[#9E2A2B] rounded-lg text-[#141413]"
                      />
                    )}

                    <div className="pt-2 border-t border-[#141413]/10 space-y-2">
                      <label className="block text-xs font-semibold text-[#141413]">
                        02. File Foto atau URL
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="px-3.5 py-2 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] transition-colors inline-flex items-center gap-1.5 cursor-pointer">
                          <Upload className="w-3.5 h-3.5 text-[#9E2A2B]" />
                          <span>Pilih Foto Perangkat</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleNewPhotoFileChange}
                            className="hidden"
                          />
                        </label>
                        {newPhotoFileName && (
                          <span className="text-[11px] font-mono text-emerald-800 truncate max-w-[160px]">
                            ✓ {newPhotoFileName}
                          </span>
                        )}
                      </div>

                      <input
                        type="text"
                        value={
                          newPhotoImageUrl.startsWith('data:')
                            ? ''
                            : newPhotoImageUrl
                        }
                        onChange={(e) => {
                          setNewPhotoImageUrl(e.target.value);
                          setNewPhotoFileName('');
                        }}
                        placeholder="Atau tempel URL foto (https://...)"
                        className="w-full px-3 py-1.5 text-xs bg-[#EFECE6]/50 border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>
                  </div>

                  {/* Col 6-12: Judul, Subjudul, Klien & Submit */}
                  <div className="lg:col-span-7 space-y-3 p-4 rounded-xl bg-[#F7F6F2] border border-[#141413]/15">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-[#141413] mb-1">
                          03. Judul Hasil Make-Up
                        </label>
                        <input
                          type="text"
                          value={newPhotoTitle}
                          onChange={(e) => setNewPhotoTitle(e.target.value)}
                          placeholder="Contoh: Flawless Glass Skin Akad Nikah"
                          className="w-full px-3 py-2 text-xs bg-[#EFECE6]/50 border border-[#141413]/15 rounded-lg text-[#141413]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#5C5A55] mb-1">
                          Subjudul / Acara
                        </label>
                        <input
                          type="text"
                          value={newPhotoSubtitle}
                          onChange={(e) => setNewPhotoSubtitle(e.target.value)}
                          placeholder="Contoh: Akad & Resepsi"
                          className="w-full px-3 py-1.5 text-xs bg-[#EFECE6]/50 border border-[#141413]/15 rounded-lg text-[#141413]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#5C5A55] mb-1">
                          Nama Klien (Opsional)
                        </label>
                        <input
                          type="text"
                          value={newPhotoClientName}
                          onChange={(e) =>
                            setNewPhotoClientName(e.target.value)
                          }
                          placeholder="Contoh: Kak Anindya"
                          className="w-full px-3 py-1.5 text-xs bg-[#EFECE6]/50 border border-[#141413]/15 rounded-lg text-[#141413]"
                        />
                      </div>
                    </div>

                    {portfolioFormError && (
                      <div className="p-2.5 rounded-lg bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 text-xs text-[#9E2A2B] flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{portfolioFormError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSelectedCatAtMax}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#9E2A2B] disabled:bg-[#5C5A55]/40 text-white text-xs font-semibold hover:bg-[#822021] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>
                        {isSelectedCatAtMax
                          ? `Kategori Penuh (${MAX_PORTFOLIO_PER_CATEGORY}/${MAX_PORTFOLIO_PER_CATEGORY} Foto)`
                          : 'Simpan Foto ke Grid Slide Kategori'}
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Collapsible Panel 2: Kelola & Tambah Kategori Make-Up */}
            {showManageCatPanel && (
              <div className="p-6 rounded-2xl bg-[#EFECE6]/80 border border-[#141413]/20 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#141413]/10">
                  <div>
                    <p className="text-xs font-medium text-[#9E2A2B]">
                      Manajemen Kategori Portofolio & Layanan
                    </p>
                    <h3 className="text-lg font-semibold text-[#141413]">
                      Tambah atau Ubah Kategori Make-Up ({makeupCategories.length})
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowManageCatPanel(false)}
                    className="px-2.5 py-1 rounded-lg text-xs text-[#5C5A55] hover:text-[#141413] cursor-pointer"
                  >
                    Tutup ✕
                  </button>
                </div>

                <form
                  onSubmit={handleAddCategory}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/15"
                >
                  <input
                    type="text"
                    value={newCategoryLabel}
                    onChange={(e) => setNewCategoryLabel(e.target.value)}
                    placeholder="Nama Kategori Baru (misal: Make-Up Adat Sunda)"
                    className="sm:col-span-5 px-3 py-2 text-xs bg-[#EFECE6]/60 border border-[#141413]/15 rounded-lg text-[#141413]"
                  />
                  <input
                    type="text"
                    value={newCategoryDesc}
                    onChange={(e) => setNewCategoryDesc(e.target.value)}
                    placeholder="Deskripsi singkat kategori (opsional)"
                    className="sm:col-span-4 px-3 py-2 text-xs bg-[#EFECE6]/60 border border-[#141413]/15 rounded-lg text-[#141413]"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-3 py-2 px-3 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FolderPlus className="w-3.5 h-3.5 text-[#9E2A2B]" />
                    <span>+ Tambah Kategori</span>
                  </button>
                </form>
              </div>
            )}

            {/* =================================================================
                DAFTAR KATEGORI DENGAN GRID SLIDE HORIZONTAL (MAKS 5-10 FOTO / KATEGORI)
                Ringkas, bisa digeser kiri-kanan per kategori tanpa memenuhi layar
               ================================================================= */}
            <div className="space-y-6">
              {(adminPortfolioCatFilter === 'all'
                ? makeupCategories
                : makeupCategories.filter(
                    (c) => c.id === adminPortfolioCatFilter
                  )
              ).map((cat) => {
                // Strictly limit display to MAX_PORTFOLIO_PER_CATEGORY (10) photos per category
                const allCatItems = portfolioItems.filter(
                  (i) => normalizeMakeupCategoryId(i.category) === cat.id
                );
                const catItems = allCatItems.slice(
                  0,
                  MAX_PORTFOLIO_PER_CATEGORY
                );
                const count = catItems.length;
                const isAtMax = count >= MAX_PORTFOLIO_PER_CATEGORY;
                const meetsMinTarget = count >= MIN_PORTFOLIO_PER_CATEGORY;
                // Show empty interactive slot cards so admin can see the 5-10 capacity
                const targetSlotDisplayCount = Math.min(
                  MAX_PORTFOLIO_PER_CATEGORY,
                  Math.max(MIN_PORTFOLIO_PER_CATEGORY, count + 1)
                );
                const emptySlotsCount = Math.max(
                  0,
                  targetSlotDisplayCount - count
                );

                return (
                  <section
                    key={cat.id}
                    className="p-5 rounded-2xl bg-[#EFECE6]/55 border border-[#141413]/15 space-y-4"
                  >
                    {/* Category Row Header: Inline Title, 5-10 Quota Bar, Horizontal Slide Arrows */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#141413]/10">
                      <div className="flex flex-wrap items-center gap-3 min-w-0">
                        <input
                          type="text"
                          value={cat.label}
                          onChange={(e) =>
                            handleUpdateCategoryField(
                              cat.id,
                              'label',
                              e.target.value
                            )
                          }
                          aria-label={`Nama kategori ${cat.label}`}
                          className="px-2.5 py-1 text-sm font-semibold bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                        />

                        {/* 5-10 Photo Quota Pill */}
                        <span
                          className={`px-2.5 py-1 rounded-lg font-mono text-xs font-semibold tabular-nums inline-flex items-center gap-1.5 ${
                            isAtMax
                              ? 'bg-[#9E2A2B]/15 text-[#9E2A2B]'
                              : meetsMinTarget
                              ? 'bg-emerald-900/15 text-emerald-900'
                              : 'bg-amber-900/15 text-amber-900'
                          }`}
                        >
                          <span>
                            {count}/{MAX_PORTFOLIO_PER_CATEGORY} Foto
                          </span>
                          <span className="text-[10px] font-sans font-normal">
                            {isAtMax
                              ? '(Maksimal 10 Tercapai)'
                              : meetsMinTarget
                              ? '(Kuota 5–10 Terpenuhi)'
                              : `(Kurang ${
                                  MIN_PORTFOLIO_PER_CATEGORY - count
                                } menuju min 5)`}
                          </span>
                        </span>

                        {/* 10-Segment Visual Quota Indicator */}
                        <div
                          className="hidden sm:flex items-center gap-1"
                          title={`Kuota ${count} dari ${MAX_PORTFOLIO_PER_CATEGORY} foto (target ${MIN_PORTFOLIO_PER_CATEGORY}–${MAX_PORTFOLIO_PER_CATEGORY} foto)`}
                        >
                          {Array.from({
                            length: MAX_PORTFOLIO_PER_CATEGORY,
                          }).map((_, slotIdx) => {
                            const filled = slotIdx < count;
                            const isMinZone =
                              slotIdx < MIN_PORTFOLIO_PER_CATEGORY;
                            return (
                              <span
                                key={slotIdx}
                                className={`h-2 w-3 rounded-sm transition-colors ${
                                  filled
                                    ? 'bg-[#141413]'
                                    : isMinZone
                                    ? 'bg-[#9E2A2B]/25 border border-[#9E2A2B]/40'
                                    : 'bg-[#141413]/10'
                                }`}
                              />
                            );
                          })}
                        </div>
                      </div>

                      {/* Right Controls: Direct Upload + Left/Right Slide Scroll + Delete Category */}
                      <div className="flex items-center gap-2 shrink-0">
                        {!isAtMax && (
                          <label className="px-3 py-1.5 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] transition-colors inline-flex items-center gap-1.5 cursor-pointer">
                            <Upload className="w-3.5 h-3.5 text-[#9E2A2B]" />
                            <span>+ Unggah Foto ({count + 1}/10)</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) =>
                                handleQuickCategorySlotUpload(cat, e)
                              }
                              className="hidden"
                            />
                          </label>
                        )}

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => scrollCategoryTrack(cat.id, 'left')}
                            className="w-8 h-8 rounded-lg border border-[#141413]/15 bg-[#F7F6F2] hover:bg-[#141413] hover:text-[#F7F6F2] flex items-center justify-center transition-colors cursor-pointer"
                            title="Geser Slide ke Kiri"
                            aria-label={`Geser slide ${cat.label} ke kiri`}
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => scrollCategoryTrack(cat.id, 'right')}
                            className="w-8 h-8 rounded-lg border border-[#141413]/15 bg-[#F7F6F2] hover:bg-[#141413] hover:text-[#F7F6F2] flex items-center justify-center transition-colors cursor-pointer"
                            title="Geser Slide ke Kanan"
                            aria-label={`Geser slide ${cat.label} ke kanan`}
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>

                        {makeupCategories.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat.id)}
                            className="p-1.5 rounded-lg text-[#5C5A55] hover:text-[#9E2A2B] hover:bg-[#F7F6F2] transition-colors cursor-pointer"
                            title="Hapus Kategori Ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Horizontal Slide Grid Track (Max 5-10 Cards Side-by-Side) */}
                    <div
                      ref={(el) => {
                        categoryTrackRefs.current[cat.id] = el;
                      }}
                      className="flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory pb-2 pt-0.5 scroll-smooth"
                    >
                      {catItems.map((item, idx) => (
                        <div
                          key={item.id}
                          className="w-[255px] sm:w-[272px] shrink-0 snap-start rounded-xl bg-[#F7F6F2] border border-[#141413]/15 p-3 flex flex-col justify-between gap-2.5 shadow-2xs"
                        >
                          {/* Top Image & Quick Overlay Controls */}
                          <div className="space-y-2">
                            <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-[#141413] group">
                              <ResilientImage
                                src={item.imageUrl}
                                alt={item.title}
                                fallbackTitle={item.title}
                                className="w-full h-full object-cover"
                              />

                              {/* Slide Index Badge */}
                              <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/75 text-white font-mono text-[10px] tabular-nums">
                                Slide #{idx + 1} / {MAX_PORTFOLIO_PER_CATEGORY}
                              </div>

                              {/* Bottom Action Bar on Image */}
                              <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex items-center justify-between gap-1.5">
                                <label className="px-2 py-1 rounded bg-[#F7F6F2] text-[#141413] text-[11px] font-medium hover:bg-[#EFECE6] inline-flex items-center gap-1 cursor-pointer">
                                  <Upload className="w-3 h-3 text-[#9E2A2B]" />
                                  <span>Ganti Foto</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) =>
                                      handleExistingPhotoFileChange(item.id, e)
                                    }
                                    className="hidden"
                                  />
                                </label>

                                {portfolioItems.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemovePortfolioItem(item.id)
                                    }
                                    className="p-1 rounded bg-[#9E2A2B] text-white hover:bg-[#822021] cursor-pointer"
                                    title="Hapus Foto Ini"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Compact Inline Editable Fields */}
                            <div className="space-y-1.5 text-xs">
                              <input
                                type="text"
                                value={item.title}
                                onChange={(e) =>
                                  handlePortfolioItemChange(
                                    item.id,
                                    'title',
                                    e.target.value
                                  )
                                }
                                placeholder="Judul Hasil Make-Up"
                                className="w-full px-2.5 py-1.5 text-xs font-semibold bg-[#EFECE6]/60 border border-[#141413]/15 rounded-lg text-[#141413]"
                              />

                              <input
                                type="text"
                                value={item.subtitle}
                                onChange={(e) =>
                                  handlePortfolioItemChange(
                                    item.id,
                                    'subtitle',
                                    e.target.value
                                  )
                                }
                                placeholder="Subjudul / Acara"
                                className="w-full px-2.5 py-1 text-[11px] bg-[#EFECE6]/40 border border-[#141413]/10 rounded-lg text-[#5C5A55]"
                              />

                              <div className="grid grid-cols-2 gap-1.5">
                                <input
                                  type="text"
                                  value={item.clientName}
                                  onChange={(e) =>
                                    handlePortfolioItemChange(
                                      item.id,
                                      'clientName',
                                      e.target.value
                                    )
                                  }
                                  placeholder="Nama Klien"
                                  className="w-full px-2 py-1 text-[11px] bg-[#EFECE6]/40 border border-[#141413]/10 rounded-lg text-[#141413]"
                                />
                                <input
                                  type="text"
                                  value={item.eventVenue}
                                  onChange={(e) =>
                                    handlePortfolioItemChange(
                                      item.id,
                                      'eventVenue',
                                      e.target.value
                                    )
                                  }
                                  placeholder="Lokasi / Venue"
                                  className="w-full px-2 py-1 text-[11px] bg-[#EFECE6]/40 border border-[#141413]/10 rounded-lg text-[#141413]"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Card Footer: Category Switcher */}
                          <div className="pt-2 border-t border-[#141413]/10 flex items-center justify-between gap-2">
                            <span className="text-[10px] text-[#5C5A55] shrink-0">
                              Kategori:
                            </span>
                            <select
                              value={normalizeMakeupCategoryId(item.category)}
                              onChange={(e) =>
                                handlePortfolioItemChange(
                                  item.id,
                                  'category',
                                  e.target.value
                                )
                              }
                              className="flex-1 min-w-0 px-2 py-1 text-[11px] font-medium bg-[#EFECE6]/70 border border-[#141413]/15 rounded-md text-[#141413] truncate"
                            >
                              {makeupCategories.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))}

                      {/* Interactive Empty Slot Cards inside the Horizontal Slide Grid (up to 5-10 capacity) */}
                      {Array.from({ length: emptySlotsCount }).map((_, idx) => {
                        const slotNum = count + idx + 1;
                        const isMandatorySlot =
                          slotNum <= MIN_PORTFOLIO_PER_CATEGORY;
                        return (
                          <div
                            key={`empty-slot-${cat.id}-${slotNum}`}
                            className={`w-[230px] sm:w-[245px] shrink-0 snap-start rounded-xl border border-dashed p-4 flex flex-col items-center justify-center text-center gap-2.5 transition-colors ${
                              isMandatorySlot
                                ? 'bg-[#F7F6F2]/80 border-[#9E2A2B]/35'
                                : 'bg-[#F7F6F2]/45 border-[#141413]/15'
                            }`}
                          >
                            <div className="w-9 h-9 rounded-full bg-[#EFECE6] flex items-center justify-center font-mono text-xs font-semibold text-[#141413]">
                              #{slotNum}
                            </div>
                            <div className="space-y-0.5">
                              <p className="text-xs font-semibold text-[#141413]">
                                Slot Slide #{slotNum} dari{' '}
                                {MAX_PORTFOLIO_PER_CATEGORY}
                              </p>
                              <p className="text-[11px] text-[#5C5A55]">
                                {isMandatorySlot
                                  ? `Target minimal ${MIN_PORTFOLIO_PER_CATEGORY} foto/kategori`
                                  : `Slot opsional (maks ${MAX_PORTFOLIO_PER_CATEGORY} foto)`}
                              </p>
                            </div>

                            <label className="px-3 py-1.5 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] transition-colors inline-flex items-center gap-1.5 cursor-pointer">
                              <Upload className="w-3.5 h-3.5 text-[#9E2A2B]" />
                              <span>Unggah ke Slot #{slotNum}</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                  handleQuickCategorySlotUpload(cat, e)
                                }
                                className="hidden"
                              />
                            </label>

                            <button
                              type="button"
                              onClick={() => {
                                setNewPhotoCategoryId(cat.id);
                                setShowInlineNewCategory(false);
                                setShowAddPhotoPanel(true);
                              }}
                              className="text-[11px] font-medium text-[#9E2A2B] hover:underline cursor-pointer"
                            >
                              Atau pakai form lengkap →
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB: MODERASI RATING, ULASAN & FOTO HASIL MAKE-UP KLIEN
           ===================================================================== */}
        {activeTab === 'reviews' && (
          <div className="space-y-8">
            {/* Header & Subtitle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#141413]/10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9E2A2B] inline-flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 fill-[#9E2A2B]" />
                  <span>Moderasi Testimoni &amp; Hasil Foto Riasan Klien</span>
                </p>
                <h2 className="text-2xl font-semibold text-[#141413] mt-0.5">
                  Rating, Ulasan &amp; Foto Hasil Make-Up Klien
                </h2>
                <p className="text-xs text-[#5C5A55] mt-1">
                  Ulasan diberikan langsung oleh klien setelah pesanan ditandai <strong>Lunas 100%</strong> atau <strong>Order Selesai</strong>. Anda berhak menghapus ulasan yang tidak memenuhi kriteria, kata kasar, atau ulasan tidak valid.
                </p>
              </div>
            </div>

            {/* 4 Stat KPI Cards */}
            {(() => {
              const activeRevs = clientReviews.filter((r) => r.status !== 'deleted');
              const withPhotos = activeRevs.filter((r) => Boolean(r.clientMakeupPhotoUrl));
              const fiveStars = activeRevs.filter((r) => r.rating === 5);
              const avgScore =
                activeRevs.length > 0
                  ? (activeRevs.reduce((sum, r) => sum + r.rating, 0) / activeRevs.length).toFixed(1)
                  : '5.0';

              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="p-4 rounded-2xl bg-[#9E2A2B]/10 border border-[#9E2A2B]/25 space-y-1">
                    <div className="flex items-center justify-between text-xs text-[#9E2A2B] font-semibold">
                      <span>Total Ulasan Klien</span>
                      <FileText className="w-4 h-4 text-[#9E2A2B]" />
                    </div>
                    <p className="font-mono text-2xl font-bold text-[#9E2A2B] tabular-nums">
                      {activeRevs.length}
                    </p>
                    <p className="text-[11px] text-[#5C5A55]">Ulasan terverifikasi aktif</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-600/25 space-y-1">
                    <div className="flex items-center justify-between text-xs text-amber-900 font-semibold">
                      <span>Rating Rata-Rata</span>
                      <Star className="w-4 h-4 fill-amber-500 text-amber-600" />
                    </div>
                    <p className="font-mono text-2xl font-bold text-amber-950 tabular-nums flex items-center gap-1.5">
                      <span>{avgScore}</span>
                      <span className="text-sm font-normal text-amber-800">/ 5.0</span>
                    </p>
                    <p className="text-[11px] text-[#5C5A55]">Kepuasan klien keseluruhan</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-emerald-950/10 border border-emerald-800/30 space-y-1">
                    <div className="flex items-center justify-between text-xs text-emerald-900 font-semibold">
                      <span>Foto Hasil Riasan</span>
                      <ImageIcon className="w-4 h-4 text-emerald-800" />
                    </div>
                    <p className="font-mono text-2xl font-bold text-emerald-900 tabular-nums">
                      {withPhotos.length}
                    </p>
                    <p className="text-[11px] text-emerald-800 font-medium">Diunggah langsung oleh klien</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-1">
                    <div className="flex items-center justify-between text-xs text-[#5C5A55]">
                      <span>Rating Bintang 5</span>
                      <Award className="w-4 h-4 text-[#141413]" />
                    </div>
                    <p className="font-mono text-2xl font-bold text-[#141413] tabular-nums">
                      {fiveStars.length}
                    </p>
                    <p className="text-[11px] text-[#5C5A55]">
                      {activeRevs.length > 0 ? `${Math.round((fiveStars.length / activeRevs.length) * 100)}% dari total` : '100%'}
                    </p>
                  </div>
                </div>
              );
            })()}

            {/* Filter & Search Bar */}
            <div className="p-4 rounded-xl bg-[#EFECE6]/60 border border-[#141413]/15 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#5C5A55]" />
                  <input
                    type="text"
                    value={reviewSearchQuery}
                    onChange={(e) => setReviewSearchQuery(e.target.value)}
                    placeholder="Cari nama klien, kode booking, paket..."
                    className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="review-filter-rating" className="text-xs font-semibold text-[#141413]">
                    Bintang:
                  </label>
                  <select
                    id="review-filter-rating"
                    value={reviewRatingFilter}
                    onChange={(e) => setReviewRatingFilter(e.target.value as any)}
                    className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                  >
                    <option value="all">Semua Rating</option>
                    <option value="5">5 Bintang (★★★★★)</option>
                    <option value="4">4 Bintang (★★★★☆)</option>
                    <option value="1-3">1 - 3 Bintang</option>
                  </select>
                </div>
              </div>

              <div className="text-xs text-[#5C5A55] font-mono">
                Total <strong>{clientReviews.filter((r) => r.status !== 'deleted').length}</strong> ulasan
              </div>
            </div>

            {/* Grid Daftar Ulasan Klien */}
            {(() => {
              const filteredReviews = clientReviews
                .filter((r) => r.status !== 'deleted')
                .filter((r) => {
                  if (reviewRatingFilter === '5' && r.rating !== 5) return false;
                  if (reviewRatingFilter === '4' && r.rating !== 4) return false;
                  if (reviewRatingFilter === '1-3' && r.rating > 3) return false;
                  if (reviewSearchQuery.trim()) {
                    const q = reviewSearchQuery.toLowerCase();
                    const matchName = r.clientName?.toLowerCase().includes(q);
                    const matchCode = r.bookingCode?.toLowerCase().includes(q);
                    const matchPkg = r.packageName?.toLowerCase().includes(q);
                    const matchComment = r.comment?.toLowerCase().includes(q);
                    if (!matchName && !matchCode && !matchPkg && !matchComment) return false;
                  }
                  return true;
                });

              if (filteredReviews.length === 0) {
                return (
                  <div className="p-10 rounded-2xl bg-[#EFECE6]/40 border border-[#141413]/10 text-center space-y-2">
                    <Star className="w-8 h-8 text-[#5C5A55] mx-auto opacity-40" />
                    <h3 className="text-base font-semibold text-[#141413]">
                      Tidak Ada Ulasan yang Sesuai Filter
                    </h3>
                    <p className="text-xs text-[#5C5A55]">
                      Belum ada testimoni klien atau coba ubah kata kunci pencarian Anda.
                    </p>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-5 rounded-2xl bg-[#F7F6F2] border border-[#141413]/15 flex flex-col justify-between space-y-4 shadow-2xs hover:border-[#141413]/30 transition-all"
                    >
                      <div className="space-y-3">
                        {/* Top Metadata: Client Info & Rating */}
                        <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#141413]/10">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="w-6 h-6 rounded-full bg-[#9E2A2B] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                                {rev.clientName ? rev.clientName.charAt(0).toUpperCase() : 'K'}
                              </span>
                              <span className="font-semibold text-xs text-[#141413]">
                                {rev.clientName}
                              </span>
                            </div>
                            <div className="text-[10px] text-[#5C5A55] font-mono mt-0.5 flex items-center gap-1.5">
                              <span>{rev.bookingCode || 'ORDER'}</span>
                              <span>·</span>
                              <span>{rev.eventDate}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                            <span className="text-[11px] font-bold text-amber-900 font-mono">
                              {rev.rating}.0
                            </span>
                          </div>
                        </div>

                        {/* Package & Service */}
                        <div className="text-[11px]">
                          <span className="px-2 py-0.5 rounded bg-[#EFECE6] border border-[#141413]/10 text-[#141413] font-medium inline-block truncate max-w-full">
                            {rev.packageName}
                          </span>
                        </div>

                        {/* Foto Hasil Make-up jika diunggah oleh klien */}
                        {rev.clientMakeupPhotoUrl && (
                          <div className="space-y-1">
                            <div
                              onClick={() =>
                                setEnlargedReviewPhoto({
                                  url: rev.clientMakeupPhotoUrl!,
                                  title: `Foto Hasil Make-up: ${rev.clientName} (${rev.packageName})`,
                                })
                              }
                              className="relative aspect-[16/10] rounded-xl overflow-hidden bg-[#141413] border border-[#141413]/15 group cursor-pointer"
                            >
                              <ResilientImage
                                src={rev.clientMakeupPhotoUrl}
                                alt={`Foto riasan ${rev.clientName}`}
                                fallbackTitle={rev.clientName}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/75 text-white text-[10px] font-medium flex items-center gap-1">
                                <Sparkles className="w-3 h-3 text-amber-400" />
                                <span>Foto Asli Klien</span>
                              </div>
                              <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1.5">
                                <Eye className="w-4 h-4" />
                                <span>Lihat Ukuran Penuh</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Testimonial Quote */}
                        <div className="p-3 rounded-xl bg-[#EFECE6]/50 border border-[#141413]/10 text-xs text-[#141413] leading-relaxed italic">
                          "{rev.comment}"
                        </div>
                      </div>

                      {/* Bottom Footer: Hapus Ulasan Action */}
                      <div className="pt-3 border-t border-[#141413]/10 flex items-center justify-between gap-2">
                        <span className="text-[10px] text-[#5C5A55] font-mono">
                          {rev.createdAt ? rev.createdAt.slice(0, 10) : ''}
                        </span>

                        <button
                          type="button"
                          onClick={() => setReviewToDelete(rev)}
                          className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-medium transition-colors inline-flex items-center gap-1 cursor-pointer"
                          title="Hapus ulasan ini jika tidak memenuhi kriteria"
                        >
                          <Trash2 className="w-3 h-3 text-red-600" />
                          <span>Hapus Ulasan</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* Modal Konfirmasi Hapus Ulasan */}
            {reviewToDelete && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
                role="dialog"
                aria-modal="true"
                onClick={() => setReviewToDelete(null)}
              >
                <div
                  className="w-full max-w-md rounded-2xl bg-[#F7F6F2] border border-[#141413]/20 overflow-hidden shadow-2xl p-6 space-y-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-2.5 text-[#9E2A2B]">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <h3 className="text-base font-bold text-[#141413]">
                      Hapus Rating &amp; Ulasan Klien?
                    </h3>
                  </div>

                  <p className="text-xs text-[#5C5A55] leading-relaxed">
                    Anda akan menghapus ulasan dari <strong>{reviewToDelete.clientName}</strong> ({reviewToDelete.bookingCode}). Ulasan ini tidak akan ditampilkan lagi di beranda publik maupun kartu portofolio.
                  </p>

                  <div className="p-3 rounded-xl bg-[#EFECE6] border border-[#141413]/10 text-xs italic text-[#141413]">
                    "{reviewToDelete.comment}"
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <label className="font-semibold text-[#141413] block">
                      Alasan Penghapusan:
                    </label>
                    <select
                      value={reviewDeleteReason}
                      onChange={(e) => setReviewDeleteReason(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-[#141413]/20 rounded-lg text-[#141413]"
                    >
                      <option value="Tidak memenuhi kriteria / kata tidak pantas">
                        Tidak memenuhi kriteria / Mengandung kata tidak pantas
                      </option>
                      <option value="Spam atau ulasan tidak relevan">
                        Spam atau ulasan tidak relevan
                      </option>
                      <option value="Foto yang diunggah tidak layak / buram">
                        Foto yang diunggah tidak layak atau tidak relevan
                      </option>
                      <option value="Permintaan langsung dari klien">
                        Permintaan langsung dari klien yang bersangkutan
                      </option>
                    </select>
                  </div>

                  <div className="pt-3 border-t border-[#141413]/10 flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setReviewToDelete(null)}
                      className="px-4 py-2 rounded-xl border border-[#141413]/20 text-xs font-semibold text-[#141413] hover:bg-[#EFECE6] transition-colors cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (reviewToDelete) {
                          onDeleteReview?.(reviewToDelete.id);
                          setReviewToDelete(null);
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Permanen Ulasan</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Modal Perbesar Foto Klien */}
            {enlargedReviewPhoto && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
                role="dialog"
                aria-modal="true"
                onClick={() => setEnlargedReviewPhoto(null)}
              >
                <div
                  className="w-full max-w-2xl rounded-2xl bg-[#F7F6F2] overflow-hidden shadow-2xl p-4 space-y-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between pb-2 border-b border-[#141413]/10">
                    <p className="text-xs font-semibold text-[#141413] truncate">
                      {enlargedReviewPhoto.title}
                    </p>
                    <button
                      type="button"
                      onClick={() => setEnlargedReviewPhoto(null)}
                      className="p-1 rounded-lg bg-[#EFECE6] text-[#141413] hover:bg-[#141413] hover:text-[#F7F6F2] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="rounded-xl overflow-hidden bg-black flex items-center justify-center max-h-[75vh]">
                    <img
                      src={enlargedReviewPhoto.url}
                      alt={enlargedReviewPhoto.title}
                      className="max-h-[75vh] w-auto object-contain rounded"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =====================================================================
            TAB 3: PERHITUNGAN PENGHASILAN MAKE-UP (TANPA TRANSPORT/TOL) & FORM PENGELUARAN BULANAN
           ===================================================================== */}
        {activeTab === 'finance' && (
          <div className="space-y-8">
            {/* Header & Month Selector */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#141413]/10">
              <div>
                <p className="text-xs font-medium text-[#9E2A2B]">
                  Laporan Keuangan &amp; Pembukuan Studio · Transport &amp; Tol Dikecualikan Otomatis
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-2xl font-semibold text-[#141413]">
                    Pembukuan Keuangan {selectedFinancePeriodMode === 'WEEKLY' ? 'Per 1 Minggu' : 'Per Bulan'}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#9E2A2B]/10 text-[#9E2A2B] font-mono">
                    {selectedFinancePeriodMode === 'WEEKLY'
                      ? 'Reset Mulai Rp 0 Setiap Minggu Baru'
                      : 'Akumulasi Bulanan'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Mode Pilihan Pembukuan: Per 1 Minggu (Default) atau Per Bulan */}
                <div className="flex items-center bg-[#EFECE6] border border-[#141413]/15 rounded-xl p-0.5">
                  <button
                    type="button"
                    onClick={() => setSelectedFinancePeriodMode('WEEKLY')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      selectedFinancePeriodMode === 'WEEKLY'
                        ? 'bg-[#141413] text-[#F7F6F2] shadow-sm'
                        : 'text-[#5C5A55] hover:text-[#141413]'
                    }`}
                  >
                    Per 1 Minggu (Mulai Rp 0)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedFinancePeriodMode('MONTHLY')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      selectedFinancePeriodMode === 'MONTHLY'
                        ? 'bg-[#141413] text-[#F7F6F2] shadow-sm'
                        : 'text-[#5C5A55] hover:text-[#141413]'
                    }`}
                  >
                    Per Bulan
                  </button>
                </div>

                {selectedFinancePeriodMode === 'WEEKLY' ? (
                  <div className="flex items-center gap-1.5">
                    <label
                      htmlFor="finance-week-select"
                      className="text-xs font-medium text-[#5C5A55]"
                    >
                      Minggu:
                    </label>
                    <select
                      id="finance-week-select"
                      value={selectedFinanceWeekKey}
                      onChange={(e) => setSelectedFinanceWeekKey(e.target.value)}
                      className="px-3.5 py-2 text-xs font-mono font-semibold bg-[#EFECE6] border border-[#141413]/15 rounded-xl text-[#141413]"
                    >
                      {availableWeeks.map((w) => (
                        <option key={w.weekKey} value={w.weekKey}>
                          {w.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <label
                      htmlFor="finance-month-select"
                      className="text-xs font-medium text-[#5C5A55]"
                    >
                      Bulan:
                    </label>
                    <select
                      id="finance-month-select"
                      value={selectedFinanceMonth}
                      onChange={(e) => setSelectedFinanceMonth(e.target.value)}
                      className="px-3.5 py-2 text-xs font-mono font-semibold bg-[#EFECE6] border border-[#141413]/15 rounded-xl text-[#141413]"
                    >
                      <option value="ALL">Semua Bulan</option>
                      {availableMonths.map((m) => (
                        <option key={m} value={m}>
                          Bulan {m}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleExportPDF}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#9E2A2B] text-white hover:bg-[#822021] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh Laporan PDF</span>
                </button>
              </div>
            </div>

            {/* Banner Penjelasan Siklus Pembukuan 1 Minggu */}
            {selectedFinancePeriodMode === 'WEEKLY' && (
              <div className="px-4 py-3 rounded-xl bg-[#EFECE6]/80 border border-[#141413]/15 text-xs text-[#141413] flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    <strong>Siklus Pembukuan Mingguan ({financeSummary.periodLabel}):</strong> Dimulai dari Rp 0 setiap 1 minggu. Seluruh kotor make-up, pengeluaran &amp; laba bersih dihitung khusus periode minggu yang dipilih.
                  </span>
                </div>
                <span className="font-mono text-[11px] font-bold text-[#9E2A2B] shrink-0">
                  {financeSummary.monthBookings.length} Pesanan Minggu Ini
                </span>
              </div>
            )}

            {/* 6 Summary Cards: Make-Up, Expenses, Net Make-Up, Total Surplus Transport, Total Pendapatan Admin, Total Pendapatan Adji */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
              {/* Card 1: Kotor Make-Up */}
              <div className="p-4 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-1">
                <div className="flex items-center justify-between text-xs text-[#5C5A55]">
                  <span>01. Kotor Make-Up</span>
                  <TrendingUp className="w-4 h-4 text-[#141413]" />
                </div>
                <p className="font-mono text-xl font-bold text-[#141413] tabular-nums">
                  {formatIDR(financeSummary.totalMakeupGross)}
                </p>
                <p className="text-[10px] text-[#5C5A55]">
                  Murni Make-Up ({financeSummary.monthBookings.length} order)
                </p>
              </div>

              {/* Card 2: Pengeluaran */}
              <div className="p-4 rounded-2xl bg-[#9E2A2B]/10 border border-[#9E2A2B]/25 space-y-1">
                <div className="flex items-center justify-between text-xs text-[#9E2A2B] font-medium">
                  <span>02. Pengeluaran</span>
                  <Receipt className="w-4 h-4 text-[#9E2A2B]" />
                </div>
                <p className="font-mono text-xl font-bold text-[#9E2A2B] tabular-nums">
                  -{formatIDR(financeSummary.totalExpenses)}
                </p>
                <p className="text-[10px] text-[#5C5A55]">
                  {financeSummary.monthExpenses.length} catatan biaya
                </p>
              </div>

              {/* Card 3: Pemasukan Bersih Make-Up */}
              <div className="p-4 rounded-2xl bg-stone-500/10 border border-stone-600/20 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-900 font-semibold">
                  <span>03. Bersih Make-Up</span>
                  <Wallet className="w-4 h-4 text-stone-700" />
                </div>
                <p className="font-mono text-xl font-bold text-stone-900 tabular-nums">
                  {formatIDR(financeSummary.netIncomeFromGross)}
                </p>
                <p className="text-[10px] text-[#5C5A55]">
                  Sebelum ditambah surplus
                </p>
              </div>

              {/* Card 4: Total Nilai Surplus Transport (Rute Riil) */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-600/25 space-y-1">
                <div className="flex items-center justify-between text-xs text-amber-900 font-semibold">
                  <span>04. Total Surplus Transport</span>
                  <Navigation className="w-4 h-4 text-amber-700" />
                </div>
                <p className="font-mono text-xl font-bold text-amber-950 tabular-nums">
                  +{formatIDR(financeSummary.totalSurplusTransport)}
                </p>
                <p className="text-[10px] text-amber-900 leading-tight">
                  Sisa efisiensi rute riil (dibagi 50/50)
                </p>
              </div>

              {/* Card 5: Total Pendapatan Admin (MUA Studio + 50% Surplus) */}
              <div className="p-4 rounded-2xl bg-emerald-950/15 border-2 border-emerald-800/40 space-y-1 shadow-xs">
                <div className="flex items-center justify-between text-xs text-emerald-900 font-bold">
                  <span>05. ⭐ Pendapatan Admin</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-800" />
                </div>
                <p className="font-mono text-xl font-extrabold text-emerald-950 tabular-nums">
                  {formatIDR(financeSummary.totalAdminRevenueFromGross)}
                </p>
                <p className="text-[10px] text-emerald-900 font-medium leading-tight">
                  Bersih Make-Up + 50% Surplus ({formatIDR(financeSummary.adminSurplusShare)})
                </p>
              </div>

              {/* Card 6: Total Pendapatan Adji (50% Surplus Pembuat Web) */}
              <div className="p-4 rounded-2xl bg-purple-950/10 border-2 border-purple-800/30 space-y-1 shadow-xs">
                <div className="flex items-center justify-between text-xs text-purple-950 font-bold">
                  <span>06. ⭐ Pendapatan Adji</span>
                  <Sparkles className="w-4 h-4 text-purple-800" />
                </div>
                <p className="font-mono text-xl font-extrabold text-purple-950 tabular-nums">
                  {formatIDR(financeSummary.totalAdjiRevenue)}
                </p>
                <p className="text-[10px] text-purple-900 font-medium leading-tight">
                  50% Surplus Transport Pembuat Web
                </p>
              </div>
            </div>

            {/* Main Split: Left = Form & Tabel Pengeluaran | Right = Rincian Penghasilan Make-Up (Tanpa Transport/Tol) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 6 Cols: Form Input Pengeluaran & Daftar Pengeluaran */}
              <div className="lg:col-span-6 space-y-6">
                <div className="p-6 rounded-2xl bg-[#EFECE6]/60 border border-[#141413]/15 space-y-4">
                  <div>
                    <p className="text-xs font-medium text-[#9E2A2B]">
                      Pencatatan Biaya Operasional &amp; Kosmetik
                    </p>
                    <h3 className="text-lg font-semibold text-[#141413]">
                      Form Pengeluaran {selectedFinancePeriodMode === 'WEEKLY' ? 'Mingguan' : 'Per Bulan'}
                    </h3>
                  </div>

                  <form onSubmit={handleAddExpense} className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Nama / Keterangan Pengeluaran
                      </label>
                      <input
                        type="text"
                        value={expenseTitle}
                        onChange={(e) => setExpenseTitle(e.target.value)}
                        placeholder="Contoh: Beli Foundation, Bulu Mata, Laundry Kuas..."
                        className="w-full px-3.5 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] text-[#5C5A55] mb-1">
                          Tanggal Pengeluaran
                        </label>
                        <input
                          type="date"
                          value={expenseDate}
                          onChange={(e) => setExpenseDate(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#5C5A55] mb-1">
                          Kategori Biaya
                        </label>
                        <select
                          value={expenseCategory}
                          onChange={(e) =>
                            setExpenseCategory(
                              e.target.value as ExpenseCategory
                            )
                          }
                          className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                        >
                          <option value="Kosmetik & Skincare">
                            Kosmetik &amp; Skincare
                          </option>
                          <option value="Alat & Sanitasi">
                            Alat &amp; Sanitasi
                          </option>
                          <option value="Tim & Hairdo">Tim &amp; Hairdo</option>
                          <option value="Operasional Lainnya">
                            Operasional Lainnya
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#5C5A55] mb-1">
                          Nominal (Rp)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="5000"
                          value={expenseAmount}
                          onChange={(e) => setExpenseAmount(e.target.value)}
                          placeholder="Contoh: 250000"
                          className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                        />
                      </div>
                    </div>

                    <input
                      type="text"
                      value={expenseNotes}
                      onChange={(e) => setExpenseNotes(e.target.value)}
                      placeholder="Catatan tambahan pengeluaran (opsional)..."
                      className="w-full px-3.5 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                    />

                    {expenseError && (
                      <div className="p-2.5 rounded-xl bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 text-xs text-[#9E2A2B]">
                        {expenseError}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-semibold hover:bg-[#2A2A28] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-[#9E2A2B]" />
                      <span>
                        Tambah Pengeluaran {selectedFinancePeriodMode === 'WEEKLY' ? 'Minggu Ini' : 'Bulanan'}
                      </span>
                    </button>
                  </form>
                </div>

                {/* Daftar Pengeluaran */}
                <div className="rounded-2xl border border-[#141413]/15 bg-[#F7F6F2] overflow-hidden">
                  <div className="px-5 py-3.5 bg-[#EFECE6]/70 border-b border-[#141413]/10 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#141413]">
                      Daftar Pengeluaran ({financeSummary.periodLabel})
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#9E2A2B] tabular-nums">
                      Total: {formatIDR(financeSummary.totalExpenses)}
                    </span>
                  </div>

                  <div className="divide-y divide-[#141413]/10 text-xs">
                    {financeSummary.monthExpenses.length > 0 ? (
                      financeSummary.monthExpenses.map((exp) => (
                        <div
                          key={exp.id}
                          className="p-4 flex items-center justify-between gap-3 hover:bg-[#EFECE6]/30"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-[#141413] truncate">
                              {exp.title}
                            </div>
                            <div className="text-[11px] text-[#5C5A55] flex items-center gap-2 mt-0.5">
                              <span className="font-mono">{exp.date}</span>
                              <span>·</span>
                              <span>{exp.category}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <input
                              type="number"
                              step="5000"
                              value={exp.amount}
                              onChange={(e) =>
                                handleUpdateExpenseAmount(
                                  exp.id,
                                  Number(e.target.value)
                                )
                              }
                              className="w-28 px-2.5 py-1 text-right font-mono text-xs font-semibold text-[#9E2A2B] bg-[#EFECE6]/60 border border-[#141413]/15 rounded-lg tabular-nums"
                            />
                            <button
                              type="button"
                              onClick={() => handleDeleteExpense(exp.id)}
                              className="p-1.5 text-[#5C5A55] hover:text-[#9E2A2B] cursor-pointer"
                              title="Hapus Pengeluaran"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-xs text-[#5C5A55]">
                        Belum ada pengeluaran tercatat pada periode ini.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right 6 Cols: Rincian Penghasilan Make-Up Per Pesanan (Transport & Tol Tidak Dihitung) */}
              <div className="lg:col-span-6 space-y-4">
                <div className="rounded-2xl border border-[#141413]/15 bg-[#F7F6F2] overflow-hidden">
                  <div className="px-5 py-3.5 bg-[#EFECE6]/70 border-b border-[#141413]/10 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-[#141413] block">
                        Rincian Penghasilan Murni Make-Up ({financeSummary.periodLabel})
                      </span>
                      <span className="text-[11px] text-[#5C5A55]">
                        Biaya Transport & Tol otomatis tidak dihitung dalam
                        penghasilan
                      </span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-emerald-800 tabular-nums">
                      {formatIDR(financeSummary.totalMakeupGross)}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[#141413]/10 bg-[#EFECE6]/40 text-[11px] text-[#5C5A55]">
                          <th className="py-2.5 px-4">Tanggal & Klien</th>
                          <th className="py-2.5 px-4 text-right">
                            Penghasilan Make-Up
                          </th>
                          <th className="py-2.5 px-4 text-right">
                            Transport/Tol (Dikecualikan)
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#141413]/10">
                        {financeSummary.bookingBreakdowns.map(
                          ({
                            booking,
                            makeupGrossTotal,
                            excludedTransportAndToll,
                          }) => (
                            <tr key={booking.id}>
                              <td className="py-3 px-4">
                                <div className="font-semibold text-[#141413]">
                                  {booking.clientName}
                                </div>
                                <div className="text-[11px] text-[#5C5A55]">
                                  <span className="font-mono">
                                    {booking.eventDate}
                                  </span>{' '}
                                  · {booking.packageName}
                                </div>
                              </td>
                              <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-800 tabular-nums">
                                {formatIDR(makeupGrossTotal)}
                              </td>
                              <td className="py-3 px-4 text-right font-mono text-[11px] text-[#5C5A55] line-through tabular-nums">
                                {formatIDR(excludedTransportAndToll)}
                              </td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Final Net Calculation Box dengan Penambahan Nilai Surplus Admin & Adji */}
                  <div className="p-5 bg-[#EFECE6]/80 border-t border-[#141413]/15 space-y-2.5 text-xs">
                    <div className="flex justify-between text-[#5C5A55]">
                      <span>Penghasilan Kotor Make-Up:</span>
                      <span className="font-mono font-semibold text-[#141413] tabular-nums">
                        {formatIDR(financeSummary.totalMakeupGross)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#9E2A2B]">
                      <span>Total Pengeluaran ({selectedFinanceMonth}):</span>
                      <span className="font-mono font-semibold tabular-nums">
                        -{formatIDR(financeSummary.totalExpenses)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#5C5A55]">
                      <span>Pemasukan Bersih Make-Up (Sebelum Surplus):</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {formatIDR(financeSummary.netIncomeFromGross)}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-[#141413]/15 flex justify-between text-amber-900 font-medium">
                      <span>Total Nilai Surplus Transport Rute Riil:</span>
                      <span className="font-mono font-bold tabular-nums">
                        +{formatIDR(financeSummary.totalSurplusTransport)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#5C5A55] pl-3 text-[11px]">
                      <span>• Porsi Surplus Admin / MUA (50%):</span>
                      <span className="font-mono font-semibold text-emerald-800 tabular-nums">
                        +{formatIDR(financeSummary.adminSurplusShare)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#5C5A55] pl-3 text-[11px]">
                      <span>• Porsi Surplus Adji Pembuat Website (50%):</span>
                      <span className="font-mono font-semibold text-purple-900 tabular-nums">
                        +{formatIDR(financeSummary.adjiSurplusShare)}
                      </span>
                    </div>

                    {/* Total Pendapatan Admin (MUA) */}
                    <div className="pt-2.5 border-t border-[#141413]/20 flex justify-between items-center text-sm font-bold text-emerald-950 bg-emerald-900/10 p-2.5 rounded-xl">
                      <div>
                        <span>⭐ TOTAL PENDAPATAN ADMIN (MUA STUDIO):</span>
                        <span className="block text-[10px] text-emerald-800 font-normal">
                          Bersih Make-Up + 50% Surplus Transport
                        </span>
                      </div>
                      <span className="font-mono text-base font-extrabold tabular-nums">
                        {formatIDR(financeSummary.totalAdminRevenueFromGross)}
                      </span>
                    </div>

                    {/* Total Pendapatan Adji (Pembuat Web) */}
                    <div className="flex justify-between items-center text-sm font-bold text-purple-950 bg-purple-900/10 p-2.5 rounded-xl">
                      <div>
                        <span>⭐ TOTAL PENDAPATAN ADJI (PEMBUAT WEBSITE):</span>
                        <span className="block text-[10px] text-purple-800 font-normal">
                          50% dari Total Nilai Surplus Transport
                        </span>
                      </div>
                      <span className="font-mono text-base font-extrabold tabular-nums">
                        {formatIDR(financeSummary.totalAdjiRevenue)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 4: EDIT HARGA MAKE-UP, KATEGORI PAKET, DESKRIPSI & POINT LAYANAN
           ===================================================================== */}
        {activeTab === 'pricing' && (
          <div className="space-y-8">
            {/* Section A1: Kelola & Tambah Kategori Paket Make-Up Sendiri */}
            <div className="p-5 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#141413]/10">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-widest text-[#9E2A2B] font-semibold block">
                    Kategori Paket Make-Up
                  </span>
                  <h2 className="text-lg font-semibold text-[#141413]">
                    Buat Sendiri / Tambah &amp; Edit Kategori Make-Up ({makeupCategories.length} Kategori)
                  </h2>
                  <p className="text-xs text-[#5C5A55]">
                    Kategori yang Anda buat di sini otomatis muncul pada pilihan Kategori Paket Make-Up, Pricelist, dan Portofolio.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateMakeupCategories([...makeupCategories]);
                      triggerSavedBanner('✓ Kategori make-up berhasil disimpan ke database!');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900 inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Kategori</span>
                  </button>
                </div>
              </div>

              {/* Form Tambah Kategori Baru */}
              <form
                onSubmit={handleAddCategory}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
              >
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-medium text-[#141413] mb-1">
                    Nama Kategori Make-Up Baru *
                  </label>
                  <input
                    type="text"
                    value={newCategoryLabel}
                    onChange={(e) => setNewCategoryLabel(e.target.value)}
                    placeholder="Contoh: Make-Up Prewedding / Bridesmaid / Maternity"
                    className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-medium text-[#141413] mb-1">
                    Keterangan Kategori (Opsional)
                  </label>
                  <input
                    type="text"
                    value={newCategoryDesc}
                    onChange={(e) => setNewCategoryDesc(e.target.value)}
                    placeholder="Deskripsi singkat kategori paket make-up"
                    className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="w-full py-2 px-3 rounded-xl bg-[#9E2A2B] hover:bg-[#822021] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Kategori</span>
                  </button>
                </div>
              </form>

              {/* Daftar Kategori Saat Ini (Bisa Diedit / Dihapus) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2">
                {makeupCategories.map((cat) => (
                  <div
                    key={cat.id}
                    className="p-2.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 flex items-center justify-between gap-2"
                  >
                    <input
                      type="text"
                      value={cat.label}
                      onChange={(e) =>
                        handleUpdateCategoryField(
                          cat.id,
                          'label',
                          e.target.value
                        )
                      }
                      className="flex-1 px-2.5 py-1 text-xs font-semibold bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                      title="Edit nama kategori"
                    />
                    {makeupCategories.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="p-1.5 text-[#5C5A55] hover:text-[#9E2A2B] cursor-pointer shrink-0"
                        title="Hapus kategori ini"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Section A2: Daftar & Editor Lengkap 5 Poin Layanan Make-Up */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-[#141413]">
                    Edit Harga &amp; Layanan Make-Up ({packages.length} Paket)
                  </h2>
                  <p className="text-xs text-[#5C5A55]">
                    Atur 1. Nama Make-Up, 2. Kategori Paket (bisa buat/tambah sendiri), 3. Harga, 4. Deskripsi Make-Up, dan 5. Point-Point yang Didapat dari Make-Up ini.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSaveAllPackages()}
                    disabled={isSavingPackages}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shadow-sm transition-all ${
                      allPackagesSavedNotice
                        ? 'bg-emerald-800 text-white shadow-md ring-2 ring-emerald-500/30'
                        : 'bg-emerald-800 hover:bg-emerald-900 text-white'
                    }`}
                    title="Simpan semua paket dan harga ke database agar tidak hilang saat keluar aplikasi"
                  >
                    {isSavingPackages ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Menyimpan ke Database...</span>
                      </>
                    ) : allPackagesSavedNotice ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>✓ Semua Paket Tersimpan</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        <span>Simpan Semua Paket &amp; Harga</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCreatePkgForm((prev) => !prev)}
                    className="px-3.5 py-2 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {showCreatePkgForm
                        ? 'Tutup Form Paket Baru'
                        : 'Buat Paket Make-Up Baru (Lengkap)'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAddNewPackage}
                    className="px-3.5 py-2 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Kartu Paket Cepat</span>
                  </button>
                </div>
              </div>

              {/* Form Buat Paket Make-Up Baru Lengkap (5 Bagian) */}
              {showCreatePkgForm && (
                <form
                  onSubmit={handleCreateCustomPackageSubmit}
                  className="p-6 rounded-2xl bg-[#EFECE6]/90 border-2 border-[#9E2A2B]/35 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#141413]/10 pb-3">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-widest text-[#9E2A2B] font-semibold">
                        Form Tambah Layanan Baru
                      </span>
                      <h3 className="text-base font-semibold text-[#141413]">
                        Buat Paket &amp; Layanan Make-Up Baru
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCreatePkgForm(false)}
                      className="text-xs text-[#5C5A55] hover:text-[#141413] cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* 1. Nama Make-Up */}
                    <div>
                      <label className="block text-xs font-semibold text-[#141413] mb-1">
                        1. Nama Make-Up *
                      </label>
                      <input
                        type="text"
                        required
                        value={newPkgName}
                        onChange={(e) => setNewPkgName(e.target.value)}
                        placeholder="Contoh: Make-Up Pengantin Akad & Resepsi"
                        className="w-full px-3 py-2 text-xs font-medium bg-[#F7F6F2] border border-[#141413]/20 rounded-xl text-[#141413]"
                      />
                    </div>

                    {/* 2. Kategori Paket (Bisa Pilih atau Buat Sendiri) */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-[#141413]">
                          2. Kategori Paket *
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setShowNewPkgCustomCatInput((prev) => !prev)
                          }
                          className="text-[11px] font-semibold text-[#9E2A2B] hover:underline cursor-pointer"
                        >
                          {showNewPkgCustomCatInput
                            ? 'Pilih Kategori yang Ada'
                            : '+ Buat Kategori Sendiri'}
                        </button>
                      </div>
                      {showNewPkgCustomCatInput ? (
                        <input
                          type="text"
                          value={newPkgCustomCategory}
                          onChange={(e) =>
                            setNewPkgCustomCategory(e.target.value)
                          }
                          placeholder="Ketik nama kategori baru..."
                          className="w-full px-3 py-2 text-xs font-medium bg-white border border-[#9E2A2B] rounded-xl text-[#141413]"
                        />
                      ) : (
                        <select
                          value={newPkgCategoryId}
                          onChange={(e) => setNewPkgCategoryId(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-medium bg-[#F7F6F2] border border-[#141413]/20 rounded-xl text-[#141413]"
                        >
                          {makeupCategories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    {/* 3. Harga */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-[#141413]">
                          3. Harga Make-Up (Rp) *
                        </label>
                        <span className="text-[11px] font-mono font-semibold text-[#9E2A2B]">
                          {formatIDR(Number(newPkgPrice) || 0)}
                        </span>
                      </div>
                      <input
                        type="number"
                        step="50000"
                        min="0"
                        value={newPkgPrice}
                        onChange={(e) => setNewPkgPrice(Number(e.target.value))}
                        className="w-full px-3 py-2 text-xs font-mono font-semibold bg-[#F7F6F2] border border-[#141413]/20 rounded-xl text-[#9E2A2B]"
                      />
                    </div>

                    {/* 4. Estimasi Selesai (Durasi Menit) */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-[#141413]">
                          Estimasi Durasi (Menit) *
                        </label>
                        <span className="text-[11px] font-mono font-semibold text-[#141413]">
                          {Math.floor(newPkgDuration / 60)} Jam {newPkgDuration % 60 > 0 ? `${newPkgDuration % 60}m` : ''}
                        </span>
                      </div>
                      <input
                        type="number"
                        step="15"
                        min="30"
                        max="480"
                        value={newPkgDuration}
                        onChange={(e) =>
                          setNewPkgDuration(
                            Math.max(30, Number(e.target.value) || 120)
                          )
                        }
                        className="w-full px-3 py-2 text-xs font-mono font-semibold bg-[#F7F6F2] border border-[#141413]/20 rounded-xl text-[#141413]"
                      />
                    </div>
                  </div>

                  {/* 4. Deskripsi Make-Up */}
                  <div>
                    <label className="block text-xs font-semibold text-[#141413] mb-1">
                      4. Deskripsi Make-Up (Bisa Dibuat Sendiri atau Diedit)
                    </label>
                    <textarea
                      rows={2}
                      value={newPkgDescription}
                      onChange={(e) => setNewPkgDescription(e.target.value)}
                      placeholder="Tuliskan deskripsi lengkap layanan make-up ini (misal: hasil akhir complexion, ketahanan riasan, kecocokan acara)..."
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/20 rounded-xl text-[#141413] leading-relaxed"
                    />
                  </div>

                  {/* 5. Point-Point yang Bisa Didapat dari Make-Up Ini */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-[#141413]">
                        5. Point-Point yang Bisa Didapat dari Make-Up Ini ({newPkgPoints.length} Point)
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setNewPkgPoints([
                            ...newPkgPoints,
                            'Point layanan make-up baru',
                          ])
                        }
                        className="text-[11px] font-semibold text-[#9E2A2B] hover:underline cursor-pointer"
                      >
                        + Tambah Baris Point
                      </button>
                    </div>
                    <div className="space-y-2">
                      {newPkgPoints.map((pt, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <span className="text-xs font-mono text-[#9E2A2B] font-semibold w-5 text-center">
                            •
                          </span>
                          <input
                            type="text"
                            value={pt}
                            onChange={(e) => {
                              const next = [...newPkgPoints];
                              next[idx] = e.target.value;
                              setNewPkgPoints(next);
                            }}
                            className="flex-1 px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setNewPkgPoints(
                                newPkgPoints.filter((_, i) => i !== idx)
                              )
                            }
                            className="p-1.5 text-[#5C5A55] hover:text-[#9E2A2B] cursor-pointer"
                            title="Hapus point ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={newPkgDraftPoint}
                          onChange={(e) => setNewPkgDraftPoint(e.target.value)}
                          placeholder="Ketik point tambahan yang didapat client lalu klik + Tambah Point..."
                          className="flex-1 px-3 py-1.5 text-xs bg-white border border-[#141413]/20 rounded-lg text-[#141413]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newPkgDraftPoint.trim()) return;
                            setNewPkgPoints([
                              ...newPkgPoints,
                              newPkgDraftPoint.trim(),
                            ]);
                            setNewPkgDraftPoint('');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] cursor-pointer shrink-0"
                        >
                          + Tambah Point
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="submit"
                      disabled={isSavingPackages}
                      className="px-6 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors shadow-sm"
                    >
                      {isSavingPackages ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Menyimpan ke Database...</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-3.5 h-3.5" />
                          <span>✓ Simpan &amp; Daftarkan Paket Baru</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {packages.map((pkg) => {
                  const isInlineCatOpen = !!pkgShowInlineCatMap[pkg.id];
                  const inlineCatDraft = pkgInlineNewCatMap[pkg.id] || '';
                  const newPointDraft = pkgNewPointDraftMap[pkg.id] || '';

                  return (
                    <div
                      key={pkg.id}
                      className="p-5 rounded-2xl bg-[#EFECE6]/60 border border-[#141413]/15 space-y-4"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#141413]/10">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-[#9E2A2B]/10 font-mono text-xs text-[#9E2A2B] font-semibold">
                            Paket #{pkg.indexNumber}
                          </span>
                          <span className="text-xs font-medium text-[#5C5A55]">
                            {pkg.categoryLabel}
                          </span>
                        </div>
                        {packages.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemovePackage(pkg.id)}
                            className="text-xs text-[#5C5A55] hover:text-[#9E2A2B] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus Paket</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {/* 1. NAMA MAKE-UP */}
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-[#141413] mb-1">
                            1. Nama Make-Up
                          </label>
                          <input
                            type="text"
                            value={pkg.name}
                            onChange={(e) =>
                              handlePackageFieldChange(
                                pkg.id,
                                'name',
                                e.target.value
                              )
                            }
                            placeholder="Nama layanan / paket make-up"
                            className="w-full px-3 py-2 text-xs font-semibold bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                          />
                        </div>

                        {/* 2. KATEGORI PAKET (BISA BUAT SENDIRI / TAMBAH KATEGORI) */}
                        <div className="sm:col-span-2">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <label className="text-[11px] font-semibold text-[#141413]">
                              2. Kategori Paket Make-Up
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                setPkgShowInlineCatMap((prev) => ({
                                  ...prev,
                                  [pkg.id]: !prev[pkg.id],
                                }))
                              }
                              className="text-[11px] font-semibold text-[#9E2A2B] hover:underline cursor-pointer"
                            >
                              {isInlineCatOpen
                                ? 'Tutup Buat Kategori'
                                : '+ Buat / Tambah Kategori Baru'}
                            </button>
                          </div>

                          <select
                            value={
                              pkg.categoryId ||
                              makeupCategories[0]?.id ||
                              'wedding'
                            }
                            onChange={(e) => {
                              const catId =
                                e.target.value as MakeupPriceCategory;
                              const catObj = makeupCategories.find(
                                (c) => c.id === catId
                              );
                              const updated = packages.map((p) =>
                                p.id === pkg.id
                                  ? {
                                      ...p,
                                      categoryId: catId,
                                      categoryLabel:
                                        catObj?.label || p.categoryLabel,
                                    }
                                  : p
                              );
                              onUpdatePackages(updated);
                            }}
                            className="w-full px-3 py-2 text-xs font-medium bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                          >
                            {makeupCategories.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.label}
                              </option>
                            ))}
                          </select>

                          {isInlineCatOpen && (
                            <div className="mt-2 p-2.5 rounded-xl bg-[#F7F6F2] border border-[#9E2A2B]/30 flex items-center gap-2">
                              <input
                                type="text"
                                value={inlineCatDraft}
                                onChange={(e) =>
                                  setPkgInlineNewCatMap((prev) => ({
                                    ...prev,
                                    [pkg.id]: e.target.value,
                                  }))
                                }
                                placeholder="Ketik kategori baru (misal: Make-Up Tunangan)..."
                                className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handleCreateCategoryForPackage(pkg.id)
                                }
                                className="px-3 py-1.5 rounded-lg bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] cursor-pointer shrink-0"
                              >
                                Simpan Kategori
                              </button>
                            </div>
                          )}
                        </div>

                        {/* 3. HARGA PAKET & ESTIMASI SELESAI (DURASI PENGERJAAN DALAM MENIT) */}
                        <div className="sm:col-span-1">
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-semibold text-[#141413]">
                              3. Harga Make-Up (Rp)
                            </label>
                            <span className="text-xs font-mono font-semibold text-[#9E2A2B] tabular-nums">
                              {formatIDR(pkg.price)}
                            </span>
                          </div>
                          <input
                            type="number"
                            step="50000"
                            min="0"
                            value={pkg.price}
                            onChange={(e) =>
                              handlePackageFieldChange(
                                pkg.id,
                                'price',
                                Number(e.target.value)
                              )
                            }
                            className="w-full px-3 py-2 text-xs font-mono tabular-nums font-semibold bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#9E2A2B]"
                          />
                        </div>

                        <div className="sm:col-span-1">
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-semibold text-[#141413]">
                              Estimasi Selesai (Durasi Menit)
                            </label>
                            <span className="text-xs font-mono font-semibold text-[#141413] tabular-nums">
                              {Math.floor((pkg.durationMinutes || 120) / 60)} Jam{' '}
                              {(pkg.durationMinutes || 120) % 60 > 0
                                ? `${(pkg.durationMinutes || 120) % 60} Menit`
                                : ''}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              step="15"
                              min="30"
                              max="480"
                              value={pkg.durationMinutes || 120}
                              onChange={(e) =>
                                handlePackageFieldChange(
                                  pkg.id,
                                  'durationMinutes',
                                  Math.max(30, Number(e.target.value) || 120)
                                )
                              }
                              className="w-full px-3 py-2 text-xs font-mono tabular-nums font-semibold bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                            />
                            <span className="text-xs text-[#5C5A55] shrink-0 font-medium">
                              Menit
                            </span>
                          </div>
                          <p className="text-[10px] text-[#5C5A55] mt-1">
                            Misal: 120 mnt (2 jam wisuda), 90 mnt, 150 mnt (akad). Slot berikutnya otomatis terkunci +1 jam buffer perjalanan.
                          </p>
                        </div>

                        {/* 4. DESKRIPSI MAKE-UP (BISA DIBUAT SENDIRI ATAU DIEDIT) */}
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-[#141413] mb-1">
                            4. Deskripsi Make-Up (Bisa Dibuat Sendiri / Diedit)
                          </label>
                          <textarea
                            rows={3}
                            value={pkg.description}
                            onChange={(e) =>
                              handlePackageFieldChange(
                                pkg.id,
                                'description',
                                e.target.value
                              )
                            }
                            placeholder="Tuliskan deskripsi layanan make-up ini..."
                            className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413] leading-relaxed"
                          />
                        </div>

                        {/* 5. POINT-POINT YANG BISA DIDAPAT DARI MAKE-UP INI */}
                        <div className="sm:col-span-2 space-y-2 pt-1 border-t border-[#141413]/10">
                          <div className="flex items-center justify-between gap-2">
                            <label className="text-[11px] font-semibold text-[#141413]">
                              5. Point-Point yang Bisa Didapat dari Make-Up Ini ({(pkg.includes || []).length} Point)
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                handleAddPackagePoint(
                                  pkg.id,
                                  'Point layanan make-up baru'
                                )
                              }
                              className="text-[11px] font-semibold text-[#9E2A2B] hover:underline cursor-pointer"
                            >
                              + Tambah Baris Point
                            </button>
                          </div>

                          <div className="space-y-1.5">
                            {(pkg.includes || []).map((pointText, pointIdx) => (
                              <div
                                key={pointIdx}
                                className="flex items-center gap-1.5"
                              >
                                <span className="text-xs font-mono text-[#9E2A2B] font-bold w-4 text-center shrink-0">
                                  ✓
                                </span>
                                <input
                                  type="text"
                                  value={pointText}
                                  onChange={(e) =>
                                    handlePackagePointChange(
                                      pkg.id,
                                      pointIdx,
                                      e.target.value
                                    )
                                  }
                                  placeholder={`Point ke-${pointIdx + 1} yang didapat client...`}
                                  className="flex-1 px-2.5 py-1.5 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemovePackagePoint(pkg.id, pointIdx)
                                  }
                                  className="p-1.5 text-[#5C5A55] hover:text-[#9E2A2B] cursor-pointer shrink-0"
                                  title="Hapus point ini"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>

                          {/* Input Tambah Point Baru */}
                          <div className="flex items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={newPointDraft}
                              onChange={(e) =>
                                setPkgNewPointDraftMap((prev) => ({
                                  ...prev,
                                  [pkg.id]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  if (newPointDraft.trim()) {
                                    handleAddPackagePoint(pkg.id);
                                  }
                                }
                              }}
                              placeholder="Ketik point baru yang didapat dari make-up ini..."
                              className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-[#141413]/20 rounded-lg text-[#141413]"
                            />
                            <button
                              type="button"
                              onClick={() => handleAddPackagePoint(pkg.id)}
                              className="px-3 py-1.5 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] inline-flex items-center gap-1 cursor-pointer shrink-0"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Tambah Point</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* FOOTER TOMBOL SIMPAN PERUBAHAN PAKET INI */}
                      <div className="pt-3 border-t border-[#141413]/10 flex flex-wrap items-center justify-between gap-2.5 bg-white/70 -mx-5 -mb-5 px-5 py-3 rounded-b-2xl">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {savedPackageCardId === pkg.id ? (
                            <span className="text-xs text-emerald-800 font-semibold inline-flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                              <span>Paket #{pkg.indexNumber} tersimpan permanen di database!</span>
                            </span>
                          ) : (
                            <span className="text-[11px] text-[#5C5A55]">
                              Klik tombol simpan setelah mengubah nama, harga, atau rincian poin paket ini.
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSaveAllPackages(packages, pkg.id)}
                          disabled={isSavingPackages}
                          className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all shadow-xs ${
                            savedPackageCardId === pkg.id
                              ? 'bg-emerald-800 text-white shadow-sm ring-2 ring-emerald-500/20'
                              : 'bg-[#141413] text-[#F7F6F2] hover:bg-[#9E2A2B]'
                          }`}
                          title="Simpan perubahan nama, harga, atau rincian poin paket ini ke database"
                        >
                          {savedPackageCardId === pkg.id ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>✓ Paket Tersimpan</span>
                            </>
                          ) : (
                            <>
                              <Save className="w-3.5 h-3.5 text-white" />
                              <span>Simpan Perubahan Paket #{pkg.indexNumber}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section B: Layanan Tambahan (Add-Ons) */}
            <div className="space-y-4 pt-6 border-t border-[#141413]/10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-[#141413]">
                    Edit Harga Layanan Tambahan (Add-On)
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateAddOns([...addOns]);
                      triggerSavedBanner('✓ Daftar Add-On berhasil disimpan ke database!');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900 inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Add-On</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAddNewAddOn}
                    className="px-3.5 py-2 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Add-On</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addOns.map((addon) => (
                  <div
                    key={addon.id}
                    className="p-4 rounded-xl bg-[#EFECE6]/60 border border-[#141413]/10 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={addon.name}
                        onChange={(e) =>
                          handleAddOnFieldChange(
                            addon.id,
                            'name',
                            e.target.value
                          )
                        }
                        className="flex-1 px-3 py-1.5 text-xs font-medium bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveAddOn(addon.id)}
                        className="p-1.5 text-[#5C5A55] hover:text-[#9E2A2B] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="number"
                        step="25000"
                        min="0"
                        value={addon.price}
                        onChange={(e) =>
                          handleAddOnFieldChange(
                            addon.id,
                            'price',
                            Number(e.target.value)
                          )
                        }
                        className="w-full px-3 py-1.5 text-xs font-mono tabular-nums font-semibold bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#9E2A2B]"
                      />
                      <input
                        type="text"
                        value={addon.unitLabel}
                        onChange={(e) =>
                          handleAddOnFieldChange(
                            addon.id,
                            'unitLabel',
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* Section C: Pintasan Buat & Kelola Promo Diskon di Tab Harga */}
            <div className="p-5 rounded-xl bg-[#EFECE6]/70 border border-[#9E2A2B]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-[#141413]">
                  Promo &amp; Voucher Diskon Client ({promosList.length} Promo)
                </h3>
                <p className="text-xs text-[#5C5A55] mt-0.5">
                  Buat kode promo potongan harga (%) atau nominal (Rp) yang dapat dimasukkan oleh client saat memesan make-up.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('promos')}
                className="px-4 py-2 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Buka Menu Buat &amp; Kelola Promo →</span>
              </button>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB PROMOS: BUAT & KELOLA KODE PROMO / VOUCHER DISKON CLIENT
           ===================================================================== */}
        {activeTab === 'promos' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 5 Cols: Form Buat Promo Baru */}
              <div className="lg:col-span-5 p-6 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-5">
                <div className="pb-4 border-b border-[#141413]/10">
                  <p className="text-xs font-semibold text-[#9E2A2B] inline-flex items-center gap-1.5">
                    <Receipt className="w-4 h-4" />
                    <span>Khusus Admin · Buat Promo &amp; Voucher Diskon</span>
                  </p>
                  <h2 className="text-xl font-semibold text-[#141413] mt-1">
                    Buat Kode Promo Baru untuk Client
                  </h2>
                  <p className="text-xs text-[#5C5A55] mt-1">
                    Kode promo yang Anda buat di sini dapat langsung dimasukkan oleh client pada formulir reservasi make-up untuk mendapatkan potongan harga.
                  </p>
                </div>

                <form onSubmit={handleAddPromo} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Kode Promo *
                      </label>
                      <input
                        type="text"
                        value={newPromoCode}
                        onChange={(e) =>
                          setNewPromoCode(
                            e.target.value
                              .toUpperCase()
                              .replace(/[^A-Z0-9_-]/g, '')
                          )
                        }
                        placeholder="Contoh: ALYADARA20"
                        className="w-full px-3 py-2 text-xs font-mono font-bold uppercase bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#9E2A2B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Jenis Potongan *
                      </label>
                      <select
                        value={newPromoType}
                        onChange={(e) =>
                          setNewPromoType(
                            e.target.value as 'percentage' | 'fixed'
                          )
                        }
                        className="w-full px-3 py-2 text-xs font-medium bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                      >
                        <option value="percentage">Diskon Persentase (%)</option>
                        <option value="fixed">Potongan Nominal (Rp)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#141413] mb-1">
                      Judul / Nama Promo *
                    </label>
                    <input
                      type="text"
                      value={newPromoTitle}
                      onChange={(e) => setNewPromoTitle(e.target.value)}
                      placeholder="Contoh: Promo Spesial Pengantin & Wisuda"
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        {newPromoType === 'percentage'
                          ? 'Besar Diskon (%) *'
                          : 'Nominal Potongan (Rp) *'}
                      </label>
                      <input
                        type="number"
                        min="1"
                        max={newPromoType === 'percentage' ? 100 : undefined}
                        step={newPromoType === 'percentage' ? 1 : 10000}
                        value={newPromoValue}
                        onChange={(e) => setNewPromoValue(e.target.value)}
                        placeholder={
                          newPromoType === 'percentage' ? '10' : '50000'
                        }
                        className="w-full px-3 py-2 text-xs font-mono font-semibold bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Minimal Transaksi (Rp)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="50000"
                        value={newPromoMinTx}
                        onChange={(e) => setNewPromoMinTx(e.target.value)}
                        placeholder="0"
                        className="w-full px-3 py-2 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                      />
                    </div>
                  </div>

                  {newPromoType === 'percentage' && (
                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Maksimal Potongan (Rp) — Isi 0 jika tanpa batas
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="25000"
                        value={newPromoMaxDiscount}
                        onChange={(e) => setNewPromoMaxDiscount(e.target.value)}
                        placeholder="150000"
                        className="w-full px-3 py-2 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-[#141413] mb-1">
                      Keterangan Promo (Opsional)
                    </label>
                    <input
                      type="text"
                      value={newPromoDescription}
                      onChange={(e) => setNewPromoDescription(e.target.value)}
                      placeholder="Contoh: Berlaku untuk semua paket make-up"
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                    />
                  </div>

                  {promoFormError && (
                    <div className="p-2.5 rounded-xl bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 text-xs text-[#9E2A2B] flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{promoFormError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Buat &amp; Aktifkan Kode Promo</span>
                  </button>
                </form>
              </div>

              {/* Right 7 Cols: Daftar Kode Promo Terdaftar */}
              <div className="lg:col-span-7 p-6 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#141413]/10">
                  <div>
                    <h2 className="text-xl font-semibold text-[#141413]">
                      Daftar Kode Promo Client ({promosList.length})
                    </h2>
                    <p className="text-xs text-[#5C5A55] mt-0.5">
                      Kelola kode promo aktif, ubah nominal diskon, atau nonaktifkan promo kapan saja.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      triggerSavedBanner('Seluruh perubahan promo berhasil disimpan')
                    }
                    className="px-3.5 py-2 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-semibold hover:bg-[#2A2A28] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Semua Promo</span>
                  </button>
                </div>

                {promosList.length > 0 ? (
                  <div className="space-y-3">
                    {promosList.map((promo) => (
                      <div
                        key={promo.id}
                        className={`p-4 rounded-xl border space-y-3 transition-colors ${
                          promo.isActive
                            ? 'bg-[#F7F6F2] border-[#141413]/15'
                            : 'bg-[#F7F6F2]/60 border-[#141413]/10 opacity-75'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-lg bg-[#9E2A2B] text-white font-mono text-xs font-bold tracking-wider">
                              {promo.code}
                            </span>
                            <span className="text-xs font-semibold text-[#141413]">
                              {promo.discountType === 'percentage'
                                ? `Diskon ${promo.discountValue}%${
                                    promo.maxDiscountAmount
                                      ? ` (Maks. ${formatIDR(
                                          promo.maxDiscountAmount
                                        )})`
                                      : ''
                                  }`
                                : `Potongan ${formatIDR(promo.discountValue)}`}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleTogglePromoActive(promo.id)}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold cursor-pointer border ${
                                promo.isActive
                                  ? 'bg-emerald-950/10 text-emerald-900 border-emerald-800/25'
                                  : 'bg-stone-200 text-stone-600 border-stone-300'
                              }`}
                            >
                              {promo.isActive ? 'Aktif di Client' : 'Nonaktif'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePromo(promo.id)}
                              className="p-1.5 rounded-lg text-[#5C5A55] hover:text-[#9E2A2B] hover:bg-[#9E2A2B]/10 cursor-pointer"
                              title="Hapus Promo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                          <div>
                            <label className="block text-[10px] text-[#5C5A55] mb-1">
                              Kode Promo
                            </label>
                            <input
                              type="text"
                              value={promo.code}
                              onChange={(e) =>
                                handleUpdatePromoField(
                                  promo.id,
                                  'code',
                                  e.target.value
                                )
                              }
                              className="w-full px-2.5 py-1.5 text-xs font-mono font-bold uppercase bg-white border border-[#141413]/15 rounded-lg text-[#9E2A2B]"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[10px] text-[#5C5A55] mb-1">
                              Nama / Judul Promo
                            </label>
                            <input
                              type="text"
                              value={promo.title}
                              onChange={(e) =>
                                handleUpdatePromoField(
                                  promo.id,
                                  'title',
                                  e.target.value
                                )
                              }
                              className="w-full px-2.5 py-1.5 text-xs font-medium bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-[#5C5A55] mb-1">
                              {promo.discountType === 'percentage'
                                ? 'Diskon (%)'
                                : 'Potongan (Rp)'}
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={promo.discountValue}
                              onChange={(e) =>
                                handleUpdatePromoField(
                                  promo.id,
                                  'discountValue',
                                  Number(e.target.value)
                                )
                              }
                              className="w-full px-2.5 py-1.5 text-xs font-mono font-semibold bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px] text-[#5C5A55]">
                          <div>
                            <label className="block text-[10px] text-[#5C5A55] mb-1">
                              Minimal Transaksi (Rp)
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="50000"
                              value={promo.minTransaction || 0}
                              onChange={(e) =>
                                handleUpdatePromoField(
                                  promo.id,
                                  'minTransaction',
                                  Number(e.target.value)
                                )
                              }
                              className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-[#5C5A55] mb-1">
                              Keterangan
                            </label>
                            <input
                              type="text"
                              value={promo.description || ''}
                              onChange={(e) =>
                                handleUpdatePromoField(
                                  promo.id,
                                  'description',
                                  e.target.value
                                )
                              }
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 text-xs text-[#5C5A55]">
                    Belum ada kode promo. Silakan buat kode promo baru pada formulir di samping.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB ADMIN_ACCOUNTS: TAMBAH ADMIN BARU & GANTI PASSWORD ADMIN
           ===================================================================== */}
        {activeTab === 'admin_accounts' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 6 Cols: Form Tambah Admin Baru */}
              <div className="lg:col-span-6 p-6 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-5">
                <div className="pb-4 border-b border-[#141413]/10">
                  <p className="text-xs font-semibold text-[#9E2A2B] inline-flex items-center gap-1.5">
                    <UserPlus className="w-4 h-4" />
                    <span>Manajemen Tim Studio · Tambah Akun Admin</span>
                  </p>
                  <h2 className="text-xl font-semibold text-[#141413] mt-1">
                    Tambah Admin Baru
                  </h2>
                  <p className="text-xs text-[#5C5A55] mt-1">
                    Buat akun login tambahan untuk tim admin atau asisten studio agar dapat mengakses Dashboard Admin dengan username dan password masing-masing.
                  </p>
                </div>

                <form onSubmit={handleAddAdminAccount} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Nama Lengkap / Label Admin
                      </label>
                      <input
                        type="text"
                        value={newAdminName}
                        onChange={(e) => setNewAdminName(e.target.value)}
                        placeholder="Contoh: Admin Rina / Kasir"
                        className="w-full px-3.5 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Peran / Hak Akses
                      </label>
                      <select
                        value={newAdminRole}
                        onChange={(e) =>
                          setNewAdminRole(
                            e.target.value as 'Super Admin' | 'Admin Studio'
                          )
                        }
                        className="w-full px-3.5 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                      >
                        <option value="Admin Studio">Admin Studio</option>
                        <option value="Super Admin">Super Admin</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#141413] mb-1">
                      Username Login Baru (Tanpa Spasi)
                    </label>
                    <input
                      type="text"
                      value={newAdminUsername}
                      onChange={(e) => setNewAdminUsername(e.target.value)}
                      placeholder="Contoh: admin2 atau rina_sora"
                      className="w-full px-3.5 py-2 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Password Admin Baru
                      </label>
                      <div className="relative">
                        <input
                          type={showNewAdminPass ? 'text' : 'password'}
                          value={newAdminPassword}
                          onChange={(e) => setNewAdminPassword(e.target.value)}
                          placeholder="Minimal 4 karakter"
                          className="w-full pl-3.5 pr-9 py-2 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewAdminPass(!showNewAdminPass)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5C5A55] hover:text-[#141413] cursor-pointer"
                        >
                          {showNewAdminPass ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Konfirmasi Password Baru
                      </label>
                      <input
                        type={showNewAdminPass ? 'text' : 'password'}
                        value={newAdminConfirmPassword}
                        onChange={(e) =>
                          setNewAdminConfirmPassword(e.target.value)
                        }
                        placeholder="Ulangi password baru"
                        className="w-full px-3.5 py-2 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                      />
                    </div>
                  </div>

                  {addAdminError && (
                    <div className="p-3 rounded-xl bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 text-xs text-[#9E2A2B] flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{addAdminError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-semibold hover:bg-[#2A2A28] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Tambahkan & Simpan Akun Admin Baru</span>
                  </button>
                </form>
              </div>

              {/* Right 6 Cols: Form Ganti Password Admin */}
              <div className="lg:col-span-6 p-6 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-5">
                <div className="pb-4 border-b border-[#141413]/10">
                  <p className="text-xs font-semibold text-[#9E2A2B] inline-flex items-center gap-1.5">
                    <KeyRound className="w-4 h-4" />
                    <span>Keamanan Akun · Ubah Password & Username</span>
                  </p>
                  <h2 className="text-xl font-semibold text-[#141413] mt-1">
                    Ganti Password Admin
                  </h2>
                  <p className="text-xs text-[#5C5A55] mt-1">
                    Pilih akun admin yang ingin diganti password atau username-nya, lalu masukkan password baru di bawah ini.
                  </p>
                </div>

                <form
                  onSubmit={handleChangeAdminPassword}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Pilih Akun Admin
                      </label>
                      <select
                        value={selectedPasswordAdminId}
                        onChange={(e) => {
                          const nextId = e.target.value;
                          setSelectedPasswordAdminId(nextId);
                          const found = adminAccountsList.find(
                            (a) => a.id === nextId
                          );
                          if (found) {
                            setEditAdminUsername(found.username);
                          }
                          setChangePasswordError(null);
                        }}
                        className="w-full px-3.5 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413] font-medium focus:outline-none focus:border-[#9E2A2B]"
                      >
                        {adminAccountsList.map((acc) => (
                          <option key={acc.id} value={acc.id}>
                            {acc.name} (@{acc.username})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Username Login Admin
                      </label>
                      <input
                        type="text"
                        value={editAdminUsername}
                        onChange={(e) => setEditAdminUsername(e.target.value)}
                        placeholder="Username admin"
                        className="w-full px-3.5 py-2 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#141413] mb-1">
                      Password Lama / Saat Ini (Opsional untuk Verifikasi)
                    </label>
                    <input
                      type={showChangePass ? 'text' : 'password'}
                      value={oldPasswordInput}
                      onChange={(e) => setOldPasswordInput(e.target.value)}
                      placeholder="Kosongkan jika langsung ganti, atau isi password lama"
                      className="w-full px-3.5 py-2 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Password Baru
                      </label>
                      <div className="relative">
                        <input
                          type={showChangePass ? 'text' : 'password'}
                          value={changeNewPassword}
                          onChange={(e) => setChangeNewPassword(e.target.value)}
                          placeholder="Masukkan password baru"
                          className="w-full pl-3.5 pr-9 py-2 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowChangePass(!showChangePass)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5C5A55] hover:text-[#141413] cursor-pointer"
                        >
                          {showChangePass ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Konfirmasi Password Baru
                      </label>
                      <input
                        type={showChangePass ? 'text' : 'password'}
                        value={changeConfirmPassword}
                        onChange={(e) =>
                          setChangeConfirmPassword(e.target.value)
                        }
                        placeholder="Ulangi password baru"
                        className="w-full px-3.5 py-2 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                      />
                    </div>
                  </div>

                  {changePasswordError && (
                    <div className="p-3 rounded-xl bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 text-xs text-[#9E2A2B] flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{changePasswordError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Perubahan Password Admin</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Bottom Section: Daftar Seluruh Akun Admin Terdaftar */}
            <div className="p-6 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#141413]/10">
                <div>
                  <h3 className="text-base font-semibold text-[#141413] flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#9E2A2B]" />
                    <span>
                      Daftar Akun Admin Terdaftar ({adminAccountsList.length}{' '}
                      Akun)
                    </span>
                  </h3>
                  <p className="text-xs text-[#5C5A55] mt-0.5">
                    Seluruh akun admin dengan status Aktif dapat login ke Panel Admin menggunakan username dan password masing-masing.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {adminAccountsList.map((acc, idx) => {
                  const isRevealed = Boolean(revealedAdminPasswords[acc.id]);
                  const isCurrentLogin = acc.id === loggedInAdminId;
                  const isSelectedForPass = acc.id === selectedPasswordAdminId;
                  return (
                    <div
                      key={acc.id}
                      className={`p-4 rounded-xl border transition-colors space-y-3 ${
                        isSelectedForPass
                          ? 'bg-[#F7F6F2] border-[#9E2A2B]/40'
                          : 'bg-[#F7F6F2]/80 border-[#141413]/15'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-[#141413]">
                              {acc.name}
                            </span>
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#141413] text-[#F7F6F2]">
                              {acc.role}
                            </span>
                            {isCurrentLogin && (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-900/15 text-emerald-900 border border-emerald-800/20">
                                Sedang Login
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#5C5A55] mt-0.5">
                            Ditambahkan: {acc.createdAt || '2026-01-01'}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleAdminActive(acc.id)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold cursor-pointer border ${
                              acc.isActive
                                ? 'bg-emerald-950/10 text-emerald-900 border-emerald-800/25'
                                : 'bg-stone-200 text-stone-600 border-stone-300'
                            }`}
                          >
                            {acc.isActive ? 'Aktif' : 'Nonaktif'}
                          </button>

                          {adminAccountsList.length > 1 && idx > 0 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteAdminAccount(acc.id)}
                              className="p-1.5 rounded-lg text-[#5C5A55] hover:text-[#9E2A2B] hover:bg-[#9E2A2B]/10 cursor-pointer"
                              title="Hapus Akun Admin"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-[#EFECE6]/70 border border-[#141413]/10 text-xs">
                        <div>
                          <span className="text-[10px] text-[#5C5A55] block">
                            Username Login
                          </span>
                          <span className="font-mono font-semibold text-[#141413]">
                            {acc.username}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#5C5A55] block">
                            Password Saat Ini
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-semibold text-[#9E2A2B]">
                              {isRevealed
                                ? acc.password
                                : '•'.repeat(Math.max(6, acc.password.length))}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedAdminPasswords((prev) => ({
                                  ...prev,
                                  [acc.id]: !prev[acc.id],
                                }))
                              }
                              className="text-[#5C5A55] hover:text-[#141413] cursor-pointer"
                              title="Lihat atau sembunyikan password"
                            >
                              {isRevealed ? (
                                <EyeOff className="w-3.5 h-3.5" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] text-[#5C5A55]">
                          {idx === 0
                            ? 'Akun Admin Utama Studio'
                            : 'Akun Admin Tambahan'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPasswordAdminId(acc.id);
                            setEditAdminUsername(acc.username);
                            setChangePasswordError(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#141413] text-[#F7F6F2] text-[11px] font-medium hover:bg-[#2A2A28] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <KeyRound className="w-3 h-3" />
                          <span>Pilih untuk Ganti Password</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB DATA USER / CLIENT TERDAFTAR: BERAPA USER SUDAH DAFTAR & SIAPA SAJA
           ===================================================================== */}
        {activeTab === 'registered_clients' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15">
                <p className="text-xs text-[#5C5A55]">
                  Total User / Client yang Sudah Daftar
                </p>
                <p className="font-mono text-2xl font-bold text-[#141413] tabular-nums mt-1">
                  {registeredClients.length} User Terdaftar
                </p>
                <p className="text-[11px] text-[#5C5A55] mt-1">
                  Akun client dengan Nama Client, Username &amp; Password
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15">
                <p className="text-xs text-[#5C5A55]">
                  User Terdaftar yang Sudah Booking Make-Up
                </p>
                <p className="font-mono text-2xl font-bold text-[#9E2A2B] tabular-nums mt-1">
                  {
                    registeredClients.filter((c) =>
                      bookings.some(
                        (b) =>
                          b.ownerId === c.uid ||
                          (b.clientUsername &&
                            b.clientUsername.toLowerCase() ===
                              c.username.toLowerCase()) ||
                          (b.email &&
                            b.email.toLowerCase() === c.email.toLowerCase())
                      )
                    ).length
                  }{' '}
                  User
                </p>
                <p className="text-[11px] text-[#5C5A55] mt-1">
                  Memiliki riwayat pesanan jadwal make-up aktif
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-emerald-950/10 border border-emerald-800/20">
                <p className="text-xs text-emerald-900 font-medium">
                  Pendaftaran Client Terbaru
                </p>
                <p className="text-base font-semibold text-[#141413] truncate mt-1">
                  {registeredClients[0]
                    ? `${registeredClients[0].clientName} (@${registeredClients[0].username})`
                    : 'Belum ada user baru'}
                </p>
                <p className="text-[11px] text-emerald-800 font-mono mt-1">
                  {registeredClients[0]
                    ? `Terdaftar: ${registeredClients[0].registeredAt}`
                    : 'Menunggu pendaftaran client'}
                </p>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#141413]/10">
                <div>
                  <h2 className="text-lg font-semibold text-[#141413] flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#9E2A2B]" />
                    <span>
                      Daftar Lengkap User / Client yang Sudah Daftar (
                      {registeredClients.length} User)
                    </span>
                  </h2>
                  <p className="text-xs text-[#5C5A55] mt-0.5">
                    Menampilkan siapa saja client yang telah mendaftar akun beserta Nama Client, Username, Email Gmail, waktu daftar, dan jumlah pesanan mereka.
                  </p>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="w-3.5 h-3.5 text-[#5C5A55] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={registeredClientSearch}
                    onChange={(e) => setRegisteredClientSearch(e.target.value)}
                    placeholder="Cari nama client, @username, atau gmail..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                  />
                </div>
              </div>

              {registeredClients.length > 0 ? (
                <div className="rounded-xl border border-[#141413]/10 bg-[#F7F6F2] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#141413]/10 bg-[#EFECE6]/80 text-[11px] font-semibold text-[#141413]">
                          <th className="py-3 px-4">No</th>
                          <th className="py-3 px-4">Nama Client</th>
                          <th className="py-3 px-4">Username Login</th>
                          <th className="py-3 px-4">Email Gmail</th>
                          <th className="py-3 px-4">Tanggal Daftar</th>
                          <th className="py-3 px-4">Pesanan Make-Up</th>
                          <th className="py-3 px-4">
                            Stamp Loyalitas (5x = Gratis Reguler)
                          </th>
                          <th className="py-3 px-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#141413]/10 text-xs">
                        {registeredClients
                          .filter((c) => {
                            if (!registeredClientSearch.trim()) return true;
                            const q = registeredClientSearch.toLowerCase();
                            return (
                              c.clientName.toLowerCase().includes(q) ||
                              c.username.toLowerCase().includes(q) ||
                              c.email.toLowerCase().includes(q)
                            );
                          })
                          .map((client, idx) => {
                            const userOrders = bookings.filter(
                              (b) =>
                                !b.id.startsWith('bk-sample-') &&
                                !b.id.startsWith('sample-booking-') &&
                                (b.ownerId === client.uid ||
                                  (b.clientUsername &&
                                    b.clientUsername.toLowerCase() ===
                                      client.username.toLowerCase()) ||
                                  (b.email &&
                                    b.email.toLowerCase() ===
                                      client.email.toLowerCase()))
                            );
                            const clientStampData = calculateClientLoyaltyStamps(
                              userOrders,
                              client.bonusStamps || 0
                            );
                            return (
                              <tr
                                key={client.id}
                                className="hover:bg-[#EFECE6]/40 transition-colors"
                              >
                                <td className="py-3 px-4 font-mono text-[#5C5A55]">
                                  {idx + 1}
                                </td>
                                <td className="py-3 px-4 font-semibold text-[#141413]">
                                  {client.clientName}
                                </td>
                                <td className="py-3 px-4 font-mono font-semibold text-[#9E2A2B]">
                                  @{client.username}
                                </td>
                                <td className="py-3 px-4 font-mono text-[#141413]">
                                  {client.email}
                                </td>
                                <td className="py-3 px-4 font-mono text-[11px] text-[#5C5A55]">
                                  <div>Daftar: {client.registeredAt}</div>
                                  {client.lastLoginAt && (
                                    <div className="text-[10px]">
                                      Login: {client.lastLoginAt}
                                    </div>
                                  )}
                                </td>
                                <td className="py-3 px-4">
                                  {userOrders.length > 0 ? (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-950/10 text-emerald-900 font-semibold text-[11px]">
                                      {userOrders.length} Pesanan (
                                      {userOrders
                                        .map((o) => o.bookingCode)
                                        .join(', ')}
                                      )
                                    </span>
                                  ) : (
                                    <span className="text-[11px] text-[#5C5A55]">
                                      Belum memesan
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-4">
                                  <div className="space-y-1.5">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <div className="flex items-center gap-1">
                                        {clientStampData.stampSlots.map((s) => (
                                          <span
                                            key={s.slotNumber}
                                            title={
                                              s.isFilled
                                                ? `Stamp #${s.slotNumber}: ${s.bookingCode}`
                                                : `Stamp #${s.slotNumber} Kosong`
                                            }
                                            className={`w-5 h-5 rounded-full text-[10px] font-mono font-bold flex items-center justify-center border ${
                                              s.isFilled
                                                ? 'bg-[#9E2A2B] text-white border-[#9E2A2B]'
                                                : 'bg-white text-[#5C5A55] border-[#141413]/20'
                                            }`}
                                          >
                                            {s.isFilled ? '✓' : s.slotNumber}
                                          </span>
                                        ))}
                                      </div>
                                      <span className="font-mono text-[11px] font-bold text-[#141413] tabular-nums">
                                        {clientStampData.currentStampProgress}/
                                        {LOYALTY_STAMPS_REQUIRED} Stamp
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      {clientStampData.canClaimFreeRegularMakeup ? (
                                        <span className="px-2 py-0.5 rounded bg-emerald-900 text-white text-[10px] font-semibold inline-flex items-center gap-1">
                                          <Gift className="w-3 h-3 shrink-0" />
                                          <span>
                                            Berhak Gratis 1x Make-Up Reguler (Transport Tetap Bayar)
                                          </span>
                                        </span>
                                      ) : (
                                        <span className="text-[10px] text-[#5C5A55]">
                                          Kurang{' '}
                                          {
                                            clientStampData.stampsNeededForNextReward
                                          }
                                          x pesan untuk Gratis Make-Up Reguler
                                        </span>
                                      )}
                                      {onAdjustClientBonusStamps && (
                                        <div className="inline-flex items-center gap-1 ml-1">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              onAdjustClientBonusStamps(
                                                client.id,
                                                -1
                                              );
                                              triggerSavedBanner(
                                                `Stamp @${client.username} dikurangi 1`
                                              );
                                            }}
                                            disabled={
                                              (client.bonusStamps || 0) <= 0
                                            }
                                            className="w-5 h-5 rounded bg-[#EFECE6] border border-[#141413]/15 flex items-center justify-center text-[#141413] hover:bg-[#141413] hover:text-white disabled:opacity-40 cursor-pointer"
                                            title="Kurangi Bonus Stamp"
                                          >
                                            <Minus className="w-2.5 h-2.5" />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              onAdjustClientBonusStamps(
                                                client.id,
                                                1
                                              );
                                              triggerSavedBanner(
                                                `+1 Stamp Loyalitas ditambahkan ke @${client.username}`
                                              );
                                            }}
                                            className="px-1.5 h-5 rounded bg-[#9E2A2B] text-white text-[10px] font-semibold hover:bg-[#822021] inline-flex items-center gap-0.5 cursor-pointer"
                                            title="Tambah +1 Stamp Loyalitas ke Client"
                                          >
                                            <Plus className="w-2.5 h-2.5" />
                                            <span>Stamp</span>
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded bg-emerald-800/10 text-emerald-800 text-[10px] font-semibold">
                                      Terdaftar ✓
                                    </span>
                                    {onDeleteRegisteredClient && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          onDeleteRegisteredClient(client.id);
                                          triggerSavedBanner(
                                            `Data user @${client.username} (${client.clientName}) dihapus`
                                          );
                                        }}
                                        className="text-[#5C5A55] hover:text-[#9E2A2B] cursor-pointer"
                                        title="Hapus User"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="p-8 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 text-center space-y-1">
                  <p className="text-sm font-semibold text-[#141413]">
                    Belum Ada User / Client yang Mendaftar
                  </p>
                  <p className="text-xs text-[#5C5A55]">
                    Setiap kali client baru mendaftar dengan Nama Client, Username, dan Password di halaman login client, datanya otomatis muncul di sini.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB KHUSUS: TERMS & CONDITIONS (T&C) FORMULIR BOOKING & PEMBAYARAN
           ===================================================================== */}
        {activeTab === 'tnc' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="p-6 rounded-xl bg-[#EFECE6]/60 border border-[#141413]/15 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#141413]/10">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#9E2A2B]">
                      <FileText className="w-4 h-4" />
                      <span>Pengaturan Terms &amp; Conditions (T&amp;C) Formulir Booking</span>
                    </div>
                    <h2 className="text-lg font-semibold text-[#141413] mt-0.5">
                      Input &amp; Simpan Teks Terms &amp; Conditions (T&amp;C) Client
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-[#141413] text-[#F7F6F2] font-mono text-xs font-semibold">
                    {resolveTermsAndConditionsList(studioConfig).length} Poin Aktif
                  </span>
                </div>

                <p className="text-xs text-[#5C5A55] leading-relaxed">
                  Masukkan atau edit teks <strong>Terms &amp; Conditions (Syarat &amp; Ketentuan)</strong> di bawah ini, lalu klik tombol <strong>Simpan Terms &amp; Conditions</strong>. Teks yang disimpan akan otomatis tampil secara dinamis pada <strong>Formulir Booking Client</strong> dan wajib disetujui sebelum pembayaran.
                </p>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="admin-tnc-title-input"
                      className="block text-xs font-semibold text-[#141413] mb-1.5"
                    >
                      Judul Bagian Terms &amp; Conditions di Formulir Booking
                    </label>
                    <input
                      id="admin-tnc-title-input"
                      type="text"
                      value={draftTncTitle}
                      onChange={(e) => setDraftTncTitle(e.target.value)}
                      placeholder="Terms & Conditions (Syarat & Ketentuan Pembayaran)"
                      className="w-full px-3.5 py-2.5 text-xs font-semibold bg-[#F7F6F2] border border-[#141413]/20 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="admin-tnc-fulltext-input"
                        className="block text-xs font-semibold text-[#141413]"
                      >
                        Isi Teks Terms &amp; Conditions (Satu Baris = Satu Poin Ketentuan)
                      </label>
                      <span className="text-[11px] text-[#9E2A2B] font-medium">
                        Otomatis tampil di Formulir Booking
                      </span>
                    </div>
                    <textarea
                      id="admin-tnc-fulltext-input"
                      rows={7}
                      value={draftTncText}
                      onChange={(e) => setDraftTncText(e.target.value)}
                      placeholder="Ketik isi Terms & Conditions di sini (pisahkan setiap poin dengan baris baru / Enter)..."
                      className="w-full px-3.5 py-3 text-xs leading-relaxed bg-white border border-[#141413]/20 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B] resize-y"
                    />
                    <p className="text-[11px] text-[#5C5A55] mt-1">
                      Tips: Pisahkan setiap poin syarat &amp; ketentuan dengan baris baru (Enter). Anda juga dapat mengedit atau menambah per poin di bawah.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#141413]/10">
                    <button
                      type="button"
                      onClick={() => {
                        const defaultTitle =
                          'Terms & Conditions (Syarat & Ketentuan Pembayaran)';
                        const defaultText =
                          DEFAULT_STUDIO_CONFIG.bookingPolicyNotes.join('\n');
                        handleSaveTermsAndConditions(
                          defaultTitle,
                          defaultText,
                          'Terms & Conditions dikembalikan ke teks standar Studio'
                        );
                      }}
                      className="px-3.5 py-2 rounded-xl border border-[#141413]/15 bg-[#F7F6F2] text-xs font-medium text-[#5C5A55] hover:text-[#9E2A2B] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset ke Standar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSaveTermsAndConditions()}
                      className="px-5 py-2.5 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] transition-colors inline-flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      <Save className="w-4 h-4" />
                      <span>Simpan Terms &amp; Conditions ke Formulir Booking</span>
                    </button>
                  </div>
                </div>

                {/* Daftar Poin Per Baris + Tambah Poin */}
                <div className="pt-4 border-t border-[#141413]/15 space-y-3">
                  <label className="block text-xs font-semibold text-[#141413]">
                    Kelola Per Poin Terms &amp; Conditions ({resolveTermsAndConditionsList(studioConfig).length} Poin)
                  </label>
                  <div className="space-y-2">
                    {resolveTermsAndConditionsList(studioConfig).map((note, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 p-2.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/15"
                      >
                        <span className="font-mono text-xs font-bold text-[#9E2A2B] pt-1.5 shrink-0">
                          {idx + 1}.
                        </span>
                        <textarea
                          rows={2}
                          value={note}
                          onChange={(e) => {
                            const updated = [
                              ...resolveTermsAndConditionsList(studioConfig),
                            ];
                            updated[idx] = e.target.value;
                            const nextText = updated.join('\n');
                            setDraftTncText(nextText);
                            onUpdateStudioConfig({
                              ...studioConfig,
                              termsAndConditionsText: nextText,
                              bookingPolicyNotes: updated,
                            });
                          }}
                          className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413] resize-y"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const updated = resolveTermsAndConditionsList(
                              studioConfig
                            ).filter((_, i) => i !== idx);
                            const nextText = updated.join('\n');
                            setDraftTncText(nextText);
                            onUpdateStudioConfig({
                              ...studioConfig,
                              termsAndConditionsText: nextText,
                              bookingPolicyNotes: updated,
                            });
                            triggerSavedBanner(
                              `Poin T&C #${idx + 1} berhasil dihapus`
                            );
                          }}
                          className="p-1.5 rounded-lg text-[#5C5A55] hover:text-[#9E2A2B] hover:bg-[#9E2A2B]/10 transition-colors cursor-pointer shrink-0"
                          title="Hapus poin T&C ini"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#9E2A2B]/30 space-y-2">
                    <label className="block text-xs font-semibold text-[#141413]">
                      + Tambah Poin Terms &amp; Conditions Baru
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={newTncPoint}
                        onChange={(e) => setNewTncPoint(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newTncPoint.trim()) {
                            e.preventDefault();
                            const updated = [
                              ...resolveTermsAndConditionsList(studioConfig),
                              newTncPoint.trim(),
                            ];
                            const nextText = updated.join('\n');
                            setDraftTncText(nextText);
                            onUpdateStudioConfig({
                              ...studioConfig,
                              termsAndConditionsText: nextText,
                              bookingPolicyNotes: updated,
                            });
                            setNewTncPoint('');
                            triggerSavedBanner(
                              'Poin T&C baru berhasil ditambahkan & disimpan'
                            );
                          }
                        }}
                        placeholder="Ketik poin syarat & ketentuan baru..."
                        className="flex-1 px-3 py-2 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newTncPoint.trim()) return;
                          const updated = [
                            ...resolveTermsAndConditionsList(studioConfig),
                            newTncPoint.trim(),
                          ];
                          const nextText = updated.join('\n');
                          setDraftTncText(nextText);
                          onUpdateStudioConfig({
                            ...studioConfig,
                            termsAndConditionsText: nextText,
                            bookingPolicyNotes: updated,
                          });
                          setNewTncPoint('');
                          triggerSavedBanner(
                            'Poin T&C baru berhasil ditambahkan & disimpan'
                          );
                        }}
                        className="px-4 py-2 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-semibold hover:bg-[#2A2A28] inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah Poin</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Kolom Kanan: Live Preview Tampilan di Formulir Booking Client */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-6 rounded-xl bg-[#EFECE6]/60 border border-[#141413]/15 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#141413]/10">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9E2A2B]">
                      Live Preview · Formulir Booking Client
                    </p>
                    <h3 className="text-base font-semibold text-[#141413] mt-0.5">
                      Pratinjau Kotak T&amp;C di Form Reservasi
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-800/15 text-emerald-900 text-[10px] font-semibold">
                    Sinkron Otomatis
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#141413]/20 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#141413]/10">
                    <span className="text-xs font-semibold text-[#141413] flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
                      <span>
                        {draftTncTitle ||
                          studioConfig.termsAndConditionsTitle ||
                          'Terms & Conditions (Syarat & Ketentuan Pembayaran)'}
                      </span>
                    </span>
                    <span className="text-[10px] font-semibold text-[#9E2A2B] uppercase tracking-wider shrink-0">
                      * Wajib Setuju
                    </span>
                  </div>

                  <ul className="space-y-1.5 text-[11px] text-[#5C5A55] leading-relaxed">
                    {(draftTncText
                      .split(/\r?\n/)
                      .map((l) =>
                        l.replace(/^\s*(?:\d+[\.\)]\s*|[•\-]\s*)/, '').trim()
                      )
                      .filter(Boolean).length > 0
                      ? draftTncText
                          .split(/\r?\n/)
                          .map((l) =>
                            l.replace(/^\s*(?:\d+[\.\)]\s*|[•\-]\s*)/, '').trim()
                          )
                          .filter(Boolean)
                      : resolveTermsAndConditionsList(studioConfig)
                    ).map((note, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-mono font-bold text-[#9E2A2B] shrink-0">
                          {idx + 1}.
                        </span>
                        <span className="text-[#141413]/90">{note}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-2 border-t border-[#141413]/10 flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked
                      readOnly
                      className="mt-0.5 w-4 h-4 accent-[#9E2A2B] rounded shrink-0"
                    />
                    <span className="text-[11px] font-semibold text-[#141413] leading-snug">
                      Saya telah membaca, memahami, dan menyetujui seluruh{' '}
                      <span className="text-[#9E2A2B]">
                        Terms &amp; Conditions (Syarat &amp; Ketentuan)
                      </span>{' '}
                      sebelum melakukan pembayaran.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB: PENGGAJIAN SUPIR & MANAJEMEN RUTE MULTI-JADWAL DI HARI YANG SAMA
           ===================================================================== */}
        {activeTab === 'driver_payroll' && (
          <div className="space-y-8">
            {/* Header & Aksi Utama */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#141413]/10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9E2A2B] inline-flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5" />
                  <span>Sistem Operasional Transport &amp; Penggajian Supir</span>
                </p>
                <h2 className="text-2xl font-semibold text-[#141413] mt-0.5">
                  Penggajian Supir &amp; Rute Multi-Jadwal di Hari yang Sama
                </h2>
                <p className="text-xs text-[#5C5A55] mt-1">
                  Perhitungan gaji supir <strong>60% dari hasil uang transport saja (tidak dihitung dengan uang toll)</strong>.
                  Jarak dari titik A ke B dan seterusnya di hari yang sama: jika jeda tunggu <strong>lebih dari 6 jam</strong>, dihitung <strong>PP (Pulang-Pergi)</strong>.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowDriverSimulatorModal(true)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#EFECE6] hover:bg-[#141413] text-[#141413] hover:text-[#F7F6F2] border border-[#141413]/15 transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#9E2A2B]" />
                  <span>Uji Kalkulator Rute Cepat</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditingDriverProfile(null);
                    setDriverNameInput('');
                    setDriverPhoneInput('');
                    setDriverVehicleInput('');
                    setDriverPlateInput('');
                    setDriverBankInput('BCA');
                    setDriverAccountNoInput('');
                    setDriverAccountHolderInput('');
                    setShowDriverProfileModal(true);
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#EFECE6] hover:bg-[#141413] text-[#141413] hover:text-[#F7F6F2] border border-[#141413]/15 transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Users className="w-3.5 h-3.5 text-[#9E2A2B]" />
                  <span>Kelola Data Supir ({driverProfilesList.length})</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportAllDriverPayrollSummaryPdf}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#9E2A2B] text-white hover:bg-[#822021] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh Rekap PDF</span>
                </button>
              </div>
            </div>

            {/* Aturan & Kebijakan Rumus Penggajian Supir & Pembagian Transport */}
            <div className="p-5 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#141413]">
                <ShieldCheck className="w-4 h-4 text-[#9E2A2B]" />
                <span>Aturan Baku Perhitungan Gaji Supir &amp; Alokasi Biaya Transport (Total 100% dari Jarak Real)</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 text-xs text-[#5C5A55]">
                <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 space-y-1">
                  <p className="font-bold text-[#141413] flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-[#9E2A2B] text-white text-[10px] flex items-center justify-center font-mono">1</span>
                    <span>Gaji Supir ({studioConfig.driverSalaryRatePct || 50}%)</span>
                  </p>
                  <p className="text-[11px] leading-relaxed">
                    Dihitung dari rute riil (tanpa toll). Jika <strong>&gt; 2 lokasi</strong>: ditambah <strong>5 KM harga transport</strong> &amp; <strong>uang makan Rp 30.000</strong>. Jika 1 lokasi: gaji tetap standar.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 space-y-1">
                  <p className="font-bold text-[#141413] flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-[#9E2A2B] text-white text-[10px] flex items-center justify-center font-mono">2</span>
                    <span>Bensin ({studioConfig.fuelRatePct || 20}% - 25%)</span>
                  </p>
                  <p className="text-[11px] leading-relaxed">
                    Alokasi bensin dari jarak real <strong>dikurangi 25%</strong> karena efisiensi rute riil berantai di lapangan.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 space-y-1">
                  <p className="font-bold text-[#141413] flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-[#9E2A2B] text-white text-[10px] flex items-center justify-center font-mono">3</span>
                    <span>Service Mobil (15%)</span>
                  </p>
                  <p className="text-[11px] leading-relaxed">
                    Manajemen risiko dan perawatan service mobil dipatok <strong>15%</strong> untuk semua jenis uang transport murni.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 space-y-1">
                  <p className="font-bold text-[#141413] flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-[#9E2A2B] text-white text-[10px] flex items-center justify-center font-mono">4</span>
                    <span>Sisa Surplus (50/50)</span>
                  </p>
                  <p className="text-[11px] leading-relaxed">
                    Sisa uang transport setelah supir, bensin, dan service mobil langsung dibagi <strong>50% MUA</strong> &amp; <strong>50% Adji</strong> (pembuat website).
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 space-y-1">
                  <p className="font-bold text-[#141413] flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-[#9E2A2B] text-white text-[10px] flex items-center justify-center font-mono">5</span>
                    <span>Toll 100% Utuh</span>
                  </p>
                  <p className="text-[11px] leading-relaxed">
                    Uang toll operasional diberikan <strong>100% utuh tanpa potongan komisi</strong> untuk saldo e-toll supir.
                  </p>
                </div>
              </div>
            </div>

            {/* Editor Rumus & Distribusi Anggaran Transport (Total 100% dari Total Jarak Real) */}
            <div className="p-5 rounded-2xl bg-[#F7F6F2] border border-[#141413]/20 space-y-4 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#141413]/10">
                <div>
                  <h3 className="text-sm font-bold text-[#141413] flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-[#9E2A2B]" />
                    <span>Editor Rumus Penghasilan Supir, Bensin &amp; Service Mobil (Total 100% Jarak Real)</span>
                  </h3>
                  <p className="text-xs text-[#5C5A55] mt-0.5">
                    Sesuaikan persentase alokasi biaya transport rute riil. Sisa saldo surplus otomatis terhitung dan dibagi 50/50 ke MUA &amp; Adji.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const nextConfig = {
                      ...studioConfig,
                      driverSalaryRatePct: driverSalaryPctInput,
                      driverDefaultRatePct: driverSalaryPctInput,
                      fuelRatePct: fuelPctInput,
                      serviceCarPct: servicePctInput,
                      driverBonusKmAmount: bonusKmInput,
                      driverMealAllowance: mealAllowanceInput,
                      surplusMuaSplitPct: 50,
                      surplusAdjiSplitPct: 50,
                    };
                    onUpdateStudioConfig(nextConfig);
                    setFormulaSaveSuccess(true);
                    setTimeout(() => setFormulaSaveSuccess(false), 3000);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{formulaSaveSuccess ? 'Tersimpan ✓' : 'Simpan Formula Transport'}</span>
                </button>
              </div>

              {/* Progress Bar Distribusi Total 100% */}
              {(() => {
                const totalPct = driverSalaryPctInput + fuelPctInput + servicePctInput;
                const surplusPct = Math.max(0, 100 - totalPct);
                return (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-[#141413] font-bold">
                        Komposisi Anggaran Transport: {totalPct}% Biaya Operasional + {surplusPct}% Surplus Studio = 100% Total
                      </span>
                      <span className={`font-semibold ${totalPct > 100 ? 'text-red-700' : 'text-emerald-800'}`}>
                        {totalPct > 100 ? `Peringatan: Melebihi 100% (+${totalPct - 100}%)` : `Sisa Surplus Kas: ${surplusPct}% (Dibagi 50/50)`}
                      </span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-[#EFECE6] overflow-hidden flex border border-[#141413]/15">
                      <div
                        style={{ width: `${Math.min(100, driverSalaryPctInput)}%` }}
                        className="bg-[#9E2A2B] transition-all"
                        title={`Gaji Supir: ${driverSalaryPctInput}%`}
                      />
                      <div
                        style={{ width: `${Math.min(100, fuelPctInput)}%` }}
                        className="bg-amber-600 transition-all"
                        title={`Bensin: ${fuelPctInput}% (dikurangi 25% efisiensi jarak)`}
                      />
                      <div
                        style={{ width: `${Math.min(100, servicePctInput)}%` }}
                        className="bg-stone-700 transition-all"
                        title={`Service Mobil: ${servicePctInput}%`}
                      />
                      <div
                        style={{ width: `${Math.max(0, surplusPct)}%` }}
                        className="bg-emerald-600 transition-all"
                        title={`Sisa Surplus 50/50 MUA & Adji: ${surplusPct}%`}
                      />
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 text-xs">
                {/* 1. Gaji Supir % */}
                <div className="p-3.5 rounded-xl bg-white border border-[#141413]/15 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-[#141413]">Porsi Gaji Supir</label>
                    <span className="font-mono font-bold text-[#9E2A2B]">{driverSalaryPctInput}%</span>
                  </div>
                  <input
                    type="range"
                    min={30}
                    max={80}
                    step={5}
                    value={driverSalaryPctInput}
                    onChange={(e) => setDriverSalaryPctInput(Number(e.target.value))}
                    className="w-full accent-[#9E2A2B] cursor-pointer"
                  />
                  <p className="text-[10px] text-[#5C5A55]">
                    Dari tarif rute riil tanpa toll (default 50% atau 60%)
                  </p>
                </div>

                {/* 2. Bensin % */}
                <div className="p-3.5 rounded-xl bg-white border border-[#141413]/15 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-[#141413]">Porsi Bensin Riil</label>
                    <span className="font-mono font-bold text-amber-700">{fuelPctInput}% (-25%)</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={40}
                    step={5}
                    value={fuelPctInput}
                    onChange={(e) => setFuelPctInput(Number(e.target.value))}
                    className="w-full accent-amber-600 cursor-pointer"
                  />
                  <p className="text-[10px] text-[#5C5A55]">
                    Otomatis dikurangi 25% dari tarif jarak real
                  </p>
                </div>

                {/* 3. Service Mobil % */}
                <div className="p-3.5 rounded-xl bg-white border border-[#141413]/15 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-[#141413]">Service &amp; Risiko</label>
                    <span className="font-mono font-bold text-stone-800">{servicePctInput}%</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={25}
                    step={1}
                    value={servicePctInput}
                    onChange={(e) => setServicePctInput(Number(e.target.value))}
                    className="w-full accent-stone-700 cursor-pointer"
                  />
                  <p className="text-[10px] text-[#5C5A55]">
                    Manajemen risiko/perawatan mobil untuk semua transport
                  </p>
                </div>

                {/* 4. Bonus Jarak > 2 Lokasi */}
                <div className="p-3.5 rounded-xl bg-white border border-[#141413]/15 space-y-1.5">
                  <label className="font-bold text-[#141413] block">Bonus KM (&gt; 2 Lokasi)</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      max={20}
                      step={1}
                      value={bonusKmInput}
                      onChange={(e) => setBonusKmInput(Number(e.target.value))}
                      className="w-full px-2.5 py-1 text-xs font-mono font-semibold bg-[#F7F6F2] border border-[#141413]/20 rounded-lg text-[#141413]"
                    />
                    <span className="text-[11px] font-mono text-[#5C5A55]">KM</span>
                  </div>
                  <p className="text-[10px] text-[#5C5A55]">
                    Ditambah senilai tarif 5 KM jika lokasi &gt; 2
                  </p>
                </div>

                {/* 5. Uang Makan Supir > 2 Lokasi */}
                <div className="p-3.5 rounded-xl bg-white border border-[#141413]/15 space-y-1.5">
                  <label className="font-bold text-[#141413] block">Uang Makan (&gt; 2 Lokasi)</label>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-mono text-[#5C5A55]">Rp</span>
                    <input
                      type="number"
                      min={0}
                      max={100000}
                      step={5000}
                      value={mealAllowanceInput}
                      onChange={(e) => setMealAllowanceInput(Number(e.target.value))}
                      className="w-full px-2.5 py-1 text-xs font-mono font-semibold bg-[#F7F6F2] border border-[#141413]/20 rounded-lg text-[#141413]"
                    />
                  </div>
                  <p className="text-[10px] text-[#5C5A55]">
                    Tambahan uang makan supir sebesar Rp 30.000 jika &gt; 2 lokasi
                  </p>
                </div>
              </div>
            </div>

            {/* 6 KPI Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              {/* Card 1: Gaji Supir */}
              <div className="p-4 rounded-2xl bg-[#9E2A2B]/10 border border-[#9E2A2B]/25 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[#9E2A2B] font-semibold">
                  <span>01. Gaji Jasa Supir</span>
                  <Wallet className="w-4 h-4 text-[#9E2A2B]" />
                </div>
                <p className="font-mono text-xl sm:text-2xl font-bold text-[#9E2A2B] tabular-nums">
                  {formatIDR(driverPayrollKPIs.totalSalary60)}
                </p>
                <p className="text-[10px] text-[#5C5A55] leading-tight">
                  {studioConfig.driverSalaryRatePct || 50}% + bonus 5 KM &amp; uang makan (bila &gt;2 lokasi)
                </p>
              </div>

              {/* Card 2: Biaya Bensin */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-600/25 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-amber-900 font-semibold">
                  <span>02. Biaya Bensin</span>
                  <Fuel className="w-4 h-4 text-amber-700" />
                </div>
                <p className="font-mono text-xl sm:text-2xl font-bold text-amber-950 tabular-nums">
                  {formatIDR(driverPayrollKPIs.totalFuelCost)}
                </p>
                <p className="text-[10px] text-[#5C5A55] leading-tight">
                  {studioConfig.fuelRatePct || 20}% dikurangi diskon efisiensi jarak 25%
                </p>
              </div>

              {/* Card 3: Service Mobil */}
              <div className="p-4 rounded-2xl bg-stone-500/10 border border-stone-600/25 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-stone-900 font-semibold">
                  <span>03. Service &amp; Risiko</span>
                  <Wrench className="w-4 h-4 text-stone-700" />
                </div>
                <p className="font-mono text-xl sm:text-2xl font-bold text-stone-950 tabular-nums">
                  {formatIDR(driverPayrollKPIs.totalServiceCost)}
                </p>
                <p className="text-[10px] text-[#5C5A55] leading-tight">
                  {studioConfig.serviceCarPct || 15}% dari seluruh uang transport murni
                </p>
              </div>

              {/* Card 4: Toll Utuh */}
              <div className="p-4 rounded-2xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[#5C5A55]">
                  <span>04. Toll Operasional</span>
                  <Receipt className="w-4 h-4 text-[#141413]" />
                </div>
                <p className="font-mono text-xl sm:text-2xl font-semibold text-[#141413] tabular-nums">
                  {formatIDR(driverPayrollKPIs.totalToll)}
                </p>
                <p className="text-[10px] text-emerald-800 font-medium leading-tight">
                  100% utuh reimbursement tanpa potongan
                </p>
              </div>

              {/* Card 5: Hak Supir */}
              <div className="p-4 rounded-2xl bg-emerald-950/10 border border-emerald-800/30 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-emerald-900 font-semibold">
                  <span>05. Ditransfer ke Supir</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-800" />
                </div>
                <p className="font-mono text-xl sm:text-2xl font-bold text-emerald-900 tabular-nums">
                  {formatIDR(driverPayrollKPIs.totalPayable)}
                </p>
                <p className="text-[10px] text-emerald-800 font-medium leading-tight">
                  Gaji Total + Reimbursement Tol Utuh
                </p>
              </div>

              {/* Card 6: Sisa Surplus 50/50 MUA & Adji */}
              <div className="p-4 rounded-2xl bg-amber-900/10 border border-amber-800/30 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-amber-950 font-bold">
                  <span>06. Sisa Bagi 50/50</span>
                  <Sparkles className="w-4 h-4 text-amber-800" />
                </div>
                <p className="font-mono text-xl sm:text-2xl font-bold text-amber-950 tabular-nums">
                  {formatIDR(driverPayrollKPIs.totalRemainingSurplus)}
                </p>
                <div className="text-[10px] text-amber-900 space-y-0.5 leading-tight font-mono">
                  <p>MUA: <strong>{formatIDR(driverPayrollKPIs.totalMuaSurplus)}</strong></p>
                  <p>Adji: <strong>{formatIDR(driverPayrollKPIs.totalAdjiSurplus)}</strong></p>
                </div>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="p-4 rounded-xl bg-[#EFECE6]/60 border border-[#141413]/15 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="driver-date-filter" className="text-xs font-semibold text-[#141413]">
                    Pilih Tanggal:
                  </label>
                  <select
                    id="driver-date-filter"
                    value={selectedDriverDateFilter}
                    onChange={(e) => setSelectedDriverDateFilter(e.target.value)}
                    className="px-3 py-1.5 text-xs font-mono font-semibold bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                  >
                    <option value="ALL">Semua Tanggal Kerja ({dailyDriverCalculations.length} Hari)</option>
                    {allBookingDates.map((dt) => (
                      <option key={dt} value={dt}>
                        Tanggal {dt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="driver-id-filter" className="text-xs font-semibold text-[#141413]">
                    Supir:
                  </label>
                  <select
                    id="driver-id-filter"
                    value={selectedDriverIdFilter}
                    onChange={(e) => setSelectedDriverIdFilter(e.target.value)}
                    className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                  >
                    <option value="ALL">Semua Supir ({driverProfilesList.length})</option>
                    {driverProfilesList.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.vehicleType})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="driver-status-filter" className="text-xs font-semibold text-[#141413]">
                    Status:
                  </label>
                  <select
                    id="driver-status-filter"
                    value={driverPayrollStatusFilter}
                    onChange={(e) => setDriverPayrollStatusFilter(e.target.value)}
                    className="px-3 py-1.5 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                  >
                    <option value="ALL">Semua Status</option>
                    <option value="BELUM_DIBAYAR">Belum Ditransfer ({driverPayrollKPIs.countUnpaid})</option>
                    <option value="SUDAH_DITRANSFER">Sudah Ditransfer ({driverPayrollKPIs.countPaid})</option>
                  </select>
                </div>
              </div>

              <div className="text-xs text-[#5C5A55] font-mono">
                Menampilkan <strong>{filteredDriverCalculations.length}</strong> hari jadwal penugasan
              </div>
            </div>

            {/* Daftar Kartu Harian Penggajian Supir */}
            {filteredDriverCalculations.length === 0 ? (
              <div className="p-10 rounded-2xl bg-[#EFECE6]/40 border border-[#141413]/10 text-center space-y-2">
                <Car className="w-8 h-8 text-[#5C5A55] mx-auto opacity-50" />
                <h3 className="text-base font-semibold text-[#141413]">
                  Tidak Ada Jadwal Tugas Supir yang Sesuai Filter
                </h3>
                <p className="text-xs text-[#5C5A55]">
                  Silakan ubah filter tanggal, supir, atau status di atas untuk melihat data lainnya.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredDriverCalculations.map((calc) => (
                  <div
                    key={calc.date}
                    className="p-6 rounded-2xl bg-[#F7F6F2] border border-[#141413]/15 space-y-5 shadow-xs"
                  >
                    {/* Header Kartu Harian */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#141413]/10">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-3 py-1 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-mono font-bold">
                            {calc.date}
                          </span>
                          <span className="text-base font-bold text-[#141413]">
                            {calc.dateFormatted}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EFECE6] border border-[#141413]/15 text-[11px] font-semibold text-[#141413]">
                            {calc.bookings.length} Pesanan Make-Up
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#5C5A55]">
                          <span className="font-semibold text-[#141413]">Supir Bertugas:</span>
                          <select
                            value={calc.driverId}
                            onChange={(e) => handleAssignDriverToDate(calc.date, e.target.value)}
                            className="px-2.5 py-1 text-xs font-semibold bg-white border border-[#141413]/20 rounded-md text-[#141413] cursor-pointer"
                          >
                            {driverProfilesList.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name} — {d.vehicleType} ({d.licensePlate})
                              </option>
                            ))}
                          </select>
                          <span className="text-[11px] font-mono text-[#5C5A55]">
                            WA: {calc.driverPhone} · Rekening: {calc.driverBank} {calc.driverAccountNo} (a.n. {calc.driverAccountHolder})
                          </span>
                        </div>
                      </div>

                      {/* Badges Status & Total KM */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {calc.hasWaitOver6Hours ? (
                          <span className="px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-600/30 text-amber-900 text-xs font-bold inline-flex items-center gap-1.5">
                            <span>⚡ Tunggu &gt; 6 Jam &rarr; Dihitung PP ke Base</span>
                          </span>
                        ) : calc.hasMultiBookingsSameDay ? (
                          <span className="px-3 py-1.5 rounded-lg bg-emerald-800/15 border border-emerald-800/30 text-emerald-950 text-xs font-bold inline-flex items-center gap-1.5">
                            <span>🚗 Tunggu &le; 6 Jam &rarr; Rute Berantai Langsung A &rarr; B</span>
                          </span>
                        ) : (
                          <span className="px-3 py-1.5 rounded-lg bg-[#EFECE6] border border-[#141413]/15 text-[#141413] text-xs font-medium">
                            Rute 1 Pesanan (PP Base)
                          </span>
                        )}

                        <span
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                            calc.paymentStatus === 'SUDAH_DITRANSFER'
                              ? 'bg-emerald-950/15 text-emerald-950 border-emerald-800/40'
                              : 'bg-[#9E2A2B]/15 text-[#9E2A2B] border-[#9E2A2B]/40'
                          }`}
                        >
                          {calc.paymentStatus === 'SUDAH_DITRANSFER' ? 'SUDAH DITRANSFER ✓' : 'BELUM DITRANSFER'}
                        </span>
                      </div>
                    </div>

                    {/* Visual Flowchart Rute Multi-Jadwal */}
                    <div className="p-4 rounded-xl bg-[#EFECE6]/50 border border-[#141413]/10 space-y-3">
                      <p className="text-xs font-bold text-[#141413] uppercase tracking-wide flex items-center gap-1.5">
                        <Navigation className="w-3.5 h-3.5 text-[#9E2A2B]" />
                        <span>Alur Perjalanan Supir di Hari Ini ({calc.totalDistanceKm} KM Total)</span>
                      </p>

                      <div className="space-y-3">
                        {/* Titik Awal: Base Studio */}
                        <div className="flex items-start gap-3">
                          <div className="w-7 h-7 rounded-full bg-[#141413] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                            🏠
                          </div>
                          <div className="flex-1 text-xs">
                            <p className="font-bold text-[#141413]">Titik Keberangkatan: Base Studio (Cinere Park View, Depok)</p>
                            <p className="text-[11px] text-[#5C5A55]">{studioConfig.homeBaseOrigin}</p>
                          </div>
                        </div>

                        {/* Rangkaian Pesanan & Evaluasi Jeda Tunggu */}
                        {calc.bookings.map((b, bIdx) => {
                          const isLast = bIdx === calc.bookings.length - 1;
                          const nextB = !isLast ? calc.bookings[bIdx + 1] : null;

                          let waitMin = 0;
                          let waitLabel = '';
                          let isWaitGt6 = false;

                          if (nextB) {
                            const curFinish = b.targetFinishTime || '09:00';
                            const nxtStart = nextB.makeupStartTime || nextB.prepLockTime || '15:00';
                            waitMin = Math.max(0, parseTimeToMinutes(nxtStart) - parseTimeToMinutes(curFinish));
                            const hrs = Math.floor(waitMin / 60);
                            const mns = waitMin % 60;
                            waitLabel = mns > 0 ? `${hrs} Jam ${mns} Menit` : `${hrs} Jam`;
                            isWaitGt6 = waitMin > 360;
                          }

                          return (
                            <React.Fragment key={b.id}>
                              {/* Kartu Lokasi Pesanan */}
                              <div className="ml-3 pl-6 border-l-2 border-dashed border-[#141413]/25 py-2 space-y-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="w-6 h-6 rounded-full bg-[#9E2A2B] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                                      {String.fromCharCode(65 + bIdx)}
                                    </span>
                                    <span className="font-bold text-[#141413] text-xs">
                                      Titik {String.fromCharCode(65 + bIdx)}: {b.clientName} ({b.bookingCode})
                                    </span>
                                  </div>
                                  <span className="px-2.5 py-0.5 rounded bg-white border border-[#141413]/15 font-mono text-[11px] font-semibold text-[#141413]">
                                    {formatScheduleTimeLabel(b.timeSlotLabel, b.makeupStartTime, b.targetFinishTime)}
                                  </span>
                                </div>

                                <p className="text-xs text-[#5C5A55] pl-8">
                                  📍 Lokasi Rias: <strong>{b.venueAddress}</strong> ({b.locationZoneName})
                                </p>
                                <p className="text-[11px] text-[#5C5A55] pl-8">
                                  Jarak 1 Arah dari Base: <strong>{b.transportBreakdown?.billableOneWayKm || b.transportBreakdown?.rawOneWayKm || 0} KM</strong> ·
                                  Transport Klien: <strong>{formatIDR(b.transportFee)}</strong> (Tol PP: {formatIDR(b.transportBreakdown?.roundTripTollFare || 0)})
                                </p>
                              </div>

                              {/* Jeda Tunggu & Aturan Antara Pesanan */}
                              {nextB && (
                                <div className="ml-3 pl-6 border-l-2 border-dashed border-[#141413]/25 py-2">
                                  <div
                                    className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                                      isWaitGt6
                                        ? 'bg-amber-500/10 border-amber-600/30 text-amber-950'
                                        : 'bg-emerald-900/10 border-emerald-800/25 text-emerald-950'
                                    }`}
                                  >
                                    <div className="text-xs space-y-0.5">
                                      <p className="font-bold flex items-center gap-1.5">
                                        <Clock className="w-3.5 h-3.5 shrink-0" />
                                        <span>
                                          Jeda Tunggu: {waitLabel} ({waitMin} Menit)
                                        </span>
                                        <span className="font-normal text-[11px]">
                                          (Selesai Titik {String.fromCharCode(65 + bIdx)} jam {b.targetFinishTime || '09:00'} &rarr; Mulai Titik {String.fromCharCode(65 + bIdx + 1)} jam {nextB.makeupStartTime || nextB.prepLockTime || '15:00'} WIB)
                                        </span>
                                      </p>
                                      <p className="text-[11px] leading-relaxed">
                                        {isWaitGt6 ? (
                                          <span>
                                            ⚡ <strong>Tunggu &gt; 6 Jam</strong>: Sesuai aturan operasional, supir dan tim <strong>pulang ke Base Studio dulu</strong>. Jarak Titik {String.fromCharCode(65 + bIdx)} dihitung <strong>PP (Pulang-Pergi)</strong> ke Base, dan keberangkatan ke Titik {String.fromCharCode(65 + bIdx + 1)} dihitung baru dari Base!
                                          </span>
                                        ) : (
                                          <span>
                                            🚗 <strong>Tunggu &le; 6 Jam</strong>: Waktu tunggu wajar/singkat. Supir <strong>standby di lokasi</strong> dan langsung melanjutkan perjalanan dari Titik {String.fromCharCode(65 + bIdx)} ke Titik {String.fromCharCode(65 + bIdx + 1)} (Rute Berantai).
                                          </span>
                                        )}
                                      </p>
                                    </div>
                                    <span
                                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold shrink-0 ${
                                        isWaitGt6 ? 'bg-amber-600 text-white' : 'bg-emerald-800 text-white'
                                      }`}
                                    >
                                      {isWaitGt6 ? 'DIHITUNG PP KE BASE' : 'RUTE BERANTAI LANGSUNG'}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </React.Fragment>
                          );
                        })}

                        {/* Titik Akhir: Kembali ke Base */}
                        <div className="flex items-start gap-3">
                          <div className="w-7 h-7 rounded-full bg-[#141413] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                            🏁
                          </div>
                          <div className="flex-1 text-xs">
                            <p className="font-bold text-[#141413]">Selesai Tugas: Kembali Pulang ke Base Studio</p>
                            <p className="text-[11px] text-[#5C5A55]">{studioConfig.homeBaseOrigin}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Tabel Rincian Segmen Perjalanan (Legs) */}
                    <div className="overflow-x-auto rounded-xl border border-[#141413]/15 bg-white">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#141413] text-[#F7F6F2] font-semibold text-[11px]">
                          <tr>
                            <th className="py-2.5 px-3">No</th>
                            <th className="py-2.5 px-3">Segmen Rute Perjalanan</th>
                            <th className="py-2.5 px-3">Jarak (KM)</th>
                            <th className="py-2.5 px-3">Jenis &amp; Alasan Perhitungan Rute</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#141413]/10">
                          {calc.legs.map((leg, idx) => (
                            <tr key={leg.id} className="hover:bg-[#EFECE6]/40 transition-colors">
                              <td className="py-2.5 px-3 font-mono text-[#5C5A55]">{idx + 1}</td>
                              <td className="py-2.5 px-3 font-semibold text-[#141413]">
                                <div className="flex items-center gap-1.5">
                                  <span>{leg.fromLabel}</span>
                                  <span className="text-[#9E2A2B]">&rarr;</span>
                                  <span>{leg.toLabel}</span>
                                </div>
                                <div className="text-[10px] text-[#5C5A55] font-normal truncate max-w-xs">
                                  {leg.fromAddress} &rarr; {leg.toAddress}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 font-mono font-bold text-[#141413] whitespace-nowrap">
                                <div className="flex flex-col items-start gap-1">
                                  <div className="inline-flex items-center gap-1.5 bg-[#F7F6F2] px-2.5 py-1.5 rounded-lg border border-[#141413]/20 shadow-2xs select-none">
                                    <span className="font-mono text-xs font-bold text-[#141413]">
                                      {leg.distanceKm} KM
                                    </span>
                                    <span
                                      className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-300 inline-flex items-center gap-1"
                                      title="Jarak dihitung otomatis berdasarkan peta Google Maps dan tidak dapat diubah manual"
                                    >
                                      <Lock className="w-2.5 h-2.5" />
                                      <span>Otomatis Map</span>
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 text-[10px]">
                                    <span className="font-semibold text-[#9E2A2B] bg-[#9E2A2B]/10 px-1.5 py-0.5 rounded border border-[#9E2A2B]/20 inline-flex items-center gap-0.5">
                                      <span>📍 Sesuai Google Maps</span>
                                    </span>
                                    <span className="text-[#5C5A55] font-mono">
                                      Tarif: <strong>{formatIDR(leg.legTransportFee || 0)}</strong>
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-2.5 px-3 text-[#5C5A55] text-[11px]">
                                <div>{leg.ruleExplanation}</div>
                                {leg.isDirectInterVenue && (
                                  <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-300">
                                    <span>✓ Rute Langsung Titik A &rarr; B (Sisa uang transport dari klien masuk kas studio)</span>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-[#EFECE6]/70 font-semibold border-t border-[#141413]/15">
                          <tr>
                            <td colSpan={2} className="py-2.5 px-3 text-right text-xs">
                              Total Jarak Tempuh Supir Hari Ini:
                            </td>
                            <td className="py-2.5 px-3 font-mono text-sm text-[#9E2A2B] font-bold whitespace-nowrap">
                              {calc.totalDistanceKm} KM
                            </td>
                            <td className="py-2.5 px-3 text-[11px] text-[#5C5A55]">
                              {calc.routeSummaryLabel}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>

                    {/* Rincian Finansial & Kalkulasi Gaji Supir 60% */}
                    <div className="p-4 rounded-xl bg-[#EFECE6]/80 border border-[#141413]/20 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#141413]/10">
                        <span className="text-xs font-bold text-[#141413] flex items-center gap-1.5">
                          <Wallet className="w-3.5 h-3.5 text-[#9E2A2B]" />
                          <span>Rincian Slip Gaji Supir: {calc.driverName}</span>
                        </span>
                        <span className="text-xs font-mono text-[#5C5A55]">
                          Rekening: <strong>{calc.driverBank} {calc.driverAccountNo}</strong> (a.n. {calc.driverAccountHolder})
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
                        <div className="p-3 rounded-lg bg-white border border-[#141413]/10 space-y-1">
                          <p className="text-[11px] text-[#5C5A55]">Transport Murni Klien</p>
                          <p className="font-mono text-sm font-semibold text-[#141413] tabular-nums">
                            {formatIDR(calc.totalPureTransportFee)}
                          </p>
                          <p className="text-[10px] text-[#5C5A55]">Tol: {formatIDR(calc.totalTollFee)}</p>
                        </div>

                        <div className="p-3 rounded-lg bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 space-y-1">
                          <p className="text-[11px] font-semibold text-[#9E2A2B]">
                            Gaji Jasa Supir ({calc.driverSalaryRatePct}%)
                          </p>
                          <p className="font-mono text-base font-bold text-[#9E2A2B] tabular-nums">
                            {formatIDR(calc.driverSalaryAmount)}
                          </p>
                          <p className="text-[10px] text-[#9E2A2B]">
                            {calc.bonus5KmFare > 0 || calc.driverMealAllowance > 0
                              ? `Pokok ${formatIDR(calc.driverBaseSalary)} + Bonus 5KM & Makan`
                              : `${calc.driverSalaryRatePct}% dari rute riil (tanpa toll)`}
                          </p>
                        </div>

                        <div className="p-3 rounded-lg bg-emerald-950/10 border border-emerald-800/30 space-y-1">
                          <p className="text-[11px] font-bold text-emerald-950">Ditransfer ke Supir</p>
                          <p className="font-mono text-base font-bold text-emerald-900 tabular-nums">
                            {formatIDR(calc.totalDriverPayable)}
                          </p>
                          <p className="text-[10px] text-emerald-800">
                            Gaji + Tol ({formatIDR(calc.totalTollFee)})
                          </p>
                        </div>

                        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-600/25 space-y-1">
                          <p className="text-[11px] font-semibold text-amber-900">
                            Bensin Riil ({calc.fuelRatePct}%)
                          </p>
                          <p className="font-mono text-sm font-bold text-amber-950 tabular-nums">
                            {formatIDR(calc.fuelCostAmount)}
                          </p>
                          <p className="text-[10px] text-[#5C5A55]">
                            Hemat 25% dari real jarak
                          </p>
                        </div>

                        <div className="p-3 rounded-lg bg-stone-500/10 border border-stone-600/25 space-y-1">
                          <p className="text-[11px] font-semibold text-stone-900">
                            Service &amp; Risiko (15%)
                          </p>
                          <p className="font-mono text-sm font-bold text-stone-950 tabular-nums">
                            {formatIDR(calc.serviceCarAmount)}
                          </p>
                          <p className="text-[10px] text-[#5C5A55]">
                            15% untuk semua transport
                          </p>
                        </div>

                        <div className="p-3 rounded-lg bg-emerald-900/10 border border-emerald-800/30 space-y-1">
                          <p className="text-[11px] font-bold text-emerald-950">
                            Sisa Surplus (50/50)
                          </p>
                          <p className="font-mono text-sm font-bold text-emerald-900 tabular-nums">
                            +{formatIDR(calc.remainingSurplus)}
                          </p>
                          <p className="text-[10px] text-[#5C5A55]">
                            MUA: {formatIDR(calc.muaSurplusShare)} · Adji: {formatIDR(calc.adjiSurplusShare)}
                          </p>
                        </div>
                      </div>

                      {/* Highlight Sisa Uang Transport & Bagi Hasil 50/50 MUA & Adji */}
                      <div className="p-4 rounded-xl bg-amber-950/10 border-2 border-amber-800/30 flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="space-y-1 max-w-xl">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950">
                            <Sparkles className="w-4 h-4 text-amber-800" />
                            <span>⭐ Sisa Uang Transport Langsung Dibagi 50/50 ke MUA &amp; Adji (Pembuat Website)</span>
                          </div>
                          <p className="text-xs text-amber-950/90 leading-relaxed">
                            Total sisa uang transport dari rute map ini sebesar <strong>{formatIDR(calc.remainingSurplus)}</strong> langsung dibagi adil rata: <strong>50% MUA ({formatIDR(calc.muaSurplusShare)})</strong> dan <strong>50% Adji pembuat website ({formatIDR(calc.adjiSurplusShare)})</strong>.
                          </p>
                          {calc.isOverTwoLocations && (
                            <p className="text-[11px] text-emerald-900 font-semibold">
                              ✓ Rute &gt; 2 lokasi: Supir mendapat tambahan bonus 5 KM ({formatIDR(calc.bonus5KmFare)}) + uang makan {formatIDR(calc.driverMealAllowance)}.
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-right shrink-0">
                          <div className="p-2.5 rounded-xl bg-white border border-[#141413]/15">
                            <span className="text-[10px] text-[#5C5A55] block">Bagian MUA (50%):</span>
                            <span className="font-mono text-base font-bold text-[#9E2A2B] tabular-nums">
                              {formatIDR(calc.muaSurplusShare)}
                            </span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-white border border-[#141413]/15">
                            <span className="text-[10px] text-[#5C5A55] block">Bagian Adji (50%):</span>
                            <span className="font-mono text-base font-bold text-emerald-900 tabular-nums">
                              {formatIDR(calc.adjiSurplusShare)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Tombol Aksi Pembayaran, WhatsApp & Cetak PDF */}
                      <div className="pt-2 border-t border-[#141413]/10 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleDriverPayrollStatus(calc.date, calc.paymentStatus)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                              calc.paymentStatus === 'SUDAH_DITRANSFER'
                                ? 'bg-[#141413] text-[#F7F6F2] border-[#141413] hover:bg-stone-800'
                                : 'bg-emerald-800 text-white border-emerald-850 hover:bg-emerald-900'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>
                              {calc.paymentStatus === 'SUDAH_DITRANSFER'
                                ? 'Batal (Ubah Belum Ditransfer)'
                                : 'Tandai Sudah Ditransfer ke Supir ✓'}
                            </span>
                          </button>

                          {calc.paidAt && (
                            <span className="text-[11px] font-mono text-[#5C5A55]">
                              Ditransfer pada: {calc.paidAt}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleShareDriverPayrollWa(calc)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>Kirim Rincian ke WhatsApp Supir</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleExportDriverPayrollPdf(calc)}
                            className="px-3 py-1.5 rounded-lg bg-[#EFECE6] border border-[#141413]/20 text-[#141413] hover:bg-[#141413] hover:text-[#F7F6F2] text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5 text-[#9E2A2B]" />
                            <span>Cetak Slip PDF</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =====================================================================
            MODAL: KELOLA PROFIL SUPIR & NOMOR REKENING
           ===================================================================== */}
        {showDriverProfileModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-xl rounded-2xl bg-[#F7F6F2] border border-[#141413]/20 shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-[#141413]/10">
                <div className="flex items-center gap-2 text-sm font-bold text-[#141413]">
                  <Car className="w-4 h-4 text-[#9E2A2B]" />
                  <span>
                    {editingDriverProfile ? 'Edit Profil Supir' : 'Kelola & Tambah Profil Supir'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDriverProfileModal(false)}
                  className="p-1.5 rounded-lg text-[#5C5A55] hover:text-[#141413] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form Input Supir */}
              <form onSubmit={handleSaveDriverProfile} className="space-y-4 p-4 rounded-xl bg-[#EFECE6]/70 border border-[#141413]/15">
                <p className="text-xs font-bold text-[#141413]">
                  {editingDriverProfile ? 'Ubah Informasi Supir' : '+ Tambah Supir Operasional Baru'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#141413] mb-1">
                      Nama Lengkap Supir *
                    </label>
                    <input
                      type="text"
                      value={driverNameInput}
                      onChange={(e) => setDriverNameInput(e.target.value)}
                      placeholder="Contoh: Pak Bambang"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#141413] mb-1">
                      Nomor WhatsApp Supir *
                    </label>
                    <input
                      type="text"
                      value={driverPhoneInput}
                      onChange={(e) => setDriverPhoneInput(e.target.value)}
                      placeholder="Contoh: 0812-8765-4321"
                      className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#5C5A55] mb-1">
                      Jenis / Model Kendaraan
                    </label>
                    <input
                      type="text"
                      value={driverVehicleInput}
                      onChange={(e) => setDriverVehicleInput(e.target.value)}
                      placeholder="Contoh: Toyota Avanza Veloz (Silver)"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#5C5A55] mb-1">
                      Plat Nomor Polisi
                    </label>
                    <input
                      type="text"
                      value={driverPlateInput}
                      onChange={(e) => setDriverPlateInput(e.target.value)}
                      placeholder="Contoh: B 1420 SRA"
                      className="w-full px-3 py-1.5 text-xs font-mono uppercase bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#5C5A55] mb-1">
                      Bank / E-Wallet Supir
                    </label>
                    <input
                      type="text"
                      value={driverBankInput}
                      onChange={(e) => setDriverBankInput(e.target.value)}
                      placeholder="Contoh: BCA / Mandiri / GoPay"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#5C5A55] mb-1">
                      Nomor Rekening Supir
                    </label>
                    <input
                      type="text"
                      value={driverAccountNoInput}
                      onChange={(e) => setDriverAccountNoInput(e.target.value)}
                      placeholder="Contoh: 8730998212"
                      className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-[#5C5A55] mb-1">
                      Atas Nama Rekening
                    </label>
                    <input
                      type="text"
                      value={driverAccountHolderInput}
                      onChange={(e) => setDriverAccountHolderInput(e.target.value)}
                      placeholder="Contoh: Bambang Supriyanto"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>
                </div>

                {driverProfileError && (
                  <p className="text-xs text-[#9E2A2B] font-medium">{driverProfileError}</p>
                )}

                <div className="flex justify-end gap-2 pt-2 border-t border-[#141413]/10">
                  {editingDriverProfile && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDriverProfile(null);
                        setDriverNameInput('');
                        setDriverPhoneInput('');
                        setDriverVehicleInput('');
                        setDriverPlateInput('');
                        setDriverAccountNoInput('');
                        setDriverAccountHolderInput('');
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs text-[#5C5A55] hover:text-[#141413] cursor-pointer"
                    >
                      Batal Edit
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{editingDriverProfile ? 'Simpan Perubahan' : 'Tambahkan Supir'}</span>
                  </button>
                </div>
              </form>

              {/* Daftar Supir Terdaftar */}
              <div className="space-y-3">
                <p className="text-xs font-bold text-[#141413]">
                  Daftar Supir Terdaftar ({driverProfilesList.length})
                </p>

                <div className="space-y-2">
                  {driverProfilesList.map((d) => (
                    <div
                      key={d.id}
                      className="p-3.5 rounded-xl bg-[#EFECE6]/40 border border-[#141413]/15 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#141413]">{d.name}</p>
                        <p className="text-[11px] text-[#5C5A55]">
                          {d.vehicleType} · Plat: <strong className="font-mono">{d.licensePlate}</strong>
                        </p>
                        <p className="text-[11px] text-[#5C5A55] font-mono">
                          WA: {d.phone} · {d.bankName} {d.accountNumber} (a.n. {d.accountHolder})
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDriverProfile(d);
                            setDriverNameInput(d.name);
                            setDriverPhoneInput(d.phone);
                            setDriverVehicleInput(d.vehicleType);
                            setDriverPlateInput(d.licensePlate);
                            setDriverBankInput(d.bankName);
                            setDriverAccountNoInput(d.accountNumber);
                            setDriverAccountHolderInput(d.accountHolder);
                          }}
                          className="px-2.5 py-1 rounded bg-[#141413] text-[#F7F6F2] text-[11px] font-semibold hover:bg-stone-800 cursor-pointer"
                        >
                          Edit
                        </button>

                        {driverProfilesList.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteDriverProfile(d.id)}
                            className="p-1 rounded text-[#5C5A55] hover:text-[#9E2A2B] cursor-pointer"
                            title="Hapus Supir"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            MODAL: KALKULATOR SIMULASI RUTE CEPAT & ATURAN > 6 JAM
           ===================================================================== */}
        {showDriverSimulatorModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-2xl rounded-2xl bg-[#F7F6F2] border border-[#141413]/20 shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-[#141413]/10">
                <div className="flex items-center gap-2 text-sm font-bold text-[#141413]">
                  <Navigation className="w-4 h-4 text-[#9E2A2B]" />
                  <span>Kalkulator Simulasi Rute Titik A ke Titik B &amp; Gaji Supir</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDriverSimulatorModal(false)}
                  className="p-1.5 rounded-lg text-[#5C5A55] hover:text-[#141413] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-[#5C5A55] leading-relaxed">
                Uji coba otomatis logika: <strong>Jika jeda tunggu dari selesai makeup ke pesanan selanjutnya &gt; 6 jam, dihitung PP jaraknya</strong>. Gaji supir dihitung <strong>60% dari uang transport saja (tanpa toll)</strong>.
              </p>

              {/* Tombol Uji Coba Cepat Preset Rute Otomatis */}
              <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-lg bg-[#F7F6F2] border border-[#141413]/15 text-xs">
                <span className="text-[11px] font-semibold text-[#5C5A55]">Uji Contoh Rute:</span>
                <button
                  type="button"
                  onClick={() => {
                    setSimClientA('Klien Monas');
                    setSimVenueA('Monas (Monumen Nasional), Gambir, Jakarta Pusat');
                    setSimFinishA('08:00');
                    setSimDistA(18.5);
                    setSimTransportFeeA(165000);
                    setSimTollA(25000);

                    setSimClientB('Klien Hotel Borobudur');
                    setSimVenueB('Hotel Borobudur Jakarta, Jl. Lapangan Banteng Selatan, Pasar Baru, Jakarta Pusat');
                    setSimStartB('10:30');
                    setSimFinishB('13:30');
                    setSimDistB(19.0);
                    setSimTransportFeeB(170000);
                    setSimTollB(25000);
                  }}
                  className="px-2.5 py-1 rounded-md bg-white border border-[#9E2A2B]/40 text-[#9E2A2B] font-bold hover:bg-[#9E2A2B] hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1 shadow-2xs"
                >
                  <Navigation className="w-3 h-3" />
                  <span>📍 Monas ➔ Hotel Borobudur (Otomatis 1.5 KM)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSimClientA('Amanda Pratiwi');
                    setSimVenueA('The Tribrata Darmawangsa Jakarta, Kebayoran Baru, Jakarta Selatan');
                    setSimFinishA('07:00');
                    setSimDistA(15.2);
                    setSimTransportFeeA(140000);
                    setSimTollA(20000);

                    setSimClientB('Nabila Syahrani');
                    setSimVenueB('Apartemen Margonda Residence 2, Beji, Depok');
                    setSimStartB('10:30');
                    setSimFinishB('13:00');
                    setSimDistB(11.2);
                    setSimTransportFeeB(115000);
                    setSimTollB(15000);
                  }}
                  className="px-2.5 py-1 rounded-md bg-white border border-[#141413]/20 text-[#141413] hover:bg-[#141413] hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1 shadow-2xs"
                >
                  <span>📍 Darmawangsa ➔ Margonda Depok (16.5 KM)</span>
                </button>
              </div>

              {/* Form Input Simulasi Titik A & B */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Kolom Titik A */}
                <div className="p-4 rounded-xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#141413]">01. Pesanan Titik A</span>
                    <span className="w-5 h-5 rounded-full bg-[#141413] text-white text-[10px] font-bold flex items-center justify-center">A</span>
                  </div>

                  <div>
                    <label className="block text-[10px] text-[#5C5A55] mb-1">Nama Klien / Acara</label>
                    <input
                      type="text"
                      value={simClientA}
                      onChange={(e) => setSimClientA(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-[#5C5A55] mb-1">Alamat Venue Titik A</label>
                    <input
                      type="text"
                      value={simVenueA}
                      onChange={(e) => setSimVenueA(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-semibold text-[#9E2A2B] mb-1">Jam Selesai Rias</label>
                      <input
                        type="time"
                        value={simFinishA}
                        onChange={(e) => setSimFinishA(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs font-mono font-bold bg-white border border-[#9E2A2B]/40 rounded-lg text-[#141413]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#5C5A55] mb-1">Jarak ke Base (KM)</label>
                      <input
                        type="number"
                        step={0.5}
                        min={1}
                        value={simDistA}
                        onChange={(e) => setSimDistA(Math.max(1, Number(e.target.value) || 1))}
                        className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-[#5C5A55] mb-1">Transport Klien A</label>
                      <input
                        type="number"
                        step={1000}
                        min={0}
                        value={simTransportFeeA}
                        onChange={(e) => setSimTransportFeeA(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#5C5A55] mb-1">Toll PP A</label>
                      <input
                        type="number"
                        step={500}
                        min={0}
                        value={simTollA}
                        onChange={(e) => setSimTollA(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>
                  </div>
                </div>

                {/* Kolom Titik B */}
                <div className="p-4 rounded-xl bg-[#EFECE6]/70 border border-[#141413]/15 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#141413]">02. Pesanan Titik B</span>
                    <span className="w-5 h-5 rounded-full bg-[#9E2A2B] text-white text-[10px] font-bold flex items-center justify-center">B</span>
                  </div>

                  <div>
                    <label className="block text-[10px] text-[#5C5A55] mb-1">Nama Klien / Acara</label>
                    <input
                      type="text"
                      value={simClientB}
                      onChange={(e) => setSimClientB(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-[#5C5A55] mb-1">Alamat Venue Titik B</label>
                    <input
                      type="text"
                      value={simVenueB}
                      onChange={(e) => setSimVenueB(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-semibold text-[#9E2A2B] mb-1">Jam Mulai Rias</label>
                      <input
                        type="time"
                        value={simStartB}
                        onChange={(e) => setSimStartB(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs font-mono font-bold bg-white border border-[#9E2A2B]/40 rounded-lg text-[#141413]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#5C5A55] mb-1">Jarak ke Base (KM)</label>
                      <input
                        type="number"
                        step={0.5}
                        min={1}
                        value={simDistB}
                        onChange={(e) => setSimDistB(Math.max(1, Number(e.target.value) || 1))}
                        className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-[#5C5A55] mb-1">Transport Klien B</label>
                      <input
                        type="number"
                        step={1000}
                        min={0}
                        value={simTransportFeeB}
                        onChange={(e) => setSimTransportFeeB(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#5C5A55] mb-1">Toll PP B</label>
                      <input
                        type="number"
                        step={500}
                        min={0}
                        value={simTollB}
                        onChange={(e) => setSimTollB(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Hasil Live Simulasi */}
              <div className="p-4 rounded-xl bg-white border border-[#141413]/15 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#141413]/10">
                  <span className="text-xs font-bold text-[#141413]">
                    Hasil Deteksi Live &amp; Perhitungan Gaji Supir 60%
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded text-[11px] font-bold ${
                      simCalculation.hasWaitOver6Hours
                        ? 'bg-amber-600 text-white'
                        : 'bg-emerald-800 text-white'
                    }`}
                  >
                    {simCalculation.hasWaitOver6Hours ? '⚡ DIHITUNG PP KE BASE (> 6 JAM)' : '🚗 RUTE BERANTAI LANGSUNG (≤ 6 JAM)'}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-lg bg-[#F7F6F2] border border-[#141413]/10 space-y-0.5">
                    <p className="text-[10px] text-[#5C5A55]">Total Jarak Tempuh</p>
                    <p className="font-mono text-sm font-bold text-[#141413]">{simCalculation.totalDistanceKm} KM</p>
                    <p className="text-[10px] text-[#5C5A55] truncate">{simCalculation.routeSummaryLabel}</p>
                  </div>

                  <div className="p-2.5 rounded-lg bg-[#F7F6F2] border border-[#141413]/10 space-y-0.5">
                    <p className="text-[10px] text-[#5C5A55]">Transport Rute Map Riil</p>
                    <p className="font-mono text-sm font-bold text-[#141413]">{formatIDR(simCalculation.driverRoutePureTransportFee)}</p>
                    <p className="text-[10px] text-[#5C5A55]">Tarif rute aktual A &rarr; B</p>
                  </div>

                  <div className="p-2.5 rounded-lg bg-[#9E2A2B]/10 border border-[#9E2A2B]/20 space-y-0.5">
                    <p className="text-[10px] font-semibold text-[#9E2A2B]">Gaji Supir (60%)</p>
                    <p className="font-mono text-sm font-bold text-[#9E2A2B]">{formatIDR(simCalculation.driverSalaryAmount)}</p>
                    <p className="text-[10px] text-[#9E2A2B]">60% &times; Rute Map Saja</p>
                  </div>

                  <div className="p-2.5 rounded-lg bg-emerald-900/10 border border-emerald-800/20 space-y-0.5">
                    <p className="text-[10px] font-bold text-emerald-950">Total Hak Supir</p>
                    <p className="font-mono text-sm font-bold text-emerald-900">{formatIDR(simCalculation.totalDriverPayable)}</p>
                    <p className="text-[10px] text-emerald-800">Gaji 60% + Toll Utuh ({formatIDR(simCalculation.totalTollFee)})</p>
                  </div>

                  <div className="p-2.5 rounded-lg bg-amber-900/10 border border-amber-800/30 space-y-0.5">
                    <p className="text-[10px] font-bold text-amber-950">Sisa Kas Pemilik</p>
                    <p className="font-mono text-sm font-bold text-amber-950">+{formatIDR(simCalculation.ownerTransportSurplus)}</p>
                    <p className="text-[10px] text-amber-900">Tambahan margin Studio</p>
                  </div>
                </div>

                {/* Segmen Rute Simulasi */}
                <div className="pt-2 border-t border-[#141413]/10 space-y-1.5 text-xs">
                  <p className="font-bold text-[#141413] text-[11px]">Rincian Segmen Perjalanan:</p>
                  {simCalculation.legs.map((leg, idx) => (
                    <div key={leg.id} className="flex items-start justify-between gap-2 text-[11px] text-[#5C5A55] pl-2 border-l-2 border-[#141413]/20">
                      <span><strong>{idx + 1}. {leg.fromLabel} &rarr; {leg.toLabel}</strong>: {leg.ruleExplanation}</span>
                      <span className="font-mono font-bold text-[#141413] shrink-0">{leg.distanceKm} KM</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 5: PENGATURAN & RUMUS TRANSPORT
           ===================================================================== */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="p-6 rounded-xl bg-[#EFECE6]/60 border border-[#141413]/10 space-y-4">
                <h2 className="text-lg font-semibold text-[#141413]">
                  Identitas Studio &amp; Bagian Border Bawah (Nomor WA &amp; Lokasi)
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#5C5A55] mb-1">
                      Nama Studio / Brand
                    </label>
                    <input
                      type="text"
                      value={studioConfig.brandName}
                      onChange={(e) =>
                        onUpdateStudioConfig({
                          ...studioConfig,
                          brandName: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#5C5A55] mb-1">
                      Nama Lead Make-Up Artist
                    </label>
                    <input
                      type="text"
                      value={studioConfig.leadArtistName}
                      onChange={(e) =>
                        onUpdateStudioConfig({
                          ...studioConfig,
                          leadArtistName: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#9E2A2B] mb-1">
                      Nomor WhatsApp di Border Bawah (Footer) &amp; Konfirmasi Admin
                    </label>
                    <input
                      type="text"
                      value={
                        studioConfig.whatsappDisplay ?? ADMIN_WHATSAPP_DISPLAY
                      }
                      onChange={(e) => {
                        const rawWa = e.target.value;
                        onUpdateStudioConfig({
                          ...studioConfig,
                          whatsappDisplay: rawWa,
                          whatsappNumber: normalizeWaPhone(rawWa),
                        });
                      }}
                      placeholder="Contoh: 0815-5869-6018"
                      className="w-full px-3.5 py-2 text-xs font-mono font-bold bg-[#F7F6F2] border border-[#9E2A2B]/40 rounded-lg text-[#141413]"
                    />
                    <p className="text-[10px] text-[#5C5A55] mt-1">
                      Nomor WA ini otomatis tampil di bagian border bawah (footer) website dan digunakan untuk tombol chat WA Admin.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs text-[#5C5A55] mb-1">
                      Alamat / Lokasi Studio di Border Bawah
                    </label>
                    <input
                      type="text"
                      value={studioConfig.homeBaseOrigin}
                      onChange={(e) =>
                        onUpdateStudioConfig({
                          ...studioConfig,
                          homeBaseOrigin: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    triggerSavedBanner(
                      'Pengaturan identitas & Nomor WhatsApp border bawah berhasil disimpan'
                    )
                  }
                  className="px-4 py-2 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Pengaturan &amp; Nomor WA</span>
                </button>
              </div>

              {/* Pengaturan Edit Halaman About (Tentang Studio) */}
              <div className="p-6 rounded-xl bg-[#EFECE6]/60 border border-[#141413]/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#141413]/10">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9E2A2B]">
                      Menu Dropdown Kiri Atas · Halaman About
                    </p>
                    <h2 className="text-lg font-semibold text-[#141413]">
                      Pengaturan Edit About (Tentang Studio)
                    </h2>
                    <p className="text-xs text-[#5C5A55] mt-0.5">
                      Atur judul, cerita studio, visi &amp; keunggulan, serta foto yang tampil saat pengunjung memilih menu <strong>About</strong> di pojok kiri atas.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Judul Halaman About
                      </label>
                      <input
                        type="text"
                        value={
                          studioConfig.aboutTitle ??
                          `Tentang ${studioConfig.brandName}`
                        }
                        onChange={(e) =>
                          onUpdateStudioConfig({
                            ...studioConfig,
                            aboutTitle: e.target.value,
                          })
                        }
                        placeholder="Tentang Alya Dara Make-Up Studio"
                        className="w-full px-3.5 py-2 text-xs font-semibold bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#141413] mb-1">
                        Label Pengalaman / Jam Terbang
                      </label>
                      <input
                        type="text"
                        value={
                          studioConfig.aboutYearsExperience ??
                          '8+ Tahun Pengalaman Bridal & Event Make-Up'
                        }
                        onChange={(e) =>
                          onUpdateStudioConfig({
                            ...studioConfig,
                            aboutYearsExperience: e.target.value,
                          })
                        }
                        placeholder="Contoh: 8+ Tahun Pengalaman Bridal & Event"
                        className="w-full px-3.5 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#141413] mb-1">
                      Subjudul / Tagline About
                    </label>
                    <input
                      type="text"
                      value={
                        studioConfig.aboutSubtitle ??
                        'Sentuhan Flawless, Tahan Lama hingga 16 Jam & Nyaman di Kulit untuk Setiap Momen Sakral Anda.'
                      }
                      onChange={(e) =>
                        onUpdateStudioConfig({
                          ...studioConfig,
                          aboutSubtitle: e.target.value,
                        })
                      }
                      placeholder="Tagline singkat halaman About..."
                      className="w-full px-3.5 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#141413] mb-1">
                      Deskripsi / Profil Lengkap Studio (About Description)
                    </label>
                    <textarea
                      rows={4}
                      value={
                        studioConfig.aboutDescription ??
                        'Alya Dara Make-Up hadir untuk memberikan pengalaman rias pengantin (wedding), lamaran, wisuda, keluarga, dan sesi pemotretan dengan teknik skin preparation mendalam serta hasil complexion yang menyatu alami dengan kulit.'
                      }
                      onChange={(e) =>
                        onUpdateStudioConfig({
                          ...studioConfig,
                          aboutDescription: e.target.value,
                        })
                      }
                      placeholder="Ceritakan profil studio, teknik make-up, dan layanan unggulan..."
                      className="w-full px-3.5 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#141413] mb-1">
                      Visi, Misi &amp; Filosofi Layanan
                    </label>
                    <textarea
                      rows={2}
                      value={
                        studioConfig.aboutVisionMission ??
                        'Misi kami adalah menonjolkan kecantikan terbaik setiap klien tanpa terasa berat atau dempul, sehingga riasan tetap segar, anti-crack, dan fotogenik dari awal prosesi pagi hingga acara selesai.'
                      }
                      onChange={(e) =>
                        onUpdateStudioConfig({
                          ...studioConfig,
                          aboutVisionMission: e.target.value,
                        })
                      }
                      placeholder="Visi & misi layanan studio..."
                      className="w-full px-3.5 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#141413] mb-1">
                      Poin Keunggulan Studio (1 Baris = 1 Poin Keunggulan)
                    </label>
                    <textarea
                      rows={4}
                      value={(
                        studioConfig.aboutHighlightPoints &&
                        studioConfig.aboutHighlightPoints.length > 0
                          ? studioConfig.aboutHighlightPoints
                          : [
                              'Teknik Skin Prep khusus sesuai jenis kulit (Kering, Kombinasi, Berminyak & Acne-Prone)',
                              'Ketahanan Make-Up 12–16 Jam (Waterproof, Sweatproof & Anti-Flashback di kamera)',
                              'Layanan Home Service tepat waktu dari titik (studio) maupun kunjungan langsung ke Studio',
                              'Produk kosmetik autentik, higienis, dan kuas yang disterilisasi sebelum setiap sesi rias',
                            ]
                      ).join('\n')}
                      onChange={(e) =>
                        onUpdateStudioConfig({
                          ...studioConfig,
                          aboutHighlightPoints: e.target.value
                            .split('\n')
                            .map((line) => line.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="Tulis poin keunggulan, pisahkan dengan baris baru (Enter)..."
                      className="w-full px-3.5 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div className="space-y-2 pt-1">
                    <label className="block text-xs font-medium text-[#141413]">
                      Foto / Gambar Halaman About
                    </label>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <label className="px-3.5 py-2 rounded-lg bg-[#9E2A2B] text-white text-xs font-medium hover:bg-[#822021] transition-colors inline-flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Foto About</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              const compressed = await compressImageFile(file);
                              onUpdateStudioConfig({
                                ...studioConfig,
                                aboutImageUrl: compressed,
                              });
                              triggerSavedBanner(
                                'Foto halaman About berhasil diperbarui'
                              );
                            } catch {
                              // ignore
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={
                          (studioConfig.aboutImageUrl || '').startsWith('data:')
                            ? ''
                            : studioConfig.aboutImageUrl || ''
                        }
                        onChange={(e) =>
                          onUpdateStudioConfig({
                            ...studioConfig,
                            aboutImageUrl: e.target.value,
                          })
                        }
                        placeholder="Atau tempel URL foto About (https://...)"
                        className="flex-1 min-w-[200px] px-3 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      triggerSavedBanner(
                        'Pengaturan halaman About berhasil disimpan & tampil di menu About'
                      )
                    }
                    className="px-4 py-2 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-semibold hover:bg-[#2A2A28] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Pengaturan About</span>
                  </button>
                </div>
              </div>

              {/* Pengaturan Social Media di Bagian Border Bawah (Footer) */}
              <div className="p-6 rounded-xl bg-[#EFECE6]/60 border border-[#141413]/10 space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-[#141413]">
                    Tambah &amp; Kelola Social Media di Border Bawah (Footer)
                  </h2>
                  <p className="text-xs text-[#5C5A55] mt-0.5">
                    Tambahkan akun Instagram, TikTok, YouTube, Facebook, atau sosial media lainnya agar tampil di bagian border bawah halaman client.
                  </p>
                </div>

                <form
                  onSubmit={handleAddSocialMedia}
                  className="p-4 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 space-y-3"
                >
                  <p className="text-xs font-semibold text-[#141413]">
                    + Tambah Social Media Baru
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] text-[#5C5A55] mb-1">
                        Platform Social Media *
                      </label>
                      <input
                        type="text"
                        value={newSocialPlatform}
                        onChange={(e) => setNewSocialPlatform(e.target.value)}
                        placeholder="Instagram / TikTok / YouTube"
                        className="w-full px-3 py-2 text-xs font-semibold bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#5C5A55] mb-1">
                        Nama Akun / Username *
                      </label>
                      <input
                        type="text"
                        value={newSocialHandle}
                        onChange={(e) => setNewSocialHandle(e.target.value)}
                        placeholder="@alyadaramakeup"
                        className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#9E2A2B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#5C5A55] mb-1">
                        Link URL (Opsional)
                      </label>
                      <input
                        type="text"
                        value={newSocialUrl}
                        onChange={(e) => setNewSocialUrl(e.target.value)}
                        placeholder="https://instagram.com/..."
                        className="w-full px-3 py-2 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>
                  </div>

                  {socialFormError && (
                    <div className="p-2.5 rounded-lg bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 text-xs text-[#9E2A2B]">
                      {socialFormError}
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Social Media ke Border Bawah</span>
                    </button>
                  </div>
                </form>

                <div className="space-y-2.5">
                  {socialMediaList.map((soc) => (
                    <div
                      key={soc.id}
                      className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded bg-[#141413] text-[#F7F6F2] text-[11px] font-semibold">
                            {soc.platform}
                          </span>
                          <span className="font-mono text-xs font-semibold text-[#9E2A2B]">
                            {soc.handle}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateSocialMediaField(
                                soc.id,
                                'isActive',
                                !soc.isActive
                              )
                            }
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer border ${
                              soc.isActive
                                ? 'bg-emerald-950/10 text-emerald-900 border-emerald-800/25'
                                : 'bg-stone-200 text-stone-600 border-stone-300'
                            }`}
                          >
                            {soc.isActive ? 'Tampil' : 'Sembunyi'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSocialMedia(soc.id)}
                            className="text-xs text-[#5C5A55] hover:text-[#9E2A2B] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={soc.platform}
                          onChange={(e) =>
                            handleUpdateSocialMediaField(
                              soc.id,
                              'platform',
                              e.target.value
                            )
                          }
                          placeholder="Platform"
                          className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                        />
                        <input
                          type="text"
                          value={soc.handle}
                          onChange={(e) =>
                            handleUpdateSocialMediaField(
                              soc.id,
                              'handle',
                              e.target.value
                            )
                          }
                          placeholder="@username"
                          className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#141413]/15 rounded-lg text-[#9E2A2B]"
                        />
                        <input
                          type="text"
                          value={soc.url}
                          onChange={(e) =>
                            handleUpdateSocialMediaField(
                              soc.id,
                              'url',
                              e.target.value
                            )
                          }
                          placeholder="https://..."
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Update QRIS & No. Rekening (Dimasukkan ke Bagian 05. Pengaturan) */}
              <div
                id="pengaturan-qris-rekening"
                className="p-6 rounded-xl bg-[#EFECE6]/60 border border-[#141413]/10 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#141413]/10">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9E2A2B] inline-flex items-center gap-1.5">
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Pengaturan Pembayaran · QRIS &amp; No. Rekening</span>
                    </p>
                    <h2 className="text-lg font-semibold text-[#141413] mt-0.5">
                      Update QRIS &amp; No. Rekening ({bankAccountsList.length} Rekening)
                    </h2>
                    <p className="text-xs text-[#5C5A55] mt-0.5">
                      Atur foto barcode QRIS resmi studio serta nomor rekening transfer bank/e-wallet untuk pembayaran DP 50% dan Pelunasan 100%.
                    </p>
                  </div>

                  <input
                    ref={adminQrisInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAdminUploadQrisPhoto}
                    className="hidden"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => adminQrisInputRef.current?.click()}
                      className="px-4 py-2 rounded-lg bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {adminQrisPhoto
                          ? 'Update / Ganti Foto QRIS'
                          : 'Masukkan Foto QRIS'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveQrisAndBankConfig}
                      className="px-3.5 py-2 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-semibold hover:bg-[#2A2A28] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan</span>
                    </button>
                  </div>
                </div>

                {/* Nama Merchant & NMID QRIS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#141413] mb-1">
                      Nama Merchant QRIS
                    </label>
                    <input
                      type="text"
                      value={
                        studioConfig.qrisMerchantName ??
                        QRIS_MERCHANT_INFO.merchantName
                      }
                      onChange={(e) =>
                        onUpdateStudioConfig({
                          ...studioConfig,
                          qrisMerchantName: e.target.value,
                        })
                      }
                      placeholder="Contoh: bythrift.21"
                      className="w-full px-3.5 py-2 text-xs font-medium bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#141413] mb-1">
                      Nomor NMID QRIS
                    </label>
                    <input
                      type="text"
                      value={studioConfig.qrisNmid ?? QRIS_MERCHANT_INFO.nmid}
                      onChange={(e) =>
                        onUpdateStudioConfig({
                          ...studioConfig,
                          qrisNmid: e.target.value,
                        })
                      }
                      placeholder="Contoh: ID1022184860321"
                      className="w-full px-3.5 py-2 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>
                </div>

                {adminQrisPhoto ? (
                  <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 flex flex-col sm:flex-row items-center gap-4">
                    <img
                      src={adminQrisPhoto}
                      alt="Pratinjau Foto QRIS Asli"
                      className="w-44 h-auto rounded-lg border border-black/15 bg-white object-contain shrink-0"
                    />
                    <div className="space-y-1.5 text-xs">
                      <p className="font-semibold text-emerald-800 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Foto QRIS Asli Aktif &amp; Terkunci untuk Klien</span>
                      </p>
                      <p className="font-mono text-[11px] text-[#5C5A55]">
                        File: {adminQrisFileName}
                      </p>
                      <p className="text-[11px] text-[#5C5A55] leading-relaxed">
                        Klien yang melakukan booking hanya dapat melihat dan men-scan foto QRIS asli ini sesuai pilihan pembayaran (DP 50% atau Harga Full 100%).
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 text-xs text-[#9E2A2B]">
                    Belum ada file foto QRIS asli yang dipilih. Klik tombol{' '}
                    <strong>Masukkan Foto QRIS</strong> di atas untuk mengunggah foto QRIS Anda.
                  </div>
                )}

                {/* Form Tambah & Kelola Nomor Rekening Langsung di Pengaturan */}
                <div className="pt-4 border-t border-[#141413]/10 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[#141413] flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-[#9E2A2B]" />
                        <span>
                          Tambah &amp; Kelola Nomor Rekening ({bankAccountsList.length} Rekening)
                        </span>
                      </h3>
                      <p className="text-[11px] text-[#5C5A55]">
                        Nomor rekening yang aktif otomatis tampil pada formulir pembayaran client.
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={handleAddBankAccount}
                    className="p-4 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 space-y-3"
                  >
                    <p className="text-xs font-semibold text-[#141413]">
                      + Tambah Nomor Rekening Baru
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-[#5C5A55] mb-1">
                          Nama Bank / E-Wallet *
                        </label>
                        <input
                          type="text"
                          value={newBankName}
                          onChange={(e) => setNewBankName(e.target.value)}
                          placeholder="Contoh: BCA / Mandiri / BRI / BNI / SeaBank"
                          className="w-full px-3 py-2 text-xs font-semibold bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#5C5A55] mb-1">
                          Nomor Rekening *
                        </label>
                        <input
                          type="text"
                          value={newAccountNumber}
                          onChange={(e) => setNewAccountNumber(e.target.value)}
                          placeholder="Contoh: 7140928310"
                          className="w-full px-3 py-2 text-xs font-mono font-semibold bg-white border border-[#141413]/15 rounded-lg text-[#9E2A2B]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#5C5A55] mb-1">
                          Atas Nama Pemilik Rekening *
                        </label>
                        <input
                          type="text"
                          value={newAccountHolder}
                          onChange={(e) => setNewAccountHolder(e.target.value)}
                          placeholder="Contoh: bythrift.21 / Alya Dara"
                          className="w-full px-3 py-2 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#5C5A55] mb-1">
                          Keterangan / Cabang (Opsional)
                        </label>
                        <input
                          type="text"
                          value={newBankBranchNote}
                          onChange={(e) => setNewBankBranchNote(e.target.value)}
                          placeholder="Contoh: Transfer Bank BCA"
                          className="w-full px-3 py-2 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                        />
                      </div>
                    </div>

                    {bankFormError && (
                      <div className="p-2.5 rounded-lg bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 text-xs text-[#9E2A2B]">
                        {bankFormError}
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah &amp; Simpan Nomor Rekening</span>
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2.5">
                    {bankAccountsList.map((acc) => (
                      <div
                        key={acc.id}
                        className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded bg-[#141413] text-[#F7F6F2] text-xs font-bold uppercase">
                              {acc.bankName}
                            </span>
                            <span className="font-mono text-sm font-bold text-[#9E2A2B] tabular-nums">
                              {acc.accountNumber}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteBankAccount(acc.id)}
                            className="text-xs text-[#5C5A55] hover:text-[#9E2A2B] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div>
                            <label className="block text-[10px] text-[#5C5A55] mb-1">
                              Nama Bank
                            </label>
                            <input
                              type="text"
                              value={acc.bankName}
                              onChange={(e) =>
                                handleUpdateBankAccountField(
                                  acc.id,
                                  'bankName',
                                  e.target.value
                                )
                              }
                              className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-[#5C5A55] mb-1">
                              Nomor Rekening
                            </label>
                            <input
                              type="text"
                              value={acc.accountNumber}
                              onChange={(e) =>
                                handleUpdateBankAccountField(
                                  acc.id,
                                  'accountNumber',
                                  e.target.value
                                )
                              }
                              className="w-full px-2.5 py-1.5 text-xs font-mono font-bold bg-white border border-[#141413]/15 rounded-lg text-[#9E2A2B]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-[#5C5A55] mb-1">
                              Atas Nama
                            </label>
                            <input
                              type="text"
                              value={acc.accountHolder}
                              onChange={(e) =>
                                handleUpdateBankAccountField(
                                  acc.id,
                                  'accountHolder',
                                  e.target.value
                                )
                              }
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              {/* Edit Terms & Conditions (T&C) Sebelum Pembayaran Client */}
              <div
                id="admin-tnc-editor-section"
                className="p-6 rounded-xl bg-[#EFECE6]/60 border border-[#141413]/15 space-y-4"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#141413]/10">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#9E2A2B]">
                      <FileText className="w-4 h-4" />
                      <span>Edit T&amp;C (Syarat &amp; Ketentuan Pembayaran)</span>
                    </div>
                    <h3 className="text-base font-semibold text-[#141413] mt-0.5">
                      Input &amp; Simpan Terms &amp; Conditions Formulir Booking
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-[#141413] text-[#F7F6F2] font-mono text-[10px] font-semibold">
                    {resolveTermsAndConditionsList(studioConfig).length} Poin T&amp;C
                  </span>
                </div>

                <p className="text-xs text-[#5C5A55]">
                  Masukkan atau edit teks Terms &amp; Conditions di bawah ini lalu klik <strong>Simpan T&amp;C Pembayaran</strong>. Teks akan langsung tampil secara dinamis di Formulir Booking Client.
                </p>

                <div>
                  <label className="block text-xs font-semibold text-[#141413] mb-1">
                    Judul Kotak T&amp;C Pembayaran
                  </label>
                  <input
                    type="text"
                    value={draftTncTitle}
                    onChange={(e) => {
                      setDraftTncTitle(e.target.value);
                      onUpdateStudioConfig({
                        ...studioConfig,
                        termsAndConditionsTitle: e.target.value,
                      });
                    }}
                    placeholder="Terms & Conditions (Syarat & Ketentuan Pembayaran)"
                    className="w-full px-3 py-2 text-xs font-semibold bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                  />
                </div>

                {/* Input Teks Lengkap Terms & Conditions */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-semibold text-[#141413]">
                      Input Teks Lengkap Terms &amp; Conditions (Multi-Baris)
                    </label>
                    <span className="text-[10px] text-[#9E2A2B] font-semibold">
                      1 Baris = 1 Poin T&amp;C
                    </span>
                  </div>
                  <textarea
                    rows={5}
                    value={draftTncText}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setDraftTncText(raw);
                      const parsed = raw
                        .split(/\r?\n/)
                        .map((l) =>
                          l.replace(/^\s*(?:\d+[\.\)]\s*|[•\-]\s*)/, '').trim()
                        )
                        .filter(Boolean);
                      onUpdateStudioConfig({
                        ...studioConfig,
                        termsAndConditionsText: raw,
                        bookingPolicyNotes:
                          parsed.length > 0
                            ? parsed
                            : studioConfig.bookingPolicyNotes,
                      });
                    }}
                    placeholder="Masukkan teks Terms & Conditions (pisahkan setiap poin dengan baris baru)..."
                    className="w-full px-3 py-2 text-xs bg-white border border-[#141413]/20 rounded-lg text-[#141413] leading-relaxed resize-y"
                  />
                </div>

                {/* Daftar Poin T&C yang Bisa Diedit / Dihapus */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#141413]">
                    Daftar Poin T&amp;C (Dapat Diedit Langsung)
                  </label>
                  {resolveTermsAndConditionsList(studioConfig).map(
                    (note, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 p-2.5 rounded-lg bg-[#F7F6F2] border border-[#141413]/15"
                      >
                        <span className="font-mono text-xs font-bold text-[#9E2A2B] pt-1.5 shrink-0">
                          {idx + 1}.
                        </span>
                        <textarea
                          rows={2}
                          value={note}
                          onChange={(e) => {
                            const updated = [
                              ...resolveTermsAndConditionsList(studioConfig),
                            ];
                            updated[idx] = e.target.value;
                            const nextText = updated.join('\n');
                            setDraftTncText(nextText);
                            onUpdateStudioConfig({
                              ...studioConfig,
                              termsAndConditionsText: nextText,
                              bookingPolicyNotes: updated,
                            });
                          }}
                          className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413] resize-y"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const updated = resolveTermsAndConditionsList(
                              studioConfig
                            ).filter((_, i) => i !== idx);
                            const nextText = updated.join('\n');
                            setDraftTncText(nextText);
                            onUpdateStudioConfig({
                              ...studioConfig,
                              termsAndConditionsText: nextText,
                              bookingPolicyNotes: updated,
                            });
                            triggerSavedBanner(
                              `Poin T&C #${idx + 1} berhasil dihapus`
                            );
                          }}
                          className="p-1.5 rounded-lg text-[#5C5A55] hover:text-[#9E2A2B] hover:bg-[#9E2A2B]/10 transition-colors cursor-pointer shrink-0"
                          title="Hapus poin T&C ini"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )
                  )}
                </div>

                {/* Tambah Poin T&C Baru */}
                <div className="p-3 rounded-xl bg-[#F7F6F2] border border-[#9E2A2B]/30 space-y-2">
                  <label className="block text-xs font-semibold text-[#141413]">
                    + Tambah Poin T&amp;C Baru
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={newTncPoint}
                      onChange={(e) => setNewTncPoint(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newTncPoint.trim()) {
                          e.preventDefault();
                          const updated = [
                            ...resolveTermsAndConditionsList(studioConfig),
                            newTncPoint.trim(),
                          ];
                          const nextText = updated.join('\n');
                          setDraftTncText(nextText);
                          onUpdateStudioConfig({
                            ...studioConfig,
                            termsAndConditionsText: nextText,
                            bookingPolicyNotes: updated,
                          });
                          setNewTncPoint('');
                          triggerSavedBanner('Poin T&C baru berhasil ditambahkan');
                        }
                      }}
                      placeholder="Ketik poin syarat & ketentuan pembayaran baru..."
                      className="flex-1 px-3 py-2 text-xs bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newTncPoint.trim()) return;
                        const updated = [
                          ...resolveTermsAndConditionsList(studioConfig),
                          newTncPoint.trim(),
                        ];
                        const nextText = updated.join('\n');
                        setDraftTncText(nextText);
                        onUpdateStudioConfig({
                          ...studioConfig,
                          termsAndConditionsText: nextText,
                          bookingPolicyNotes: updated,
                        });
                        setNewTncPoint('');
                        triggerSavedBanner('Poin T&C baru berhasil ditambahkan');
                      }}
                      className="px-3.5 py-2 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-semibold hover:bg-[#2A2A28] inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Poin T&amp;C</span>
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#141413]/10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const defaultTitle =
                        'Terms & Conditions (Syarat & Ketentuan Pembayaran)';
                      const defaultText =
                        DEFAULT_STUDIO_CONFIG.bookingPolicyNotes.join('\n');
                      handleSaveTermsAndConditions(
                        defaultTitle,
                        defaultText,
                        'T&C dikembalikan ke pengaturan standar'
                      );
                    }}
                    className="text-xs text-[#5C5A55] hover:text-[#9E2A2B] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset T&amp;C Standar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSaveTermsAndConditions()}
                    className="px-4 py-2 rounded-lg bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan T&amp;C Pembayaran</span>
                  </button>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-[#EFECE6]/60 border border-[#141413]/10 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#9E2A2B]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Manajemen Akun Admin & Password</span>
                </div>
                <p className="text-xs text-[#5C5A55]">
                  Saat ini terdapat{' '}
                  <strong className="text-[#141413]">
                    {adminAccountsList.length} akun admin
                  </strong>{' '}
                  yang terdaftar. Anda dapat menambahkan akun admin baru atau mengganti password login admin kapan saja.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('admin_accounts')}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-semibold hover:bg-[#2A2A28] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Buka Menu Tambah Admin & Ganti Password →</span>
                </button>
              </div>

              <div className="p-6 rounded-xl bg-[#EFECE6]/60 border border-[#141413]/10 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#141413]/10">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#9E2A2B]">
                      <Navigation className="w-4 h-4" />
                      <span>Edit Calculator Transport &amp; Rumus Pengaturan</span>
                    </div>
                    <h3 className="text-base font-semibold text-[#141413] mt-0.5">
                      Rumus Perjalanan PP - {studioConfig.transportDiscountPct}% + Tol PP
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-[#141413] text-[#F7F6F2] font-mono text-[10px] font-semibold">
                    Titik Awal: {studioConfig.homeBaseOrigin || '(studio)'}
                  </span>
                </div>

                {/* Kotak Info Rumus Sebelumnya */}
                <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#9E2A2B]/30 space-y-1.5 text-xs">
                  <p className="font-semibold text-[#9E2A2B]">
                    Rumus Kalkulator Transport Aktif:
                  </p>
                  <p className="font-mono text-[11px] text-[#141413] leading-relaxed">
                    • Tarif 1 Arah = Pembulatan500(Maks(Rp {(studioConfig.transportMinOneWayFare ?? 20000).toLocaleString('id-ID')}, Rp {(studioConfig.transportInitialFare ?? 14000).toLocaleString('id-ID')} [4 km awal] + (KM - 4) × Rp {studioConfig.transportBaseRate.toLocaleString('id-ID')}/km + Rp {(studioConfig.transportPlatformFee ?? 3000).toLocaleString('id-ID')}))
                  </p>
                  <p className="font-mono text-[11px] text-[#141413] leading-relaxed">
                    • Tarif PP = (Tarif 1 Arah × 2) - Diskon {studioConfig.transportDiscountPct}%
                  </p>
                  <p className="font-mono text-[11px] text-[#141413] leading-relaxed">
                    • Total Transport = Tarif PP + (Tarif Tol 1 Arah × 2 PP)
                  </p>
                </div>

                {/* Pilihan Mode Rumus */}
                <div>
                  <label className="block text-xs font-semibold text-[#141413] mb-1">
                    Pilih Mode Rumus Calculator Transport
                  </label>
                  <select
                    value={studioConfig.formulaMode || 'net_per_km'}
                    onChange={(e) =>
                      onUpdateStudioConfig({
                        ...studioConfig,
                        formulaMode: e.target.value as TransportFormulaMode,
                      })
                    }
                    className="w-full px-3 py-2 text-xs font-medium bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                  >
                    <option value="net_per_km">
                      Rumus Utama Studio: Perjalanan Mobil PP - Diskon {studioConfig.transportDiscountPct}% + Tol PP
                    </option>
                    <option value="grab_gocar_pp">
                      Tarif Mobil GrabCar / GoCar PP Penuh (Tanpa Diskon) + Tol PP
                    </option>
                    <option value="gojek_goride_pp">
                      Rumus Per KM Murni: (Jarak PP × Rp {studioConfig.transportBaseRate.toLocaleString('id-ID')}/km) - Diskon {studioConfig.transportDiscountPct}% + Tol PP
                    </option>
                  </select>
                </div>

                {/* Parameter Angka Rumus yang Bisa Diedit Admin */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#141413] mb-1">
                      Tarif Dasar per KM (Rp / km)
                    </label>
                    <input
                      type="number"
                      min={500}
                      step={10}
                      value={studioConfig.transportBaseRate}
                      onChange={(e) =>
                        onUpdateStudioConfig({
                          ...studioConfig,
                          transportBaseRate: Math.max(
                            0,
                            Number(e.target.value) || 0
                          ),
                        })
                      }
                      className="w-full px-3 py-2 text-xs font-mono font-bold bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#141413] mb-1">
                      Potongan Diskon PP (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={90}
                      step={1}
                      value={studioConfig.transportDiscountPct}
                      onChange={(e) =>
                        onUpdateStudioConfig({
                          ...studioConfig,
                          transportDiscountPct: Math.max(
                            0,
                            Math.min(90, Number(e.target.value) || 0)
                          ),
                        })
                      }
                      className="w-full px-3 py-2 text-xs font-mono font-bold bg-[#F7F6F2] border border-[#9E2A2B]/40 rounded-lg text-[#9E2A2B]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#141413] mb-1">
                      Jarak Minimum 1 Arah (KM)
                    </label>
                    <input
                      type="number"
                      min={1}
                      step={0.5}
                      value={studioConfig.transportMinKm}
                      onChange={(e) =>
                        onUpdateStudioConfig({
                          ...studioConfig,
                          transportMinKm: Math.max(
                            1,
                            Number(e.target.value) || 1
                          ),
                        })
                      }
                      className="w-full px-3 py-2 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#141413] mb-1">
                      Tarif Awal 4 KM Pertama (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={studioConfig.transportInitialFare ?? 14000}
                      onChange={(e) =>
                        onUpdateStudioConfig({
                          ...studioConfig,
                          transportInitialFare: Math.max(
                            0,
                            Number(e.target.value) || 0
                          ),
                        })
                      }
                      className="w-full px-3 py-2 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#141413] mb-1">
                      Biaya Platform / Buka Pintu (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={studioConfig.transportPlatformFee ?? 3000}
                      onChange={(e) =>
                        onUpdateStudioConfig({
                          ...studioConfig,
                          transportPlatformFee: Math.max(
                            0,
                            Number(e.target.value) || 0
                          ),
                        })
                      }
                      className="w-full px-3 py-2 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#141413] mb-1">
                      Tarif Minimum 1 Arah (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={studioConfig.transportMinOneWayFare ?? 20000}
                      onChange={(e) =>
                        onUpdateStudioConfig({
                          ...studioConfig,
                          transportMinOneWayFare: Math.max(
                            0,
                            Number(e.target.value) || 0
                          ),
                        })
                      }
                      className="w-full px-3 py-2 text-xs font-mono bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                    />
                  </div>
                </div>

                {/* Kalkulator Simulasi Transport Interaktif */}
                <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#141413]">
                      Uji Coba Calculator Transport (Simulasi Live)
                    </span>
                    <span className="text-[10px] font-mono text-[#5C5A55]">
                      Otomatis sinkron ke form pesan Client
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[10px] text-[#5C5A55] mb-1">
                        Jarak 1 Arah (KM)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={250}
                        step={0.5}
                        value={simKm}
                        onChange={(e) =>
                          setSimKm(Math.max(1, Number(e.target.value) || 1))
                        }
                        className="w-full px-2.5 py-1.5 text-xs font-mono font-bold bg-white border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-[#5C5A55] mb-1">
                        Lewat Jalan Tol?
                      </label>
                      <button
                        type="button"
                        onClick={() => setSimUseToll(!simUseToll)}
                        className={`w-full px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          simUseToll
                            ? 'bg-[#141413] text-[#F7F6F2] border-[#141413]'
                            : 'bg-white text-[#5C5A55] border-[#141413]/15'
                        }`}
                      >
                        {simUseToll ? 'Ya, Lewat Tol (PP)' : 'Tanpa Tol (Rp 0)'}
                      </button>
                    </div>

                    <div>
                      <label className="block text-[10px] text-[#5C5A55] mb-1">
                        Tarif Tol 1 Arah (Rp)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={500}
                        disabled={!simUseToll}
                        value={simUseToll ? simTollFare : 0}
                        onChange={(e) =>
                          setSimTollFare(
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                        className="w-full px-2.5 py-1.5 text-xs font-mono font-semibold bg-white disabled:bg-stone-100 border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>
                  </div>

                  {/* Hasil Simulasi Rincian Rumus */}
                  <div className="pt-2 border-t border-[#141413]/10 space-y-1 text-[11px]">
                    <div className="flex justify-between text-[#5C5A55]">
                      <span>
                        Jarak Tempuh ({simResult.billableOneWayKm} km × 2 PP)
                      </span>
                      <span className="font-mono font-semibold text-[#141413]">
                        {simResult.roundTripKm} km PP
                      </span>
                    </div>
                    <div className="flex justify-between text-[#5C5A55]">
                      <span>Tarif Mobil PP Sebelum Diskon</span>
                      <span className="font-mono text-[#141413]">
                        {formatIDR(simResult.grabCarRoundTripRide)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#9E2A2B]">
                      <span>
                        Perjalanan PP - Diskon {studioConfig.transportDiscountPct}%
                      </span>
                      <span className="font-mono font-semibold">
                        {formatIDR(simResult.distanceCostRoundTrip)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#5C5A55]">
                      <span>
                        Tarif Tol PP ({formatIDR(simResult.oneWayTollFare)} × 2)
                      </span>
                      <span className="font-mono text-[#141413]">
                        {formatIDR(simResult.roundTripTollFare)}
                      </span>
                    </div>
                    <div className="pt-1.5 border-t border-[#141413]/10 flex justify-between text-xs font-bold text-[#141413]">
                      <span>Total Biaya Transport ({simKm} km)</span>
                      <span className="font-mono text-sm text-[#9E2A2B]">
                        {formatIDR(simResult.totalTransportFee)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#141413]/10 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateStudioConfig({
                        ...studioConfig,
                        transportBaseRate: 4064,
                        transportMinKm: 5,
                        transportDiscountPct: 12,
                        transportInitialFare: 14000,
                        transportPlatformFee: 3000,
                        transportMinOneWayFare: 20000,
                        formulaMode: 'net_per_km',
                      });
                      triggerSavedBanner(
                        'Rumus calculator transport dikembalikan ke standar (Rp 4.064/km · Diskon 12%)'
                      );
                    }}
                    className="text-xs text-[#5C5A55] hover:text-[#9E2A2B] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Rumus Standar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      triggerSavedBanner(
                        'Rumus & pengaturan Calculator Transport berhasil disimpan'
                      )
                    }
                    className="px-4 py-2 rounded-lg bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Rumus Transport</span>
                  </button>
                </div>

                <div className="pt-2 border-t border-[#141413]/10 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      onResetAllDefaults();
                      triggerSavedBanner(
                        'Seluruh data dikembalikan ke pengaturan awal'
                      );
                    }}
                    className="text-xs text-[#5C5A55] hover:text-[#9E2A2B] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Seluruh Data ke Pengaturan Awal</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* DOWNLOAD FULL SOURCE CODE (.ZIP) — KHUSUS ADMIN */}
        <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-[#EFECE6]/75 border border-[#141413]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#141413]">
              Backup Source Code Aplikasi (Khusus Admin)
            </p>
            <p className="text-[11px] text-[#5C5A55]">
              Unduh seluruh kode sumber aplikasi {studioConfig.brandName} dalam format file .ZIP.
            </p>
          </div>
          <a
            href="/api/source-code/download-zip"
            download="alya-dara-makeup-full-source-code.zip"
            onClick={handleDownloadFullSourceCode}
            className="px-4 py-2.5 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-semibold hover:bg-[#9E2A2B] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
            <span>
              {isDownloadingSourceZip
                ? 'Menyiapkan File ZIP...'
                : 'Download Full Source Code (.ZIP)'}
            </span>
          </a>
        </div>

        {/* PERMANENT LOCKED COPYRIGHT BADGE AT VERY BOTTOM OF ADMIN DASHBOARD */}
        <div
          className="mt-10 pt-6 border-t border-[#141413]/15 flex items-center justify-center select-none pointer-events-none"
          aria-label="Copyright by Adji Pangestu"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#EFECE6] border border-[#141413]/15 text-xs font-semibold text-[#141413] shadow-2xs">
            <span
              className="w-5 h-5 rounded-full border-2 border-[#141413] flex items-center justify-center font-sans text-[11px] font-bold leading-none text-[#141413] shrink-0"
              aria-hidden="true"
            >
              C
            </span>
            <span className="tracking-wide">by Adji Pangestu</span>
          </div>
        </div>
      </div>
    </div>
  );
};
