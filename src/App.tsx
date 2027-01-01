import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  ArrowRight,
  Plus,
  Minus,
  Eye,
  AlertCircle,
  FileText,
  QrCode,
  Lock,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Images,
  Sparkles,
  CreditCard,
  Copy,
  Upload,
  Clock,
  RefreshCw,
  LogOut,
  UserPlus,
  KeyRound,
  Mail,
  Award,
  Gift,
  X,
  Star,
} from 'lucide-react';
import {
  PORTFOLIO_ITEMS,
  SERVICE_PACKAGES,
  MAKEUP_CATEGORIES,
  ADD_ON_OPTIONS,
  LOCATION_ZONES,
  TIME_SLOTS,
  FINISH_TIME_OPTIONS,
  INITIAL_BOOKED_SLOTS,
  INITIAL_SAMPLE_BOOKINGS,
  INITIAL_EXPENSES,
  DEFAULT_STUDIO_CONFIG,
  DEFAULT_BANK_ACCOUNTS,
  DEFAULT_PROMOS,
  DEFAULT_SOCIAL_MEDIA,
  PromoVoucher,
  HERO_IMAGE_URL,
  ADMIN_WHATSAPP_DISPLAY,
  TOLL_SEGMENTS_CATALOG,
  TransportFormulaMode,
  MakeupPriceCategory,
  MakeupCategoryInfo,
  PortfolioItem,
  ServicePackage,
  AddOnOption,
  LocationZone,
  StudioConfig,
  BookingRecord,
  BookingStatus,
  BookingScheduleMode,
  ExpenseRecord,
  TimeSlotOption,
  RegisteredClientAccount,
  LOYALTY_STAMPS_REQUIRED,
  isRegularMakeupPackage,
  getRegularMakeupPackage,
  calculateClientLoyaltyStamps,
  getCustomFinishLockImpact,
  getDateScheduleAvailability,
  isWeddingAkadResepsiPackage,
  calculateHMinusOneInfo,
  calculatePromoDiscount,
  normalizeWaPhone,
  calculateTransportPP,
  formatScheduleTimeLabel,
  getBookingMakeupPeopleSummary,
  resolveTermsAndConditionsList,
  formatIDR,
  ClientReview,
  DEFAULT_CLIENT_REVIEWS,
} from './data/makeupData';
import { ResilientImage } from './components/ResilientImage';
import { PortfolioLightbox } from './components/PortfolioLightbox';
import { PortfolioDashboard } from './components/PortfolioDashboard';
import { BookingsDrawer } from './components/BookingsDrawer';
import { ClientReviewModal } from './components/ClientReviewModal';
import {
  QRISPaymentModal,
  QRIS_MERCHANT_INFO,
  PaymentProofSubmission,
} from './components/QRISPaymentModal';
import { AdminDashboard } from './components/AdminDashboard';
import {
  GoogleMapsDistancePicker,
  AccurateRouteResult,
} from './components/GoogleMapsDistancePicker';
import {
  auth,
  db,
  googleProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  OperationType,
  handleFirestoreError,
  User,
} from './firebase';

const STORAGE_KEY_BOOKINGS = 'atelier_sora_bookings_v8';
const STORAGE_KEY_SLOTS = 'atelier_sora_slots_v8';
const STORAGE_KEY_TIME_SLOTS = 'atelier_sora_time_slots_v2';
const STORAGE_KEY_CONFIG = 'atelier_sora_studio_config_v2';
const STORAGE_KEY_PORTFOLIO = 'atelier_sora_portfolio_v2';
const STORAGE_KEY_REVIEWS = 'atelier_sora_reviews_v1';
const STORAGE_KEY_CATEGORIES = 'atelier_sora_categories_v2';
const STORAGE_KEY_PACKAGES = 'atelier_sora_packages_v2';
const STORAGE_KEY_ADDONS = 'atelier_sora_addons_v2';
const STORAGE_KEY_ZONES = 'atelier_sora_zones_v2';
const STORAGE_KEY_EXPENSES = 'atelier_sora_expenses_v1';
const STORAGE_KEY_CLIENT_GOOGLE_USER = 'atelier_sora_client_google_user_v2';
const STORAGE_KEY_REGISTERED_CLIENTS = 'atelier_sora_registered_clients_v1';
const STORAGE_KEY_ADMIN_AUTH = 'atelier_sora_admin_auth_v1';

export interface ClientGoogleUser {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  username?: string | null;
}

const UPCOMING_DATES = [
  { date: '2026-10-10', label: 'Sab, 10 Okt' },
  { date: '2026-10-11', label: 'Min, 11 Okt' },
  { date: '2026-10-14', label: 'Rab, 14 Okt' },
  { date: '2026-10-17', label: 'Sab, 17 Okt' },
  { date: '2026-10-18', label: 'Min, 18 Okt' },
  { date: '2026-10-24', label: 'Sab, 24 Okt' },
  { date: '2026-10-25', label: 'Min, 25 Okt' },
  { date: '2026-10-31', label: 'Sab, 31 Okt' },
];

interface HeroPortfolioCarouselProps {
  portfolioItems: PortfolioItem[];
  makeupCategories: MakeupCategoryInfo[];
  leadArtistName: string;
  onOpenPortfolioDashboard: (categoryId: string) => void;
  onOpenBookingModal: () => void;
}

const HeroPortfolioCarousel: React.FC<HeroPortfolioCarouselProps> = React.memo(
  ({
    portfolioItems,
    makeupCategories,
    leadArtistName,
    onOpenPortfolioDashboard,
    onOpenBookingModal,
  }) => {
    const [heroSlideIndex, setHeroSlideIndex] = useState<number>(0);
    const [isHeroSlidePaused, setIsHeroSlidePaused] = useState<boolean>(false);

    const thumbStripRef = useRef<HTMLDivElement | null>(null);
    const catStripRef = useRef<HTMLDivElement | null>(null);
    const touchStartXRef = useRef<number | null>(null);
    const dragStartXRef = useRef<number | null>(null);
    const didSwipeRef = useRef<boolean>(false);

    useEffect(() => {
      if (isHeroSlidePaused || portfolioItems.length <= 1) {
        return;
      }
      const timer = setInterval(() => {
        setHeroSlideIndex((prev) => (prev + 1) % portfolioItems.length);
      }, 3500);
      return () => clearInterval(timer);
    }, [isHeroSlidePaused, portfolioItems.length]);

    const activeHeroSlideItem =
      portfolioItems[heroSlideIndex] || portfolioItems[0] || PORTFOLIO_ITEMS[0];

    const handlePrevHeroSlide = (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (portfolioItems.length <= 1) return;
      setHeroSlideIndex(
        (prev) => (prev - 1 + portfolioItems.length) % portfolioItems.length
      );
    };

    const handleNextHeroSlide = (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (portfolioItems.length <= 1) return;
      setHeroSlideIndex((prev) => (prev + 1) % portfolioItems.length);
    };

    const scrollHorizontal = (
      ref: React.RefObject<HTMLDivElement | null>,
      delta: number,
      e?: React.MouseEvent
    ) => {
      e?.stopPropagation();
      ref.current?.scrollBy({ left: delta, behavior: 'smooth' });
    };

    return (
      <section className="max-w-[1160px] mx-auto px-6 pt-6 pb-8">
        <div
          onMouseEnter={() => setIsHeroSlidePaused(true)}
          onMouseLeave={() => {
            setIsHeroSlidePaused(false);
            dragStartXRef.current = null;
          }}
          onTouchStart={(e) => {
            setIsHeroSlidePaused(true);
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
            didSwipeRef.current = false;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current !== null) {
              const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
              const diff = touchStartXRef.current - endX;
              if (Math.abs(diff) > 35) {
                didSwipeRef.current = true;
                if (diff > 0) handleNextHeroSlide();
                else handlePrevHeroSlide();
              }
            }
            touchStartXRef.current = null;
            setIsHeroSlidePaused(false);
          }}
          onMouseDown={(e) => {
            dragStartXRef.current = e.clientX;
            didSwipeRef.current = false;
          }}
          onMouseUp={(e) => {
            if (dragStartXRef.current !== null) {
              const diff = dragStartXRef.current - e.clientX;
              if (Math.abs(diff) > 40) {
                didSwipeRef.current = true;
                if (diff > 0) handleNextHeroSlide();
                else handlePrevHeroSlide();
              }
            }
            dragStartXRef.current = null;
          }}
          onClick={() => {
            if (didSwipeRef.current) {
              didSwipeRef.current = false;
              return;
            }
            onOpenPortfolioDashboard('all');
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              handlePrevHeroSlide();
            } else if (e.key === 'ArrowRight') {
              handleNextHeroSlide();
            } else if (e.key === 'Enter' || e.key === ' ') {
              onOpenPortfolioDashboard('all');
            }
          }}
          className="group relative rounded-2xl overflow-hidden border border-[#141413]/15 bg-[#141413] grid grid-cols-1 lg:grid-cols-12 cursor-grab active:cursor-grabbing shadow-sm select-none"
        >
          <div className="lg:col-span-7 relative aspect-[16/10] bg-[#141413] overflow-hidden">
            <ResilientImage
              src={activeHeroSlideItem?.imageUrl || HERO_IMAGE_URL}
              alt={activeHeroSlideItem?.title || 'Portofolio Make-Up'}
              fallbackTitle={activeHeroSlideItem?.title || 'Alya Dara'}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] pointer-events-none"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

            <button
              type="button"
              onClick={handlePrevHeroSlide}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Slide Sebelumnya"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNextHeroSlide}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Slide Berikutnya"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="px-3 py-1 rounded-md bg-black/65 backdrop-blur-sm text-white text-xs font-medium">
                {activeHeroSlideItem?.categoryLabel}
              </span>
              <span className="px-2.5 py-1 rounded-md bg-[#9E2A2B] text-white font-mono text-[11px] tabular-nums">
                Slide {heroSlideIndex + 1}/{portfolioItems.length}
              </span>
            </div>

            <div className="absolute bottom-4 inset-x-4 flex items-center justify-between gap-2 text-white">
              <span className="text-xs font-medium bg-black/55 backdrop-blur-sm px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-[#9E2A2B]" />
                <span>Klik untuk masuk Dashboard Portofolio</span>
              </span>

              <div
                className="hidden sm:flex items-center gap-1.5 bg-black/45 px-2.5 py-1.5 rounded-full"
                onClick={(e) => e.stopPropagation()}
              >
                {portfolioItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setHeroSlideIndex(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === heroSlideIndex
                        ? 'w-5 bg-white'
                        : 'w-1.5 bg-white/40 hover:bg-white/70'
                    }`}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 bg-[#EFECE6] text-[#141413] flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[#5C5A55]">
                <span>{leadArtistName}</span>
                <span className="font-mono tabular-nums">
                  Durasi {activeHeroSlideItem?.durationMinutes} Menit
                </span>
              </div>

              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141413] leading-snug group-hover:text-[#9E2A2B] transition-colors">
                {activeHeroSlideItem?.title}
              </h2>

              <p className="text-xs sm:text-sm text-[#5C5A55] leading-relaxed">
                {activeHeroSlideItem?.subtitle}
              </p>

              {activeHeroSlideItem?.eventVenue && (
                <div className="pt-2 border-t border-[#141413]/10 text-xs text-[#5C5A55]">
                  <span className="font-semibold text-[#141413]">
                    Lokasi:{' '}
                  </span>
                  <span>{activeHeroSlideItem.eventVenue}</span>
                </div>
              )}
            </div>

            <div
              className="space-y-2.5 pt-3 border-t border-[#141413]/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold text-[#5C5A55] uppercase tracking-wider">
                  Kategori Portofolio:
                </p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => scrollHorizontal(catStripRef, -180, e)}
                    className="w-6 h-6 rounded-md bg-[#F7F6F2] border border-[#141413]/15 hover:border-[#141413] flex items-center justify-center text-[#141413] cursor-pointer"
                    aria-label="Geser Kategori ke Kiri"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => scrollHorizontal(catStripRef, 180, e)}
                    className="w-6 h-6 rounded-md bg-[#F7F6F2] border border-[#141413]/15 hover:border-[#141413] flex items-center justify-center text-[#141413] cursor-pointer"
                    aria-label="Geser Kategori ke Kanan"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div
                ref={catStripRef}
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth pb-1"
              >
                <button
                  type="button"
                  onClick={() => onOpenPortfolioDashboard('all')}
                  className="px-2.5 py-1.5 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#9E2A2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Semua Dijadikan 1 ({portfolioItems.length})
                </button>
                {makeupCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onOpenPortfolioDashboard(cat.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F7F6F2] border border-[#141413]/15 hover:border-[#141413] text-xs font-medium text-[#141413] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenBookingModal();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#9E2A2B] hover:bg-[#822021] text-white text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Calendar className="w-4 h-4 shrink-0" />
                  <span>Pesan Sekarang</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }
);

function normalizeServicePackages(raw: unknown): ServicePackage[] {
  if (!Array.isArray(raw) || raw.length === 0) return SERVICE_PACKAGES;
  const normalized = raw
    .filter((item): item is Record<string, any> => Boolean(item) && typeof item === 'object')
    .map((p, idx) => {
      const includes = Array.isArray(p.includes)
        ? p.includes.filter((x: unknown): x is string => typeof x === 'string')
        : [];
      return {
        id: typeof p.id === 'string' && p.id.trim() ? p.id : `pkg-custom-${idx + 1}`,
        indexNumber:
          typeof p.indexNumber === 'string' && p.indexNumber.trim()
            ? p.indexNumber
            : String(idx + 1).padStart(2, '0'),
        categoryId: typeof p.categoryId === 'string' ? p.categoryId : undefined,
        name: typeof p.name === 'string' && p.name.trim() ? p.name : 'Paket Make-Up',
        categoryLabel:
          typeof p.categoryLabel === 'string' && p.categoryLabel.trim()
            ? p.categoryLabel
            : 'Layanan Make-Up',
        price: Number.isFinite(Number(p.price)) ? Number(p.price) : 0,
        durationMinutes:
          Number.isFinite(Number(p.durationMinutes)) && Number(p.durationMinutes) > 0
            ? Number(p.durationMinutes)
            : 90,
        longevityClaim:
          typeof p.longevityClaim === 'string' ? p.longevityClaim : 'Tahan Lama',
        idealFor: typeof p.idealFor === 'string' ? p.idealFor : '',
        description: typeof p.description === 'string' ? p.description : '',
        includes,
        productsHighlight:
          typeof p.productsHighlight === 'string' ? p.productsHighlight : '',
      } as ServicePackage;
    });
  return normalized.length > 0 ? normalized : SERVICE_PACKAGES;
}

export default function App() {
  // View Mode: 'client' (Beranda: Auto-Slide Portfolio + Booking Product), 'portfolio_dashboard' (Dedicated Portfolio Dashboard), 'admin'
  const [activeView, setActiveView] = useState<
    'client' | 'portfolio_dashboard' | 'admin'
  >(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_ADMIN_AUTH) === 'true'
        ? 'admin'
        : 'client';
    } catch {
      return 'client';
    }
  });
  const [
    portfolioDashboardInitialCategory,
    setPortfolioDashboardInitialCategory,
  ] = useState<string>('all');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(
    () => {
      try {
        return localStorage.getItem(STORAGE_KEY_ADMIN_AUTH) === 'true';
      } catch {
        return false;
      }
    }
  );

  // Editable Studio Config, Categories, Portfolio, Packages, Add-Ons, Location Zones, and Monthly Expenses
  const [studioConfig, setStudioConfig] = useState<StudioConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.brandName || parsed.brandName === 'Atelier Sora') {
          parsed.brandName = 'Alya Dara Make-Up';
        }
        if (!parsed.leadArtistName || parsed.leadArtistName === 'Sora Larasati') {
          parsed.leadArtistName = 'Alya Dara';
        }
        if (
          !parsed.homeBaseOrigin ||
          parsed.homeBaseOrigin.includes('Cinere') ||
          parsed.homeBaseOrigin.includes('Pasar Rebo')
        ) {
          parsed.homeBaseOrigin = '(studio)';
        }
        return { ...DEFAULT_STUDIO_CONFIG, ...parsed };
      }
      return DEFAULT_STUDIO_CONFIG;
    } catch {
      return DEFAULT_STUDIO_CONFIG;
    }
  });

  const [makeupCategories, setMakeupCategories] = useState<
    MakeupCategoryInfo[]
  >(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CATEGORIES);
      return saved ? JSON.parse(saved) : MAKEUP_CATEGORIES;
    } catch {
      return MAKEUP_CATEGORIES;
    }
  });

  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PORTFOLIO);
      return saved ? JSON.parse(saved) : PORTFOLIO_ITEMS;
    } catch {
      return PORTFOLIO_ITEMS;
    }
  });

  const [packages, setPackages] = useState<ServicePackage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PACKAGES);
      return saved ? normalizeServicePackages(JSON.parse(saved)) : SERVICE_PACKAGES;
    } catch {
      return SERVICE_PACKAGES;
    }
  });

  const [addOns, setAddOns] = useState<AddOnOption[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ADDONS);
      return saved ? JSON.parse(saved) : ADD_ON_OPTIONS;
    } catch {
      return ADD_ON_OPTIONS;
    }
  });

  const [locationZones, setLocationZones] = useState<LocationZone[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ZONES);
      return saved ? JSON.parse(saved) : LOCATION_ZONES;
    } catch {
      return LOCATION_ZONES;
    }
  });

  const [expenses, setExpenses] = useState<ExpenseRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_EXPENSES);
      return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
    } catch {
      return INITIAL_EXPENSES;
    }
  });

  const [timeSlots, setTimeSlots] = useState<TimeSlotOption[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TIME_SLOTS);
      return saved ? JSON.parse(saved) : TIME_SLOTS;
    } catch {
      return TIME_SLOTS;
    }
  });

  // Pricelist Category Filter & Lightbox state
  const [activePriceCategory, setActivePriceCategory] =
    useState<MakeupPriceCategory>('all');
  const [lightboxItem, setLightboxItem] = useState<PortfolioItem | null>(null);
  const [showLiveScheduleModal, setShowLiveScheduleModal] =
    useState<boolean>(false);

  // Bookings & Schedule availability state
  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BOOKINGS);
      return saved ? JSON.parse(saved) : INITIAL_SAMPLE_BOOKINGS;
    } catch {
      return INITIAL_SAMPLE_BOOKINGS;
    }
  });

  const [bookedSlots, setBookedSlots] = useState<
    Record<string, TimeSlotOption['id'][]>
  >(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SLOTS);
      return saved ? JSON.parse(saved) : INITIAL_BOOKED_SLOTS;
    } catch {
      return INITIAL_BOOKED_SLOTS;
    }
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeBookingId, setActiveBookingId] = useState<string | null>(
    INITIAL_SAMPLE_BOOKINGS[0]?.id || null
  );

  // Client Reviews & Testimonials State
  const [reviews, setReviews] = useState<ClientReview[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_REVIEWS);
      return saved ? JSON.parse(saved) : DEFAULT_CLIENT_REVIEWS;
    } catch {
      return DEFAULT_CLIENT_REVIEWS;
    }
  });
  const [isReviewModalOpen, setIsReviewModalOpen] = useState<boolean>(false);
  const [reviewTargetBooking, setReviewTargetBooking] =
    useState<BookingRecord | null>(null);
  const [enlargedReviewPhoto, setEnlargedReviewPhoto] = useState<{
    url: string;
    title: string;
    clientName: string;
  } | null>(null);

  // QRIS Online Barcode Payment Modal State
  const [isQRISModalOpen, setIsQRISModalOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isPricelistModalOpen, setIsPricelistModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isTopLeftMenuOpen, setIsTopLeftMenuOpen] = useState(false);
  const topLeftMenuRef = useRef<HTMLDivElement | null>(null);
  const [forceClientAuthPortal, setForceClientAuthPortal] =
    useState<boolean>(false);
  const [clientAuthInitialTab, setClientAuthInitialTab] = useState<
    'ask_account' | 'login' | 'register' | 'forgot_password'
  >('ask_account');
  const [clientAuthTriggerCount, setClientAuthTriggerCount] =
    useState<number>(0);
  const [qrisModalBooking, setQrisModalBooking] =
    useState<BookingRecord | null>(null);
  const [qrisModalInitialStage, setQrisModalInitialStage] = useState<
    'DP_50' | 'PELUNASAN_100'
  >('DP_50');
  const [clientOrdersFilter, setClientOrdersFilter] = useState<
    'all' | 'dp_pelunasan' | 'lunas'
  >('all');

  // Booking Configurator Form State
  const [selectedPackageId, setSelectedPackageId] =
    useState<string>('pkg-radiant-gala');
  const [eventDate, setEventDate] = useState<string>('2026-10-25');
  const [scheduleMode, setScheduleMode] =
    useState<BookingScheduleMode>('jam_selesai');
  const [selectedTimeSlotId, setSelectedTimeSlotId] =
    useState<TimeSlotOption['id']>('jam_09');
  const [selectedStartTime, setSelectedStartTime] =
    useState<string>('05:00');
  const [selectedFinishTime, setSelectedFinishTime] =
    useState<string>('09:00');
  const [personCount, setPersonCount] = useState<number>(1);

  // Location & Toll PP State + Maps Picker Toggle
  const [locationZoneId, setLocationZoneId] = useState<string>('zone-jaksel');
  const [customOneWayKm, setCustomOneWayKm] = useState<number>(12);
  const [useTollRoute, setUseTollRoute] = useState<boolean>(true);
  const [customOneWayToll, setCustomOneWayToll] = useState<number>(8500);
  const [tollRouteName, setTollRouteName] = useState<string>(
    'Tol Desari (1 Tol PP)'
  );
  const [selectedTollSegmentIds, setSelectedTollSegmentIds] = useState<
    string[]
  >(['tol-desari']);
  const [showMapsPicker, setShowMapsPicker] = useState<boolean>(true);

  const [addOnQuantities, setAddOnQuantities] = useState<
    Record<string, number>
  >({
    'addon-family-makeup': 0,
  });

  const [referenceLook, setReferenceLook] = useState<PortfolioItem | null>(
    portfolioItems[0] || PORTFOLIO_ITEMS[0]
  );
  const [skinProfileSummary] = useState<string>(
    'Normal / Kombinasi · Warm Kuning Langsat · Luminous Glass Skin'
  );

  const [clientName, setClientName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [venueAddress, setVenueAddress] = useState('');
  const [venueAddressDetail, setVenueAddressDetail] = useState('');
  const [specialNotes, setSpecialNotes] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState<boolean>(false);
  const [paymentPlan, setPaymentPlan] = useState<'dp_50' | 'full_100'>('dp_50');
  const [paymentMethod] = useState<
    'bca_va' | 'mandiri_transfer' | 'qris_studio'
  >('qris_studio');
  const [clientDraftProofPhoto, setClientDraftProofPhoto] = useState<
    string | null
  >(null);
  const [clientDraftProofFileName, setClientDraftProofFileName] = useState<
    string | null
  >(null);
  const clientProofInputRef = useRef<HTMLInputElement | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Client Promo / Voucher State
  const [promoCodeInput, setPromoCodeInput] = useState<string>('');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoSuccessMsg, setPromoSuccessMsg] = useState<string | null>(null);
  const [isClaimingLoyaltyFreeMakeup, setIsClaimingLoyaltyFreeMakeup] =
    useState<boolean>(false);

  // Firebase Google Auth & Registered Client Account State for Client Booking
  const [googleUser, setGoogleUser] = useState<ClientGoogleUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CLIENT_GOOGLE_USER);
      return saved ? (JSON.parse(saved) as ClientGoogleUser) : null;
    } catch {
      return null;
    }
  });
  const [registeredClients, setRegisteredClients] = useState<
    RegisteredClientAccount[]
  >(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_REGISTERED_CLIENTS);
      return saved ? (JSON.parse(saved) as RegisteredClientAccount[]) : [];
    } catch {
      return [];
    }
  });
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false);
  const [isGoogleAuthLoading, setIsGoogleAuthLoading] =
    useState<boolean>(false);
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null);
  const [formGoogleEmailInput, setFormGoogleEmailInput] = useState<string>('');

  // Inline Client Auth State inside Booking Form (Login / Daftar / Lupa Password via Gmail)
  const [bookingClientAuthMode, setBookingClientAuthMode] = useState<
    'login' | 'register' | 'forgot_password'
  >('register');
  const [inlineLoginUsername, setInlineLoginUsername] = useState<string>('');
  const [inlineLoginPassword, setInlineLoginPassword] = useState<string>('');
  const [inlineRegName, setInlineRegName] = useState<string>('');
  const [inlineRegUsername, setInlineRegUsername] = useState<string>('');
  const [inlineRegEmail, setInlineRegEmail] = useState<string>('');
  const [inlineRegPassword, setInlineRegPassword] = useState<string>('');
  const [inlineForgotEmail, setInlineForgotEmail] = useState<string>('');
  const [inlineForgotStep, setInlineForgotStep] = useState<
    'request_code' | 'verify_code'
  >('request_code');
  const [inlineForgotCode, setInlineForgotCode] = useState<string>('');
  const [inlineForgotNewPassword, setInlineForgotNewPassword] =
    useState<string>('');
  const [inlineForgotLoading, setInlineForgotLoading] =
    useState<boolean>(false);
  const [inlineAuthFeedback, setInlineAuthFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    codePreview?: string;
  } | null>(null);

  // Indikator Visual (Loading Spinner & Animasi Transisi) Saat Status Pembayaran Berubah
  const [confirmingPaymentById, setConfirmingPaymentById] = useState<
    Record<string, { targetStatus: BookingStatus; actionLabel: string }>
  >({});
  const [recentlyConfirmedById, setRecentlyConfirmedById] = useState<
    Record<string, { status: BookingStatus; confirmedAt: string }>
  >({});

  // Centralized Server Database Sync (Sinkronisasi Penuh HP Client <-> Laptop Admin)
  const hasHydratedServerStateRef = useRef<boolean>(false);
  const lastSyncedCatalogHashRef = useRef<string>('');
  const lastServerVersionRef = useRef<string>('');

  const syncBookingToServer = useCallback(
    (
      bookingRecord: BookingRecord,
      nextBookedSlots?: Record<string, TimeSlotOption['id'][]>
    ) => {
      fetch('/api/bookings/upsert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking: bookingRecord,
          ...(nextBookedSlots ? { bookedSlots: nextBookedSlots } : {}),
        }),
      }).catch(() => {
        // ignore offline error
      });
    },
    []
  );

  useEffect(() => {
    let isMounted = true;

    const pullServerState = async () => {
      if (
        hasHydratedServerStateRef.current &&
        typeof document !== 'undefined' &&
        document.visibilityState === 'hidden'
      ) {
        return;
      }
      try {
        const sinceParam = lastServerVersionRef.current
          ? `?since=${encodeURIComponent(lastServerVersionRef.current)}`
          : '';
        const res = await fetch(`/api/app-state${sinceParam}`);
        const data = await res.json();
        if (!isMounted || !data?.ok) return;
        if (data.version) {
          lastServerVersionRef.current = String(data.version);
        }
        if (data.unchanged) {
          return;
        }

        if (Array.isArray(data.clients)) {
          setRegisteredClients((prev) => {
            const map = new Map<string, RegisteredClientAccount>();
            prev.forEach((c) => map.set(c.username.toLowerCase(), c));
            data.clients.forEach((remote: RegisteredClientAccount) => {
              if (remote?.username) {
                const key = remote.username.toLowerCase();
                const existing = map.get(key);
                map.set(key, existing ? { ...existing, ...remote } : remote);
              }
            });
            const merged = Array.from(map.values());
            return JSON.stringify(prev) === JSON.stringify(merged)
              ? prev
              : merged;
          });
        }

        const remoteState = data.state;
        if (remoteState && typeof remoteState === 'object') {
          const deletedSet = new Set<string>(
            Array.isArray(remoteState.deletedBookingIds)
              ? remoteState.deletedBookingIds
              : []
          );

          if (Array.isArray(remoteState.bookings)) {
            setBookings((prev) => {
              const map = new Map<string, BookingRecord>();
              prev.forEach((b) => {
                if (b?.id && !deletedSet.has(b.id)) {
                  map.set(b.id, b);
                }
              });
              remoteState.bookings.forEach((rb: BookingRecord) => {
                if (rb?.id && !deletedSet.has(rb.id)) {
                  const existing = map.get(rb.id);
                  map.set(rb.id, existing ? { ...existing, ...rb } : rb);
                }
              });
              const merged = Array.from(map.values());
              return JSON.stringify(prev) === JSON.stringify(merged)
                ? prev
                : merged;
            });
          }

          const nextCatalogSnapshot = {
            studioConfig: remoteState.studioConfig,
            makeupCategories: remoteState.makeupCategories,
            portfolioItems: remoteState.portfolioItems,
            packages: remoteState.packages,
            addOns: remoteState.addOns,
            locationZones: remoteState.locationZones,
            expenses: remoteState.expenses,
            timeSlots: remoteState.timeSlots,
            bookedSlots: remoteState.bookedSlots,
          };

          if (remoteState.studioConfig) {
            setStudioConfig((prev) => {
              const next = { ...DEFAULT_STUDIO_CONFIG, ...remoteState.studioConfig };
              if (
                !next.homeBaseOrigin ||
                next.homeBaseOrigin.includes('Cinere') ||
                next.homeBaseOrigin.includes('Pasar Rebo')
              ) {
                next.homeBaseOrigin = '(studio)';
              }
              return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
            });
          }
          if (Array.isArray(remoteState.makeupCategories) && remoteState.makeupCategories.length > 0) {
            setMakeupCategories((prev) =>
              JSON.stringify(prev) === JSON.stringify(remoteState.makeupCategories)
                ? prev
                : remoteState.makeupCategories
            );
          }
          if (Array.isArray(remoteState.portfolioItems) && remoteState.portfolioItems.length > 0) {
            setPortfolioItems((prev) =>
              JSON.stringify(prev) === JSON.stringify(remoteState.portfolioItems)
                ? prev
                : remoteState.portfolioItems
            );
          }
          if (Array.isArray(remoteState.packages) && remoteState.packages.length > 0) {
            const normalizedPackages = normalizeServicePackages(remoteState.packages);
            setPackages((prev) => {
              if (JSON.stringify(prev) === JSON.stringify(normalizedPackages)) {
                return prev;
              }
              try {
                localStorage.setItem(
                  STORAGE_KEY_PACKAGES,
                  JSON.stringify(normalizedPackages)
                );
              } catch {
                // ignore
              }
              return normalizedPackages;
            });
          }
          if (Array.isArray(remoteState.addOns) && remoteState.addOns.length > 0) {
            setAddOns((prev) =>
              JSON.stringify(prev) === JSON.stringify(remoteState.addOns)
                ? prev
                : remoteState.addOns
            );
          }
          if (Array.isArray(remoteState.locationZones) && remoteState.locationZones.length > 0) {
            setLocationZones((prev) =>
              JSON.stringify(prev) === JSON.stringify(remoteState.locationZones)
                ? prev
                : remoteState.locationZones
            );
          }
          if (Array.isArray(remoteState.expenses)) {
            setExpenses((prev) =>
              JSON.stringify(prev) === JSON.stringify(remoteState.expenses)
                ? prev
                : remoteState.expenses
            );
          }
          if (Array.isArray(remoteState.timeSlots) && remoteState.timeSlots.length > 0) {
            setTimeSlots((prev) =>
              JSON.stringify(prev) === JSON.stringify(remoteState.timeSlots)
                ? prev
                : remoteState.timeSlots
            );
          }
          if (remoteState.bookedSlots && typeof remoteState.bookedSlots === 'object') {
            setBookedSlots((prev) =>
              JSON.stringify(prev) === JSON.stringify(remoteState.bookedSlots)
                ? prev
                : remoteState.bookedSlots
            );
          }

          if (nextCatalogSnapshot.studioConfig) {
            lastSyncedCatalogHashRef.current = JSON.stringify(nextCatalogSnapshot);
          }
        }
      } catch {
        // ignore network error
      } finally {
        if (isMounted) {
          hasHydratedServerStateRef.current = true;
        }
      }
    };

    void pullServerState();
    const intervalId = window.setInterval(() => {
      void pullServerState();
    }, 5000);
    const handleFocus = () => {
      void pullServerState();
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_REGISTERED_CLIENTS,
        JSON.stringify(registeredClients)
      );
    } catch {
      // ignore
    }
  }, [registeredClients]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_ADMIN_AUTH,
        isAdminAuthenticated ? 'true' : 'false'
      );
    } catch {
      // ignore
    }
  }, [isAdminAuthenticated]);

  useEffect(() => {
    try {
      if (googleUser) {
        localStorage.setItem(
          STORAGE_KEY_CLIENT_GOOGLE_USER,
          JSON.stringify(googleUser)
        );
      } else {
        localStorage.removeItem(STORAGE_KEY_CLIENT_GOOGLE_USER);
      }
    } catch {
      // ignore
    }
  }, [googleUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_REVIEWS, JSON.stringify(reviews));
    } catch {
      // ignore
    }
  }, [reviews]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
      setIsAuthReady(true);
      if (user) {
        setGoogleUser((prev) => {
          if (prev) return prev;
          return {
            uid: user.uid,
            displayName: user.displayName,
            email: user.email,
            photoURL: user.photoURL,
          };
        });
      }
    });
    return () => unsubscribe();
  }, []);

  // Sync user's reservations from Firestore when authenticated via Firebase Auth
  useEffect(() => {
    if (!isAuthReady || !googleUser || !auth.currentUser) return;
    const isBootstrappedAdmin =
      auth.currentUser.email === 'adjipangestu0802@gmail.com' &&
      auth.currentUser.emailVerified;
    const reservationsRef = collection(db, 'reservations');
    const q = isBootstrappedAdmin
      ? query(reservationsRef)
      : query(reservationsRef, where('ownerId', '==', auth.currentUser.uid));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) return;
        const remoteRecords: BookingRecord[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          remoteRecords.push({
            id: docSnap.id,
            ownerId:
              typeof data.ownerId === 'string' && data.ownerId.trim()
                ? data.ownerId.trim()
                : undefined,
            bookingCode: data.bookingCode || `SORA-${docSnap.id}`,
            createdAt: new Date().toISOString().slice(0, 10),
            clientName: data.clientName || 'Klien Google',
            whatsapp: data.whatsapp || '-',
            email:
              typeof data.clientEmail === 'string' && data.clientEmail.trim()
                ? data.clientEmail.trim().toLowerCase()
                : '',
            eventDate: data.eventDate || '2026-10-25',
            timeSlotId: 'jam_09',
            timeSlotLabel: formatScheduleTimeLabel(
              data.timeSlotLabel,
              data.prepLockTime || '06:30',
              data.targetFinishTime || '09:00'
            ),
            scheduleMode: 'jam_selesai',
            targetFinishTime: data.targetFinishTime || '09:00',
            makeupStartTime: data.prepLockTime || '06:30',
            prepLockTime: data.prepLockTime || '06:30',
            personCount: Number(data.personCount) || 1,
            packageId: 'pkg-radiant-gala',
            packageName: data.packageName || 'Layanan Make-Up',
            basePrice: Number(data.totalAmount) || 0,
            locationZoneId: 'zone-jaksel',
            locationZoneName: 'Jabodetabek',
            transportFee: 0,
            transportBreakdown: calculateTransportPP({
              originName: DEFAULT_STUDIO_CONFIG.homeBaseOrigin,
              isStudioVisit: false,
              oneWayKm: 10,
              useToll: false,
              tollRouteName: 'Tanpa Tol',
              oneWayTollFare: 0,
              baseRatePerKm: DEFAULT_STUDIO_CONFIG.transportBaseRate,
              minKm: DEFAULT_STUDIO_CONFIG.transportMinKm,
              discountPct: DEFAULT_STUDIO_CONFIG.transportDiscountPct,
              formulaMode: DEFAULT_STUDIO_CONFIG.formulaMode,
            }),
            venueAddress: data.venueAddress || '-',
            selectedAddOns: [],
            totalAmount: Number(data.totalAmount) || 0,
            paymentPlan: data.paymentPlan === 'full_100' ? 'full_100' : 'dp_50',
            amountDueNow: Number(data.amountDueNow) || 0,
            paymentMethod: 'qris_studio',
            skinProfileSummary: 'Normal / Kombinasi',
            specialNotes: '',
            status: (data.status as BookingStatus) || 'Menunggu Konfirmasi DP',
          });
        });

        setBookings((prev) => {
          const map = new Map<string, BookingRecord>();
          prev.forEach((b) => map.set(b.id, b));
          remoteRecords.forEach((r) => {
            const existing = map.get(r.id);
            map.set(
              r.id,
              existing
                ? {
                    ...existing,
                    ownerId: existing.ownerId || r.ownerId,
                    email: existing.email || r.email,
                    status: r.status,
                    amountDueNow: r.amountDueNow || existing.amountDueNow,
                  }
                : r
            );
          });
          return Array.from(map.values());
        });
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'reservations');
        } catch {
          // Handled and logged by handleFirestoreError
        }
      }
    );

    return () => unsubscribe();
  }, [isAuthReady, googleUser]);

  const handleRegisterClient = (payload: {
    clientName: string;
    username: string;
    password: string;
    email: string;
    whatsapp?: string;
  }): { ok: boolean; error?: string; message?: string } => {
    const cleanName = payload.clientName.trim();
    const cleanUsername = payload.username
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '');
    const cleanEmail = payload.email.trim().toLowerCase();
    const cleanPassword = payload.password;

    if (!cleanName) {
      const msg = 'Mohon isi Nama Client terlebih dahulu.';
      return { ok: false, error: msg, message: msg };
    }
    if (!cleanUsername || cleanUsername.length < 3) {
      const msg = 'Username minimal 3 karakter tanpa spasi.';
      return { ok: false, error: msg, message: msg };
    }
    if (!cleanPassword || cleanPassword.length < 4) {
      const msg = 'Password minimal 4 karakter.';
      return { ok: false, error: msg, message: msg };
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      const msg =
        'Mohon masukkan alamat Gmail aktif (digunakan untuk pengiriman kode jika lupa password).';
      return { ok: false, error: msg, message: msg };
    }

    const exists = registeredClients.some(
      (c) =>
        c.username.toLowerCase() === cleanUsername ||
        c.email.toLowerCase() === cleanEmail
    );
    if (exists) {
      const msg =
        'Username atau email Gmail tersebut sudah terdaftar. Silakan masuk (login) atau gunakan username lain.';
      return { ok: false, error: msg, message: msg };
    }

    const nowIso = new Date().toISOString();
    const newAccount: RegisteredClientAccount = {
      id: `client-${Date.now()}`,
      uid: `client-${cleanUsername}`,
      clientName: cleanName,
      username: cleanUsername,
      password: cleanPassword,
      email: cleanEmail,
      whatsapp: payload.whatsapp?.trim() || '',
      registeredAt: nowIso,
      lastLoginAt: nowIso,
      isActive: true,
    };

    setRegisteredClients((prev) => [newAccount, ...prev]);

    fetch('/api/clients/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newAccount),
    }).catch(() => {
      // ignore offline error
    });

    const loggedInClient: ClientGoogleUser = {
      uid: newAccount.uid,
      displayName: newAccount.clientName,
      email: newAccount.email,
      photoURL: null,
      username: newAccount.username,
    };
    setGoogleUser(loggedInClient);
    setClientName(newAccount.clientName);
    setEmail(newAccount.email);
    if (newAccount.whatsapp) {
      setWhatsapp(newAccount.whatsapp);
    }
    setActiveView('client');

    return {
      ok: true,
      message: `Selamat datang, ${newAccount.clientName}! Akun client @${newAccount.username} berhasil dibuat.`,
    };
  };

  const handleClientCredentialLogin = (
    usernameOrEmail: string,
    passwordInput: string
  ): { ok: boolean; isAdmin?: boolean; error?: string; message?: string } => {
    const cleanIdentifier = usernameOrEmail.trim().toLowerCase();
    if (!cleanIdentifier || !passwordInput) {
      const msg = 'Mohon masukkan Username dan Password Anda.';
      return { ok: false, error: msg, message: msg };
    }

    const matched = registeredClients.find(
      (c) =>
        c.username.toLowerCase() === cleanIdentifier ||
        c.email.toLowerCase() === cleanIdentifier
    );

    if (!matched) {
      const msg =
        'Akun Client belum terdaftar. Silakan klik menu "Daftar Akun Baru" terlebih dahulu.';
      return { ok: false, error: msg, message: msg };
    }

    if (matched.password !== passwordInput) {
      const msg =
        'Password yang dimasukkan tidak sesuai. Klik "Lupa Password?" untuk mengirim kode pemulihan ke Gmail Anda.';
      return { ok: false, error: msg, message: msg };
    }

    const nowIso = new Date().toISOString();
    const updatedAccount: RegisteredClientAccount = {
      ...matched,
      lastLoginAt: nowIso,
    };

    setRegisteredClients((prev) =>
      prev.map((c) => (c.id === matched.id ? updatedAccount : c))
    );

    fetch('/api/clients/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedAccount),
    }).catch(() => {
      // ignore
    });

    const loggedInClient: ClientGoogleUser = {
      uid: matched.uid,
      displayName: matched.clientName,
      email: matched.email,
      photoURL: null,
      username: matched.username,
    };
    setGoogleUser(loggedInClient);
    if (!clientName.trim()) {
      setClientName(matched.clientName);
    }
    setEmail(matched.email);
    if (matched.whatsapp && !whatsapp.trim()) {
      setWhatsapp(matched.whatsapp);
    }
    setActiveView('client');

    return { ok: true };
  };

  const handleResetClientPassword = (
    emailOrUsername: string,
    newPassword: string
  ): { ok: boolean; error?: string; message?: string } => {
    const cleanId = emailOrUsername.trim().toLowerCase();
    const target = registeredClients.find(
      (c) =>
        c.email.toLowerCase() === cleanId ||
        c.username.toLowerCase() === cleanId
    );
    if (!target) {
      const msg = 'Akun Client tidak ditemukan.';
      return { ok: false, error: msg, message: msg };
    }
    const updated: RegisteredClientAccount = {
      ...target,
      password: newPassword,
    };
    setRegisteredClients((prev) =>
      prev.map((c) => (c.id === target.id ? updated : c))
    );
    fetch('/api/clients/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    }).catch(() => {
      // ignore
    });
    return {
      ok: true,
      message: 'Password berhasil diperbarui. Silakan login kembali.',
    };
  };

  const handleDeleteRegisteredClient = (clientId: string) => {
    setRegisteredClients((prev) => prev.filter((c) => c.id !== clientId));
    fetch(`/api/clients/${encodeURIComponent(clientId)}`, {
      method: 'DELETE',
    }).catch(() => {
      // ignore
    });
  };

  const handleAdjustClientBonusStamps = (clientId: string, delta: number) => {
    setRegisteredClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        const nextBonus = Math.max(0, (c.bonusStamps || 0) + delta);
        const updatedClient: RegisteredClientAccount = {
          ...c,
          bonusStamps: nextBonus,
        };
        fetch('/api/clients/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedClient),
        }).catch(() => {
          // ignore
        });
        return updatedClient;
      })
    );
  };

  const handleDirectGoogleSignIn = (
    rawEmail?: string,
    rawName?: string
  ) => {
    setGoogleAuthError(null);
    setFormError(null);
    const cleanEmail = (rawEmail || formGoogleEmailInput || '')
      .trim()
      .toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setGoogleAuthError(
        'Silakan daftar atau masuk menggunakan Username & Password Anda.'
      );
      return;
    }

    const emailPrefix = cleanEmail.split('@')[0] || 'Klien';
    const formattedPrefix = emailPrefix
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const resolvedName =
      (rawName && rawName.trim()) ||
      clientName.trim() ||
      formattedPrefix ||
      'Klien';

    const safeUid = `client-${cleanEmail.replace(/[^a-zA-Z0-9_-]/g, '-')}`;

    const nextUser: ClientGoogleUser = {
      uid: safeUid,
      displayName: resolvedName,
      email: cleanEmail,
      photoURL: null,
      username: emailPrefix.toLowerCase(),
    };

    setGoogleUser(nextUser);
    if (!clientName.trim()) {
      setClientName(resolvedName);
    }
    setEmail(cleanEmail);
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleAuthLoading(true);
    setGoogleAuthError(null);
    setFormError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        const mappedUser: ClientGoogleUser = {
          uid: result.user.uid,
          displayName: result.user.displayName,
          email: result.user.email,
          photoURL: result.user.photoURL,
        };
        setGoogleUser(mappedUser);
        if (result.user.displayName && !clientName.trim()) {
          setClientName(result.user.displayName);
        }
        if (result.user.email) {
          setEmail(result.user.email);
        }
      }
    } catch {
      setGoogleAuthError(
        'Silakan masuk menggunakan Username & Password Anda atau daftar akun baru.'
      );
    } finally {
      setIsGoogleAuthLoading(false);
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore
    }
    setGoogleUser(null);
    setIsDrawerOpen(false);
    setActiveView('client');
  };

  // Riwayat Pemesanan & Pelunasan khusus HANYA untuk pesanan yang dipesan oleh akun Client yang sedang login
  const clientBookings = useMemo(() => {
    if (!googleUser) return [];
    const currentEmail = googleUser.email?.trim().toLowerCase() || '';
    const currentUid = googleUser.uid?.trim() || '';
    const currentUsername = googleUser.username?.trim().toLowerCase() || '';

    return bookings.filter((b) => {
      // Jangan tampilkan data sample bawaan atau pesanan tanpa pemilik akun
      if (b.id.startsWith('sample-booking-') || !b.ownerId) {
        return false;
      }

      const bookingUsername = b.clientUsername?.trim().toLowerCase() || '';
      if (currentUsername && bookingUsername) {
        return bookingUsername === currentUsername;
      }

      const bookingEmail = b.email?.trim().toLowerCase() || '';

      // Jika pesanan memiliki email pemesan dan akun memiliki email, wajib cocok dengan email akun tersebut
      if (currentEmail && bookingEmail && bookingEmail !== '-') {
        return bookingEmail === currentEmail;
      }

      // Fallback pencocokan berdasarkan UID akun yang memesan
      return Boolean(currentUid && b.ownerId === currentUid);
    });
  }, [bookings, googleUser]);

  // Daftar pesanan client yang sudah di-DP dan memerlukan Pelunasan Make-Up
  const clientDpBookingsForPelunasan = useMemo(
    () =>
      clientBookings.filter(
        (b) =>
          b.status !== 'Lunas 100%' &&
          (b.paymentPlan === 'dp_50' ||
            b.status === 'Jadwal Terkunci (DP Lunas)' ||
            b.status === 'Menunggu Konfirmasi DP' ||
            b.status === 'Bukti Pelunasan Masuk (Menunggu Klik Lunas)')
      ),
    [clientBookings]
  );

  const filteredClientBookings = useMemo(() => {
    if (clientOrdersFilter === 'dp_pelunasan') {
      return clientDpBookingsForPelunasan;
    }
    if (clientOrdersFilter === 'lunas') {
      return clientBookings.filter((b) => b.status === 'Lunas 100%');
    }
    return clientBookings;
  }, [clientBookings, clientDpBookingsForPelunasan, clientOrdersFilter]);

  const handleOpenClientOrderHistory = (bookingId?: string) => {
    if (bookingId) {
      setActiveBookingId(bookingId);
    } else if (clientBookings[0]) {
      setActiveBookingId(clientBookings[0].id);
    }
    setIsDrawerOpen(true);
  };

  const currentRegisteredClient = useMemo(() => {
    if (!googleUser) return null;
    const uEmail = googleUser.email?.trim().toLowerCase() || '';
    const uName = googleUser.username?.trim().toLowerCase() || '';
    return (
      registeredClients.find(
        (c) =>
          (googleUser.uid && c.uid === googleUser.uid) ||
          (uName && c.username.toLowerCase() === uName) ||
          (uEmail && c.email.toLowerCase() === uEmail)
      ) || null
    );
  }, [googleUser, registeredClients]);

  const clientLoyaltyStamps = useMemo(
    () =>
      calculateClientLoyaltyStamps(
        clientBookings,
        currentRegisteredClient?.bonusStamps || 0
      ),
    [clientBookings, currentRegisteredClient?.bonusStamps]
  );

  // Otomatis catat & simpan stamp ke riwayat pesanan akun client begitu pesanan selesai dibuat (tanpa harus menunggu Admin menyelesaikan pesanan)
  useEffect(() => {
    if (!googleUser || clientBookings.length === 0) return;
    const stampSummary = calculateClientLoyaltyStamps(
      clientBookings,
      currentRegisteredClient?.bonusStamps || 0
    );
    let hasChanges = false;
    const nextBookings = bookings.map((b) => {
      if (b.id.startsWith('sample-booking-') || b.id.startsWith('bk-sample-')) {
        return b;
      }
      const hist = stampSummary.stampHistoryByBookingId[b.id];
      if (!hist) return b;
      const expectedAwarded = hist.stampAwarded;
      const expectedNum = hist.stampIndexInCycle;
      const expectedCycle = hist.cycleNumber;
      if (
        b.isOrderCompletedAuto !== true ||
        b.autoStampAwarded !== expectedAwarded ||
        b.autoStampNumber !== expectedNum ||
        b.autoStampCycle !== expectedCycle
      ) {
        hasChanges = true;
        return {
          ...b,
          isOrderCompletedAuto: true,
          orderCompletedAt: b.orderCompletedAt || b.createdAt || new Date().toISOString(),
          autoStampAwarded: expectedAwarded,
          autoStampNumber: expectedNum,
          autoStampCycle: expectedCycle,
          autoStampAwardedAt:
            b.autoStampAwardedAt || b.createdAt || new Date().toISOString(),
        };
      }
      return b;
    });

    if (hasChanges) {
      setBookings((prev) => {
        let actuallyChanged = false;
        const res = prev.map((b) => {
          const updated = nextBookings.find((nb) => nb.id === b.id);
          if (
            updated &&
            (b.isOrderCompletedAuto !== updated.isOrderCompletedAuto ||
              b.autoStampAwarded !== updated.autoStampAwarded ||
              b.autoStampNumber !== updated.autoStampNumber ||
              b.autoStampCycle !== updated.autoStampCycle)
          ) {
            actuallyChanged = true;
            return updated;
          }
          return b;
        });
        return actuallyChanged ? res : prev;
      });
    }
  }, [
    googleUser,
    clientBookings,
    bookings,
    currentRegisteredClient?.bonusStamps,
  ]);

  useEffect(() => {
    if (!googleUser || !clientLoyaltyStamps.canClaimFreeRegularMakeup) {
      setIsClaimingLoyaltyFreeMakeup(false);
    }
  }, [googleUser, clientLoyaltyStamps.canClaimFreeRegularMakeup]);

  const handleActivateLoyaltyFreeMakeup = useCallback(() => {
    const regPkg = getRegularMakeupPackage(packages);
    setSelectedPackageId(regPkg.id);
    setActivePriceCategory('all');
    setPersonCount(1);
    setIsClaimingLoyaltyFreeMakeup(true);
    setActiveView('client');
    setIsBookingModalOpen(true);
    setTimeout(() => {
      document
        .getElementById('reservasi-jadwal')
        ?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }, [packages]);

  // Persist changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(bookings));
    } catch {
      // ignore
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SLOTS, JSON.stringify(bookedSlots));
    } catch {
      // ignore
    }
  }, [bookedSlots]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(studioConfig));
    } catch {
      // ignore
    }
  }, [studioConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_CATEGORIES,
        JSON.stringify(makeupCategories)
      );
    } catch {
      // ignore
    }
  }, [makeupCategories]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_PORTFOLIO,
        JSON.stringify(portfolioItems)
      );
    } catch {
      // ignore
    }
  }, [portfolioItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PACKAGES, JSON.stringify(packages));
    } catch {
      // ignore
    }
  }, [packages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ADDONS, JSON.stringify(addOns));
    } catch {
      // ignore
    }
  }, [addOns]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ZONES, JSON.stringify(locationZones));
    } catch {
      // ignore
    }
  }, [locationZones]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_EXPENSES, JSON.stringify(expenses));
    } catch {
      // ignore
    }
  }, [expenses]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TIME_SLOTS, JSON.stringify(timeSlots));
    } catch {
      // ignore
    }
  }, [timeSlots]);

  // Push catalog, config, expenses & schedule slot changes to Centralized Server DB
  useEffect(() => {
    if (!hasHydratedServerStateRef.current) return;
    const payload = {
      studioConfig,
      makeupCategories,
      portfolioItems,
      packages,
      addOns,
      locationZones,
      expenses,
      timeSlots,
      bookedSlots,
    };
    const nextHash = JSON.stringify(payload);
    if (nextHash === lastSyncedCatalogHashRef.current) return;
    lastSyncedCatalogHashRef.current = nextHash;

    const timer = window.setTimeout(() => {
      fetch('/api/app-state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          bookings,
        }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d?.version) {
            lastServerVersionRef.current = String(d.version);
          }
        })
        .catch(() => {
          // ignore offline error
        });
    }, 300);

    return () => window.clearTimeout(timer);
  }, [
    studioConfig,
    makeupCategories,
    portfolioItems,
    packages,
    addOns,
    locationZones,
    expenses,
    timeSlots,
    bookedSlots,
    bookings,
  ]);

  // Simpan Paket & Harga Make-Up langsung ke server & database tanpa jeda debounce
  const handleSavePackagesDirectly = async (
    nextPackages: ServicePackage[]
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const normalizedNext = normalizeServicePackages(nextPackages);
      setPackages(normalizedNext);
      try {
        localStorage.setItem(STORAGE_KEY_PACKAGES, JSON.stringify(normalizedNext));
      } catch {
        // ignore
      }

      const res = await fetch('/api/packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packages: normalizedNext,
          makeupCategories,
          addOns,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.version) {
          lastServerVersionRef.current = String(data.version);
        }
        lastSyncedCatalogHashRef.current = JSON.stringify({
          studioConfig,
          makeupCategories,
          portfolioItems,
          packages: nextPackages,
          addOns,
          locationZones,
          expenses,
          timeSlots,
          bookedSlots,
        });
        return { ok: true };
      }
      return {
        ok: false,
        error: data?.error || 'Gagal menyimpan paket make-up ke database.',
      };
    } catch (err: any) {
      return {
        ok: false,
        error: err?.message || 'Terputus dari server database.',
      };
    }
  };

  const handleResetAllDefaults = () => {
    setStudioConfig(DEFAULT_STUDIO_CONFIG);
    setMakeupCategories(MAKEUP_CATEGORIES);
    setPortfolioItems(PORTFOLIO_ITEMS);
    setPackages(SERVICE_PACKAGES);
    setAddOns(ADD_ON_OPTIONS);
    setLocationZones(LOCATION_ZONES);
    setExpenses(INITIAL_EXPENSES);
    setTimeSlots(TIME_SLOTS);
    setBookedSlots(INITIAL_BOOKED_SLOTS);
  };

  // Filtered Packages by Makeup Category
  const filteredPackages = useMemo(() => {
    if (activePriceCategory === 'all') return packages;
    return packages.filter((pkg) => pkg.categoryId === activePriceCategory);
  }, [packages, activePriceCategory]);

  // Selected package & location objects
  const selectedPackage = useMemo(
    () =>
      packages.find((p) => p.id === selectedPackageId) ||
      packages[0] ||
      SERVICE_PACKAGES[0],
    [packages, selectedPackageId]
  );

  const selectedLocationZone = useMemo(
    () =>
      locationZones.find((z) => z.id === locationZoneId) ||
      locationZones[0] ||
      LOCATION_ZONES[0],
    [locationZones, locationZoneId]
  );

  const handleAccurateMapsRouteCalculated = useCallback(
    (result: AccurateRouteResult) => {
      setCustomOneWayKm(result.oneWayDistanceKm);
      if (result.destinationFormattedAddress) {
        setVenueAddress(result.destinationFormattedAddress);
      }
      if (result.detectedTollRoad && result.passedTollSegments.length > 0) {
        setSelectedTollSegmentIds(result.passedTollSegments.map((s) => s.id));
        setCustomOneWayToll(result.totalOneWayTollFare);
        setUseTollRoute(true);
        setTollRouteName(result.routeSummary);
      } else {
        setSelectedTollSegmentIds([]);
        setCustomOneWayToll(0);
        setUseTollRoute(false);
        setTollRouteName('Tidak Lewat Tol');
      }
      if (selectedLocationZone.isStudioVisit) {
        const firstHomeZone = locationZones.find((z) => !z.isStudioVisit);
        if (firstHomeZone) {
          setLocationZoneId(firstHomeZone.id);
        }
      }
    },
    [selectedLocationZone.isStudioVisit, locationZones]
  );

  // Live PP Transport & Toll Calculation
  const liveTransportBreakdown = useMemo(() => {
    const passedSegments = TOLL_SEGMENTS_CATALOG.filter((s) =>
      selectedTollSegmentIds.includes(s.id)
    );
    return calculateTransportPP({
      isStudioVisit: Boolean(selectedLocationZone.isStudioVisit),
      oneWayKm: customOneWayKm,
      useToll: useTollRoute,
      tollRouteName,
      oneWayTollFare: customOneWayToll,
      passedTollSegments: passedSegments,
      formulaMode: studioConfig.formulaMode,
      baseRatePerKm: studioConfig.transportBaseRate,
      minKm: studioConfig.transportMinKm,
      discountPct: studioConfig.transportDiscountPct,
      initialFare4Km: studioConfig.transportInitialFare ?? 14000,
      platformFee: studioConfig.transportPlatformFee ?? 3000,
      minOneWayFare: studioConfig.transportMinOneWayFare ?? 20000,
      originName: studioConfig.homeBaseOrigin,
    });
  }, [
    selectedLocationZone,
    customOneWayKm,
    useTollRoute,
    tollRouteName,
    customOneWayToll,
    selectedTollSegmentIds,
    studioConfig,
  ]);

  useEffect(() => {
    if (!isTopLeftMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        topLeftMenuRef.current &&
        !topLeftMenuRef.current.contains(e.target as Node)
      ) {
        setIsTopLeftMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isTopLeftMenuOpen]);

  const activeTimeSlots = useMemo(
    () => timeSlots.filter((s) => s.isActive !== false),
    [timeSlots]
  );

  // Apakah paket yang sedang dipilih adalah Make-Up Akad Nikah & Resepsi?
  const isAkadResepsiSelected = useMemo(
    () => isWeddingAkadResepsiPackage(selectedPackage),
    [selectedPackage]
  );

  const familyMakeupQty = addOnQuantities['addon-family-makeup'] || 0;

  // Tambahan +2 jam sebelumnya lagi jika ada tambahan make-up keluarga ATAU pesan > 1 orang untuk make-up wisuda, lamaran, dan party
  const hasExtraTwoHoursBefore = useMemo(
    () =>
      !isAkadResepsiSelected && (familyMakeupQty > 0 || personCount > 1),
    [isAkadResepsiSelected, familyMakeupQty, personCount]
  );

  // Ketersediaan Jam Selesai Make-Up & Jadwal Libur Studio per Tanggal
  const dateScheduleAvailability = useMemo(
    () =>
      getDateScheduleAvailability(
        eventDate,
        timeSlots,
        bookedSlots,
        bookings,
        studioConfig.holidays || [],
        selectedPackage,
        personCount,
        familyMakeupQty,
        selectedStartTime
      ),
    [
      eventDate,
      timeSlots,
      bookedSlots,
      bookings,
      studioConfig.holidays,
      selectedPackage,
      personCount,
      familyMakeupQty,
      selectedStartTime,
    ]
  );

  const liveCustomFinishImpact = useMemo(
    () =>
      getCustomFinishLockImpact(selectedFinishTime, timeSlots, {
        isAkadResepsi: isAkadResepsiSelected,
        customStartTime: selectedStartTime,
        hasExtraTwoHoursBefore,
        personCount,
        familyMakeupQty,
        packageDurationMinutes: selectedPackage?.durationMinutes,
        packageItem: selectedPackage,
      }),
    [
      selectedFinishTime,
      timeSlots,
      isAkadResepsiSelected,
      selectedStartTime,
      hasExtraTwoHoursBefore,
      personCount,
      familyMakeupQty,
      selectedPackage,
    ]
  );

  // Sinkronkan scheduleMode dengan jenis paket (Akad & Resepsi vs Per Jam Selesai)
  useEffect(() => {
    if (isAkadResepsiSelected) {
      setScheduleMode('jam_mulai_selesai');
      setPersonCount(1);
    } else {
      setScheduleMode('jam_selesai');
    }
  }, [isAkadResepsiSelected]);

  // Validasi & pastikan Jam Selesai selalu valid (tersedia / tidak terkunci dan > Jam Mulai untuk Akad & Resepsi)
  useEffect(() => {
    const isLocked = Boolean(
      dateScheduleAvailability.lockedFinishTimesMap[selectedFinishTime]
    );

    if (isAkadResepsiSelected) {
      const startH = parseInt(selectedStartTime.split(':')[0], 10) || 5;
      const currentFinishH =
        parseInt(selectedFinishTime.split(':')[0], 10) || 9;
      const isTooEarly = currentFinishH <= startH;

      if (isLocked || isTooEarly) {
        // Cari jam selesai yang tidak terkunci DAN minimal 3 jam setelah jam mulai (atau lebih besar dari jam mulai)
        const idealOptions =
          dateScheduleAvailability.availableFinishOptions.filter(
            (o) => o.finishHour >= Math.min(21, startH + 3)
          );
        const anyLaterOptions =
          dateScheduleAvailability.availableFinishOptions.filter(
            (o) => o.finishHour > startH
          );

        const targetOption = idealOptions[0] || anyLaterOptions[0];
        const nextFinish = targetOption
          ? targetOption.finishTime
          : `${String(Math.min(21, startH + 3)).padStart(2, '0')}:00`;

        if (nextFinish !== selectedFinishTime) {
          setSelectedFinishTime(nextFinish);
        }
      }
    } else {
      if (isLocked) {
        const firstAvailFinish =
          dateScheduleAvailability.availableFinishOptions.find(
            (o) => o.finishHour >= 7
          ) || dateScheduleAvailability.availableFinishOptions[0];
        if (
          firstAvailFinish &&
          firstAvailFinish.finishTime !== selectedFinishTime
        ) {
          setSelectedFinishTime(firstAvailFinish.finishTime);
        }
      }
    }
  }, [
    eventDate,
    isAkadResepsiSelected,
    selectedStartTime,
    selectedFinishTime,
    dateScheduleAvailability.lockedFinishTimesMap,
    dateScheduleAvailability.availableFinishOptions,
  ]);

  // Calculate itemized add-ons and total pricing
  const selectedAddOnsList = useMemo(() => {
    return addOns
      .map((addon) => {
        const qty = addOnQuantities[addon.id] || 0;
        return {
          id: addon.id,
          name: addon.name,
          quantity: qty,
          unitPrice: addon.price,
          subtotal: qty * addon.price,
        };
      })
      .filter((item) => item.quantity > 0);
  }, [addOns, addOnQuantities]);

  const addOnsTotal = useMemo(
    () => selectedAddOnsList.reduce((acc, item) => acc + item.subtotal, 0),
    [selectedAddOnsList]
  );

  const effectivePersonCount = isAkadResepsiSelected
    ? 1
    : Math.max(1, personCount);

  const regularMakeupPackage = useMemo(
    () => getRegularMakeupPackage(packages),
    [packages]
  );

  const isSelectedRegularMakeup = useMemo(
    () => isRegularMakeupPackage(selectedPackage),
    [selectedPackage]
  );

  const isLoyaltyFreeActive = Boolean(
    googleUser &&
      clientLoyaltyStamps.canClaimFreeRegularMakeup &&
      isClaimingLoyaltyFreeMakeup &&
      isSelectedRegularMakeup
  );

  // Gratis 1x Make-Up Reguler (Hanya untuk biaya make-up reguler saja, Transport tetap bayar!)
  const loyaltyFreeMakeupDiscount = isLoyaltyFreeActive
    ? selectedPackage.price
    : 0;

  const basePackageTotal = selectedPackage.price * effectivePersonCount;
  const makeupTotalAfterLoyalty = Math.max(
    0,
    basePackageTotal - loyaltyFreeMakeupDiscount
  );

  const subtotalBeforePromo =
    makeupTotalAfterLoyalty +
    liveTransportBreakdown.totalTransportFee +
    addOnsTotal;

  const availablePromos = useMemo<PromoVoucher[]>(
    () =>
      (studioConfig.promos && studioConfig.promos.length > 0
        ? studioConfig.promos
        : DEFAULT_PROMOS
      ).filter((p) => p.isActive),
    [studioConfig.promos]
  );

  const activeFooterSocials = useMemo(
    () =>
      (studioConfig.socialMediaLinks && studioConfig.socialMediaLinks.length > 0
        ? studioConfig.socialMediaLinks
        : DEFAULT_SOCIAL_MEDIA
      ).filter((s) => s.isActive !== false),
    [studioConfig.socialMediaLinks]
  );

  const appliedPromoObj = useMemo(
    () =>
      appliedPromoCode
        ? availablePromos.find(
            (p) => p.code.toUpperCase() === appliedPromoCode.toUpperCase()
          ) || null
        : null,
    [appliedPromoCode, availablePromos]
  );

  const promoCalculation = useMemo(
    () =>
      calculatePromoDiscount(
        appliedPromoObj,
        makeupTotalAfterLoyalty + addOnsTotal
      ),
    [appliedPromoObj, makeupTotalAfterLoyalty, addOnsTotal]
  );

  const promoDiscountAmount = promoCalculation.isValid
    ? Math.min(
        makeupTotalAfterLoyalty + addOnsTotal,
        promoCalculation.discountAmount
      )
    : 0;

  // Pastikan biaya Transport TETAP DIBAYAR penuh meskipun memakai Gratis Make-Up Reguler 5 Stamp
  const totalAmount =
    Math.max(0, makeupTotalAfterLoyalty + addOnsTotal - promoDiscountAmount) +
    liveTransportBreakdown.totalTransportFee;
  const amountDueNow =
    paymentPlan === 'dp_50' ? Math.round(totalAmount * 0.5) : totalAmount;

  const handleApplyPromoCode = (rawCode?: string) => {
    setPromoError(null);
    setPromoSuccessMsg(null);
    const codeToTry = (rawCode ?? promoCodeInput).trim().toUpperCase();
    if (!codeToTry) {
      setPromoError('Silakan masukkan kode promo terlebih dahulu.');
      return;
    }
    const found = availablePromos.find(
      (p) => p.code.toUpperCase() === codeToTry
    );
    if (!found) {
      setAppliedPromoCode(null);
      setPromoError(
        `Kode promo "${codeToTry}" tidak ditemukan atau sudah tidak aktif.`
      );
      return;
    }
    const check = calculatePromoDiscount(found, subtotalBeforePromo);
    if (!check.isValid) {
      setAppliedPromoCode(null);
      setPromoError(
        check.reason || `Kode promo "${codeToTry}" belum memenuhi syarat.`
      );
      return;
    }
    setPromoCodeInput(found.code);
    setAppliedPromoCode(found.code);
    setPromoSuccessMsg(
      `Kode promo ${found.code} berhasil dipasang! Anda hemat ${formatIDR(
        check.discountAmount
      )}.`
    );
  };

  const handleRemovePromoCode = () => {
    setAppliedPromoCode(null);
    setPromoCodeInput('');
    setPromoError(null);
    setPromoSuccessMsg(null);
  };

  // Open Dedicated Portfolio Dashboard
  const openPortfolioDashboard = useCallback((categoryId: string = 'all') => {
    setIsBookingModalOpen(false);
    setPortfolioDashboardInitialCategory(categoryId);
    setActiveView('portfolio_dashboard');
  }, []);

  // Langsung masuk ke Halaman Daftar Akun setiap klik Pesan / Pesan Sekarang / Pilih & Pesan / Booking (Jika Admin sudah login atau Client sudah login, tidak keluar dari akun)
  const handleGoToDaftarAkun = useCallback(
    (options?: { packageId?: string; lookItem?: PortfolioItem }) => {
      if (options?.packageId) {
        setSelectedPackageId(options.packageId);
      }
      if (options?.lookItem) {
        setReferenceLook(options.lookItem);
        if (
          packages.some(
            (p) => p.id === options.lookItem?.recommendedPackageId
          )
        ) {
          setSelectedPackageId(options.lookItem.recommendedPackageId);
        }
      }
      setIsPricelistModalOpen(false);
      setIsAboutModalOpen(false);
      setLightboxItem(null);

      // Jika Admin sedang login atau Client sudah login, langsung buka form pemesanan tanpa keluar dari akun
      if (isAdminAuthenticated || googleUser) {
        setForceClientAuthPortal(false);
        if (!isAdminAuthenticated) {
          setActiveView('client');
        }
        setIsBookingModalOpen(true);
        return;
      }

      setIsBookingModalOpen(false);
      setBookingClientAuthMode('register');
      setClientAuthInitialTab('ask_account');
      setForceClientAuthPortal(true);
      setClientAuthTriggerCount((prev) => prev + 1);
      setActiveView('admin');
    },
    [packages, isAdminAuthenticated, googleUser]
  );

  const handleProceedToBookingAfterAuth = useCallback(() => {
    setForceClientAuthPortal(false);
    setActiveView('client');
    setIsBookingModalOpen(true);
  }, []);

  // Handlers
  const scrollToBooking = () => {
    handleGoToDaftarAkun();
  };

  const handleSelectLookForBooking = (item: PortfolioItem) => {
    handleGoToDaftarAkun({ lookItem: item });
  };

  const handleAdjustAddOn = (addOnId: string, delta: number, max: number) => {
    setAddOnQuantities((prev) => {
      const current = prev[addOnId] || 0;
      const next = Math.max(0, Math.min(max, current + delta));
      return { ...prev, [addOnId]: next };
    });
  };

  const handleOpenQRISForBooking = (
    booking: BookingRecord,
    initialStage?: 'DP_50' | 'PELUNASAN_100'
  ) => {
    const resolvedStage =
      initialStage ||
      (booking.status === 'Jadwal Terkunci (DP Lunas)' ||
      booking.status === 'Bukti Pelunasan Masuk (Menunggu Klik Lunas)' ||
      booking.paymentPlan === 'full_100'
        ? 'PELUNASAN_100'
        : 'DP_50');
    setQrisModalInitialStage(resolvedStage);
    setQrisModalBooking(booking);
    setIsQRISModalOpen(true);
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!googleUser && !isAdminAuthenticated) {
      setFormError(
        'Silakan daftar atau masuk ke akun Client Anda terlebih dahulu untuk melakukan pemesanan.'
      );
      document
        .getElementById('client-booking-auth-box')
        ?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const effectiveClientName =
      clientName.trim() ||
      googleUser?.displayName ||
      (isAdminAuthenticated ? 'Admin Studio' : '');
    if (!effectiveClientName) {
      setFormError('Mohon lengkapi nama lengkap Anda.');
      return;
    }
    if (!whatsapp.trim() || whatsapp.trim().length < 6) {
      setFormError(
        'Mohon masukkan nomor WhatsApp aktif (minimal 6 digit) untuk konfirmasi.'
      );
      return;
    }
    if (!venueAddressDetail.trim()) {
      setFormError(
        'Wajib mengisi Detail Alamat Lengkap lokasi rias (nama jalan, nomor rumah/blok, RT/RW, gedung/hotel & kamar, atau patokan lokasi).'
      );
      const detailEl = document.getElementById('client-detail-alamat-lokasi');
      detailEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      detailEl?.focus();
      return;
    }
    if (!agreedToTerms) {
      setFormError(
        'Mohon baca dan centang persetujuan Terms & Conditions (Syarat & Ketentuan) sebelum melakukan pembayaran.'
      );
      const tncEl = document.getElementById('client-tnc-before-payment-box');
      tncEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (dateScheduleAvailability.isFullDayHoliday) {
      setFormError(
        `Maaf, tanggal ${eventDate} merupakan Jadwal Libur Studio (${
          dateScheduleAvailability.holidayReason || 'Ditutup oleh Admin'
        }). Silakan pilih tanggal acara lain yang tersedia.`
      );
      return;
    }
    const effectiveScheduleMode: BookingScheduleMode = isAkadResepsiSelected
      ? 'jam_mulai_selesai'
      : 'jam_selesai';

    const finishImpact = getCustomFinishLockImpact(
      selectedFinishTime,
      timeSlots,
      {
        isAkadResepsi: isAkadResepsiSelected,
        customStartTime: selectedStartTime,
        hasExtraTwoHoursBefore,
        personCount: effectivePersonCount,
        familyMakeupQty,
      }
    );

    if (isAkadResepsiSelected) {
      const sHour = parseInt(selectedStartTime.split(':')[0], 10) || 5;
      const fHour = parseInt(selectedFinishTime.split(':')[0], 10) || 9;
      if (sHour >= fHour) {
        setFormError(
          'Jam Selesai Make-Up harus lebih akhir daripada Jam Mulai Make-Up.'
        );
        return;
      }
      const conflictingHours = Object.keys(
        finishImpact.lockedFinishHoursMap
      ).filter((hKey) => dateScheduleAvailability.lockedFinishTimesMap[hKey]);
      if (conflictingHours.length > 0) {
        setFormError(
          `Maaf, rentang waktu Estimasi Mulai jam ${selectedStartTime} – Selesai jam ${selectedFinishTime} WIB bentrok dengan jadwal yang sudah terisi (${conflictingHours.join(
            ', '
          )} WIB). Silakan pilih jam lain.`
        );
        return;
      }
    } else {
      if (dateScheduleAvailability.lockedFinishTimesMap[selectedFinishTime]) {
        setFormError(
          'Maaf, Jam Selesai Make-Up tersebut sudah terisi dan tidak bisa dipesan. Silakan pilih Jam Selesai Make-Up yang masih tersedia.'
        );
        return;
      }
      const conflictingHours = Object.keys(
        finishImpact.lockedFinishHoursMap
      ).filter((hKey) => dateScheduleAvailability.lockedFinishTimesMap[hKey]);
      if (conflictingHours.length > 0) {
        setFormError(
          `Maaf, waktu persiapan & rias (Estimasi Mulai jam ${finishImpact.lockStartTime} – Selesai jam ${finishImpact.lockEndTime} WIB) bersinggungan dengan jadwal yang sudah terisi (${conflictingHours.join(
            ', '
          )} WIB). Silakan pilih Jam Selesai lain.`
        );
        return;
      }
    }

    const finalTimeSlotId =
      finishImpact.finishOption.id ||
      finishImpact.lockedSessionIds[finishImpact.lockedSessionIds.length - 1] ||
      selectedTimeSlotId;

    const finalTimeSlotLabel = isAkadResepsiSelected
      ? `Akad & Resepsi (Estimasi Mulai jam ${finishImpact.lockStartTime} – Selesai jam ${finishImpact.lockEndTime} WIB)`
      : finishImpact.extraPeopleCount > 0
      ? `Selesai ${finishImpact.lockEndTime} WIB (Estimasi Mulai jam ${finishImpact.lockStartTime} – Selesai jam ${finishImpact.lockEndTime} WIB · Total ${finishImpact.totalMakeupHours} Jam Make-Up / +${finishImpact.extraPeopleCount} Orang = +${finishImpact.extraHoursAdded} Jam)`
      : `Selesai ${finishImpact.lockEndTime} WIB (Estimasi Mulai jam ${finishImpact.lockStartTime} – Selesai jam ${finishImpact.lockEndTime} WIB · 2 Jam 30 Menit Sebelumnya)`;

    const randomNum = Math.floor(100 + Math.random() * 900);
    const dateCompact = eventDate.replace(/-/g, '');
    const bookingCode = `ALYA-${dateCompact}-${randomNum}`;

    const paymentMethodLabels: Record<typeof paymentMethod, string> = {
      bca_va: 'BCA Virtual Account — 8801 9920 4481 (a.n. Alya Dara Studio)',
      mandiri_transfer:
        'Bank Mandiri — 127 000 9981 224 (a.n. Alya Dara Studio)',
      qris_studio: `QRIS Resmi ${QRIS_MERCHANT_INFO.merchantName} (NMID: ${QRIS_MERCHANT_INFO.nmid})`,
    };

    const h1Info = calculateHMinusOneInfo(eventDate);
    const remainingH1 = Math.max(0, totalAmount - amountDueNow);
    const normalizedWa = normalizeWaPhone(whatsapp.trim());

    const packageDisplayName =
      effectivePersonCount > 1
        ? `${selectedPackage.name} (${effectivePersonCount} Orang)`
        : selectedPackage.name;

    const fullVenueAddress =
      venueAddress.trim() &&
      !venueAddressDetail
        .trim()
        .toLowerCase()
        .includes(venueAddress.trim().toLowerCase())
        ? `${venueAddressDetail.trim()} (Titik Maps: ${venueAddress.trim()})`
        : venueAddressDetail.trim();

    const fallbackMsg = [
      `Halo Kak *${clientName.trim()}*, terima kasih telah melakukan reservasi di *${studioConfig.brandName}*.`,
      ``,
      `*DETAIL PESANAN MAKE-UP*`,
      `• Kode Booking: *${bookingCode}*`,
      `• Layanan: ${packageDisplayName}`,
      `• Tanggal Acara: ${eventDate}`,
      `• Jadwal Make-Up: ${finalTimeSlotLabel}`,
      `• Rentang Waktu Make-Up: Estimasi Mulai jam ${finishImpact.lockStartTime} – Selesai jam ${finishImpact.lockEndTime} WIB (${finishImpact.lockDurationLabel})`,
      `• Detail Alamat Lokasi Rias: ${fullVenueAddress}`,
      `• Transport: ${liveTransportBreakdown.modeLabel} (${formatIDR(
        liveTransportBreakdown.totalTransportFee
      )})`,
      ``,
      `*RINCIAN PEMBAYARAN*`,
      isLoyaltyFreeActive
        ? `• Klaim 5 Stamp Loyalitas: *GRATIS 1x Make-Up Reguler (-${formatIDR(
            loyaltyFreeMakeupDiscount
          )} · Biaya Make-Up Rp 0)*\n• Ketentuan Stamp: *Hanya Gratis Biaya Make-Up Saja, Biaya Transport Tetap Bayar (${formatIDR(
            liveTransportBreakdown.totalTransportFee
          )})*`
        : null,
      promoDiscountAmount > 0 && appliedPromoObj
        ? `• Subtotal Sebelum Promo: ${formatIDR(subtotalBeforePromo)}\n• Kode Promo (${appliedPromoObj.code}): -${formatIDR(promoDiscountAmount)}`
        : null,
      `• Total Biaya: *${formatIDR(totalAmount)}*`,
      `• Dibayar Sekarang (${
        paymentPlan === 'dp_50' ? 'DP 50%' : 'Lunas 100%'
      }): *${formatIDR(amountDueNow)}*`,
      `• Sisa Pelunasan H-1: *${formatIDR(remainingH1)}*`,
      remainingH1 > 0
        ? `\n*JADWAL PELUNASAN H-1*\n• Jatuh Tempo H-1: *${h1Info.deadlineLabel}*\n• Pengingat otomatis dikirim H-1 pukul 09:00 WIB.`
        : `\nStatus Pembayaran: *Lunas 100%* (Tidak ada sisa tagihan H-1).`,
    ]
      .filter(Boolean)
      .join('\n');

    const nextEarnedStampTotal = isLoyaltyFreeActive
      ? clientLoyaltyStamps.totalStampsEarned
      : clientLoyaltyStamps.totalStampsEarned + 1;
    const autoStampNumberInCycle = isLoyaltyFreeActive
      ? LOYALTY_STAMPS_REQUIRED
      : ((nextEarnedStampTotal - 1) % LOYALTY_STAMPS_REQUIRED) + 1;
    const autoStampCycleNumber = Math.max(
      1,
      Math.ceil(nextEarnedStampTotal / LOYALTY_STAMPS_REQUIRED)
    );
    const nowIsoStr = new Date().toISOString();

    const newRecord: BookingRecord = {
      id: `bk-${Date.now()}`,
      ownerId: googleUser?.uid || (isAdminAuthenticated ? 'admin' : 'guest'),
      clientUsername:
        googleUser?.username || (isAdminAuthenticated ? 'admin' : undefined),
      bookingCode,
      createdAt: nowIsoStr.slice(0, 10),
      clientName: effectiveClientName,
      whatsapp: whatsapp.trim(),
      email: googleUser?.email || email.trim() || 'client@gmail.com',
      eventDate,
      timeSlotId: finalTimeSlotId,
      timeSlotLabel: finalTimeSlotLabel,
      scheduleMode: effectiveScheduleMode,
      targetFinishTime: finishImpact.lockEndTime,
      makeupStartTime: finishImpact.lockStartTime,
      prepLockTime: finishImpact.lockStartTime,
      personCount: effectivePersonCount,
      extraTwoHoursLocked: hasExtraTwoHoursBefore,
      lockedAdjacentSessionIds: finishImpact.lockedSessionIds,
      lockedFinishHours: Object.keys(finishImpact.lockedFinishHoursMap),
      packageId: selectedPackage.id,
      packageName: packageDisplayName,
      basePrice: basePackageTotal,
      locationZoneId: selectedLocationZone.id,
      locationZoneName: selectedLocationZone.name,
      transportFee: liveTransportBreakdown.totalTransportFee,
      transportBreakdown: liveTransportBreakdown,
      venueAddress: fullVenueAddress,
      selectedAddOns: selectedAddOnsList,
      totalAmount,
      paymentPlan,
      amountDueNow,
      paymentMethod,
      isOrderCompletedAuto: true,
      orderCompletedAt: nowIsoStr,
      autoStampAwarded: !isLoyaltyFreeActive,
      autoStampNumber: autoStampNumberInCycle,
      autoStampCycle: autoStampCycleNumber,
      autoStampAwardedAt: nowIsoStr,
      ...(isLoyaltyFreeActive
        ? {
            isLoyaltyFreeRewardClaimed: true,
            loyaltyFreeDiscountAmount: loyaltyFreeMakeupDiscount,
          }
        : {}),
      ...(promoDiscountAmount > 0 && appliedPromoObj
        ? {
            promoCode: appliedPromoObj.code,
            promoTitle: appliedPromoObj.title,
            promoDiscountAmount,
            subtotalBeforePromo,
          }
        : {}),
      referenceLookId: referenceLook?.id,
      referenceLookTitle: referenceLook?.title,
      skinProfileSummary,
      specialNotes: specialNotes.trim() || '',
      status:
        paymentPlan === 'full_100' && clientDraftProofPhoto
          ? 'Bukti Pelunasan Masuk (Menunggu Klik Lunas)'
          : 'Menunggu Konfirmasi DP',
      dpPaidAmount:
        paymentPlan === 'dp_50' ? amountDueNow : Math.round(totalAmount * 0.5),
      ...(clientDraftProofPhoto
        ? {
            paymentProofImageUrl: clientDraftProofPhoto,
            paymentProofFileName:
              clientDraftProofFileName || 'bukti-pembayaran-klien.jpg',
            paymentProofUploadedAt: new Date().toISOString(),
            paymentProofType:
              paymentPlan === 'full_100' ? 'PELUNASAN_100' : 'DP_50',
            ...(paymentPlan === 'dp_50'
              ? {
                  dpProofImageUrl: clientDraftProofPhoto,
                  dpProofFileName:
                    clientDraftProofFileName || 'bukti-dp-klien.jpg',
                }
              : {
                  pelunasanPaidAmount: totalAmount,
                  pelunasanProofImageUrl: clientDraftProofPhoto,
                  pelunasanProofFileName:
                    clientDraftProofFileName || 'bukti-lunas-klien.jpg',
                  pelunasanUploadedAt: new Date().toISOString(),
                }),
          }
        : {}),
      whatsappNotification: {
        messageId: `WA-${Date.now()}`,
        recipientPhone: normalizedWa,
        sentAt: new Date().toISOString(),
        status: 'TERKIRIM_OTOMATIS',
        hMinusOneDate: h1Info.hMinusOneDate,
        hMinusOneDeadlineLabel: h1Info.deadlineLabel,
        scheduledSendTime: `${h1Info.hMinusOneDate} Pukul 09:00 WIB`,
        remainingBalanceH1: remainingH1,
        h1ReminderStatus:
          remainingH1 > 0 ? 'TERJADWAL_OTOMATIS' : 'LUNAS_TIDAK_PERLU',
        messagePreview: fallbackMsg,
        waMeUrl: `https://wa.me/${normalizedWa}?text=${encodeURIComponent(
          fallbackMsg
        )}`,
      },
    };

    // Simpan ke Firestore /reservations/{id} jika sesi Firebase Auth aktif
    if (auth.currentUser) {
      try {
        await setDoc(doc(db, 'reservations', newRecord.id), {
          ownerId: auth.currentUser.uid,
          bookingCode: newRecord.bookingCode,
          clientName: newRecord.clientName.slice(0, 120),
          clientEmail: (
            googleUser?.email ||
            email.trim() ||
            'client@google.com'
          ).slice(0, 200),
          whatsapp: newRecord.whatsapp.slice(0, 40),
          eventDate: newRecord.eventDate,
          timeSlotLabel: newRecord.timeSlotLabel.slice(0, 240),
          prepLockTime: (newRecord.prepLockTime || '06:30').slice(0, 16),
          targetFinishTime: (newRecord.targetFinishTime || '09:00').slice(0, 16),
          personCount: newRecord.personCount,
          packageName: newRecord.packageName.slice(0, 160),
          venueAddress: newRecord.venueAddress.slice(0, 300),
          totalAmount: newRecord.totalAmount,
          amountDueNow: newRecord.amountDueNow,
          paymentPlan: newRecord.paymentPlan,
          status: 'Menunggu Konfirmasi DP',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        try {
          handleFirestoreError(
            err,
            OperationType.CREATE,
            `reservations/${newRecord.id}`
          );
        } catch {
          // Logged via handleFirestoreError; continue local booking flow
        }
      }
    }

    const nextSlotsForDate = Array.from(
      new Set([...(bookedSlots[eventDate] || []), ...finishImpact.lockedSessionIds])
    );
    const updatedSlotsMap = {
      ...bookedSlots,
      [eventDate]: nextSlotsForDate,
    };

    setBookings((prev) => [newRecord, ...prev]);
    setBookedSlots(updatedSlotsMap);
    syncBookingToServer(newRecord, updatedSlotsMap);

    setActiveBookingId(newRecord.id);
    setIsBookingModalOpen(false);
    setQrisModalBooking(newRecord);
    setIsQRISModalOpen(true);

    // Trigger backend WhatsApp API dispatch asynchronously
    dispatchBookingWhatsAppApi(newRecord);

    // Clear personal inputs
    setClientName('');
    setWhatsapp('');
    setVenueAddress('');
    setVenueAddressDetail('');
    setSpecialNotes('');
    setAgreedToTerms(false);
    setClientDraftProofPhoto(null);
    setClientDraftProofFileName(null);
    setIsClaimingLoyaltyFreeMakeup(false);
  };

  const dispatchBookingWhatsAppApi = async (record: BookingRecord) => {
    try {
      const res = await fetch('/api/whatsapp/send-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking: record,
          studioName: studioConfig.brandName,
          qrisMerchantName: QRIS_MERCHANT_INFO.merchantName,
          qrisNmid: QRIS_MERCHANT_INFO.nmid,
        }),
      });
      const data = await res.json();
      if (data?.ok && data?.dispatch) {
        setBookings((prev) =>
          prev.map((b) =>
            b.id === record.id
              ? {
                  ...b,
                  whatsappNotification: {
                    messageId: data.dispatch.id || `WA-${Date.now()}`,
                    recipientPhone: data.dispatch.recipientPhone,
                    sentAt: data.dispatch.sentAt,
                    status: data.dispatch.status,
                    hMinusOneDate: data.dispatch.hMinusOneDate,
                    hMinusOneDeadlineLabel:
                      data.dispatch.hMinusOneDeadlineLabel,
                    scheduledSendTime:
                      data.h1Schedule?.scheduledSendTime ||
                      `${data.dispatch.hMinusOneDate} Pukul 09:00 WIB`,
                    remainingBalanceH1: data.dispatch.remainingBalanceH1,
                    h1ReminderStatus:
                      data.h1Schedule?.status || 'TERJADWAL_OTOMATIS',
                    messagePreview: data.dispatch.messagePreview,
                    waMeUrl: data.dispatch.waMeUrl,
                    h1ReminderWaMeUrl: data.h1Schedule?.waMeUrl,
                  },
                }
              : b
          )
        );
      }
    } catch {
      // Fallback already populated
    }
  };

  const handleSendH1ReminderApi = async (record: BookingRecord) => {
    try {
      const res = await fetch('/api/whatsapp/send-h1-reminder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking: record,
          studioName: studioConfig.brandName,
          qrisMerchantName: QRIS_MERCHANT_INFO.merchantName,
          qrisNmid: QRIS_MERCHANT_INFO.nmid,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        setBookings((prev) =>
          prev.map((b) =>
            b.id === record.id && b.whatsappNotification
              ? {
                  ...b,
                  whatsappNotification: {
                    ...b.whatsappNotification,
                    h1ReminderStatus: 'SUDAH_DIKIRIM',
                    h1LastSentAt: new Date().toISOString(),
                  },
                }
              : b
          )
        );
      }
    } catch {
      // Ignore network error
    }
  };

  const syncReservationStatusToFirestore = async (
    bookingId: string,
    nextStatus: BookingStatus,
    amountDueNowVal?: number
  ) => {
    if (!auth.currentUser) return;
    try {
      await updateDoc(doc(db, 'reservations', bookingId), {
        status: nextStatus,
        ...(typeof amountDueNowVal === 'number'
          ? { amountDueNow: amountDueNowVal }
          : {}),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      try {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `reservations/${bookingId}`
        );
      } catch {
        // Logged via handleFirestoreError; ignore if reservation only exists in local/server store
      }
    }
  };

  const triggerPaymentStatusTransition = (
    id: string,
    targetStatusHint: BookingStatus,
    loadingLabel: string,
    applyStateChange: () => BookingStatus
  ) => {
    setConfirmingPaymentById((prev) => ({
      ...prev,
      [id]: {
        targetStatus: targetStatusHint,
        actionLabel: loadingLabel,
      },
    }));

    setTimeout(() => {
      const resolvedStatus = applyStateChange();
      setConfirmingPaymentById((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setRecentlyConfirmedById((prev) => ({
        ...prev,
        [id]: {
          status: resolvedStatus,
          confirmedAt: new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      }));
      setTimeout(() => {
        setRecentlyConfirmedById((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }, 4200);
    }, 650);
  };

  const handleConfirmPayment = (
    id: string,
    rrnCode?: string,
    submission?: PaymentProofSubmission
  ) => {
    const isPelunasan = submission
      ? submission.paymentType === 'PELUNASAN_100'
      : false;
    const isSavedByAdmin = Boolean(
      submission?.savedDirectlyByAdmin || !submission
    );

    const targetStatusHint: BookingStatus = isSavedByAdmin
      ? isPelunasan
        ? 'Lunas 100%'
        : 'Jadwal Terkunci (DP Lunas)'
      : 'Bukti Pelunasan Masuk (Menunggu Klik Lunas)';

    const loadingText = isSavedByAdmin
      ? isPelunasan
        ? 'Mengonfirmasi Bukti & Mengubah ke Lunas 100%...'
        : 'Mengonfirmasi Bukti & Mengunci DP 50%...'
      : 'Mengirim & Memverifikasi Bukti Transfer...';

    triggerPaymentStatusTransition(id, targetStatusHint, loadingText, () => {
      let finalResolvedStatus: BookingStatus = 'Jadwal Terkunci (DP Lunas)';

      setBookings((prev) =>
        prev.map((b) => {
          if (b.id !== id) return b;

          const nextStatus: BookingStatus = isSavedByAdmin
            ? isPelunasan
              ? 'Lunas 100%'
              : 'Jadwal Terkunci (DP Lunas)'
            : isPelunasan && b.status !== 'Lunas 100%'
            ? 'Bukti Pelunasan Masuk (Menunggu Klik Lunas)'
            : b.status;

          finalResolvedStatus = nextStatus;

          const dpNominal =
            b.dpPaidAmount || Math.round(b.totalAmount * 0.5);
          const sisaPelunasan = Math.max(0, b.totalAmount - dpNominal);
          const nextAmountDue =
            nextStatus === 'Lunas 100%' ? b.totalAmount : b.amountDueNow;

          void syncReservationStatusToFirestore(id, nextStatus, nextAmountDue);

          const updatedRecord: BookingRecord = {
            ...b,
            status: nextStatus,
            amountDueNow: nextAmountDue,
            qrisRrn: rrnCode || b.qrisRrn,
            paymentProofImageUrl:
              submission?.proofImageUrl || b.paymentProofImageUrl,
            paymentProofFileName:
              submission?.proofFileName || b.paymentProofFileName,
            paymentProofUploadedAt: submission
              ? new Date().toISOString()
              : b.paymentProofUploadedAt,
            paymentProofType: submission?.paymentType || b.paymentProofType,
            dpPaidAmount: !isPelunasan
              ? submission?.paidAmount || dpNominal
              : b.dpPaidAmount || dpNominal,
            dpProofImageUrl: !isPelunasan
              ? submission?.proofImageUrl || b.dpProofImageUrl
              : b.dpProofImageUrl,
            dpProofFileName: !isPelunasan
              ? submission?.proofFileName || b.dpProofFileName
              : b.dpProofFileName,
            pelunasanPaidAmount: isPelunasan
              ? submission?.paidAmount || sisaPelunasan
              : b.pelunasanPaidAmount,
            pelunasanProofImageUrl: isPelunasan
              ? submission?.proofImageUrl || b.pelunasanProofImageUrl
              : b.pelunasanProofImageUrl,
            pelunasanProofFileName: isPelunasan
              ? submission?.proofFileName || b.pelunasanProofFileName
              : b.pelunasanProofFileName,
            pelunasanUploadedAt: isPelunasan
              ? new Date().toISOString()
              : b.pelunasanUploadedAt,
            paymentRejectionStatus: null,
            paymentRejectionNote: undefined,
            paymentRejectedAt: undefined,
            adminConfirmWaUrl: submission?.adminWaUrl || b.adminConfirmWaUrl,
          };
          syncBookingToServer(updatedRecord);
          return updatedRecord;
        })
      );

      if (qrisModalBooking && qrisModalBooking.id === id) {
        setQrisModalBooking((prev) => {
          if (!prev) return null;

          const nextStatus: BookingStatus = isSavedByAdmin
            ? isPelunasan
              ? 'Lunas 100%'
              : 'Jadwal Terkunci (DP Lunas)'
            : isPelunasan && prev.status !== 'Lunas 100%'
            ? 'Bukti Pelunasan Masuk (Menunggu Klik Lunas)'
            : prev.status;

          const dpNominal =
            prev.dpPaidAmount || Math.round(prev.totalAmount * 0.5);
          const sisaPelunasan = Math.max(0, prev.totalAmount - dpNominal);

          return {
            ...prev,
            status: nextStatus,
            amountDueNow:
              nextStatus === 'Lunas 100%'
                ? prev.totalAmount
                : prev.amountDueNow,
            qrisRrn: rrnCode || prev.qrisRrn,
            paymentProofImageUrl:
              submission?.proofImageUrl || prev.paymentProofImageUrl,
            paymentProofFileName:
              submission?.proofFileName || prev.paymentProofFileName,
            paymentProofUploadedAt: submission
              ? new Date().toISOString()
              : prev.paymentProofUploadedAt,
            paymentProofType: submission?.paymentType || prev.paymentProofType,
            dpPaidAmount: !isPelunasan
              ? submission?.paidAmount || dpNominal
              : prev.dpPaidAmount || dpNominal,
            dpProofImageUrl: !isPelunasan
              ? submission?.proofImageUrl || prev.dpProofImageUrl
              : prev.dpProofImageUrl,
            dpProofFileName: !isPelunasan
              ? submission?.proofFileName || prev.dpProofFileName
              : prev.dpProofFileName,
            pelunasanPaidAmount: isPelunasan
              ? submission?.paidAmount || sisaPelunasan
              : prev.pelunasanPaidAmount,
            pelunasanProofImageUrl: isPelunasan
              ? submission?.proofImageUrl || prev.pelunasanProofImageUrl
              : prev.pelunasanProofImageUrl,
            pelunasanProofFileName: isPelunasan
              ? submission?.proofFileName || prev.pelunasanProofFileName
              : prev.pelunasanProofFileName,
            pelunasanUploadedAt: isPelunasan
              ? new Date().toISOString()
              : prev.pelunasanUploadedAt,
            paymentRejectionStatus: null,
            paymentRejectionNote: undefined,
            paymentRejectedAt: undefined,
            adminConfirmWaUrl: submission?.adminWaUrl || prev.adminConfirmWaUrl,
          };
        });
      }

      return finalResolvedStatus;
    });
  };

  const handleMarkFullPaid = (id: string) => {
    triggerPaymentStatusTransition(
      id,
      'Lunas 100%',
      'Mengonfirmasi Pelunasan 100%...',
      () => {
        setBookings((prev) =>
          prev.map((b) => {
            if (b.id !== id) return b;
            void syncReservationStatusToFirestore(
              id,
              'Lunas 100%',
              b.totalAmount
            );
            const updatedRecord: BookingRecord = {
              ...b,
              status: 'Lunas 100%',
              amountDueNow: b.totalAmount,
              paymentRejectionStatus: null,
              paymentRejectionNote: undefined,
              paymentRejectedAt: undefined,
              whatsappNotification: b.whatsappNotification
                ? {
                    ...b.whatsappNotification,
                    remainingBalanceH1: 0,
                    h1ReminderStatus: 'LUNAS_TIDAK_PERLU',
                  }
                : undefined,
            };
            syncBookingToServer(updatedRecord);
            return updatedRecord;
          })
        );
        return 'Lunas 100%';
      }
    );
  };

  const handleUpdateBookingStatus = (id: string, nextStatus: BookingStatus) => {
    triggerPaymentStatusTransition(
      id,
      nextStatus,
      `Memperbarui Status ke ${nextStatus}...`,
      () => {
        setBookings((prev) =>
          prev.map((b) => {
            if (b.id !== id) return b;
            void syncReservationStatusToFirestore(id, nextStatus);
            const updatedRecord: BookingRecord = { ...b, status: nextStatus };
            syncBookingToServer(updatedRecord);
            return updatedRecord;
          })
        );
        return nextStatus;
      }
    );
  };

  const handleRejectPaymentProof = (
    id: string,
    stage: 'DP_50' | 'PELUNASAN_100' | 'FULL_100',
    reason?: string
  ) => {
    const target = bookings.find((b) => b.id === id);
    if (!target) return;

    const nextStatus: BookingStatus =
      stage === 'PELUNASAN_100'
        ? 'Jadwal Terkunci (DP Lunas)'
        : 'Menunggu Konfirmasi DP';

    const rejectionCode: BookingRecord['paymentRejectionStatus'] =
      stage === 'DP_50'
        ? 'DP_DITOLAK'
        : stage === 'FULL_100'
        ? 'FULL_DITOLAK'
        : 'PELUNASAN_DITOLAK';

    const defaultNote =
      stage === 'DP_50'
        ? 'Bukti transfer DP 50% ditolak oleh Admin karena dana belum tercatat masuk di rekening studio. Silakan periksa mutasi dan unggah ulang bukti transfer DP yang valid.'
        : stage === 'FULL_100'
        ? 'Bukti pembayaran Lunas 100% (Tanpa DP) ditolak oleh Admin karena dana belum tercatat masuk di rekening studio. Silakan unggah ulang bukti pembayaran yang valid.'
        : 'Bukti transfer Pelunasan ditolak oleh Admin karena dana pelunasan belum tercatat masuk di rekening studio. Status tetap DP Lunas; silakan unggah ulang bukti pelunasan yang valid.';

    triggerPaymentStatusTransition(
      id,
      nextStatus,
      stage === 'DP_50'
        ? 'Menolak Bukti DP (Uang Belum Masuk)...'
        : 'Menolak Bukti Pelunasan (Uang Belum Masuk)...',
      () => {
        setBookings((prev) =>
          prev.map((b) => {
            if (b.id !== id) return b;
            void syncReservationStatusToFirestore(id, nextStatus);
            const updatedRecord: BookingRecord = {
              ...b,
              status: nextStatus,
              paymentRejectionStatus: rejectionCode,
              paymentRejectionNote: reason || defaultNote,
              paymentRejectedAt: new Date().toISOString(),
              rejectedProofImageUrl:
                stage === 'PELUNASAN_100'
                  ? b.pelunasanProofImageUrl || b.paymentProofImageUrl
                  : b.dpProofImageUrl || b.paymentProofImageUrl,
              rejectedProofFileName:
                stage === 'PELUNASAN_100'
                  ? b.pelunasanProofFileName || b.paymentProofFileName
                  : b.dpProofFileName || b.paymentProofFileName,
              ...(stage === 'PELUNASAN_100'
                ? {
                    pelunasanProofImageUrl: undefined,
                    pelunasanProofFileName: undefined,
                  }
                : {}),
            };
            syncBookingToServer(updatedRecord);
            return updatedRecord;
          })
        );
        return nextStatus;
      }
    );
  };

  const handleRescheduleBooking = (
    bookingId: string,
    nextDate: string,
    nextTimeSlotId: string
  ) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;
    // Batas maksimal reschedule oleh Admin hanya 1 kali
    if ((target.adminRescheduleCount || 0) >= 1) {
      return;
    }

    const slotObj =
      timeSlots.find((s) => s.id === nextTimeSlotId) ||
      TIME_SLOTS.find((s) => s.id === nextTimeSlotId);
    const finishOpt = FINISH_TIME_OPTIONS.find((o) => o.id === nextTimeSlotId);

    const resolvedStart =
      slotObj?.startTime ||
      finishOpt?.startTime ||
      target.makeupStartTime ||
      target.prepLockTime ||
      '04:30';
    const resolvedEnd =
      slotObj?.endTime ||
      finishOpt?.finishTime ||
      target.targetFinishTime ||
      '09:00';

    const nextSlotLabel = slotObj
      ? `${slotObj.label} (Mulai jam ${resolvedStart} – Selesai jam ${resolvedEnd} WIB)`
      : `Selesai ${resolvedEnd} WIB (Mulai jam ${resolvedStart} – Selesai jam ${resolvedEnd} WIB)`;

    const nextH1Info = calculateHMinusOneInfo(nextDate);

    setBookedSlots((prev) => {
      const oldList = (prev[target.eventDate] || []).filter(
        (s) => s !== target.timeSlotId
      );
      const nextState = {
        ...prev,
        [target.eventDate]: oldList,
      };
      const newDateList = nextState[nextDate] || [];
      if (!newDateList.includes(nextTimeSlotId)) {
        nextState[nextDate] = [...newDateList, nextTimeSlotId];
      }
      return nextState;
    });

    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId) return b;
        const updatedRecord: BookingRecord = {
          ...b,
          eventDate: nextDate,
          timeSlotId: nextTimeSlotId,
          timeSlotLabel: nextSlotLabel,
          makeupStartTime: resolvedStart,
          prepLockTime: resolvedStart,
          targetFinishTime: resolvedEnd,
          adminRescheduleCount: (b.adminRescheduleCount || 0) + 1,
          adminRescheduledAt: new Date().toISOString(),
          whatsappNotification: b.whatsappNotification
            ? {
                ...b.whatsappNotification,
                hMinusOneDate: nextH1Info.hMinusOneDate,
                hMinusOneDeadlineLabel: nextH1Info.deadlineLabel,
                scheduledSendTime: nextH1Info.scheduledSendTime,
              }
            : undefined,
        };
        syncBookingToServer(updatedRecord);
        return updatedRecord;
      })
    );
  };

  const handleDeleteBooking = (id: string) => {
    const target = bookings.find((b) => b.id === id);
    const remaining = bookings.filter((b) => b.id !== id);
    let nextSlotsMap = bookedSlots;
    if (target) {
      const slotsToRemove =
        target.scheduleMode === 'jam_selesai' &&
        target.lockedAdjacentSessionIds?.length
          ? target.lockedAdjacentSessionIds
          : [target.timeSlotId];

      // Pastikan tidak membuka slot yang masih dipakai oleh booking lain di tanggal yang sama
      const stillUsedOnDate = new Set<string>();
      remaining
        .filter((b) => b.eventDate === target.eventDate)
        .forEach((b) => {
          if (
            b.scheduleMode === 'jam_selesai' &&
            b.lockedAdjacentSessionIds?.length
          ) {
            b.lockedAdjacentSessionIds.forEach((sid) =>
              stillUsedOnDate.add(sid)
            );
          } else {
            stillUsedOnDate.add(b.timeSlotId);
          }
        });

      const list = bookedSlots[target.eventDate] || [];
      nextSlotsMap = {
        ...bookedSlots,
        [target.eventDate]: list.filter(
          (s) => !slotsToRemove.includes(s) || stillUsedOnDate.has(s)
        ),
      };
      setBookedSlots(nextSlotsMap);
    }
    setBookings(remaining);
    fetch(`/api/bookings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookedSlots: nextSlotsMap }),
    }).catch(() => {
      // ignore
    });
    if (activeBookingId === id) {
      setActiveBookingId(remaining[0]?.id || null);
    }
  };

  const handleSaveReview = async (reviewData: Partial<ClientReview>) => {
    const existingIndex = reviews.findIndex(
      (r) => (reviewData.id && r.id === reviewData.id) || (reviewData.bookingId && r.bookingId === reviewData.bookingId)
    );
    let nextReviews: ClientReview[];
    const nowIso = new Date().toISOString();

    const resolvedId =
      existingIndex >= 0
        ? reviews[existingIndex].id
        : reviewData.id || `rev-${Date.now()}`;
    const existingReview = existingIndex >= 0 ? reviews[existingIndex] : null;
    const savedComment = (
      reviewData.comment ??
      existingReview?.comment ??
      ''
    ).trim();
    const savedPackageName = (
      reviewData.packageName ??
      existingReview?.packageName ??
      'Make-Up Look'
    ).slice(0, 160);
    const savedCategory = (
      reviewData.category ??
      existingReview?.category ??
      'Make-Up Look'
    ).slice(0, 80);
    const savedEventDate = (
      reviewData.eventDate ??
      existingReview?.eventDate ??
      nowIso.slice(0, 10)
    ).slice(0, 10);
    const savedRating = Number(reviewData.rating ?? existingReview?.rating ?? 5);
    const savedMakeupPhoto =
      reviewData.clientMakeupPhotoUrl ?? existingReview?.clientMakeupPhotoUrl;

    if (existingIndex >= 0) {
      nextReviews = reviews.map((r, idx) =>
        idx === existingIndex
          ? ({ ...r, ...reviewData, updatedAt: nowIso, status: 'active' } as ClientReview)
          : r
      );
    } else {
      const newRev: ClientReview = {
        id: resolvedId,
        bookingId: reviewData.bookingId || '',
        bookingCode: reviewData.bookingCode || '',
        clientUid: auth.currentUser?.uid,
        clientName: reviewData.clientName || googleUser?.displayName || 'Klien Terverifikasi',
        clientEmail: reviewData.clientEmail || googleUser?.email || undefined,
        clientPhotoUrl: googleUser?.photoURL || undefined,
        rating: savedRating,
        comment: savedComment,
        packageName: savedPackageName,
        category: savedCategory,
        eventDate: savedEventDate,
        clientMakeupPhotoUrl: savedMakeupPhoto,
        createdAt: nowIso,
        updatedAt: nowIso,
        status: 'active',
      };
      nextReviews = [newRev, ...reviews];
    }

    setReviews(nextReviews);
    try {
      localStorage.setItem(STORAGE_KEY_REVIEWS, JSON.stringify(nextReviews));
      await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextReviews),
      });
    } catch {
      // offline fallback
    }

    if (auth.currentUser && auth.currentUser.emailVerified && resolvedId) {
      const reviewRef = doc(db, 'reviews', resolvedId);
      const createPayload = {
        bookingId: (reviewData.bookingId || existingReview?.bookingId || resolvedId).slice(0, 128),
        ...(reviewData.bookingCode || existingReview?.bookingCode
          ? { bookingCode: (reviewData.bookingCode || existingReview?.bookingCode || '').slice(0, 64) }
          : {}),
        clientUid: auth.currentUser.uid,
        clientName: (
          reviewData.clientName ||
          existingReview?.clientName ||
          auth.currentUser.displayName ||
          'Klien Terverifikasi'
        ).slice(0, 120),
        ...(auth.currentUser.email
          ? { clientEmail: auth.currentUser.email.slice(0, 200) }
          : {}),
        ...(auth.currentUser.photoURL
          ? { clientPhotoUrl: auth.currentUser.photoURL.slice(0, 1000) }
          : {}),
        packageName: savedPackageName,
        category: savedCategory,
        rating: Math.min(5, Math.max(1, savedRating)),
        comment: (savedComment || 'Ulasan klien').slice(0, 2000),
        ...(savedMakeupPhoto && savedMakeupPhoto.length <= 800000
          ? { clientMakeupPhotoUrl: savedMakeupPhoto }
          : {}),
        eventDate: /^\d{4}-\d{2}-\d{2}$/.test(savedEventDate)
          ? savedEventDate
          : nowIso.slice(0, 10),
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        if (existingIndex >= 0) {
          await updateDoc(reviewRef, {
            rating: createPayload.rating,
            comment: createPayload.comment,
            ...(createPayload.clientMakeupPhotoUrl
              ? { clientMakeupPhotoUrl: createPayload.clientMakeupPhotoUrl }
              : {}),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(reviewRef, createPayload);
        }
      } catch (err) {
        if (
          existingIndex >= 0 &&
          err instanceof Error &&
          err.message.toLowerCase().includes('no document to update')
        ) {
          try {
            await setDoc(reviewRef, createPayload);
          } catch (createErr) {
            try {
              handleFirestoreError(createErr, OperationType.CREATE, `reviews/${resolvedId}`);
            } catch {
              // Logged via handleFirestoreError
            }
          }
        } else {
          try {
            handleFirestoreError(
              err,
              existingIndex >= 0 ? OperationType.UPDATE : OperationType.CREATE,
              `reviews/${resolvedId}`
            );
          } catch {
            // Logged via handleFirestoreError
          }
        }
      }
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    const nextReviews = reviews.filter((r) => r.id !== reviewId);
    setReviews(nextReviews);
    try {
      localStorage.setItem(STORAGE_KEY_REVIEWS, JSON.stringify(nextReviews));
      await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextReviews),
      });
    } catch {
      // offline fallback
    }

    if (auth.currentUser && auth.currentUser.emailVerified) {
      try {
        await deleteDoc(doc(db, 'reviews', reviewId));
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.DELETE, `reviews/${reviewId}`);
        } catch {
          // Logged via handleFirestoreError
        }
      }
    }
  };

  const topNavScrollRef = useRef<HTMLDivElement | null>(null);
  const topDashboardBookingsScrollRef = useRef<HTMLDivElement | null>(null);
  const priceCatScrollRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const dragScrollLeftRef = useRef<number>(0);

  const handleHorizontalBarScroll = (
    ref: React.RefObject<HTMLDivElement | null>,
    delta: number
  ) => {
    ref.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleDragMouseDown = (
    e: React.MouseEvent<HTMLDivElement>,
    ref: React.RefObject<HTMLDivElement | null>
  ) => {
    if (!ref.current) return;
    isDraggingRef.current = true;
    dragStartXRef.current = e.pageX - ref.current.offsetLeft;
    dragScrollLeftRef.current = ref.current.scrollLeft;
  };

  const handleDragMouseMove = (
    e: React.MouseEvent<HTMLDivElement>,
    ref: React.RefObject<HTMLDivElement | null>
  ) => {
    if (!isDraggingRef.current || !ref.current) return;
    e.preventDefault();
    const x = e.pageX - ref.current.offsetLeft;
    const walk = (x - dragStartXRef.current) * 1.5;
    ref.current.scrollLeft = dragScrollLeftRef.current - walk;
  };

  const handleDragMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  return (
    <div
      id="top"
      className="h-screen overflow-hidden flex flex-col bg-[#F7F6F2] text-[#141413]"
    >
      {/* =====================================================================
          NON-SCROLLING TOP MENU BAR (Alya Dara Make-Up di tengah, di sampingnya hanya Beranda & Login)
         ===================================================================== */}
      <header className="shrink-0 z-50 h-16 bg-[#F7F6F2] border-b border-[#141413]/10 px-3 sm:px-6">
        <div className="max-w-[1160px] mx-auto h-full grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          {/* Menu Drop Down di Sebelah Kiri Atas: Home, Price List, Portofolio, About */}
          <div className="flex items-center justify-start">
            <div ref={topLeftMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsTopLeftMenuOpen((prev) => !prev)}
                aria-expanded={isTopLeftMenuOpen}
                aria-haspopup="menu"
                className="px-3 py-2 sm:px-3.5 sm:py-2 rounded-xl bg-[#141413] text-[#F7F6F2] hover:bg-[#2A2A28] text-xs font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer shadow-2xs"
              >
                <span className="flex flex-col gap-0.5 w-3.5 shrink-0" aria-hidden="true">
                  <span className="w-3.5 h-0.5 bg-[#F7F6F2] rounded-full" />
                  <span className="w-3.5 h-0.5 bg-[#F7F6F2] rounded-full" />
                  <span className="w-2.5 h-0.5 bg-[#9E2A2B] rounded-full" />
                </span>
                <span>Menu</span>
                <ChevronRight
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isTopLeftMenuOpen ? 'rotate-90' : ''
                  }`}
                />
              </button>

              {isTopLeftMenuOpen && (
                <div
                  role="menu"
                  aria-label="Menu Navigasi Kiri Atas"
                  className="absolute left-0 mt-2 w-52 rounded-2xl bg-[#F7F6F2] border border-[#141413]/20 shadow-xl py-2 z-50 overflow-hidden"
                >
                  <div className="px-3.5 py-1.5 border-b border-[#141413]/10">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9E2A2B]">
                      Navigasi {studioConfig.brandName}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsTopLeftMenuOpen(false);
                      setForceClientAuthPortal(false);
                      setIsBookingModalOpen(false);
                      setIsPricelistModalOpen(false);
                      setIsAboutModalOpen(false);
                      setActiveView('client');
                    }}
                    className={`w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                      activeView === 'client' &&
                      !isPricelistModalOpen &&
                      !isAboutModalOpen &&
                      !isBookingModalOpen
                        ? 'bg-[#141413] text-[#F7F6F2]'
                        : 'text-[#141413] hover:bg-[#EFECE6]'
                    }`}
                  >
                    <span>Home</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-70" />
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsTopLeftMenuOpen(false);
                      setForceClientAuthPortal(false);
                      setIsBookingModalOpen(false);
                      setIsAboutModalOpen(false);
                      setIsPricelistModalOpen(true);
                    }}
                    className={`w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                      isPricelistModalOpen
                        ? 'bg-[#141413] text-[#F7F6F2]'
                        : 'text-[#141413] hover:bg-[#EFECE6]'
                    }`}
                  >
                    <span>Price List</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-70" />
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsTopLeftMenuOpen(false);
                      setForceClientAuthPortal(false);
                      setIsBookingModalOpen(false);
                      setIsPricelistModalOpen(false);
                      setIsAboutModalOpen(false);
                      openPortfolioDashboard('all');
                    }}
                    className={`w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                      activeView === 'portfolio_dashboard'
                        ? 'bg-[#141413] text-[#F7F6F2]'
                        : 'text-[#141413] hover:bg-[#EFECE6]'
                    }`}
                  >
                    <span>Portofolio</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-70" />
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsTopLeftMenuOpen(false);
                      setForceClientAuthPortal(false);
                      setIsBookingModalOpen(false);
                      setIsPricelistModalOpen(false);
                      setIsAboutModalOpen(true);
                    }}
                    className={`w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                      isAboutModalOpen
                        ? 'bg-[#141413] text-[#F7F6F2]'
                        : 'text-[#141413] hover:bg-[#EFECE6]'
                    }`}
                  >
                    <span>About</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-70" />
                  </button>

                  {isAdminAuthenticated ? (
                    <div className="pt-1 mt-1 border-t border-[#141413]/10">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsTopLeftMenuOpen(false);
                          setForceClientAuthPortal(false);
                          setIsBookingModalOpen(false);
                          setIsPricelistModalOpen(false);
                          setIsAboutModalOpen(false);
                          setActiveView('admin');
                        }}
                        className={`w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                          activeView === 'admin'
                            ? 'bg-[#9E2A2B] text-white'
                            : 'text-[#9E2A2B] hover:bg-[#EFECE6]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                          <span>Panel Admin (Aktif)</span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-80" />
                      </button>
                    </div>
                  ) : !googleUser ? (
                    <div className="pt-1 mt-1 border-t border-[#141413]/10">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsTopLeftMenuOpen(false);
                          setIsPricelistModalOpen(false);
                          setIsAboutModalOpen(false);
                          setIsBookingModalOpen(false);
                          setLightboxItem(null);
                          setBookingClientAuthMode('login');
                          setClientAuthInitialTab('login');
                          setForceClientAuthPortal(true);
                          setClientAuthTriggerCount((prev) => prev + 1);
                          setActiveView('admin');
                        }}
                        className="w-full px-4 py-2.5 text-left text-xs font-semibold text-[#9E2A2B] hover:bg-[#EFECE6] flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                          <span>Login Client / Admin</span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-80" />
                      </button>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </div>

          {/* Tulisan Alya Dara Make-Up tepat di tengah */}
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => {
                setForceClientAuthPortal(false);
                setIsBookingModalOpen(false);
                setIsPricelistModalOpen(false);
                setIsAboutModalOpen(false);
                setActiveView('client');
              }}
              className="font-serif text-base sm:text-2xl font-semibold tracking-tight text-[#141413] whitespace-nowrap text-center cursor-pointer"
            >
              {studioConfig.brandName}
            </button>
          </div>

          {/* Pilihan di samping tulisan Alya Dara Make-Up: Beranda, Akun Client / Panel Admin / Login, dan Tombol Keluar (Logout) */}
          <nav
            aria-label="Navigasi Utama"
            className="flex items-center justify-end gap-1.5 sm:gap-2"
          >
            <button
              type="button"
              onClick={() => {
                setForceClientAuthPortal(false);
                setActiveView('client');
                setIsBookingModalOpen(false);
                setIsPricelistModalOpen(false);
                setIsAboutModalOpen(false);
              }}
              className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'client' &&
                !isBookingModalOpen &&
                !isPricelistModalOpen &&
                !isAboutModalOpen
                  ? 'bg-[#141413] text-[#F7F6F2]'
                  : 'bg-[#EFECE6]/70 text-[#5C5A55] hover:text-[#141413]'
              }`}
            >
              Beranda
            </button>

            {isAdminAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setForceClientAuthPortal(false);
                    setIsBookingModalOpen(false);
                    setIsPricelistModalOpen(false);
                    setIsAboutModalOpen(false);
                    setActiveView('admin');
                  }}
                  className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                    activeView === 'admin'
                      ? 'bg-[#141413] text-[#F7F6F2]'
                      : 'bg-[#EFECE6] text-[#141413] border border-[#141413]/20 hover:bg-[#141413] hover:text-[#F7F6F2]'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span>Panel Admin</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAdminAuthenticated(false);
                    setForceClientAuthPortal(false);
                    setActiveView('client');
                  }}
                  className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 bg-[#9E2A2B] text-white hover:bg-[#822021]"
                  title="Keluar (Logout) Akun Admin"
                >
                  <LogOut className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  <span>Keluar</span>
                </button>
              </>
            ) : googleUser ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setActiveView('client');
                    setIsBookingModalOpen(true);
                    setTimeout(() => {
                      document
                        .getElementById('riwayat-pemesanan-client')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }, 80);
                  }}
                  className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 bg-[#EFECE6] text-[#141413] border border-[#141413]/15 hover:bg-[#E2DDD2]"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                  <span>
                    {(googleUser.displayName || googleUser.username || 'Client')
                      .split(' ')[0]}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleGoogleSignOut()}
                  className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 bg-[#9E2A2B] text-white hover:bg-[#822021]"
                  title="Keluar (Logout) Akun Client"
                >
                  <LogOut className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  <span>Keluar (Logout)</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsPricelistModalOpen(false);
                  setIsAboutModalOpen(false);
                  setIsBookingModalOpen(false);
                  setLightboxItem(null);
                  setBookingClientAuthMode('login');
                  setClientAuthInitialTab('login');
                  setForceClientAuthPortal(true);
                  setClientAuthTriggerCount((prev) => prev + 1);
                  setActiveView('admin');
                }}
                className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                  activeView === 'admin'
                    ? 'bg-[#141413] text-[#F7F6F2]'
                    : 'bg-[#EFECE6]/70 text-[#5C5A55] hover:text-[#141413]'
                }`}
              >
                <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#9E2A2B] shrink-0" />
                <span>Login</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* =====================================================================
          MAIN SCROLLABLE VIEWPORT AREA
         ===================================================================== */}
      {activeView === 'admin' ? (
        <main className="flex-1 overflow-y-auto">
          <AdminDashboard
            isAuthenticated={isAdminAuthenticated}
            onLoginSuccess={() => {
              setIsAdminAuthenticated(true);
              setForceClientAuthPortal(false);
            }}
            onLogout={() => {
              setIsAdminAuthenticated(false);
              setForceClientAuthPortal(false);
              setActiveView('client');
            }}
            studioConfig={studioConfig}
            onUpdateStudioConfig={setStudioConfig}
            portfolioItems={portfolioItems}
            onUpdatePortfolioItems={setPortfolioItems}
            makeupCategories={makeupCategories}
            onUpdateMakeupCategories={setMakeupCategories}
            packages={packages}
            onUpdatePackages={setPackages}
            onSavePackagesDirectly={handleSavePackagesDirectly}
            addOns={addOns}
            onUpdateAddOns={setAddOns}
            locationZones={locationZones}
            onUpdateLocationZones={setLocationZones}
            expenses={expenses}
            onUpdateExpenses={setExpenses}
            timeSlots={timeSlots}
            onUpdateTimeSlots={setTimeSlots}
            bookedSlots={bookedSlots}
            onUpdateBookedSlots={setBookedSlots}
            onRescheduleBooking={handleRescheduleBooking}
            onResetAllDefaults={handleResetAllDefaults}
            bookings={bookings}
            onVerifyDP={(id) =>
              handleConfirmPayment(
                id,
                `9360${Math.floor(10000000 + Math.random() * 90000000)}`
              )
            }
            onMarkFullPaid={handleMarkFullPaid}
            onRejectPaymentProof={handleRejectPaymentProof}
            onUpdateBookingStatus={handleUpdateBookingStatus}
            onSavePaymentByAdmin={(id, submission) =>
              handleConfirmPayment(
                id,
                `9360${Math.floor(10000000 + Math.random() * 90000000)}`,
                submission
              )
            }
            onSendH1Reminder={handleSendH1ReminderApi}
            onDeleteBooking={handleDeleteBooking}
            onOpenQRISModal={handleOpenQRISForBooking}
            onBackToSite={() => {
              setForceClientAuthPortal(false);
              setActiveView('client');
            }}
            googleUser={googleUser}
            onGoogleSignIn={handleGoogleSignIn}
            onDirectGoogleSignIn={handleDirectGoogleSignIn}
            onGoogleSignOut={handleGoogleSignOut}
            isGoogleAuthLoading={isGoogleAuthLoading}
            googleAuthError={googleAuthError}
            clientBookings={clientBookings}
            onOpenClientOrderHistory={handleOpenClientOrderHistory}
            confirmingPaymentById={confirmingPaymentById}
            recentlyConfirmedById={recentlyConfirmedById}
            registeredClients={registeredClients}
            onRegisterClient={handleRegisterClient}
            onLoginClientWithCredentials={handleClientCredentialLogin}
            onResetClientPassword={handleResetClientPassword}
            onDeleteRegisteredClient={handleDeleteRegisteredClient}
            onAdjustClientBonusStamps={handleAdjustClientBonusStamps}
            forceClientAuthPortal={forceClientAuthPortal}
            initialClientAuthTab={clientAuthInitialTab}
            clientAuthTriggerCount={clientAuthTriggerCount}
            onProceedToBookingForm={handleProceedToBookingAfterAuth}
            clientReviews={reviews}
            onDeleteReview={handleDeleteReview}
          />
        </main>
      ) : activeView === 'portfolio_dashboard' ? (
        <main className="flex-1 overflow-y-auto">
          {isAdminAuthenticated && (
            <div className="bg-[#141413] text-[#F7F6F2] px-4 sm:px-6 py-2.5 border-b border-[#F7F6F2]/10">
              <div className="max-w-[1160px] mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-2 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                  <span>
                    Akun Admin Tetap Aktif — Anda sedang membuka menu{' '}
                    <strong>Portofolio</strong> tanpa keluar dari akun Admin.
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setForceClientAuthPortal(false);
                    setIsBookingModalOpen(false);
                    setIsPricelistModalOpen(false);
                    setIsAboutModalOpen(false);
                    setActiveView('admin');
                  }}
                  className="px-3 py-1 rounded-lg bg-[#9E2A2B] hover:bg-[#822021] text-white text-[11px] font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <span>Kembali ke Panel Admin</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
          <PortfolioDashboard
            portfolioItems={portfolioItems}
            makeupCategories={makeupCategories}
            initialCategory={portfolioDashboardInitialCategory}
            selectedReferenceLookId={referenceLook?.id}
            onSelectLookForBooking={handleSelectLookForBooking}
            onOpenLightbox={(item) => setLightboxItem(item)}
            onBackToBooking={() => {
              if (isAdminAuthenticated) {
                setForceClientAuthPortal(false);
                setActiveView('admin');
              } else {
                handleGoToDaftarAkun();
              }
            }}
          />
          {/* Logo Copyright Permanen di Paling Bawah Halaman Portofolio */}
          <div
            className="py-5 px-6 bg-[#F7F6F2] border-t border-[#141413]/10 flex items-center justify-center select-none pointer-events-none"
            aria-label="Copyright by Adji Pangestu"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EFECE6] border border-[#141413]/15 text-xs font-semibold text-[#141413]">
              <span
                className="w-5 h-5 rounded-full border-2 border-[#141413] flex items-center justify-center font-sans text-[11px] font-bold leading-none text-[#141413] shrink-0"
                aria-hidden="true"
              >
                C
              </span>
              <span className="tracking-wide">by Adji Pangestu</span>
            </div>
          </div>
        </main>
      ) : (
        <main className="flex-1 overflow-y-auto">
          {isAdminAuthenticated && (
            <div className="bg-[#141413] text-[#F7F6F2] px-4 sm:px-6 py-2.5 border-b border-[#F7F6F2]/10">
              <div className="max-w-[1160px] mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-2 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                  <span>
                    Akun Admin Tetap Aktif — Anda sedang membuka menu{' '}
                    <strong>Home</strong> tanpa keluar dari akun Admin.
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setForceClientAuthPortal(false);
                    setIsBookingModalOpen(false);
                    setIsPricelistModalOpen(false);
                    setIsAboutModalOpen(false);
                    setActiveView('admin');
                  }}
                  className="px-3 py-1 rounded-lg bg-[#9E2A2B] hover:bg-[#822021] text-white text-[11px] font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <span>Kembali ke Panel Admin</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* =================================================================
              BAGIAN 1 DI AWAL: PORTOFOLIO DENGAN SLIDE AUTO GESER
             ================================================================= */}
          <HeroPortfolioCarousel
            portfolioItems={portfolioItems}
            makeupCategories={makeupCategories}
            leadArtistName={studioConfig.leadArtistName}
            onOpenPortfolioDashboard={openPortfolioDashboard}
            onOpenBookingModal={() => handleGoToDaftarAkun()}
          />

          {/* AKSES CEPAT CLIENT: Pricelist, Portofolio, Tentang Studio & Pesanan/Booking */}
          <section className="max-w-[1160px] mx-auto px-6 pb-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsAboutModalOpen(false);
                  setIsBookingModalOpen(false);
                  setIsPricelistModalOpen(true);
                }}
                className="group p-4 rounded-2xl bg-[#EFECE6]/75 hover:bg-[#141413] border border-[#141413]/15 text-left transition-colors cursor-pointer flex items-start justify-between gap-2"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[11px] font-semibold text-[#9E2A2B] group-hover:text-[#F7F6F2]/75">
                    {packages.length} Paket Tersedia
                  </p>
                  <p className="text-sm font-semibold text-[#141413] group-hover:text-[#F7F6F2]">
                    Daftar Harga
                  </p>
                  <p className="text-[11px] text-[#5C5A55] group-hover:text-[#F7F6F2]/70 truncate">
                    Cek pricelist &amp; add-ons
                  </p>
                </div>
                <FileText className="w-4 h-4 text-[#9E2A2B] group-hover:text-[#F7F6F2] shrink-0 mt-0.5" />
              </button>

              <button
                type="button"
                onClick={() => openPortfolioDashboard('all')}
                className="group p-4 rounded-2xl bg-[#EFECE6]/75 hover:bg-[#141413] border border-[#141413]/15 text-left transition-colors cursor-pointer flex items-start justify-between gap-2"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[11px] font-semibold text-[#9E2A2B] group-hover:text-[#F7F6F2]/75">
                    {portfolioItems.length} Hasil Riasan
                  </p>
                  <p className="text-sm font-semibold text-[#141413] group-hover:text-[#F7F6F2]">
                    Portofolio
                  </p>
                  <p className="text-[11px] text-[#5C5A55] group-hover:text-[#F7F6F2]/70 truncate">
                    Lihat galeri lookbook
                  </p>
                </div>
                <Images className="w-4 h-4 text-[#9E2A2B] group-hover:text-[#F7F6F2] shrink-0 mt-0.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPricelistModalOpen(false);
                  setIsBookingModalOpen(false);
                  setIsAboutModalOpen(true);
                }}
                className="group p-4 rounded-2xl bg-[#EFECE6]/75 hover:bg-[#141413] border border-[#141413]/15 text-left transition-colors cursor-pointer flex items-start justify-between gap-2"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[11px] font-semibold text-[#9E2A2B] group-hover:text-[#F7F6F2]/75">
                    Profil Studio
                  </p>
                  <p className="text-sm font-semibold text-[#141413] group-hover:text-[#F7F6F2]">
                    Tentang Kami
                  </p>
                  <p className="text-[11px] text-[#5C5A55] group-hover:text-[#F7F6F2]/70 truncate">
                    Info MUA &amp; kontak WA
                  </p>
                </div>
                <Sparkles className="w-4 h-4 text-[#9E2A2B] group-hover:text-[#F7F6F2] shrink-0 mt-0.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (googleUser && clientBookings.length > 0) {
                    handleOpenClientOrderHistory(clientBookings[0]?.id);
                  } else {
                    handleGoToDaftarAkun();
                  }
                }}
                className="group p-4 rounded-2xl bg-[#9E2A2B] hover:bg-[#822021] border border-[#9E2A2B] text-left transition-colors cursor-pointer flex items-start justify-between gap-2 shadow-xs"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[11px] font-semibold text-white/80">
                    {googleUser && clientBookings.length > 0
                      ? `${clientBookings.length} Pesanan Aktif`
                      : 'Reservasi Online'}
                  </p>
                  <p className="text-sm font-semibold text-white">
                    {googleUser && clientBookings.length > 0
                      ? 'Pesanan Saya'
                      : 'Pesan Jadwal'}
                  </p>
                  <p className="text-[11px] text-white/80 truncate">
                    {googleUser && clientBookings.length > 0
                      ? 'Cek status & pelunasan'
                      : 'Kunci tanggal make-up'}
                  </p>
                </div>
                <Calendar className="w-4 h-4 text-white shrink-0 mt-0.5" />
              </button>
            </div>
          </section>

          {/* TOMBOL CALL-TO-ACTION PESAN SEKARANG DI DASHBOARD (MENGGANTIKAN SECTION BOOKING INLINE) */}
          <section className="max-w-[1160px] mx-auto px-6 pb-10">
            <div className="p-6 sm:p-8 rounded-2xl border border-[#141413]/15 bg-[#EFECE6]/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#9E2A2B]">
                  Reservasi Jadwal &amp; Layanan Make-Up
                </p>
                <h2 className="text-xl sm:text-2xl font-semibold text-[#141413] tracking-tight">
                  Siap Memesan Jadwal Make-Up untuk Acara Anda?
                </h2>
                <p className="text-xs sm:text-sm text-[#5C5A55]">
                  Pilih paket layanan, tentukan tanggal &amp; jam selesai make-up, serta lokasi rias melalui pop-up pemesanan.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full sm:w-auto">
                {googleUser && clientBookings.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenClientOrderHistory(clientBookings[0]?.id)
                    }
                    className="px-4 py-3 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 text-xs font-semibold text-[#141413] hover:bg-[#EFECE6] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer flex-1 sm:flex-initial"
                  >
                    <FileText className="w-4 h-4 text-[#9E2A2B] shrink-0" />
                    <span>Pesanan Saya ({clientBookings.length})</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleGoToDaftarAkun()}
                  className="px-6 py-3 rounded-xl bg-[#9E2A2B] hover:bg-[#822021] text-white text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm flex-1 sm:flex-initial"
                >
                  <Calendar className="w-4 h-4 shrink-0" />
                  <span>Pesan Sekarang</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          </section>

          {/* =================================================================
              BAGIAN: ULASAN & FOTO HASIL MAKE-UP KLIEN TERVERIFIKASI
             ================================================================= */}
          {reviews.filter((r) => r.status !== 'deleted').length > 0 && (
            <section className="max-w-[1160px] mx-auto px-6 pb-14 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-3 border-b border-[#141413]/10">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9E2A2B]">
                    <Star className="w-3.5 h-3.5 fill-[#9E2A2B]" />
                    <span>Testimoni &amp; Hasil Riasan Klien</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-semibold text-[#141413] mt-0.5">
                    Rating &amp; Pengalaman Cantik Klien Kami
                  </h2>
                  <p className="text-xs text-[#5C5A55] mt-1">
                    Ulasan nyata dari para klien yang telah memesan layanan make-up di Alya Dara.
                  </p>
                </div>

                {/* Rating Badge */}
                {(() => {
                  const activeRevs = reviews.filter((r) => r.status !== 'deleted');
                  const avg = (
                    activeRevs.reduce((sum, r) => sum + r.rating, 0) / activeRevs.length
                  ).toFixed(1);
                  return (
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="p-3 rounded-xl bg-[#EFECE6] border border-[#141413]/15 flex items-center gap-2">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className="w-4 h-4 fill-amber-400 text-amber-500"
                            />
                          ))}
                        </div>
                        <span className="font-mono text-sm font-bold text-[#141413]">
                          {avg} / 5.0
                        </span>
                        <span className="text-[11px] text-[#5C5A55] font-mono">
                          ({activeRevs.length} ulasan)
                        </span>
                      </div>

                      {googleUser && clientBookings.some((b) => b.status === 'Lunas 100%' || Boolean(b.isOrderCompletedAuto)) && (
                        <button
                          type="button"
                          onClick={() => {
                            const completedBk = clientBookings.find(
                              (b) => b.status === 'Lunas 100%' || Boolean(b.isOrderCompletedAuto)
                            );
                            if (completedBk) {
                              setReviewTargetBooking(completedBk);
                              setIsReviewModalOpen(true);
                            }
                          }}
                          className="px-3.5 py-2.5 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                        >
                          <Star className="w-3.5 h-3.5 fill-white" />
                          <span>Tulis Ulasan Anda</span>
                        </button>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Grid Ulasan & Foto Look Klien */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {reviews
                  .filter((r) => r.status !== 'deleted')
                  .slice(0, 6)
                  .map((rev) => (
                    <div
                      key={rev.id}
                      className="p-5 rounded-2xl bg-[#EFECE6]/60 border border-[#141413]/15 flex flex-col justify-between space-y-3.5 hover:border-[#141413]/30 transition-all shadow-2xs"
                    >
                      <div className="space-y-3">
                        {/* Rating Stars & Verified Badge */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${
                                  i < rev.rating
                                    ? 'fill-amber-400 text-amber-500'
                                    : 'text-stone-300'
                                }`}
                              />
                            ))}
                            <span className="text-xs font-mono font-bold text-[#141413] ml-1">
                              {rev.rating}.0
                            </span>
                          </div>
                          <span className="text-[10px] text-emerald-800 font-semibold bg-white/80 border border-emerald-300 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            <span>Klien Terverifikasi</span>
                          </span>
                        </div>

                        {/* Foto Hasil Make-up jika ada */}
                        {rev.clientMakeupPhotoUrl && (
                          <div
                            onClick={() =>
                              setEnlargedReviewPhoto({
                                url: rev.clientMakeupPhotoUrl!,
                                title: `Foto Riasan Klien: ${rev.clientName} (${rev.packageName})`,
                                clientName: rev.clientName,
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
                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1.5">
                              <Eye className="w-4 h-4" />
                              <span>Perbesar Foto</span>
                            </div>
                          </div>
                        )}

                        {/* Testimonial Quote */}
                        <p className="text-xs text-[#141413] leading-relaxed italic line-clamp-4">
                          "{rev.comment}"
                        </p>
                      </div>

                      {/* Client Info & Package */}
                      <div className="pt-2.5 border-t border-[#141413]/10 flex items-center justify-between text-[11px]">
                        <div>
                          <p className="font-semibold text-[#141413]">
                            {rev.clientName}
                          </p>
                          <p className="text-[#5C5A55] text-[10px]">
                            {rev.packageName}
                          </p>
                        </div>
                        <span className="font-mono text-[10px] text-[#5C5A55]">
                          {rev.eventDate}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          )}

          {/* Minimalist Footer (Bagian Border Bawah: Nomor WA & Social Media yang Bisa Diatur Admin) */}
          <footer className="border-t border-[#141413]/10 bg-[#F7F6F2] py-8 px-6">
            <div className="max-w-[1160px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
              <div className="space-y-2">
                <p className="font-serif text-lg font-semibold text-[#141413]">
                  {studioConfig.brandName}
                </p>
                <p className="text-xs text-[#5C5A55] flex flex-wrap items-center gap-1.5">
                  <span>{studioConfig.homeBaseOrigin}</span>
                  <span aria-hidden="true">·</span>
                  <a
                    href={`https://wa.me/${normalizeWaPhone(
                      studioConfig.whatsappNumber ||
                        studioConfig.whatsappDisplay ||
                        ADMIN_WHATSAPP_DISPLAY
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono font-semibold text-[#9E2A2B] hover:underline"
                  >
                    WA {studioConfig.whatsappDisplay || ADMIN_WHATSAPP_DISPLAY}
                  </a>
                </p>

                {activeFooterSocials.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {activeFooterSocials.map((soc) => (
                      <a
                        key={soc.id}
                        href={soc.url || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-[#EFECE6] border border-[#141413]/15 text-[11px] font-medium text-[#141413] hover:bg-[#141413] hover:text-[#F7F6F2] transition-colors inline-flex items-center gap-1.5"
                      >
                        <span className="font-semibold">{soc.platform}:</span>
                        <span className="font-mono">{soc.handle}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-[#5C5A55]">
                <button
                  type="button"
                  onClick={() => openPortfolioDashboard('all')}
                  className="hover:text-[#141413] cursor-pointer"
                >
                  Dashboard Portofolio
                </button>
                {isAdminAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => {
                      setForceClientAuthPortal(false);
                      setIsBookingModalOpen(false);
                      setIsPricelistModalOpen(false);
                      setIsAboutModalOpen(false);
                      setActiveView('admin');
                    }}
                    className="text-[#9E2A2B] font-semibold hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                    <span>Panel Admin (Aktif)</span>
                  </button>
                ) : googleUser ? (
                  <button
                    type="button"
                    onClick={() => void handleGoogleSignOut()}
                    className="text-[#9E2A2B] font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar (Logout) Akun Client</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleGoToDaftarAkun()}
                    className="hover:text-[#141413] cursor-pointer"
                  >
                    Login / Daftar
                  </button>
                )}
              </div>
            </div>

            {/* BAGIAN PALING BAWAH: LOGO (C) DI DALAM LINGKARAN (COPYRIGHT) BY ADJI PANGESTU YANG TIDAK BISA DIGANTI-GANTI */}
            <div
              className="max-w-[1160px] mx-auto mt-6 pt-5 border-t border-[#141413]/15 flex items-center justify-center select-none pointer-events-none"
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
          </footer>
        </main>
      )}

          {/* =================================================================
              POP-UP MODAL "ABOUT" (TENTANG STUDIO - BISA DIEDIT DI 05. PENGATURAN)
             ================================================================= */}
          {isAboutModalOpen && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-2 sm:p-5"
              role="dialog"
              aria-modal="true"
              aria-labelledby="popup-about-title"
              onClick={() => setIsAboutModalOpen(false)}
            >
              <div
                className="w-full max-w-[920px] max-h-[90vh] rounded-2xl bg-[#F7F6F2] border border-[#141413]/20 shadow-2xl flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="shrink-0 px-5 sm:px-7 py-4 bg-[#EFECE6] border-b border-[#141413]/15 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold text-[#9E2A2B]">
                      About Studio · {studioConfig.brandName}
                    </p>
                    <h2
                      id="popup-about-title"
                      className="text-base sm:text-xl font-semibold text-[#141413]"
                    >
                      {studioConfig.aboutTitle ||
                        `Tentang ${studioConfig.brandName}`}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAboutModalOpen(false);
                        handleGoToDaftarAkun();
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Pesan Sekarang</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAboutModalOpen(false)}
                      className="p-2 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 text-[#141413] hover:bg-[#141413] hover:text-[#F7F6F2] transition-colors cursor-pointer"
                      aria-label="Tutup Halaman About"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    <div className="md:col-span-5">
                      <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#141413] border border-[#141413]/15 shadow-md">
                        <ResilientImage
                          src={
                            studioConfig.aboutImageUrl ||
                            HERO_IMAGE_URL
                          }
                          alt={
                            studioConfig.aboutTitle ||
                            studioConfig.brandName
                          }
                          fallbackTitle={studioConfig.brandName}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white">
                          <p className="text-[11px] font-mono uppercase tracking-wider text-white/80">
                            Lead Make-Up Artist
                          </p>
                          <p className="font-serif text-lg font-semibold">
                            {studioConfig.leadArtistName}
                          </p>
                          <p className="text-xs text-white/85 mt-0.5">
                            {studioConfig.aboutYearsExperience ||
                              '8+ Tahun Pengalaman Bridal & Event Make-Up'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-7 space-y-4">
                      <div className="space-y-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#9E2A2B]/10 text-[#9E2A2B] text-xs font-semibold">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>
                            {studioConfig.aboutYearsExperience ||
                              '8+ Tahun Pengalaman Bridal & Event Make-Up'}
                          </span>
                        </span>
                        <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] leading-snug">
                          {studioConfig.aboutSubtitle ||
                            'Sentuhan Flawless, Tahan Lama hingga 16 Jam & Nyaman di Kulit untuk Setiap Momen Sakral Anda.'}
                        </h3>
                      </div>

                      <p className="text-xs sm:text-sm text-[#5C5A55] leading-relaxed whitespace-pre-line">
                        {studioConfig.aboutDescription ||
                          'Alya Dara Make-Up hadir untuk memberikan pengalaman rias pengantin (wedding), lamaran, wisuda, keluarga, dan sesi pemotretan dengan teknik skin preparation mendalam serta hasil complexion yang menyatu alami dengan kulit.'}
                      </p>

                      <div className="p-4 rounded-xl bg-[#EFECE6]/75 border border-[#141413]/15 space-y-1.5">
                        <p className="text-xs font-semibold text-[#9E2A2B]">
                          Visi &amp; Filosofi Layanan {studioConfig.brandName}
                        </p>
                        <p className="text-xs text-[#141413] leading-relaxed whitespace-pre-line">
                          {studioConfig.aboutVisionMission ||
                            'Misi kami adalah menonjolkan kecantikan terbaik setiap klien tanpa terasa berat atau dempul, sehingga riasan tetap segar, anti-crack, dan fotogenik dari awal prosesi pagi hingga acara selesai.'}
                        </p>
                      </div>

                      <div className="space-y-2 pt-1">
                        <p className="text-xs font-semibold text-[#141413]">
                          Keunggulan &amp; Standar Kualitas Studio:
                        </p>
                        <div className="grid grid-cols-1 gap-2">
                          {(studioConfig.aboutHighlightPoints &&
                          studioConfig.aboutHighlightPoints.length > 0
                            ? studioConfig.aboutHighlightPoints
                            : [
                                'Teknik Skin Prep khusus sesuai jenis kulit (Kering, Kombinasi, Berminyak & Acne-Prone)',
                                'Ketahanan Make-Up 12–16 Jam (Waterproof, Sweatproof & Anti-Flashback di kamera)',
                                'Layanan Home Service tepat waktu dari titik (studio) maupun kunjungan langsung ke Studio',
                                'Produk kosmetik autentik, higienis, dan kuas yang disterilisasi sebelum setiap sesi rias',
                              ]
                          ).map((pt, i) => (
                            <div
                              key={`about-pt-${i}`}
                              className="p-2.5 rounded-xl bg-white border border-[#141413]/10 flex items-start gap-2.5 text-xs text-[#141413]"
                            >
                              <CheckCircle2 className="w-4 h-4 text-[#9E2A2B] shrink-0 mt-0.5" />
                              <span>{pt}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#141413]/10 flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs text-[#5C5A55]">
                          <span>Titik Awal Studio: </span>
                          <strong className="text-[#141413]">
                            {studioConfig.homeBaseOrigin}
                          </strong>
                          <span> · WA: </span>
                          <strong className="font-mono text-[#9E2A2B]">
                            {studioConfig.whatsappDisplay ||
                              ADMIN_WHATSAPP_DISPLAY}
                          </strong>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setIsAboutModalOpen(false);
                            handleGoToDaftarAkun();
                          }}
                          className="px-5 py-2.5 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] transition-colors inline-flex items-center gap-2 cursor-pointer"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Pesan Jadwal Sekarang</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              POP-UP MODAL "PRICELIST" (DAFTAR HARGA LAYANAN MAKE-UP & ADD-ONS)
             ================================================================= */}
          {isPricelistModalOpen && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-2 sm:p-5"
              role="dialog"
              aria-modal="true"
              aria-labelledby="popup-pricelist-title"
              onClick={() => setIsPricelistModalOpen(false)}
            >
              <div
                className="w-full max-w-[980px] max-h-[90vh] rounded-2xl bg-[#F7F6F2] border border-[#141413]/20 shadow-2xl flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="shrink-0 px-5 sm:px-7 py-4 bg-[#EFECE6] border-b border-[#141413]/15 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold text-[#9E2A2B]">
                      Pricelist Resmi · {studioConfig.brandName}
                    </p>
                    <h2
                      id="popup-pricelist-title"
                      className="text-base sm:text-xl font-semibold text-[#141413]"
                    >
                      Daftar Harga Paket Layanan Make-Up
                    </h2>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleGoToDaftarAkun()}
                      className="px-3.5 py-2 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Pesan Sekarang</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPricelistModalOpen(false)}
                      className="px-3.5 py-2 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-semibold hover:bg-[#2A2A28] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Tutup</span>
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
                  {/* Filter Kategori Pricelist */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    <button
                      type="button"
                      onClick={() => setActivePriceCategory('all')}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activePriceCategory === 'all'
                          ? 'bg-[#141413] text-[#F7F6F2]'
                          : 'bg-[#EFECE6] text-[#5C5A55] hover:text-[#141413]'
                      }`}
                    >
                      Semua Kategori ({packages.length})
                    </button>
                    {makeupCategories.map((cat) => {
                      const active = activePriceCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setActivePriceCategory(cat.id)}
                          className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#141413] text-[#F7F6F2]'
                              : 'bg-[#EFECE6] text-[#5C5A55] hover:text-[#141413]'
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Daftar Paket Layanan Make-Up */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredPackages.map((pkg) => (
                      <div
                        key={pkg.id}
                        className="p-5 rounded-xl border border-[#141413]/15 bg-[#EFECE6]/55 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="text-[11px] font-medium text-[#9E2A2B]">
                                {pkg.categoryLabel} · {pkg.durationMinutes} Menit
                              </span>
                              <h3 className="text-base font-semibold text-[#141413] mt-0.5">
                                {pkg.name}
                              </h3>
                            </div>
                            <span className="font-mono text-base font-bold text-[#141413] tabular-nums shrink-0">
                              {formatIDR(pkg.price)}
                            </span>
                          </div>

                          <p className="text-xs text-[#5C5A55] leading-relaxed">
                            {pkg.description}
                          </p>

                          {Array.isArray(pkg.includes) && pkg.includes.length > 0 && (
                            <div className="pt-2 border-t border-[#141413]/10 space-y-1">
                              {pkg.includes.map((inc, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-start gap-2 text-xs text-[#141413]"
                                >
                                  <Check className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0 mt-0.5" />
                                  <span>{inc}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="pt-3 border-t border-[#141413]/10 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-[#5C5A55]">
                            {pkg.longevityClaim}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleGoToDaftarAkun({ packageId: pkg.id })
                            }
                            className="px-3.5 py-2 rounded-lg bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                          >
                            <span>Pilih &amp; Pesan</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Daftar Layanan Tambahan (Add-Ons) */}
                  {addOns.length > 0 && (
                    <div className="pt-4 border-t border-[#141413]/15 space-y-3">
                      <h3 className="text-sm font-semibold text-[#141413]">
                        Layanan Tambahan (Add-Ons Opsional)
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {addOns.map((addon) => (
                          <div
                            key={addon.id}
                            className="p-3.5 rounded-xl bg-[#EFECE6]/45 border border-[#141413]/10 flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-[#141413] truncate">
                                {addon.name}
                              </p>
                              <p className="text-[11px] text-[#5C5A55] truncate">
                                {addon.description}
                              </p>
                            </div>
                            <span className="font-mono font-bold text-[#9E2A2B] shrink-0 tabular-nums">
                              {formatIDR(addon.price)} / {addon.unitLabel}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              POP-UP MODAL "PESAN SEKARANG" (LAYANAN, HARGA & FORMULIR RESERVASI)
             ================================================================= */}
          {isBookingModalOpen && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-2 sm:p-5"
              role="dialog"
              aria-modal="true"
              aria-labelledby="popup-pesan-sekarang-title"
              onClick={() => setIsBookingModalOpen(false)}
            >
              <div
                className="w-full max-w-[1160px] max-h-[92vh] rounded-2xl bg-[#F7F6F2] border border-[#141413]/20 shadow-2xl flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Sticky Pop-Up Header */}
                <div className="shrink-0 px-5 sm:px-7 py-4 bg-[#EFECE6] border-b border-[#141413]/15 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold text-[#9E2A2B]">
                      Pop-Up Pemesanan · {studioConfig.brandName}
                    </p>
                    <h2
                      id="popup-pesan-sekarang-title"
                      className="text-base sm:text-xl font-semibold text-[#141413]"
                    >
                      Pesan Sekarang — Pilih Layanan Make-Up &amp; Reservasi Jadwal
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsBookingModalOpen(false)}
                    className="px-3.5 py-2 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-semibold hover:bg-[#9E2A2B] transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <span>Tutup</span>
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Scrollable Pop-Up Content */}
                <div className="flex-1 overflow-y-auto">
                  <section
                    id="booking-product-section"
                    className="max-w-[1160px] mx-auto px-5 sm:px-7 py-6"
                  >
            {/* RIWAYAT PEMESANAN & PELUNASAN MAKE-UP YANG SUDAH DI-DP (KHUSUS CLIENT) */}
            {googleUser && (
              <div
                id="riwayat-pemesanan-client"
                className="mb-10 rounded-2xl border border-[#141413]/15 bg-[#EFECE6]/70 p-6 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-[#141413]/10">
                  <div className="flex items-center gap-3 min-w-0">
                    {googleUser.photoURL ? (
                      <img
                        src={googleUser.photoURL}
                        alt={googleUser.displayName || 'Akun Klien'}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-[#141413]/15 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#9E2A2B] text-white flex items-center justify-center text-sm font-semibold shrink-0">
                        {(googleUser.displayName || googleUser.email || 'K')
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#5C5A55]">
                        <span className="font-semibold text-[#9E2A2B]">
                          Pesanan Client &amp; Pelunasan DP Make-Up
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{googleUser.email}</span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-semibold text-[#141413] tracking-tight">
                        Pesanan Client &amp; Pelunasan Make-Up ({clientBookings.length} Pesanan)
                      </h3>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {clientBookings.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenClientOrderHistory(clientBookings[0]?.id)
                        }
                        className="px-3.5 py-2 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
                        <span>
                          Lihat Detail &amp; Invoice ({clientBookings.length})
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        document
                          .getElementById('reservasi-jadwal')
                          ?.scrollIntoView({ behavior: 'smooth' })
                      }
                      className="px-3.5 py-2 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 text-xs font-medium text-[#141413] hover:bg-[#EFECE6] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      + Buat Pesanan Baru
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleGoogleSignOut()}
                      className="px-3.5 py-2 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
                    >
                      <LogOut className="w-3.5 h-3.5 shrink-0" />
                      <span>Keluar (Logout) Akun</span>
                    </button>
                  </div>
                </div>

                {/* KARTU STAMP LOYALITAS CLIENT: 5x PEMESANAN = GRATIS 1x MAKE-UP REGULER (TRANSPORT TETAP BAYAR) */}
                <div
                  id="kartu-stamp-client"
                  className={`p-5 rounded-2xl border transition-all space-y-4 ${
                    clientLoyaltyStamps.canClaimFreeRegularMakeup
                      ? 'bg-[#F7F6F2] border-2 border-emerald-700 shadow-sm'
                      : 'bg-[#F7F6F2] border border-[#9E2A2B]/30'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#141413]/10">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E2A2B]">
                          <Award className="w-4 h-4 shrink-0" />
                          <span>
                            Kartu Stamp Loyalitas Client · Program 5x Pemesanan
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-800/15 text-emerald-900 border border-emerald-800/25 text-[10px] font-semibold">
                          ✓ Otomatis Dibuat Saat Selesai Pesanan (Tanpa Menunggu Admin)
                        </span>
                      </div>
                      <h4 className="text-base sm:text-lg font-semibold text-[#141413]">
                        Kumpulkan 5 Stamp Pemesanan = Gratis 1x Make-Up Reguler
                      </h4>
                      <p className="text-xs text-[#5C5A55]">
                        Setiap kali Anda selesai membuat pesanan,{' '}
                        <strong className="text-emerald-900">
                          +1 Stamp otomatis langsung terbuat dan tersimpan di History Akun Anda
                        </strong>{' '}
                        tanpa harus menunggu Admin menyelesaikan pesanan. Gratis khusus untuk biaya jasa{' '}
                        <strong className="text-[#141413]">
                          Make-Up Reguler ({formatIDR(regularMakeupPackage.price)} → Rp 0)
                        </strong>{' '}
                        saja, sedangkan{' '}
                        <strong className="text-[#9E2A2B]">
                          biaya Transport tetap dibayar
                        </strong>{' '}
                        sesuai jarak lokasi.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <span
                        className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold tabular-nums ${
                          clientLoyaltyStamps.canClaimFreeRegularMakeup
                            ? 'bg-emerald-800 text-white'
                            : 'bg-[#141413] text-[#F7F6F2]'
                        }`}
                      >
                        Stamp Terkumpul: {clientLoyaltyStamps.currentStampProgress} /{' '}
                        {LOYALTY_STAMPS_REQUIRED}
                      </span>
                      {clientLoyaltyStamps.claimedRewardBookingsCount > 0 && (
                        <span className="px-2.5 py-1.5 rounded-xl bg-[#EFECE6] border border-[#141413]/15 text-[11px] font-medium text-[#5C5A55]">
                          Sudah Diklaim: {clientLoyaltyStamps.claimedRewardBookingsCount}x
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 5 Slot Stamp + 1 Slot Reward Gratis Make-Up Reguler */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                    {clientLoyaltyStamps.stampSlots.map((slot) => (
                      <div
                        key={slot.slotNumber}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition-all ${
                          slot.isFilled
                            ? 'bg-[#9E2A2B] text-white border-[#9E2A2B] shadow-sm'
                            : 'bg-[#EFECE6]/60 text-[#5C5A55] border-[#141413]/15 border-dashed'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold border ${
                            slot.isFilled
                              ? 'bg-white text-[#9E2A2B] border-white'
                              : 'bg-[#F7F6F2] text-[#5C5A55] border-[#141413]/20'
                          }`}
                        >
                          {slot.isFilled ? '✓' : slot.slotNumber}
                        </div>
                        <div className="space-y-0.5 min-w-0 w-full">
                          <p className="text-[11px] font-semibold">
                            Stamp #{slot.slotNumber}
                          </p>
                          <p
                            className={`text-[10px] font-mono truncate ${
                              slot.isFilled ? 'text-white/90' : 'text-[#5C5A55]'
                            }`}
                          >
                            {slot.isFilled
                              ? slot.bookingCode || 'Terkumpul'
                              : 'Belum Terisi'}
                          </p>
                        </div>
                      </div>
                    ))}

                    {/* Slot Ke-6: Hadiah Gratis Make-Up Reguler */}
                    <div
                      className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition-all ${
                        clientLoyaltyStamps.canClaimFreeRegularMakeup
                          ? 'bg-emerald-800 text-white border-emerald-800 shadow-sm'
                          : 'bg-[#EFECE6] text-[#9E2A2B] border-[#9E2A2B]/35'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                          clientLoyaltyStamps.canClaimFreeRegularMakeup
                            ? 'bg-white text-emerald-800 border-white'
                            : 'bg-[#F7F6F2] text-[#9E2A2B] border-[#9E2A2B]/30'
                        }`}
                      >
                        <Gift className="w-4 h-4" />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[11px] font-bold">
                          HADIAH 5 STAMP
                        </p>
                        <p
                          className={`text-[10px] font-medium ${
                            clientLoyaltyStamps.canClaimFreeRegularMakeup
                              ? 'text-white/95'
                              : 'text-[#5C5A55]'
                          }`}
                        >
                          Gratis Make-Up Reguler
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Status & Tombol Klaim Gratis Make-Up Reguler */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs text-[#5C5A55]">
                      {clientLoyaltyStamps.canClaimFreeRegularMakeup ? (
                        <span className="text-emerald-900 font-semibold">
                          Selamat! Anda telah mencapai 5x pemesanan ({clientLoyaltyStamps.availableFreeRegularMakeupCount} reward tersedia). Klaim Gratis 1x Make-Up Reguler sekarang — biaya make-up Rp 0, hanya membayar biaya Transport.
                        </span>
                      ) : (
                        <span>
                          Anda sudah mengumpulkan{' '}
                          <strong className="text-[#141413]">
                            {clientLoyaltyStamps.currentStampProgress} dari 5 Stamp
                          </strong>
                          . Lakukan{' '}
                          <strong className="text-[#9E2A2B]">
                            {clientLoyaltyStamps.stampsNeededForNextReward}x pemesanan lagi
                          </strong>{' '}
                          untuk mendapatkan Gratis 1x Make-Up Reguler (Transport tetap bayar).
                        </span>
                      )}
                    </div>

                    {clientLoyaltyStamps.canClaimFreeRegularMakeup && (
                      <button
                        type="button"
                        onClick={handleActivateLoyaltyFreeMakeup}
                        className="px-4 py-2.5 rounded-xl bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900 transition-colors inline-flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap shadow-sm"
                      >
                        <Gift className="w-4 h-4 shrink-0" />
                        <span>
                          {isLoyaltyFreeActive
                            ? 'Gratis Make-Up Reguler Sedang Aktif ✓'
                            : 'Klaim Gratis Make-Up Reguler (Bayar Transport Saja)'}
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Riwayat Otomatis Stamp & Pesanan Tersimpan di Akun Client */}
                  {clientLoyaltyStamps.stampHistoryList.length > 0 && (
                    <div className="pt-3 border-t border-[#141413]/10 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#141413] flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <span>
                            History Stamp Otomatis Tersimpan di Akun (
                            {googleUser.username
                              ? `@${googleUser.username}`
                              : googleUser.email}
                            )
                          </span>
                        </p>
                        <span className="text-[11px] font-mono text-[#5C5A55]">
                          Total {clientLoyaltyStamps.totalStampsEarned} Stamp Terbuat Otomatis
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {clientLoyaltyStamps.stampHistoryList.map((item) => (
                          <div
                            key={`stamp-hist-${item.bookingId}`}
                            onClick={() =>
                              handleOpenClientOrderHistory(item.bookingId)
                            }
                            className="p-2.5 rounded-xl bg-[#EFECE6]/75 border border-[#141413]/15 hover:border-[#9E2A2B] transition-colors flex items-center justify-between gap-2 text-xs cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono font-bold text-[#141413]">
                                  {item.bookingCode}
                                </span>
                                <span className="text-[10px] font-mono text-[#5C5A55]">
                                  · Acara {item.eventDate}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#5C5A55] truncate mt-0.5">
                                {item.packageName}
                              </p>
                            </div>
                            <span
                              className={`px-2 py-1 rounded-lg font-mono text-[10px] font-bold shrink-0 ${
                                item.isRewardClaimBooking
                                  ? 'bg-emerald-800 text-white'
                                  : 'bg-[#9E2A2B] text-white'
                              }`}
                            >
                              {item.isRewardClaimBooking
                                ? '🎁 Klaim 5 Stamp'
                                : `✓ Stamp #${item.stampIndexInCycle}/5`}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Banner Khusus Pelunasan Make-Up yang Sudah di-DP oleh Akun Ini */}
                {clientDpBookingsForPelunasan.length > 0 && (
                  <div className="p-4 rounded-xl bg-[#F7F6F2] border-2 border-[#9E2A2B]/35 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E2A2B]">
                        <QrCode className="w-4 h-4 shrink-0" />
                        <span>
                          Pelunasan Make-Up yang Sudah di-DP ({clientDpBookingsForPelunasan.length} Pesanan Akun {googleUser.email})
                        </span>
                      </div>
                      <p className="text-xs text-[#5C5A55]">
                        Menampilkan tagihan pelunasan khusus untuk pesanan make-up yang dipesan oleh akun <strong>{googleUser.email}</strong> (
                        {clientDpBookingsForPelunasan
                          .map((item) => `${item.bookingCode} · ${item.packageName}`)
                          .join(', ')}
                        ).
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenQRISForBooking(
                            clientDpBookingsForPelunasan[0],
                            'PELUNASAN_100'
                          )
                        }
                        className="px-4 py-2.5 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
                      >
                        <QrCode className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Bayar Pelunasan {clientDpBookingsForPelunasan[0].bookingCode} (
                          {formatIDR(
                            Math.max(
                              0,
                              clientDpBookingsForPelunasan[0].totalAmount -
                                (clientDpBookingsForPelunasan[0].dpPaidAmount ||
                                  Math.round(
                                    clientDpBookingsForPelunasan[0].totalAmount *
                                      0.5
                                  ))
                            )
                          )}
                          )
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Filter Tab Pesanan Client */}
                {clientBookings.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setClientOrdersFilter('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        clientOrdersFilter === 'all'
                          ? 'bg-[#141413] text-[#F7F6F2]'
                          : 'bg-[#F7F6F2] text-[#5C5A55] border border-[#141413]/10 hover:text-[#141413]'
                      }`}
                    >
                      Semua Pesanan ({clientBookings.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setClientOrdersFilter('dp_pelunasan')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        clientOrdersFilter === 'dp_pelunasan'
                          ? 'bg-[#9E2A2B] text-white'
                          : 'bg-[#F7F6F2] text-[#9E2A2B] border border-[#9E2A2B]/30 hover:bg-[#9E2A2B]/10'
                      }`}
                    >
                      Sudah di-DP · Perlu Pelunasan ({clientDpBookingsForPelunasan.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setClientOrdersFilter('lunas')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        clientOrdersFilter === 'lunas'
                          ? 'bg-emerald-800 text-white'
                          : 'bg-[#F7F6F2] text-emerald-800 border border-emerald-800/25 hover:bg-emerald-800/10'
                      }`}
                    >
                      Lunas 100% (
                      {
                        clientBookings.filter((b) => b.status === 'Lunas 100%')
                          .length
                      }
                      )
                    </button>
                  </div>
                )}

                {filteredClientBookings.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredClientBookings.map((b) => {
                      const isFullPaid = b.status === 'Lunas 100%';
                      const isDpOrder =
                        b.paymentPlan === 'dp_50' ||
                        b.status === 'Jadwal Terkunci (DP Lunas)' ||
                        b.status === 'Menunggu Konfirmasi DP' ||
                        b.status ===
                          'Bukti Pelunasan Masuk (Menunggu Klik Lunas)';
                      const isDpApprovedByAdmin =
                        b.status === 'Jadwal Terkunci (DP Lunas)' ||
                        b.status ===
                          'Bukti Pelunasan Masuk (Menunggu Klik Lunas)' ||
                        b.status === 'Lunas 100%';
                      const dpNominal =
                        b.dpPaidAmount || Math.round(b.totalAmount * 0.5);
                      const remainingH1 = isFullPaid
                        ? 0
                        : isDpOrder
                        ? Math.max(0, b.totalAmount - dpNominal)
                        : 0;
                      const h1Info = calculateHMinusOneInfo(b.eventDate);
                      const hasPelunasanProof = Boolean(
                        b.pelunasanProofImageUrl ||
                          (b.paymentProofType === 'PELUNASAN_100' &&
                            b.paymentProofImageUrl)
                      );
                      const isConfirmingNow = Boolean(confirmingPaymentById[b.id]);
                      const confirmingLabel =
                        confirmingPaymentById[b.id]?.actionLabel ||
                        'Memperbarui Status Pembayaran...';
                      const isRecentlyConfirmed = Boolean(
                        recentlyConfirmedById[b.id]
                      );

                      return (
                        <div
                          key={b.id}
                          className={`p-4 rounded-xl bg-[#F7F6F2] border space-y-3 flex flex-col justify-between transition-all duration-500 ${
                            isConfirmingNow
                              ? 'border-amber-500 ring-2 ring-amber-400/40 bg-amber-50/30'
                              : isRecentlyConfirmed
                              ? 'border-emerald-700 ring-2 ring-emerald-600/30 shadow-md'
                              : 'border-[#141413]/15'
                          }`}
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#141413]/10">
                              <div>
                                <div className="flex items-center gap-2 text-[11px] text-[#5C5A55]">
                                  <span className="font-mono font-semibold text-[#141413] tabular-nums">
                                    {b.bookingCode}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{b.clientName}</span>
                                </div>
                                <h4 className="text-sm font-semibold text-[#141413] mt-0.5">
                                  {b.packageName}
                                </h4>
                              </div>
                              {isConfirmingNow ? (
                                <span className="px-2.5 py-1 rounded text-[10px] font-semibold shrink-0 bg-amber-100 text-amber-950 border border-amber-400 inline-flex items-center gap-1.5 animate-pulse">
                                  <RefreshCw className="w-3 h-3 animate-spin text-amber-900 shrink-0" />
                                  <span>Memproses Konfirmasi...</span>
                                </span>
                              ) : (
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 inline-flex items-center gap-1 transition-all duration-500 ${
                                    isRecentlyConfirmed
                                      ? 'ring-2 ring-emerald-500/40 scale-[1.03]'
                                      : ''
                                  } ${
                                    b.status === 'Lunas 100%' ||
                                    b.status === 'Jadwal Terkunci (DP Lunas)'
                                      ? 'bg-emerald-800/10 text-emerald-800'
                                      : b.status ===
                                        'Bukti Pelunasan Masuk (Menunggu Klik Lunas)'
                                      ? 'bg-amber-100 text-amber-950 border border-amber-300'
                                      : 'bg-[#9E2A2B]/10 text-[#9E2A2B]'
                                  }`}
                                >
                                  {isRecentlyConfirmed && (
                                    <CheckCircle2 className="w-3 h-3 text-emerald-700 shrink-0" />
                                  )}
                                  <span>{b.status}</span>
                                </span>
                              )}
                            </div>

                            {isConfirmingNow && (
                              <div className="p-2.5 rounded-lg bg-amber-100/90 border border-amber-300 text-[11px] text-amber-950 flex items-center gap-2 animate-pulse">
                                <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-900 shrink-0" />
                                <span className="font-medium">
                                  {confirmingLabel}
                                </span>
                              </div>
                            )}

                            {!isConfirmingNow && isRecentlyConfirmed && (
                              <div className="p-2.5 rounded-lg bg-emerald-900/10 border border-emerald-800/25 text-[11px] text-emerald-900 flex items-center gap-2 transition-all duration-500">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-800 shrink-0" />
                                <span className="font-medium">
                                  Status pembayaran berhasil diperbarui menjadi:{' '}
                                  <strong>{b.status}</strong>
                                </span>
                              </div>
                            )}

                            <div className="space-y-1 text-xs text-[#5C5A55]">
                              <div className="flex items-center justify-between gap-2">
                                <span>Tanggal Acara</span>
                                <span className="font-mono font-semibold text-[#141413] tabular-nums">
                                  {b.eventDate}
                                </span>
                              </div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="shrink-0">Jadwal Make-Up</span>
                                <span className="font-mono text-[#141413] text-right">
                                  {b.prepLockTime && b.targetFinishTime
                                    ? `Estimasi Mulai jam ${b.prepLockTime} – Selesai jam ${b.targetFinishTime} WIB`
                                    : formatScheduleTimeLabel(
                                        b.timeSlotLabel,
                                        b.makeupStartTime || b.prepLockTime,
                                        b.targetFinishTime
                                      )}
                                </span>
                              </div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="shrink-0">Lokasi Rias</span>
                                <span className="text-[#141413] text-right truncate max-w-[240px]">
                                  {b.venueAddress}
                                </span>
                              </div>
                              <div className="flex items-start justify-between gap-2 pt-1 border-t border-[#141413]/10">
                                <span className="shrink-0">Jumlah Make-Up</span>
                                <span className="font-semibold text-[#141413] text-right">
                                  {getBookingMakeupPeopleSummary(b).summaryText}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#141413]/10">
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9E2A2B]">
                                  <Award className="w-3.5 h-3.5 shrink-0" />
                                  <span>Stamp &amp; History Akun</span>
                                </span>
                                {(() => {
                                  const stampHist =
                                    clientLoyaltyStamps.stampHistoryByBookingId[
                                      b.id
                                    ];
                                  if (b.isLoyaltyFreeRewardClaimed) {
                                    return (
                                      <span className="px-2 py-0.5 rounded bg-emerald-800 text-white text-[10px] font-semibold">
                                        🎁 Klaim 5 Stamp (Gratis Make-Up Reguler)
                                      </span>
                                    );
                                  }
                                  return (
                                    <span className="px-2 py-0.5 rounded bg-[#9E2A2B]/15 text-[#9E2A2B] border border-[#9E2A2B]/30 text-[10px] font-bold font-mono">
                                      ✓ +1 Stamp Otomatis (
                                      {stampHist
                                        ? `Stamp #${stampHist.stampIndexInCycle}/${LOYALTY_STAMPS_REQUIRED}`
                                        : `Stamp #${b.autoStampNumber || 1}/${LOYALTY_STAMPS_REQUIRED}`}
                                      ) · Tersimpan di Akun
                                    </span>
                                  );
                                })()}
                              </div>
                            </div>

                            {b.paymentRejectionStatus && (
                              <div className="p-3 rounded-xl bg-[#9E2A2B]/10 border border-[#9E2A2B]/35 space-y-1.5 text-xs text-[#9E2A2B]">
                                <div className="font-semibold flex items-center gap-1.5">
                                  <AlertCircle className="w-4 h-4 shrink-0" />
                                  <span>
                                    {b.paymentRejectionStatus === 'DP_DITOLAK'
                                      ? 'Bukti DP Ditolak Admin (Dana Belum Masuk)'
                                      : b.paymentRejectionStatus === 'FULL_DITOLAK'
                                      ? 'Bukti Lunas 100% Ditolak Admin (Dana Belum Masuk)'
                                      : 'Bukti Pelunasan Ditolak Admin (Dana Belum Masuk)'}
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#141413]">
                                  {b.paymentRejectionNote ||
                                    'Setelah dilakukan cross-check mutasi rekening, dana belum tercatat masuk. Silakan unggah ulang bukti transfer yang valid.'}
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpenQRISForBooking(
                                      b,
                                      b.paymentRejectionStatus === 'DP_DITOLAK'
                                        ? 'DP_50'
                                        : 'PELUNASAN_100'
                                    )
                                  }
                                  className="mt-1 px-3 py-1.5 rounded-lg bg-[#9E2A2B] text-white text-[11px] font-semibold hover:bg-[#822021] inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Upload className="w-3.5 h-3.5" />
                                  <span>Upload Ulang Bukti Transfer</span>
                                </button>
                              </div>
                            )}

                            {/* Box Rincian DP & Pelunasan Make-Up yang Sudah di-DP */}
                            <div className="p-3 rounded-xl bg-[#EFECE6]/80 border border-[#141413]/15 space-y-2 text-xs">
                              <div className="flex items-center justify-between pb-1.5 border-b border-[#141413]/10">
                                <span className="font-semibold text-[#141413]">
                                  {isDpOrder
                                    ? 'Rincian DP & Pelunasan Make-Up'
                                    : 'Rincian Pembayaran Make-Up'}
                                </span>
                                <span className="text-[10px] font-semibold text-[#9E2A2B]">
                                  {isFullPaid
                                    ? 'Lunas 100%'
                                    : isDpOrder
                                    ? 'Sudah DP 50%'
                                    : 'Pembayaran Full'}
                                </span>
                              </div>

                              <div className="flex items-center justify-between">
                                <span className="text-[#5C5A55]">
                                  Total Biaya Make-Up &amp; Layanan
                                </span>
                                <span className="font-mono font-semibold text-[#141413] tabular-nums">
                                  {formatIDR(b.totalAmount)}
                                </span>
                              </div>

                              {isDpOrder ? (
                                <>
                                  <div className="flex items-center justify-between">
                                    <span className="text-[#5C5A55]">
                                      Nominal DP (50% Sudah di-DP)
                                    </span>
                                    <span className="font-mono font-semibold text-emerald-800 tabular-nums">
                                      {formatIDR(dpNominal)} ✓
                                    </span>
                                  </div>
                                  <div className="pt-1.5 border-t border-[#141413]/10 flex items-center justify-between">
                                    <div>
                                      <span className="font-semibold text-[#9E2A2B] block">
                                        Sisa Pelunasan Make-Up (50%)
                                      </span>
                                      {!isFullPaid && (
                                        <span className="text-[10px] text-[#5C5A55]">
                                          Batas H-1: {h1Info.deadlineLabel}
                                        </span>
                                      )}
                                    </div>
                                    <span className="font-mono text-sm font-bold text-[#9E2A2B] tabular-nums">
                                      {isFullPaid
                                        ? 'Rp 0 (Lunas)'
                                        : formatIDR(remainingH1)}
                                    </span>
                                  </div>
                                </>
                              ) : (
                                <div className="flex items-center justify-between">
                                  <span className="text-[#5C5A55]">
                                    Pembayaran Full (100%)
                                  </span>
                                  <span className="font-mono font-semibold text-emerald-800 tabular-nums">
                                    {formatIDR(b.totalAmount)} ✓
                                  </span>
                                </div>
                              )}

                              {hasPelunasanProof && (
                                <div className="pt-2 border-t border-[#141413]/10 flex items-center gap-2.5">
                                  <img
                                    src={
                                      b.pelunasanProofImageUrl ||
                                      b.paymentProofImageUrl
                                    }
                                    alt="Bukti Pelunasan Make-Up"
                                    className="w-10 h-10 rounded-lg object-cover border border-[#141413]/15 bg-white shrink-0"
                                  />
                                  <div className="min-w-0 text-[11px]">
                                    <p className="font-semibold text-emerald-800 flex items-center gap-1">
                                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                      <span>
                                        Bukti Pelunasan Make-Up Terkirim
                                      </span>
                                    </p>
                                    <p className="text-[#5C5A55] font-mono truncate">
                                      {b.pelunasanProofFileName ||
                                        b.paymentProofFileName ||
                                        'bukti-pelunasan.jpg'}
                                    </p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Tombol Aksi Pesanan Client: Pelunasan Make-Up yang Sudah di-DP + Detail Invoice */}
                          <div className="pt-2.5 border-t border-[#141413]/10 space-y-2">
                            {isDpOrder && !isFullPaid && (
                              <button
                                type="button"
                                disabled={!isDpApprovedByAdmin}
                                onClick={() => {
                                  if (!isDpApprovedByAdmin) return;
                                  handleOpenQRISForBooking(b, 'PELUNASAN_100');
                                }}
                                title={
                                  !isDpApprovedByAdmin
                                    ? 'Tombol pelunasan belum dapat diklik karena Admin belum menyetujui pembayaran DP Anda.'
                                    : undefined
                                }
                                className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-sm ${
                                  isDpApprovedByAdmin
                                    ? 'bg-[#9E2A2B] text-white hover:bg-[#822021] cursor-pointer'
                                    : 'bg-[#141413]/15 text-[#5C5A55] border border-[#141413]/15 cursor-not-allowed opacity-75'
                                }`}
                              >
                                {isDpApprovedByAdmin ? (
                                  <QrCode className="w-4 h-4 shrink-0" />
                                ) : (
                                  <Lock className="w-3.5 h-3.5 shrink-0" />
                                )}
                                <span>
                                  {!isDpApprovedByAdmin
                                    ? `Menunggu Persetujuan DP Admin (${formatIDR(
                                        remainingH1
                                      )})`
                                    : hasPelunasanProof
                                    ? `Lihat / Ganti Bukti Pelunasan (${formatIDR(
                                        remainingH1
                                      )})`
                                    : `Bayar Pelunasan Make-Up (${formatIDR(
                                        remainingH1
                                      )})`}
                                </span>
                              </button>
                            )}

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenClientOrderHistory(b.id)}
                                className="flex-1 py-2 px-3 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                              >
                                <FileText className="w-3.5 h-3.5 shrink-0" />
                                <span>Detail &amp; Invoice</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenQRISForBooking(
                                    b,
                                    isFullPaid ? 'PELUNASAN_100' : 'DP_50'
                                  )
                                }
                                className="flex-1 py-2 px-3 rounded-lg bg-[#EFECE6] border border-[#141413]/15 text-[#141413] text-xs font-medium hover:bg-[#E2DDD2] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                              >
                                <Upload className="w-3.5 h-3.5 shrink-0 text-[#9E2A2B]" />
                                <span>
                                  {b.dpProofImageUrl || b.paymentProofImageUrl
                                    ? 'Lihat Bukti DP'
                                    : 'QRIS & Bukti DP'}
                                </span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : clientBookings.length === 0 ? (
                  <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#141413]">
                        Belum Ada Pesanan Make-Up pada Akun {googleUser.email}
                      </p>
                      <p className="text-xs text-[#5C5A55] mt-0.5">
                        Pelunasan make-up yang sudah di-DP dan riwayat pesanan hanya menampilkan layanan yang dipesan oleh akun ini ({googleUser.email}). Silakan buat pesanan jadwal make-up pada formulir di bawah.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        document
                          .getElementById('reservasi-jadwal')
                          ?.scrollIntoView({ behavior: 'smooth' })
                      }
                      className="px-3.5 py-2 rounded-xl bg-[#9E2A2B] text-white text-xs font-medium hover:bg-[#822021] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      + Buat Pesanan Make-Up
                    </button>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#141413]">
                        Tidak ada pesanan pada kategori filter ini
                      </p>
                      <p className="text-xs text-[#5C5A55] mt-0.5">
                        Klik tombol di samping untuk menampilkan semua pesanan milik akun {googleUser.email}.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setClientOrdersFilter('all')}
                      className="px-3.5 py-2 rounded-xl bg-[#9E2A2B] text-white text-xs font-medium hover:bg-[#822021] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      Tampilkan Semua Pesanan Saya
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="mb-6">
              <p className="text-xs text-[#5C5A55] mb-1">
                Booking Product &amp; Kalkulator Jarak Lokasi
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#141413] tracking-tight">
                Pilih Layanan Make-Up &amp; Reservasi Jadwal
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 7 columns: Dropdown Pilihan Jenis Make-Up (Pilih 1) + Ringkasan Paket Terpilih */}
              <div className="lg:col-span-7 space-y-4">
                <div className="p-5 rounded-2xl border border-[#141413]/15 bg-[#EFECE6]/55 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label
                        htmlFor="booking-category-select"
                        className="block text-xs font-semibold text-[#141413] mb-1.5"
                      >
                        Filter Kategori
                      </label>
                      <select
                        id="booking-category-select"
                        value={activePriceCategory}
                        onChange={(e) => {
                          const nextCat = e.target.value;
                          setActivePriceCategory(nextCat);
                          const matching =
                            nextCat === 'all'
                              ? packages
                              : packages.filter((p) => p.categoryId === nextCat);
                          if (
                            matching.length > 0 &&
                            !matching.some((p) => p.id === selectedPackageId)
                          ) {
                            setSelectedPackageId(matching[0].id);
                          }
                        }}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F7F6F2] border border-[#141413]/20 rounded-xl text-[#141413] font-medium focus:outline-none focus:border-[#9E2A2B] cursor-pointer"
                      >
                        <option value="all">
                          Semua Kategori ({packages.length} Paket)
                        </option>
                        {makeupCategories.map((cat) => {
                          const count = packages.filter(
                            (p) => p.categoryId === cat.id
                          ).length;
                          return (
                            <option key={cat.id} value={cat.id}>
                              {cat.label} ({count})
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="booking-package-select"
                        className="block text-xs font-semibold text-[#141413] mb-1.5"
                      >
                        Pilih Jenis Make-Up (Pilih 1)
                      </label>
                      <select
                        id="booking-package-select"
                        value={selectedPackage?.id || ''}
                        onChange={(e) => setSelectedPackageId(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F7F6F2] border border-[#9E2A2B]/40 rounded-xl text-[#141413] font-semibold focus:outline-none focus:border-[#9E2A2B] cursor-pointer"
                      >
                        {filteredPackages.map((pkg) => (
                          <option key={pkg.id} value={pkg.id}>
                            {pkg.name} — {formatIDR(pkg.price)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Ringkasan Detail 1 Paket yang Dipilih */}
                {selectedPackage && (
                  <div className="p-5 rounded-2xl border border-[#141413] bg-[#F7F6F2] space-y-3 shadow-xs">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C5A55]">
                          <span className="font-medium text-[#9E2A2B]">
                            {selectedPackage.categoryLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {selectedPackage.durationMinutes} Menit
                          </span>
                          {selectedPackage.longevityClaim && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{selectedPackage.longevityClaim}</span>
                            </>
                          )}
                        </div>

                        <h3 className="text-base sm:text-lg font-semibold text-[#141413]">
                          {selectedPackage.name}
                        </h3>

                        {selectedPackage.description && (
                          <p className="text-xs text-[#5C5A55] leading-relaxed">
                            {selectedPackage.description}
                          </p>
                        )}
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-mono text-base sm:text-lg font-bold text-[#141413] tabular-nums">
                          {formatIDR(selectedPackage.price)}
                        </p>
                        <span className="inline-block mt-1 text-xs font-semibold text-[#9E2A2B]">
                          ✓ Terpilih
                        </span>
                      </div>
                    </div>

                    {Array.isArray(selectedPackage.includes) &&
                      selectedPackage.includes.length > 0 && (
                        <div className="pt-3 border-t border-[#141413]/10 space-y-2">
                          <p className="text-[11px] font-semibold text-[#141413] uppercase tracking-wider">
                            Yang Didapat ({selectedPackage.includes.length} Poin)
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {selectedPackage.includes.map((inc, idx) => (
                              <div
                                key={idx}
                                className="flex items-start gap-2 text-xs text-[#5C5A55]"
                              >
                                <Check className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0 mt-0.5" />
                                <span>{inc}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                )}
              </div>

              {/* Right 5 columns: Sticky Booking Configurator */}
              <div
                id="reservasi-jadwal"
                className="lg:col-span-5 lg:sticky lg:top-4 rounded-2xl border border-[#141413]/15 bg-[#EFECE6]/50 p-6"
              >
                <form onSubmit={handleSubmitBooking} className="space-y-5">
                  <div className="pb-3 border-b border-[#141413]/10 flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-semibold text-[#141413]">
                        Formulir Reservasi
                      </h3>
                      <p className="text-xs text-[#5C5A55] mt-0.5">
                        {selectedPackage.name}
                      </p>
                    </div>
                    {referenceLook && (
                      <button
                        type="button"
                        onClick={() => openPortfolioDashboard('all')}
                        className="text-[11px] font-medium text-[#9E2A2B] hover:underline cursor-pointer text-right"
                      >
                        Ref: {referenceLook.title}
                      </button>
                    )}
                  </div>

                  {/* 0. Akun Client (Daftar Nama Client, Username & Password / Login / Lupa Password via Gmail / Logout) */}
                  <div
                    id="client-booking-auth-box"
                    className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#141413]">
                        {isAdminAuthenticated && !googleUser
                          ? 'Mode Akun Admin Aktif'
                          : 'Akun Client untuk Pemesanan'}
                      </span>
                      {(googleUser || isAdminAuthenticated) && (
                        <span className="px-2 py-0.5 rounded bg-emerald-800/10 text-emerald-800 text-[10px] font-semibold">
                          Sudah Masuk
                        </span>
                      )}
                    </div>

                    {isAdminAuthenticated && !googleUser ? (
                      <div className="pt-1 flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#5C5A55]">
                          Anda sedang membuka formulir ini menggunakan{' '}
                          <strong className="text-[#141413]">Akun Admin</strong>{' '}
                          (tidak keluar dari akun Admin).
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsBookingModalOpen(false);
                            setActiveView('admin');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#141413] text-[#F7F6F2] text-[11px] font-semibold hover:bg-[#9E2A2B] transition-colors cursor-pointer shrink-0"
                        >
                          Panel Admin
                        </button>
                      </div>
                    ) : googleUser ? (
                      <div className="space-y-2.5 pt-1">
                        <div className="flex items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {googleUser.photoURL ? (
                              <img
                                src={googleUser.photoURL}
                                alt={googleUser.displayName || 'Akun Client'}
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 rounded-full object-cover border border-[#141413]/15 shrink-0"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-[#9E2A2B] text-white flex items-center justify-center text-xs font-semibold shrink-0">
                                {(
                                  googleUser.displayName ||
                                  googleUser.username ||
                                  googleUser.email ||
                                  'C'
                                )
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#141413] truncate">
                                {googleUser.displayName || 'Client'}
                                {googleUser.username
                                  ? ` (@${googleUser.username})`
                                  : ''}
                              </p>
                              <p className="text-[11px] text-[#5C5A55] truncate">
                                {googleUser.email}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleGoogleSignOut()}
                            className="px-3 py-1.5 rounded-lg bg-[#9E2A2B] text-white text-[11px] font-semibold hover:bg-[#822021] inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                          >
                            <LogOut className="w-3 h-3 shrink-0" />
                            <span>Keluar (Logout)</span>
                          </button>
                        </div>

                        {/* Pintasan Riwayat Pemesanan Client di dalam Formulir Reservasi */}
                        <div className="pt-2 border-t border-[#141413]/10 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-[#5C5A55]">
                            Riwayat Pemesanan Anda:{' '}
                            <strong className="font-mono text-[#141413] tabular-nums">
                              {clientBookings.length} Pesanan
                            </strong>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenClientOrderHistory(clientBookings[0]?.id)
                            }
                            className="px-2.5 py-1 rounded-lg bg-[#141413] text-[#F7F6F2] text-[11px] font-medium hover:bg-[#2A2A28] transition-colors inline-flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            <FileText className="w-3 h-3 text-[#9E2A2B] shrink-0" />
                            <span>Lihat Riwayat Pemesanan</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3 pt-1">
                        {/* Tab Pilihan: Masuk / Daftar Akun Baru / Lupa Password */}
                        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#EFECE6] border border-[#141413]/10">
                          <button
                            type="button"
                            onClick={() => {
                              setBookingClientAuthMode('login');
                              setInlineAuthFeedback(null);
                            }}
                            className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                              bookingClientAuthMode === 'login'
                                ? 'bg-[#141413] text-[#F7F6F2]'
                                : 'text-[#5C5A55] hover:text-[#141413]'
                            }`}
                          >
                            Masuk Client
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setBookingClientAuthMode('register');
                              setInlineAuthFeedback(null);
                            }}
                            className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                              bookingClientAuthMode === 'register'
                                ? 'bg-[#9E2A2B] text-white'
                                : 'text-[#5C5A55] hover:text-[#141413]'
                            }`}
                          >
                            Daftar Baru
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setBookingClientAuthMode('forgot_password');
                              setInlineForgotStep('request_code');
                              setInlineAuthFeedback(null);
                            }}
                            className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                              bookingClientAuthMode === 'forgot_password'
                                ? 'bg-[#141413] text-[#F7F6F2]'
                                : 'text-[#5C5A55] hover:text-[#141413]'
                            }`}
                          >
                            Lupa Password
                          </button>
                        </div>

                        {inlineAuthFeedback && (
                          <div
                            className={`p-2.5 rounded-xl border text-[11px] space-y-1 ${
                              inlineAuthFeedback.type === 'success'
                                ? 'bg-emerald-900/10 border-emerald-800/30 text-emerald-900'
                                : 'bg-[#9E2A2B]/10 border-[#9E2A2B]/30 text-[#9E2A2B]'
                            }`}
                          >
                            <p className="font-medium">
                              {inlineAuthFeedback.message}
                            </p>
                            {inlineAuthFeedback.codePreview && (
                              <p className="font-mono text-xs font-bold bg-white/90 px-2 py-1 rounded border border-emerald-800/20 text-[#141413]">
                                Kode Verifikasi Gmail:{' '}
                                <span className="text-[#9E2A2B] tracking-widest">
                                  {inlineAuthFeedback.codePreview}
                                </span>
                              </p>
                            )}
                          </div>
                        )}

                        {bookingClientAuthMode === 'login' && (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={inlineLoginUsername}
                              onChange={(e) =>
                                setInlineLoginUsername(e.target.value)
                              }
                              placeholder="Username Client"
                              autoComplete="off"
                              className="w-full px-3 py-2 text-xs bg-white border border-[#141413]/20 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                            />
                            <input
                              type="password"
                              value={inlineLoginPassword}
                              onChange={(e) =>
                                setInlineLoginPassword(e.target.value)
                              }
                              placeholder="Password"
                              autoComplete="new-password"
                              className="w-full px-3 py-2 text-xs bg-white border border-[#141413]/20 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                            />
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setBookingClientAuthMode('forgot_password');
                                  setInlineForgotStep('request_code');
                                  setInlineAuthFeedback(null);
                                }}
                                className="text-[11px] font-medium text-[#9E2A2B] hover:underline cursor-pointer"
                              >
                                Lupa Password? Kirim Kode ke Gmail
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setBookingClientAuthMode('register');
                                  setInlineAuthFeedback(null);
                                }}
                                className="text-[11px] font-medium text-[#5C5A55] hover:text-[#141413] hover:underline cursor-pointer"
                              >
                                Belum punya akun? Daftar
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setInlineAuthFeedback(null);
                                const res = handleClientCredentialLogin(
                                  inlineLoginUsername,
                                  inlineLoginPassword
                                );
                                if (!res.ok) {
                                  setInlineAuthFeedback({
                                    type: 'error',
                                    message:
                                      res.message || 'Gagal masuk akun Client.',
                                  });
                                } else {
                                  setInlineLoginUsername('');
                                  setInlineLoginPassword('');
                                }
                              }}
                              className="w-full py-2.5 px-3.5 rounded-xl bg-[#141413] hover:bg-[#2A2A28] text-[#F7F6F2] text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <KeyRound className="w-3.5 h-3.5 text-[#9E2A2B]" />
                              <span>Masuk ke Halaman Client</span>
                            </button>
                          </div>
                        )}

                        {bookingClientAuthMode === 'register' && (
                          <div className="space-y-2">
                            <p className="text-[11px] text-[#5C5A55]">
                              Buat <strong>Nama Client</strong>,{' '}
                              <strong>Username</strong>, dan{' '}
                              <strong>Password</strong> untuk masuk ke halaman
                              Client:
                            </p>
                            <input
                              type="text"
                              value={inlineRegName}
                              onChange={(e) => setInlineRegName(e.target.value)}
                              placeholder="Nama Client (Nama Lengkap)"
                              autoComplete="off"
                              className="w-full px-3 py-2 text-xs bg-white border border-[#141413]/20 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                            />
                            <input
                              type="text"
                              value={inlineRegUsername}
                              onChange={(e) =>
                                setInlineRegUsername(
                                  e.target.value
                                    .toLowerCase()
                                    .replace(/\s+/g, '')
                                )
                              }
                              placeholder="Username (untuk Login Client)"
                              autoComplete="off"
                              className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#141413]/20 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                            />
                            <input
                              type="email"
                              value={inlineRegEmail}
                              onChange={(e) =>
                                setInlineRegEmail(e.target.value)
                              }
                              placeholder="Alamat Gmail (untuk Kode Lupa Password)"
                              autoComplete="off"
                              className="w-full px-3 py-2 text-xs bg-white border border-[#141413]/20 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                            />
                            <input
                              type="password"
                              value={inlineRegPassword}
                              onChange={(e) =>
                                setInlineRegPassword(e.target.value)
                              }
                              placeholder="Password (minimal 4 karakter)"
                              autoComplete="new-password"
                              className="w-full px-3 py-2 text-xs bg-white border border-[#141413]/20 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setInlineAuthFeedback(null);
                                const res = handleRegisterClient({
                                  clientName: inlineRegName,
                                  username: inlineRegUsername,
                                  password: inlineRegPassword,
                                  email: inlineRegEmail,
                                  whatsapp,
                                });
                                if (!res.ok) {
                                  setInlineAuthFeedback({
                                    type: 'error',
                                    message:
                                      res.message ||
                                      'Gagal mendaftarkan akun Client.',
                                  });
                                } else {
                                  setInlineRegName('');
                                  setInlineRegUsername('');
                                  setInlineRegEmail('');
                                  setInlineRegPassword('');
                                }
                              }}
                              className="w-full py-2.5 px-3.5 rounded-xl bg-[#9E2A2B] hover:bg-[#822021] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <UserPlus className="w-3.5 h-3.5" />
                              <span>Daftar &amp; Masuk ke Halaman Client</span>
                            </button>
                            <div className="pt-1 flex items-center justify-between text-[11px] text-[#5C5A55]">
                              <span>Sudah punya akun?</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setBookingClientAuthMode('login');
                                  setInlineAuthFeedback(null);
                                }}
                                className="font-semibold text-[#9E2A2B] hover:underline cursor-pointer"
                              >
                                Masuk ke Halaman Masuk →
                              </button>
                            </div>
                          </div>
                        )}

                        {bookingClientAuthMode === 'forgot_password' && (
                          <div className="space-y-2">
                            {inlineForgotStep === 'request_code' ? (
                              <>
                                <p className="text-[11px] text-[#5C5A55]">
                                  Masukkan <strong>Email Gmail</strong> atau{' '}
                                  <strong>Username</strong> Anda untuk menerima
                                  kode verifikasi 6 digit:
                                </p>
                                <input
                                  type="text"
                                  value={inlineForgotEmail}
                                  onChange={(e) =>
                                    setInlineForgotEmail(e.target.value)
                                  }
                                  placeholder="Ketik Gmail atau Username Anda"
                                  className="w-full px-3 py-2 text-xs bg-white border border-[#141413]/20 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                                />
                                <button
                                  type="button"
                                  disabled={inlineForgotLoading}
                                  onClick={async () => {
                                    const cleanTarget = inlineForgotEmail
                                      .trim()
                                      .toLowerCase();
                                    if (!cleanTarget) {
                                      setInlineAuthFeedback({
                                        type: 'error',
                                        message:
                                          'Mohon masukkan alamat Gmail atau Username Anda.',
                                      });
                                      return;
                                    }
                                    const matched = registeredClients.find(
                                      (c) =>
                                        c.email.toLowerCase() === cleanTarget ||
                                        c.username.toLowerCase() === cleanTarget
                                    );
                                    if (!matched) {
                                      setInlineAuthFeedback({
                                        type: 'error',
                                        message:
                                          'Akun dengan Gmail/Username tersebut belum terdaftar.',
                                      });
                                      return;
                                    }
                                    setInlineForgotLoading(true);
                                    setInlineAuthFeedback(null);
                                    try {
                                      const resp = await fetch(
                                        '/api/client-auth/send-reset-code',
                                        {
                                          method: 'POST',
                                          headers: {
                                            'Content-Type': 'application/json',
                                          },
                                          body: JSON.stringify({
                                            emailOrUsername: matched.email,
                                          }),
                                        }
                                      );
                                      const data = await resp.json();
                                      if (data?.ok) {
                                        setInlineForgotStep('verify_code');
                                        setInlineAuthFeedback({
                                          type: 'success',
                                          message:
                                            data.message ||
                                            `Kode verifikasi telah dikirim ke Gmail ${matched.email}.`,
                                          codePreview: data.verificationCode,
                                        });
                                      } else {
                                        setInlineAuthFeedback({
                                          type: 'error',
                                          message:
                                            data?.error ||
                                            'Gagal mengirim kode ke Gmail.',
                                        });
                                      }
                                    } catch {
                                      setInlineAuthFeedback({
                                        type: 'error',
                                        message:
                                          'Gagal menghubungi server pengiriman kode Gmail.',
                                      });
                                    } finally {
                                      setInlineForgotLoading(false);
                                    }
                                  }}
                                  className="w-full py-2.5 px-3.5 rounded-xl bg-[#9E2A2B] hover:bg-[#822021] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                                >
                                  <Mail className="w-3.5 h-3.5" />
                                  <span>
                                    {inlineForgotLoading
                                      ? 'Mengirim Kode ke Gmail...'
                                      : 'Kirim Kode Verifikasi ke Gmail'}
                                  </span>
                                </button>
                              </>
                            ) : (
                              <>
                                <p className="text-[11px] text-[#5C5A55]">
                                  Masukkan <strong>Kode 6 Digit</strong> yang
                                  dikirim ke Gmail Anda dan buat{' '}
                                  <strong>Password Baru</strong>:
                                </p>
                                <input
                                  type="text"
                                  value={inlineForgotCode}
                                  onChange={(e) =>
                                    setInlineForgotCode(
                                      e.target.value.replace(/\D/g, '').slice(0, 6)
                                    )
                                  }
                                  placeholder="Kode 6 Digit dari Gmail"
                                  className="w-full px-3 py-2 text-xs font-mono font-bold tracking-widest bg-white border border-[#141413]/20 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                                />
                                <input
                                  type="password"
                                  value={inlineForgotNewPassword}
                                  onChange={(e) =>
                                    setInlineForgotNewPassword(e.target.value)
                                  }
                                  placeholder="Password Baru (minimal 4 karakter)"
                                  autoComplete="new-password"
                                  className="w-full px-3 py-2 text-xs bg-white border border-[#141413]/20 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                                />
                                <button
                                  type="button"
                                  disabled={inlineForgotLoading}
                                  onClick={async () => {
                                    if (
                                      !inlineForgotCode ||
                                      inlineForgotCode.length < 4
                                    ) {
                                      setInlineAuthFeedback({
                                        type: 'error',
                                        message:
                                          'Mohon masukkan kode verifikasi 6 digit dari Gmail.',
                                      });
                                      return;
                                    }
                                    if (
                                      !inlineForgotNewPassword ||
                                      inlineForgotNewPassword.length < 4
                                    ) {
                                      setInlineAuthFeedback({
                                        type: 'error',
                                        message:
                                          'Password baru minimal 4 karakter.',
                                      });
                                      return;
                                    }
                                    const cleanTarget = inlineForgotEmail
                                      .trim()
                                      .toLowerCase();
                                    const matched = registeredClients.find(
                                      (c) =>
                                        c.email.toLowerCase() === cleanTarget ||
                                        c.username.toLowerCase() === cleanTarget
                                    );
                                    setInlineForgotLoading(true);
                                    try {
                                      const resp = await fetch(
                                        '/api/client-auth/verify-reset-code',
                                        {
                                          method: 'POST',
                                          headers: {
                                            'Content-Type': 'application/json',
                                          },
                                          body: JSON.stringify({
                                            emailOrUsername:
                                              matched?.email || cleanTarget,
                                            code: inlineForgotCode,
                                            newPassword:
                                              inlineForgotNewPassword,
                                          }),
                                        }
                                      );
                                      const data = await resp.json();
                                      if (data?.ok) {
                                        handleResetClientPassword(
                                          matched?.email || cleanTarget,
                                          inlineForgotNewPassword
                                        );
                                        setBookingClientAuthMode('login');
                                        setInlineLoginUsername(
                                          matched?.username || cleanTarget
                                        );
                                        setInlineForgotCode('');
                                        setInlineForgotNewPassword('');
                                        setInlineAuthFeedback({
                                          type: 'success',
                                          message:
                                            'Password berhasil diubah! Silakan masuk dengan password baru Anda.',
                                        });
                                      } else {
                                        setInlineAuthFeedback({
                                          type: 'error',
                                          message:
                                            data?.error ||
                                            'Kode verifikasi tidak sesuai.',
                                        });
                                      }
                                    } catch {
                                      setInlineAuthFeedback({
                                        type: 'error',
                                        message:
                                          'Gagal memverifikasi kode pemulihan.',
                                      });
                                    } finally {
                                      setInlineForgotLoading(false);
                                    }
                                  }}
                                  className="w-full py-2.5 px-3.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Simpan Password Baru</span>
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 1. Tanggal Acara & Kalender yang Sudah Terisi (Khusus Klien Hanya Bisa Melihat Kalender Terisi & Jadwal Libur Studio) */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <label
                        htmlFor="booking-date-input"
                        className="font-medium text-[#141413]"
                      >
                        01. Tanggal Acara, Kalender Terisi &amp; Jadwal Libur
                      </label>
                      <input
                        id="booking-date-input"
                        type="date"
                        min="2026-10-08"
                        max="2027-12-31"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="px-2.5 py-1 text-xs font-mono tabular-nums bg-[#F7F6F2] border border-[#141413]/15 rounded-lg text-[#141413]"
                      />
                    </div>

                    {dateScheduleAvailability.isFullDayHoliday && (
                      <div
                        role="alert"
                        className="p-3 rounded-xl bg-[#9E2A2B]/10 border-2 border-[#9E2A2B]/40 text-xs text-[#9E2A2B] space-y-1"
                      >
                        <p className="font-bold flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>
                            Tanggal {eventDate} Libur Studio (Tidak Buka Reservasi)
                          </span>
                        </p>
                        <p className="text-[11px] text-[#141413]">
                          Keterangan Admin:{' '}
                          <strong>
                            {dateScheduleAvailability.holidayReason ||
                              'Jadwal Libur Studio'}
                          </strong>
                          . Silakan pilih tanggal acara lain yang tersedia.
                        </p>
                      </div>
                    )}

                    {/* Kalender yang Sudah Terisi & Jadwal Libur Studio */}
                    <div className="p-3 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#141413] inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#9E2A2B]" />
                          <span>
                            Kalender Jadwal Terisi &amp; Jadwal Libur Studio
                          </span>
                        </span>
                        <span className="text-[10px] font-mono text-[#9E2A2B] font-semibold">
                          {bookings.length} Terisi ·{' '}
                          {(studioConfig.holidays || []).length} Libur
                        </span>
                      </div>

                      <div className="max-h-40 overflow-y-auto divide-y divide-[#141413]/10 pr-1">
                        {(studioConfig.holidays || []).map((hol) => {
                          const isSelectedHol =
                            eventDate === hol.date ||
                            Boolean(
                              hol.endDate &&
                                eventDate >= hol.date &&
                                eventDate <= hol.endDate
                            );
                          const dateRangeLabel =
                            hol.endDate && hol.endDate > hol.date
                              ? `${hol.date} s/d ${hol.endDate}`
                              : hol.date;
                          const hoursInfo = hol.isFullDay
                            ? 'Tutup Seharian Penuh'
                            : `Libur Jam ${(hol.closedFinishHours || []).join(', ')} WIB`;
                          return (
                            <button
                              key={hol.id}
                              type="button"
                              onClick={() => setEventDate(hol.date)}
                              className={`w-full py-1.5 px-2 text-left flex items-center justify-between gap-2 text-[11px] rounded transition-colors cursor-pointer ${
                                isSelectedHol
                                  ? 'bg-[#9E2A2B]/15 font-semibold'
                                  : 'bg-[#9E2A2B]/5 hover:bg-[#9E2A2B]/10'
                              }`}
                            >
                              <span className="font-mono text-[#9E2A2B] font-bold tabular-nums">
                                {dateRangeLabel}
                              </span>
                              <span className="text-[#141413] truncate">
                                {hol.reason || 'Jadwal Libur Studio'} ({hoursInfo})
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-[#9E2A2B] text-white text-[10px] font-semibold shrink-0">
                                Libur Studio
                              </span>
                            </button>
                          );
                        })}

                        {bookings.map((b) => {
                          const timeSummary =
                            b.prepLockTime && b.targetFinishTime
                              ? `Mulai jam ${b.prepLockTime} – Selesai jam ${b.targetFinishTime} WIB`
                              : formatScheduleTimeLabel(
                                  b.timeSlotLabel,
                                  b.makeupStartTime || b.prepLockTime,
                                  b.targetFinishTime
                                );
                          const isSelectedDate = b.eventDate === eventDate;
                          return (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => setEventDate(b.eventDate)}
                              className={`w-full py-1.5 px-2 text-left flex items-center justify-between gap-2 text-[11px] rounded transition-colors cursor-pointer ${
                                isSelectedDate
                                  ? 'bg-[#9E2A2B]/10 font-semibold'
                                  : 'hover:bg-[#EFECE6]/70'
                              }`}
                            >
                              <span className="font-mono text-[#141413] tabular-nums">
                                {b.eventDate}
                              </span>
                              <span className="font-mono text-[#5C5A55]">
                                {timeSummary}
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-[#9E2A2B]/10 text-[#9E2A2B] text-[10px] font-semibold shrink-0">
                                Sudah Terisi
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* 2. Pilihan Jam Selesai Make-Up (Hanya Ada Jam Selesai, Estimasi Mulai Otomatis dari Durasi Admin) */}
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="booking-finish-time-select"
                        className="text-xs font-semibold text-[#141413]"
                      >
                        02. Pilih Jam Selesai Make-Up ({selectedPackage.categoryLabel.split(',')[0]})
                      </label>
                      <span className="text-[11px] font-mono text-[#9E2A2B] font-semibold">
                        {liveCustomFinishImpact.totalPeople} Orang · Durasi {liveCustomFinishImpact.lockDurationLabel}
                      </span>
                    </div>

                    {/* Tanggal Make-Up */}
                    <div>
                      <label
                        htmlFor="schedule-makeup-date-input"
                        className="block text-[11px] font-semibold text-[#141413] mb-1"
                      >
                        Tanggal Make-Up
                      </label>
                      <input
                        id="schedule-makeup-date-input"
                        type="date"
                        min="2026-10-08"
                        max="2027-12-31"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono font-semibold tabular-nums bg-[#F7F6F2] border border-[#141413]/20 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                      />
                    </div>

                    {/* Jumlah Orang & Tambahan Orang Tua / Keluarga */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label
                          htmlFor="person-count-select"
                          className="block text-[11px] font-semibold text-[#141413] mb-1"
                        >
                          Jumlah Orang ({selectedPackage.categoryLabel.split(',')[0]})
                        </label>
                        <select
                          id="person-count-select"
                          value={personCount}
                          onChange={(e) =>
                            setPersonCount(
                              Math.max(1, parseInt(e.target.value, 10) || 1)
                            )
                          }
                          className="w-full px-3 py-2 text-xs font-medium bg-[#F7F6F2] border border-[#141413]/20 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                        >
                          {[1, 2, 3, 4, 5, 6].map((cnt) => (
                            <option key={cnt} value={cnt}>
                              Pesan {cnt} Orang
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="family-makeup-select"
                          className="block text-[11px] font-semibold text-[#141413] mb-1"
                        >
                          Tambahan Make-Up Orang Tua / Keluarga
                        </label>
                        <select
                          id="family-makeup-select"
                          value={familyMakeupQty}
                          onChange={(e) => {
                            const nextQty = Math.max(
                              0,
                              parseInt(e.target.value, 10) || 0
                            );
                            setAddOnQuantities((prev) => ({
                              ...prev,
                              'addon-family-makeup': nextQty,
                            }));
                          }}
                          className="w-full px-3 py-2 text-xs font-medium bg-[#F7F6F2] border border-[#141413]/20 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                        >
                          {[0, 1, 2, 3, 4, 5].map((fQty) => (
                            <option key={fQty} value={fQty}>
                              {fQty === 0
                                ? 'Tanpa Tambahan Orang Tua / Keluarga (0 Orang)'
                                : `+${fQty} Orang Tua / Keluarga`}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Menu Dropdown: Pilih Jam Selesai Make-Up (Hanya Ada Jam Selesai Sesuai Estimasi Admin) */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label
                          htmlFor="booking-finish-time-select"
                          className="text-[11px] font-semibold text-[#9E2A2B]"
                        >
                          Menu Pilihan Jam Selesai Make-Up
                        </label>
                        <span className="text-[10px] text-[#5C5A55]">
                          Estimasi Durasi: {liveCustomFinishImpact.lockDurationLabel}
                        </span>
                      </div>
                      <select
                        id="booking-finish-time-select"
                        value={selectedFinishTime}
                        onChange={(e) =>
                          setSelectedFinishTime(e.target.value)
                        }
                        className="w-full px-3 py-2.5 text-xs font-mono font-semibold bg-[#F7F6F2] border-2 border-[#9E2A2B]/40 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                      >
                        {FINISH_TIME_OPTIONS.map((opt) => {
                          const optImpact = getCustomFinishLockImpact(
                            opt.finishTime,
                            timeSlots,
                            {
                              isAkadResepsi: false,
                              personCount,
                              familyMakeupQty,
                              packageDurationMinutes:
                                selectedPackage?.durationMinutes,
                              packageItem: selectedPackage,
                            }
                          );
                          const directLocked = Boolean(
                            dateScheduleAvailability.lockedFinishTimesMap[
                              opt.finishTime
                            ]
                          );
                          const conflictingBookedHours = Object.keys(
                            optImpact.lockedFinishHoursMap
                          ).filter(
                            (hKey) =>
                              dateScheduleAvailability.lockedFinishTimesMap[
                                hKey
                              ]
                          );
                          const isUnavailable =
                            directLocked ||
                            conflictingBookedHours.length > 0;

                          return (
                            <option
                              key={opt.id}
                              value={opt.finishTime}
                              disabled={isUnavailable}
                            >
                              Selesai Pukul {opt.finishTime} WIB (Estimasi Mulai jam{' '}
                              {optImpact.lockStartTime} – Selesai jam{' '}
                              {opt.finishTime} WIB)
                              {isUnavailable
                                ? ' — [Sudah Terisi / Tidak Bisa Dipesan]'
                                : ' — [Tersedia]'}
                            </option>
                          );
                        })}
                      </select>
                      <p className="text-[10px] text-[#5C5A55] mt-1">
                        * Pilihlah jam acara / jam selesai make-up yang Anda butuhkan. Jam mulai otomatis dihitung mundur berdasarkan estimasi pengerjaan MUA ({liveCustomFinishImpact.lockDurationLabel}).
                      </p>
                    </div>

                    {/* Ringkasan Rentang Waktu Mulai & Selesai Make-Up */}
                    <div className="p-3 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 text-[11px]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#141413]">
                          Jadwal Make-Up ({liveCustomFinishImpact.totalPeople} Orang):{' '}
                          <span className="font-mono text-[#9E2A2B]">
                            Selesai Pukul {liveCustomFinishImpact.lockEndTime} WIB
                          </span>
                        </span>
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#9E2A2B]/10 text-[#9E2A2B] font-semibold">
                          Estimasi Mulai jam {liveCustomFinishImpact.lockStartTime} – Selesai jam{' '}
                          {liveCustomFinishImpact.lockEndTime} WIB ({liveCustomFinishImpact.lockDurationLabel})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 3. Lokasi Maps & Transport */}
                  <div className="space-y-2 pt-2 border-t border-[#141413]/10">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#141413]">
                        03. Lokasi & Transport
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowMapsPicker(!showMapsPicker)}
                        className="text-[11px] font-medium text-[#9E2A2B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <MapPin className="w-3 h-3" />
                        <span>
                          {showMapsPicker ? 'Sembunyikan Peta' : 'Pilih di Peta'}
                        </span>
                      </button>
                    </div>

                    {showMapsPicker ? (
                      <GoogleMapsDistancePicker
                        originAddress={studioConfig.homeBaseOrigin}
                        onRouteCalculated={handleAccurateMapsRouteCalculated}
                        liveBreakdown={liveTransportBreakdown}
                      />
                    ) : (
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 text-xs">
                        <span className="text-[#5C5A55]">Total Biaya Transport</span>
                        <span className="font-mono font-semibold text-[#9E2A2B] tabular-nums">
                          {formatIDR(liveTransportBreakdown.totalTransportFee)}
                        </span>
                      </div>
                    )}

                    {/* Wajib: Detail Alamat Lengkap Lokasi Rias */}
                    <div className="p-3 rounded-xl bg-[#F7F6F2] border border-[#9E2A2B]/35 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="client-detail-alamat-lokasi"
                          className="text-xs font-semibold text-[#141413] flex items-center gap-1.5"
                        >
                          <MapPin className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
                          <span>Detail Alamat Lengkap Lokasi Rias</span>
                        </label>
                        <span className="text-[10px] font-semibold text-[#9E2A2B] uppercase tracking-wider">
                          * Wajib Diisi
                        </span>
                      </div>
                      {venueAddress.trim() && (
                        <p className="text-[11px] text-[#5C5A55]">
                          Titik Maps:{' '}
                          <span className="font-medium text-[#141413]">
                            {venueAddress}
                          </span>
                        </p>
                      )}
                      <textarea
                        id="client-detail-alamat-lokasi"
                        rows={2}
                        required
                        value={venueAddressDetail}
                        onChange={(e) => {
                          setVenueAddressDetail(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        placeholder="Wajib diisi: Nama jalan, No. rumah / blok, RT/RW, nama gedung / hotel & nomor kamar, atau patokan lokasi..."
                        className="w-full px-3 py-2 text-xs bg-white border border-[#141413]/20 rounded-lg text-[#141413] focus:outline-none focus:border-[#9E2A2B] resize-y"
                      />
                      <p className="text-[10px] text-[#5C5A55]">
                        Mohon tuliskan detail alamat selengkap mungkin agar tim MUA dapat menuju lokasi tepat waktu.
                      </p>
                    </div>
                  </div>

                  {/* 4. Add-Ons (Collapsible/Minimal) */}
                  {addOns.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-[#141413]/10">
                      <p className="text-xs font-medium text-[#141413]">
                        04. Layanan Tambahan (Opsional)
                      </p>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                        {addOns.map((addon) => {
                          const qty = addOnQuantities[addon.id] || 0;
                          return (
                            <div
                              key={addon.id}
                              className="p-2 rounded-lg bg-[#F7F6F2] border border-[#141413]/10 flex items-center justify-between gap-2 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="font-medium text-[#141413] truncate">
                                  {addon.name}
                                </div>
                                <div className="font-mono text-[11px] text-[#5C5A55] tabular-nums">
                                  {formatIDR(addon.price)} / {addon.unitLabel}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleAdjustAddOn(
                                      addon.id,
                                      -1,
                                      addon.maxQuantity ?? 10
                                    )
                                  }
                                  disabled={qty === 0}
                                  className="w-6 h-6 rounded border border-[#141413]/15 flex items-center justify-center text-[#141413] disabled:opacity-30 cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-4 text-center font-mono text-xs font-semibold tabular-nums">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleAdjustAddOn(
                                      addon.id,
                                      1,
                                      addon.maxQuantity ?? 10
                                    )
                                  }
                                  disabled={qty >= (addon.maxQuantity ?? 10)}
                                  className="w-6 h-6 rounded border border-[#141413]/15 flex items-center justify-center text-[#141413] disabled:opacity-30 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 5. Data Klien */}
                  <div className="space-y-2 pt-2 border-t border-[#141413]/10">
                    <p className="text-xs font-medium text-[#141413]">
                      05. Data Pemesan
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="Nama Lengkap *"
                        className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                      />
                      <input
                        type="tel"
                        required
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="No. WhatsApp Aktif *"
                        className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="client-detail-alamat-pemesan"
                          className="text-[11px] font-medium text-[#141413]"
                        >
                          Detail Alamat Lengkap Lokasi Rias{' '}
                          <span className="text-[#9E2A2B] font-semibold">
                            * Wajib
                          </span>
                        </label>
                      </div>
                      <input
                        id="client-detail-alamat-pemesan"
                        type="text"
                        required
                        value={venueAddressDetail}
                        onChange={(e) => {
                          setVenueAddressDetail(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        placeholder="Wajib diisi: Nama jalan, No. rumah/blok, RT/RW, gedung/hotel & kamar, patokan..."
                        className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#9E2A2B]/35 rounded-xl text-[#141413] focus:outline-none focus:border-[#9E2A2B]"
                      />
                    </div>
                    <input
                      type="text"
                      value={specialNotes}
                      onChange={(e) => setSpecialNotes(e.target.value)}
                      placeholder="Catatan tambahan (opsional)..."
                      className="w-full px-3 py-2 text-xs bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413]"
                    />
                  </div>

                  {/* Masukkan Kode Promo / Voucher Diskon (Untuk Client) */}
                  <div
                    id="loyalty-stamp-booking-box"
                    className="space-y-2.5 pt-2 border-t border-[#141413]/10"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#141413] flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
                        <span>
                          Stamp Loyalitas Client (5x Pesan = Gratis Make-Up Reguler)
                        </span>
                      </p>
                      <span className="font-mono text-[11px] font-bold text-[#9E2A2B] tabular-nums">
                        {googleUser
                          ? `${clientLoyaltyStamps.currentStampProgress}/${LOYALTY_STAMPS_REQUIRED} Stamp`
                          : '0/5 Stamp'}
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 space-y-2.5">
                      <div className="grid grid-cols-6 gap-1.5">
                        {clientLoyaltyStamps.stampSlots.map((slot) => (
                          <div
                            key={slot.slotNumber}
                            className={`py-1.5 px-1 rounded-lg border text-center flex flex-col items-center justify-center ${
                              googleUser && slot.isFilled
                                ? 'bg-[#9E2A2B] text-white border-[#9E2A2B]'
                                : 'bg-[#EFECE6]/70 text-[#5C5A55] border-[#141413]/15 border-dashed'
                            }`}
                          >
                            <span className="font-mono text-[10px] font-bold">
                              {googleUser && slot.isFilled
                                ? `✓ #${slot.slotNumber}`
                                : `#${slot.slotNumber}`}
                            </span>
                            <span className="text-[8px] truncate max-w-full">
                              {googleUser && slot.isFilled ? 'Terisi' : 'Stamp'}
                            </span>
                          </div>
                        ))}
                        <div
                          className={`py-1.5 px-1 rounded-lg border text-center flex flex-col items-center justify-center ${
                            googleUser &&
                            clientLoyaltyStamps.canClaimFreeRegularMakeup
                              ? 'bg-emerald-800 text-white border-emerald-800'
                              : 'bg-[#EFECE6] text-[#9E2A2B] border-[#9E2A2B]/30'
                          }`}
                        >
                          <Gift className="w-3 h-3 shrink-0" />
                          <span className="text-[8px] font-bold leading-tight mt-0.5">
                            Gratis
                          </span>
                        </div>
                      </div>

                      <p className="text-[11px] text-[#5C5A55] leading-relaxed">
                        Setiap <strong className="text-[#141413]">5x pemesanan</strong> mendapat{' '}
                        <strong className="text-[#9E2A2B]">
                          Gratis 1x Make-Up Reguler ({formatIDR(regularMakeupPackage.price)})
                        </strong>
                        . Gratis hanya untuk biaya make-up saja, sedangkan{' '}
                        <strong className="text-[#141413]">
                          biaya Transport tetap dibayar
                        </strong>
                        .
                      </p>

                      {googleUser &&
                        clientLoyaltyStamps.canClaimFreeRegularMakeup && (
                          <div className="pt-1 space-y-2">
                            {isClaimingLoyaltyFreeMakeup &&
                              !isSelectedRegularMakeup && (
                                <div className="p-2.5 rounded-lg bg-amber-100 border border-amber-300 text-[11px] text-amber-950 flex items-center justify-between gap-2">
                                  <span>
                                    Hadiah 5 Stamp khusus untuk paket{' '}
                                    <strong>Make-Up Reguler</strong>.
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedPackageId(
                                        regularMakeupPackage.id
                                      );
                                      setPersonCount(1);
                                    }}
                                    className="px-2.5 py-1 rounded bg-[#9E2A2B] text-white text-[10px] font-semibold cursor-pointer shrink-0"
                                  >
                                    Pilih Make-Up Reguler
                                  </button>
                                </div>
                              )}

                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  if (!isClaimingLoyaltyFreeMakeup) {
                                    setSelectedPackageId(
                                      regularMakeupPackage.id
                                    );
                                    setPersonCount(1);
                                    setIsClaimingLoyaltyFreeMakeup(true);
                                  } else {
                                    setIsClaimingLoyaltyFreeMakeup(false);
                                  }
                                }}
                                className={`w-full py-2 px-3 rounded-xl text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                                  isLoyaltyFreeActive
                                    ? 'bg-emerald-800 text-white hover:bg-emerald-900'
                                    : 'bg-[#9E2A2B] text-white hover:bg-[#822021]'
                                }`}
                              >
                                <Gift className="w-3.5 h-3.5 shrink-0" />
                                <span>
                                  {isLoyaltyFreeActive
                                    ? 'Gratis Make-Up Reguler Aktif (Klik untuk Batal)'
                                    : 'Gunakan 5 Stamp: Gratis 1x Make-Up Reguler'}
                                </span>
                              </button>
                            </div>

                            {isLoyaltyFreeActive && (
                              <div className="p-2.5 rounded-xl bg-emerald-900/10 border border-emerald-800/25 text-[11px] text-emerald-900 space-y-1">
                                <div className="flex items-center justify-between font-semibold">
                                  <span>
                                    ✓ Klaim 5 Stamp: Gratis 1x Make-Up Reguler
                                  </span>
                                  <span className="font-mono">
                                    -{formatIDR(loyaltyFreeMakeupDiscount)}
                                  </span>
                                </div>
                                <p className="text-[10px] text-emerald-800">
                                  Biaya jasa Make-Up Reguler menjadi{' '}
                                  <strong>Rp 0 (Gratis)</strong>. Biaya Transport (
                                  <strong>
                                    {formatIDR(
                                      liveTransportBreakdown.totalTransportFee
                                    )}
                                  </strong>
                                  ) tetap dibayar sesuai lokasi.
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                    </div>
                  </div>

                  {/* Masukkan Kode Promo / Voucher Diskon (Untuk Client) */}
                  <div className="space-y-2 pt-2 border-t border-[#141413]/10">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-[#141413] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
                        <span>Masukkan Kode Promo / Voucher Diskon</span>
                      </p>
                      {appliedPromoObj && promoDiscountAmount > 0 && (
                        <span className="text-[11px] font-semibold text-emerald-800">
                          Hemat {formatIDR(promoDiscountAmount)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={promoCodeInput}
                        onChange={(e) => {
                          setPromoCodeInput(e.target.value.toUpperCase());
                          setPromoError(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleApplyPromoCode();
                          }
                        }}
                        placeholder="Masukkan kode promo (jika ada)..."
                        className="flex-1 px-3 py-2 text-xs font-mono font-semibold uppercase bg-[#F7F6F2] border border-[#141413]/15 rounded-xl text-[#141413] placeholder:font-sans placeholder:normal-case placeholder:font-normal"
                      />
                      {appliedPromoCode ? (
                        <button
                          type="button"
                          onClick={handleRemovePromoCode}
                          className="px-3.5 py-2 rounded-xl bg-stone-200 text-[#141413] text-xs font-semibold hover:bg-stone-300 transition-colors cursor-pointer shrink-0"
                        >
                          Hapus Promo
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleApplyPromoCode()}
                          className="px-3.5 py-2 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-semibold hover:bg-[#9E2A2B] transition-colors cursor-pointer shrink-0"
                        >
                          Pakai Promo
                        </button>
                      )}
                    </div>

                    {promoError && (
                      <p className="text-[11px] text-[#9E2A2B] font-medium">
                        {promoError}
                      </p>
                    )}

                    {appliedPromoObj && promoDiscountAmount > 0 && (
                      <div className="p-2.5 rounded-xl bg-emerald-900/10 border border-emerald-800/25 flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <p className="font-semibold text-emerald-900 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              Promo {appliedPromoObj.code} Terpasang —{' '}
                              {appliedPromoObj.title}
                            </span>
                          </p>
                          {promoSuccessMsg && (
                            <p className="text-[10px] text-emerald-800 mt-0.5">
                              {promoSuccessMsg}
                            </p>
                          )}
                        </div>
                        <span className="font-mono font-bold text-emerald-900 shrink-0 tabular-nums">
                          -{formatIDR(promoDiscountAmount)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* 6. Pembayaran QRIS Terkunci (Hanya DP 50% atau Harga Full 100%) */}
                  <div className="space-y-2.5 pt-2 border-t border-[#141413]/10">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-[#141413]">
                        06. T&amp;C &amp; Pilihan Pembayaran (DP 50% / Harga Full)
                      </p>
                      <span className="text-[11px] font-mono text-[#5C5A55]">
                        QRIS {QRIS_MERCHANT_INFO.merchantName}
                      </span>
                    </div>

                    {/* Terms & Conditions (Syarat & Ketentuan Sebelum Pembayaran) */}
                    <div
                      id="client-tnc-before-payment-box"
                      className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/20 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#141413]/10">
                        <span className="text-xs font-semibold text-[#141413] flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
                          <span>
                            {studioConfig.termsAndConditionsTitle ||
                              'Terms & Conditions (Syarat & Ketentuan Pembayaran)'}
                          </span>
                        </span>
                        <span className="text-[10px] font-semibold text-[#9E2A2B] uppercase tracking-wider shrink-0">
                          * Wajib Setuju
                        </span>
                      </div>

                      <ul className="space-y-1.5 text-[11px] text-[#5C5A55] leading-relaxed max-h-40 overflow-y-auto pr-1">
                        {resolveTermsAndConditionsList(studioConfig).map(
                          (note, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="font-mono font-bold text-[#9E2A2B] shrink-0">
                                {idx + 1}.
                              </span>
                              <span className="text-[#141413]/90">{note}</span>
                            </li>
                          )
                        )}
                      </ul>

                      <label className="pt-2 border-t border-[#141413]/10 flex items-start gap-2.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={agreedToTerms}
                          onChange={(e) => {
                            setAgreedToTerms(e.target.checked);
                            if (formError) setFormError(null);
                          }}
                          className="mt-0.5 w-4 h-4 accent-[#9E2A2B] rounded cursor-pointer shrink-0"
                        />
                        <span className="text-[11px] font-semibold text-[#141413] leading-snug">
                          Saya telah membaca, memahami, dan menyetujui seluruh{' '}
                          <span className="text-[#9E2A2B]">
                            Terms &amp; Conditions (Syarat &amp; Ketentuan)
                          </span>{' '}
                          sebelum melakukan pembayaran.
                        </span>
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentPlan('dp_50')}
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          paymentPlan === 'dp_50'
                            ? 'bg-[#141413] text-[#F7F6F2] border-[#141413]'
                            : 'bg-[#F7F6F2] text-[#141413] border-[#141413]/10 hover:border-[#141413]/30'
                        }`}
                      >
                        <div className="text-xs font-semibold">
                          Down Payment (DP 50%)
                        </div>
                        <div
                          className={`font-mono text-xs font-semibold tabular-nums mt-0.5 ${
                            paymentPlan === 'dp_50'
                              ? 'text-[#F7F6F2]'
                              : 'text-[#9E2A2B]'
                          }`}
                        >
                          {formatIDR(Math.round(totalAmount * 0.5))}
                        </div>
                        <div
                          className={`text-[10px] mt-0.5 ${
                            paymentPlan === 'dp_50'
                              ? 'text-[#F7F6F2]/75'
                              : 'text-[#5C5A55]'
                          }`}
                        >
                          Pelunasan H-1 acara
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentPlan('full_100')}
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          paymentPlan === 'full_100'
                            ? 'bg-[#9E2A2B] text-white border-[#9E2A2B]'
                            : 'bg-[#F7F6F2] text-[#141413] border-[#141413]/10 hover:border-[#141413]/30'
                        }`}
                      >
                        <div className="text-xs font-semibold">
                          Harga Full (100%)
                        </div>
                        <div
                          className={`font-mono text-xs font-semibold tabular-nums mt-0.5 ${
                            paymentPlan === 'full_100'
                              ? 'text-white'
                              : 'text-[#9E2A2B]'
                          }`}
                        >
                          {formatIDR(totalAmount)}
                        </div>
                        <div
                          className={`text-[10px] mt-0.5 ${
                            paymentPlan === 'full_100'
                              ? 'text-white/80'
                              : 'text-[#5C5A55]'
                          }`}
                        >
                          Langsung lunas 100%
                        </div>
                      </button>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 space-y-2 text-[11px] text-[#5C5A55]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#141413]">
                          <Lock className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
                          <span>
                            QRIS Resmi{' '}
                            {studioConfig.qrisMerchantName ||
                              QRIS_MERCHANT_INFO.merchantName}{' '}
                            (
                            {studioConfig.qrisNmid || QRIS_MERCHANT_INFO.nmid})
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setQrisModalBooking(null);
                            setIsQRISModalOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#141413] text-[#F7F6F2] font-medium hover:bg-[#2A2A28] transition-colors inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <QrCode className="w-3 h-3" />
                          <span>Lihat QRIS & Rekening</span>
                        </button>
                      </div>

                      {/* Bank Accounts Preview (Managed by Admin in Dashboard Admin) */}
                      {(studioConfig.bankAccounts &&
                      studioConfig.bankAccounts.length > 0
                        ? studioConfig.bankAccounts
                        : DEFAULT_BANK_ACCOUNTS
                      )
                        .filter((acc) => acc.isActive !== false)
                        .map((acc) => (
                          <div
                            key={acc.id}
                            className="pt-1.5 border-t border-[#141413]/10 flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <CreditCard className="w-3 h-3 text-[#9E2A2B] shrink-0" />
                              <span className="font-semibold text-[#141413]">
                                {acc.bankName}
                              </span>
                              <span className="font-mono font-bold text-[#9E2A2B] tabular-nums">
                                {acc.accountNumber}
                              </span>
                              <span className="truncate text-[#5C5A55]">
                                a.n. {acc.accountHolder}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                navigator.clipboard?.writeText(
                                  acc.accountNumber
                                )
                              }
                              className="px-2 py-0.5 rounded bg-[#EFECE6] border border-[#141413]/15 text-[10px] font-medium text-[#141413] hover:bg-[#141413] hover:text-[#F7F6F2] inline-flex items-center gap-1 cursor-pointer shrink-0"
                            >
                              <Copy className="w-2.5 h-2.5" />
                              <span>Salin</span>
                            </button>
                          </div>
                        ))}
                    </div>

                    {/* Bagian Klien: Hanya Bisa Kirim Foto Bukti Pembayaran */}
                    <div className="p-3 rounded-xl bg-[#F7F6F2] border border-[#9E2A2B]/30 space-y-2">
                      <input
                        ref={clientProofInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              setClientDraftProofPhoto(reader.result);
                              setClientDraftProofFileName(file.name);
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                        className="hidden"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-[#141413]">
                            Kirim Foto Bukti Pembayaran
                          </p>
                          <p className="text-[10px] text-[#5C5A55]">
                            Klien hanya dapat mengirimkan foto bukti pembayaran.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => clientProofInputRef.current?.click()}
                          className="px-2.5 py-1.5 rounded-lg bg-[#9E2A2B] text-white text-[11px] font-medium hover:bg-[#822021] transition-colors inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Upload className="w-3 h-3" />
                          <span>
                            {clientDraftProofPhoto
                              ? 'Ganti Foto Bukti'
                              : 'Pilih Foto Bukti'}
                          </span>
                        </button>
                      </div>

                      {clientDraftProofPhoto && (
                        <div className="pt-2 border-t border-[#141413]/10 flex items-center gap-2.5">
                          <img
                            src={clientDraftProofPhoto}
                            alt="Foto Bukti Pembayaran Klien"
                            className="w-12 h-12 rounded-lg object-cover border border-[#141413]/15 bg-white shrink-0"
                          />
                          <div className="min-w-0 text-[11px]">
                            <p className="font-semibold text-emerald-800 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>Foto Bukti Siap Dikirim</span>
                            </p>
                            <p className="text-[#5C5A55] font-mono truncate">
                              {clientDraftProofFileName}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 space-y-1.5 text-xs">
                    <div className="flex justify-between text-[#5C5A55]">
                      <span className="truncate pr-2">
                        {selectedPackage.name}
                        {effectivePersonCount > 1
                          ? ` (${effectivePersonCount} Orang)`
                          : ''}
                      </span>
                      <span className="font-mono tabular-nums text-[#141413] shrink-0">
                        {formatIDR(basePackageTotal)}
                      </span>
                    </div>
                    {isLoyaltyFreeActive && (
                      <>
                        <div className="flex justify-between text-emerald-800 font-semibold">
                          <span>
                            Klaim 5 Stamp (Gratis 1x Make-Up Reguler)
                          </span>
                          <span className="font-mono tabular-nums">
                            -{formatIDR(loyaltyFreeMakeupDiscount)}
                          </span>
                        </div>
                        <div className="flex justify-between text-emerald-900 font-semibold">
                          <span>Biaya Make-Up Setelah Stamp</span>
                          <span className="font-mono tabular-nums">
                            {makeupTotalAfterLoyalty === 0
                              ? 'Rp 0 (GRATIS)'
                              : formatIDR(makeupTotalAfterLoyalty)}
                          </span>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between text-[#5C5A55]">
                      <span>
                        {isLoyaltyFreeActive
                          ? 'Biaya Transport (Tetap Bayar)'
                          : 'Transport'}
                      </span>
                      <span className="font-mono tabular-nums font-medium text-[#141413]">
                        {formatIDR(liveTransportBreakdown.totalTransportFee)}
                      </span>
                    </div>
                    {addOnsTotal > 0 && (
                      <div className="flex justify-between text-[#5C5A55]">
                        <span>Layanan Tambahan</span>
                        <span className="font-mono tabular-nums text-[#141413]">
                          {formatIDR(addOnsTotal)}
                        </span>
                      </div>
                    )}
                    {promoDiscountAmount > 0 && appliedPromoObj && (
                      <div className="flex justify-between text-emerald-800 font-semibold">
                        <span>Potongan Promo ({appliedPromoObj.code})</span>
                        <span className="font-mono tabular-nums">
                          -{formatIDR(promoDiscountAmount)}
                        </span>
                      </div>
                    )}
                    <div className="pt-2 border-t border-[#141413]/10 flex justify-between font-semibold text-sm text-[#141413]">
                      <span>Total Biaya</span>
                      <span className="font-mono tabular-nums">
                        {formatIDR(totalAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#9E2A2B] font-semibold">
                      <span>
                        Nominal Bayar Sekarang (
                        {paymentPlan === 'dp_50'
                          ? 'Down Payment 50%'
                          : 'Harga Full 100%'}
                        )
                      </span>
                      <span className="font-mono tabular-nums">
                        {formatIDR(amountDueNow)}
                      </span>
                    </div>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 text-xs text-[#9E2A2B] flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {googleUser || isAdminAuthenticated ? (
                    <button
                      type="submit"
                      className="w-full py-3 px-5 rounded-xl bg-[#9E2A2B] text-white font-medium text-sm hover:bg-[#822021] transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <Upload className="w-4 h-4 shrink-0" />
                      <span>
                        {clientDraftProofPhoto
                          ? 'Buat Pesanan & Kirim Foto Bukti Pembayaran'
                          : 'Buat Pesanan & Kirim Bukti Pembayaran'}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleGoToDaftarAkun()}
                      className="w-full py-3 px-5 rounded-xl bg-[#141413] text-[#F7F6F2] font-medium text-sm hover:bg-[#2A2A28] transition-colors flex items-center justify-center gap-2.5 whitespace-nowrap cursor-pointer"
                    >
                      <KeyRound className="w-4 h-4 text-[#9E2A2B] shrink-0" />
                      <span>
                        Masuk / Daftar Akun Client untuk Pemesanan
                      </span>
                    </button>
                  )}
                </form>
              </div>
            </div>
                  </section>
                </div>
              </div>
            </div>
          )}

      <PortfolioLightbox
        item={lightboxItem}
        onClose={() => setLightboxItem(null)}
        onSelectLookForBooking={handleSelectLookForBooking}
      />

      <BookingsDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        bookings={clientBookings}
        activeBookingId={activeBookingId}
        onSelectBooking={(id) => setActiveBookingId(id)}
        onConfirmPayment={(id) =>
          handleConfirmPayment(
            id,
            `9360${Math.floor(10000000 + Math.random() * 90000000)}`
          )
        }
        onDeleteBooking={handleDeleteBooking}
        onOpenQRISModal={(booking, initialStage) => {
          setIsDrawerOpen(false);
          handleOpenQRISForBooking(booking, initialStage);
        }}
        onResendWhatsApp={dispatchBookingWhatsAppApi}
        clientUser={googleUser}
        confirmingPaymentById={confirmingPaymentById}
        recentlyConfirmedById={recentlyConfirmedById}
        loyaltyStampSummary={clientLoyaltyStamps}
        onClaimLoyaltyFreeMakeup={handleActivateLoyaltyFreeMakeup}
        clientReviews={reviews}
        onOpenReviewModal={(booking) => {
          setReviewTargetBooking(booking);
          setIsReviewModalOpen(true);
        }}
      />

      <QRISPaymentModal
        isOpen={isQRISModalOpen}
        onClose={() => setIsQRISModalOpen(false)}
        booking={qrisModalBooking}
        initialPaymentStage={qrisModalInitialStage}
        previewAmount={amountDueNow}
        previewTitle={`${
          paymentPlan === 'dp_50' ? 'DP 50%' : 'Pelunasan 100%'
        } — ${selectedPackage.name}`}
        studioName={studioConfig.brandName}
        studioConfig={studioConfig}
        isAdminAuthenticated={isAdminAuthenticated}
        onOpenAdminPaymentSettings={() => setActiveView('admin')}
        draftProofImageUrl={clientDraftProofPhoto}
        draftProofFileName={clientDraftProofFileName}
        onDraftProofUploaded={(imgUrl, fName) => {
          setClientDraftProofPhoto(imgUrl);
          setClientDraftProofFileName(fName);
        }}
        onPaymentVerified={(bookingId, rrnCode, submission) =>
          handleConfirmPayment(bookingId, rrnCode, submission)
        }
        confirmingPaymentById={confirmingPaymentById}
        recentlyConfirmedById={recentlyConfirmedById}
      />

      {reviewTargetBooking && (
        <ClientReviewModal
          isOpen={isReviewModalOpen}
          onClose={() => {
            setIsReviewModalOpen(false);
            setReviewTargetBooking(null);
          }}
          booking={reviewTargetBooking}
          existingReview={reviews.find(
            (r) => r.bookingId === reviewTargetBooking.id || (reviewTargetBooking.bookingCode && r.bookingCode === reviewTargetBooking.bookingCode)
          )}
          onSaveReview={handleSaveReview}
        />
      )}

      {enlargedReviewPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4"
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
  );
}
