import React, { useState, useMemo } from 'react';
import {
  X,
  Check,
  Copy,
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Search,
  QrCode,
  Navigation,
  Send,
  ExternalLink,
  BellRing,
  Upload,
  RefreshCw,
  Award,
  Gift,
  Users,
  Lock,
  Star,
  Sparkles,
  Camera,
} from 'lucide-react';
import {
  BookingRecord,
  BookingStatus,
  ClientLoyaltyStampSummary,
  LOYALTY_STAMPS_REQUIRED,
  calculateClientLoyaltyStamps,
  HOME_BASE_ORIGIN,
  calculateHMinusOneInfo,
  normalizeWaPhone,
  formatScheduleTimeLabel,
  getBookingMakeupPeopleSummary,
  formatIDR,
  ClientReview,
} from '../data/makeupData';
import { QRIS_MERCHANT_INFO } from './QRISPaymentModal';

interface BookingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bookings: BookingRecord[];
  activeBookingId: string | null;
  onSelectBooking: (id: string) => void;
  onConfirmPayment: (id: string) => void;
  onDeleteBooking: (id: string) => void;
  onOpenQRISModal: (
    booking: BookingRecord,
    initialStage?: 'DP_50' | 'PELUNASAN_100'
  ) => void;
  onResendWhatsApp?: (booking: BookingRecord) => Promise<void> | void;
  isSendingWhatsApp?: boolean;
  clientUser?: {
    uid: string;
    displayName: string | null;
    email: string | null;
    photoURL: string | null;
  } | null;
  confirmingPaymentById?: Record<
    string,
    { targetStatus: BookingStatus; actionLabel: string }
  >;
  recentlyConfirmedById?: Record<
    string,
    { status: BookingStatus; confirmedAt: string }
  >;
  loyaltyStampSummary?: ClientLoyaltyStampSummary | null;
  onClaimLoyaltyFreeMakeup?: () => void;
  clientReviews?: ClientReview[];
  onOpenReviewModal?: (booking: BookingRecord) => void;
}

export const BookingsDrawer: React.FC<BookingsDrawerProps> = ({
  isOpen,
  onClose,
  bookings,
  activeBookingId,
  onSelectBooking,
  onOpenQRISModal,
  onResendWhatsApp,
  isSendingWhatsApp = false,
  clientUser,
  confirmingPaymentById = {},
  recentlyConfirmedById = {},
  loyaltyStampSummary,
  onClaimLoyaltyFreeMakeup,
  clientReviews = [],
  onOpenReviewModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [drawerTab, setDrawerTab] = useState<'UPCOMING' | 'HISTORY'>('UPCOMING');

  const todayWibStr = useMemo(() => {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const wib = new Date(utc + 7 * 3600000);
    return wib.toISOString().slice(0, 10);
  }, []);

  const upcomingBookingsCount = useMemo(
    () => bookings.filter((b) => b.eventDate >= todayWibStr).length,
    [bookings, todayWibStr]
  );

  const pastBookingsCount = useMemo(
    () => bookings.filter((b) => b.eventDate < todayWibStr).length,
    [bookings, todayWibStr]
  );

  if (!isOpen) return null;

  const filteredBookings = bookings.filter((b) => {
    if (drawerTab === 'UPCOMING' && b.eventDate < todayWibStr) {
      return false;
    }
    if (drawerTab === 'HISTORY' && b.eventDate >= todayWibStr) {
      return false;
    }
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      b.bookingCode.toLowerCase().includes(q) ||
      b.clientName.toLowerCase().includes(q) ||
      b.whatsapp.toLowerCase().includes(q)
    );
  });

  const selectedBooking =
    filteredBookings.find((b) => b.id === activeBookingId) ||
    filteredBookings[0] ||
    null;

  const handleCopySummary = (booking: BookingRecord) => {
    const addOnText =
      booking.selectedAddOns.length > 0
        ? booking.selectedAddOns
            .map(
              (a) =>
                `- ${a.name} (${a.quantity}x): ${formatIDR(a.subtotal)}`
            )
            .join('\n')
        : '- Tidak ada layanan tambahan';

    const tb = booking.transportBreakdown;
    const transportDetails = tb
      ? [
          `Titik Keberangkatan: ${HOME_BASE_ORIGIN} (Dihitung PP ×2)`,
          `Jarak Sekali Jalan: ${tb.rawOneWayKm} km (Tagih min. 5 km -> ${tb.billableOneWayKm} km × 2 = ${tb.roundTripKm} km PP)`,
          `Biaya Jarak PP (Rp 4.064 - 12%): ${formatIDR(
            tb.distanceCostRoundTrip
          )}`,
          `Rute Tol: ${tb.tollRouteName}`,
          `Biaya Tol PP (×2): ${formatIDR(tb.roundTripTollFare)}`,
          `Total Uang Transport & Tol PP: ${formatIDR(booking.transportFee)}`,
        ].join('\n')
      : `Total Uang Transport: ${formatIDR(booking.transportFee)}`;

    const message = [
      `KONFIRMASI RESERVASI ALYA DARA`,
      `Kode Booking: ${booking.bookingCode}`,
      `Status: ${booking.status}`,
      booking.qrisRrn ? `Ref QRIS RRN: ${booking.qrisRrn}` : null,
      `Merchant QRIS: ${QRIS_MERCHANT_INFO.merchantName} (NMID: ${QRIS_MERCHANT_INFO.nmid})`,
      `----------------------------------------`,
      `Nama Klien: ${booking.clientName}`,
      `WhatsApp: ${booking.whatsapp}`,
      `Tanggal Acara: ${booking.eventDate}`,
      `Sesi Waktu: ${formatScheduleTimeLabel(
        booking.timeSlotLabel,
        booking.makeupStartTime || booking.prepLockTime,
        booking.targetFinishTime
      )}`,
      `Lokasi: ${booking.locationZoneName}`,
      `Alamat Lengkap: ${booking.venueAddress}`,
      `----------------------------------------`,
      `RINCIAN BIAYA & TRANSPORT PP:`,
      `Paket Utama: ${booking.packageName} (${formatIDR(booking.basePrice)})`,
      booking.isLoyaltyFreeRewardClaimed
        ? `Klaim 5 Stamp Loyalitas (Gratis Make-Up Reguler): -${formatIDR(
            booking.loyaltyFreeDiscountAmount || booking.basePrice
          )} (Biaya Make-Up Rp 0 · Transport Tetap Bayar)`
        : null,
      transportDetails,
      `Layanan Tambahan:\n${addOnText}`,
      booking.referenceLookTitle
        ? `Referensi Look: ${booking.referenceLookTitle}`
        : null,
      booking.skinProfileSummary
        ? `Profil Complexion: ${booking.skinProfileSummary}`
        : null,
      booking.specialNotes ? `Catatan Khusus: ${booking.specialNotes}` : null,
      `----------------------------------------`,
      `Total Keseluruhan: ${formatIDR(booking.totalAmount)}`,
      `Tagihan Saat Ini (${
        booking.paymentPlan === 'dp_50' ? 'DP 50%' : 'Pelunasan 100%'
      }): ${formatIDR(booking.amountDueNow)}`,
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard?.writeText(message);
    setCopiedId(booking.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-label="Daftar Pesanan dan Invoice Make-Up"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#F7F6F2] text-[#141413] h-full flex flex-col border-l border-[#141413]/15 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#141413]/10 flex items-center justify-between bg-[#EFECE6]/70">
          <div className="min-w-0 pr-3">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#141413]">
              Riwayat Pemesanan &amp; Invoice Saya
            </h2>
            <p className="text-xs text-[#5C5A55] font-mono tabular-nums truncate mt-0.5">
              {clientUser
                ? `${clientUser.displayName || 'Klien'} (${clientUser.email}) · ${bookings.length} Pesanan`
                : `${bookings.length} jadwal tercatat · Basis Keberangkatan: ${HOME_BASE_ORIGIN}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F7F6F2] border border-[#141413]/15 hover:bg-[#141413] hover:text-[#F7F6F2] transition-colors cursor-pointer shrink-0"
          >
            <span>Tutup</span>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="px-6 py-3.5 border-b border-[#141413]/10 bg-[#F7F6F2] space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5C5A55] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kode booking (mis. ALYA-2610-842), nama klien, atau nomor WhatsApp..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-[#EFECE6]/60 border border-[#141413]/15 rounded-xl text-[#141413] placeholder:text-[#5C5A55] focus:outline-none focus:border-[#9E2A2B]"
            />
          </div>

          {/* Tab Pemisah: Pesanan Aktif vs Riwayat Pesanan */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="inline-flex p-1 rounded-xl bg-[#EFECE6] border border-[#141413]/15 gap-1 text-xs">
              <button
                type="button"
                onClick={() => setDrawerTab('UPCOMING')}
                className={`px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                  drawerTab === 'UPCOMING'
                    ? 'bg-[#141413] text-[#F7F6F2] shadow-xs'
                    : 'text-[#5C5A55] hover:text-[#141413]'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Pesanan Aktif</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    drawerTab === 'UPCOMING'
                      ? 'bg-[#9E2A2B] text-white'
                      : 'bg-[#141413]/10 text-[#141413]'
                  }`}
                >
                  {upcomingBookingsCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setDrawerTab('HISTORY')}
                className={`px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                  drawerTab === 'HISTORY'
                    ? 'bg-[#9E2A2B] text-white shadow-xs'
                    : 'text-[#5C5A55] hover:text-[#141413]'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Riwayat Pesanan</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    drawerTab === 'HISTORY'
                      ? 'bg-white text-[#9E2A2B]'
                      : 'bg-[#141413]/10 text-[#141413]'
                  }`}
                >
                  {pastBookingsCount}
                </span>
              </button>
            </div>

            <span className="text-[11px] text-[#5C5A55] hidden sm:inline">
              {drawerTab === 'UPCOMING'
                ? 'Jadwal mendatang & konfirmasi'
                : 'Pesanan lewat hari / selesai'}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Kartu Stamp Loyalitas Client di dalam Drawer */}
          {(() => {
            const stampData =
              loyaltyStampSummary || calculateClientLoyaltyStamps(bookings, 0);
            return (
              <div className="p-4 rounded-2xl bg-[#EFECE6]/80 border border-[#9E2A2B]/30 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Award className="w-4 h-4 text-[#9E2A2B] shrink-0" />
                    <span className="text-xs font-semibold text-[#141413]">
                      Kartu Stamp Loyalitas Client (5x Pemesanan = Gratis 1x Make-Up Reguler)
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-800/15 text-emerald-900 border border-emerald-800/25 text-[10px] font-semibold">
                      ✓ Otomatis Tanpa Menunggu Admin
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#9E2A2B] text-white font-mono text-[11px] font-semibold tabular-nums">
                    {stampData.currentStampProgress} / {LOYALTY_STAMPS_REQUIRED} Stamp
                  </span>
                </div>

                <div className="grid grid-cols-6 gap-2">
                  {stampData.stampSlots.map((slot) => (
                    <div
                      key={slot.slotNumber}
                      className={`p-2 rounded-xl border text-center flex flex-col items-center justify-center gap-1 ${
                        slot.isFilled
                          ? 'bg-[#9E2A2B] text-white border-[#9E2A2B]'
                          : 'bg-[#F7F6F2] text-[#5C5A55] border-[#141413]/15 border-dashed'
                      }`}
                    >
                      <span className="font-mono text-[10px] font-bold">
                        {slot.isFilled ? `✓ #${slot.slotNumber}` : `#${slot.slotNumber}`}
                      </span>
                      <span className="text-[9px] truncate max-w-full">
                        {slot.isFilled ? slot.bookingCode || 'Terkumpul' : 'Kosong'}
                      </span>
                    </div>
                  ))}
                  <div
                    className={`p-2 rounded-xl border text-center flex flex-col items-center justify-center gap-1 ${
                      stampData.canClaimFreeRegularMakeup
                        ? 'bg-emerald-800 text-white border-emerald-800'
                        : 'bg-[#F7F6F2] text-[#9E2A2B] border-[#9E2A2B]/30'
                    }`}
                  >
                    <Gift className="w-3.5 h-3.5 shrink-0" />
                    <span className="text-[9px] font-semibold leading-tight">
                      Gratis Reguler
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-[11px] text-[#5C5A55]">
                  <span>
                    {stampData.canClaimFreeRegularMakeup
                      ? 'Selamat! 5 Stamp sudah terkumpul otomatis di history akun Anda. Anda berhak klaim Gratis 1x Make-Up Reguler (Biaya Make-Up Rp 0, Transport tetap bayar).'
                      : `Stamp otomatis tercatat saat pesanan selesai dibuat (tanpa menunggu Admin). Kumpulkan ${stampData.stampsNeededForNextReward}x pemesanan lagi untuk klaim Gratis 1x Make-Up Reguler.`}
                  </span>
                  {stampData.canClaimFreeRegularMakeup && onClaimLoyaltyFreeMakeup && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onClaimLoyaltyFreeMakeup();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      Klaim Gratis Make-Up Reguler →
                    </button>
                  )}
                </div>
              </div>
            );
          })()}

          {filteredBookings.length > 0 ? (
            <>
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {filteredBookings.map((b) => {
                  const active = selectedBooking?.id === b.id;
                  const stampData =
                    loyaltyStampSummary || calculateClientLoyaltyStamps(bookings, 0);
                  const bStampHist = stampData.stampHistoryByBookingId[b.id];
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => onSelectBooking(b.id)}
                      className={`px-3.5 py-2 rounded-xl text-left border transition-colors shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#141413] text-[#F7F6F2] border-[#141413]'
                          : 'bg-[#EFECE6]/60 text-[#141413] border-[#141413]/10 hover:border-[#141413]/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs tabular-nums font-medium">
                          {b.bookingCode}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-bold ${
                            active
                              ? 'bg-[#9E2A2B] text-white'
                              : 'bg-[#9E2A2B]/15 text-[#9E2A2B]'
                          }`}
                        >
                          {b.isLoyaltyFreeRewardClaimed
                            ? '🎁 Klaim 5 Stamp'
                            : `✓ Stamp #${
                                bStampHist?.stampIndexInCycle ||
                                b.autoStampNumber ||
                                1
                              }/5`}
                        </span>
                      </div>
                      <div
                        className={`text-xs truncate max-w-[180px] mt-0.5 ${
                          active ? 'text-[#F7F6F2]/75' : 'text-[#5C5A55]'
                        }`}
                      >
                        {b.clientName} · {b.eventDate}
                      </div>
                    </button>
                  );
                })}
              </div>

              {selectedBooking && (
                <div className="bg-[#EFECE6]/60 border border-[#141413]/10 rounded-2xl p-6 space-y-6">
                  {/* Top status & code */}
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#141413]/10">
                    <div>
                      <p className="text-xs text-[#5C5A55] mb-1">
                        Nomor Bukti Reservasi Resmi
                      </p>
                      <h3 className="font-mono text-xl font-semibold text-[#141413] tabular-nums">
                        {selectedBooking.bookingCode}
                      </h3>
                      <p className="text-xs text-[#5C5A55] mt-1">
                        Pemesan: {selectedBooking.clientName} ·{' '}
                        <span className="font-mono tabular-nums">
                          {selectedBooking.whatsapp}
                        </span>
                      </p>
                      {selectedBooking.qrisRrn && (
                        <p className="text-xs text-emerald-800 font-mono tabular-nums mt-1">
                          RRN QRIS Terverifikasi: {selectedBooking.qrisRrn}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <div className="flex items-center gap-2 text-xs font-medium">
                        {confirmingPaymentById[selectedBooking.id] ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-950 font-semibold animate-pulse transition-all duration-300">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#9E2A2B] shrink-0" />
                            <span>
                              {
                                confirmingPaymentById[selectedBooking.id]
                                  .actionLabel
                              }
                            </span>
                          </span>
                        ) : selectedBooking.status ===
                          'Menunggu Konfirmasi DP' ? (
                          <span className="inline-flex items-center gap-1.5 text-[#9E2A2B] transition-all duration-500">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{selectedBooking.status}</span>
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all duration-500 ${
                              recentlyConfirmedById[selectedBooking.id]
                                ? 'bg-emerald-950/15 border border-emerald-700/35 text-emerald-900 ring-2 ring-emerald-600/30 shadow-sm'
                                : 'text-[#141413]'
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                            <span>{selectedBooking.status}</span>
                            {recentlyConfirmedById[selectedBooking.id] && (
                              <span className="ml-1 text-[10px] font-semibold text-emerald-800">
                                (Dikonfirmasi ✓)
                              </span>
                            )}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {selectedBooking.status !== 'Lunas 100%' &&
                          (selectedBooking.paymentPlan === 'dp_50' ||
                            selectedBooking.status ===
                              'Jadwal Terkunci (DP Lunas)' ||
                            selectedBooking.status ===
                              'Bukti Pelunasan Masuk (Menunggu Klik Lunas)') && (() => {
                            const isDpApproved =
                              selectedBooking.status ===
                                'Jadwal Terkunci (DP Lunas)' ||
                              selectedBooking.status ===
                                'Bukti Pelunasan Masuk (Menunggu Klik Lunas)';
                            const remNominal = Math.max(
                              0,
                              selectedBooking.totalAmount -
                                (selectedBooking.dpPaidAmount ||
                                  Math.round(selectedBooking.totalAmount * 0.5))
                            );
                            return (
                              <button
                                type="button"
                                disabled={!isDpApproved}
                                onClick={() => {
                                  if (!isDpApproved) return;
                                  onOpenQRISModal(
                                    selectedBooking,
                                    'PELUNASAN_100'
                                  );
                                }}
                                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm ${
                                  isDpApproved
                                    ? 'bg-[#9E2A2B] text-white hover:bg-[#822021] cursor-pointer'
                                    : 'bg-[#141413]/15 text-[#5C5A55] border border-[#141413]/15 cursor-not-allowed opacity-75'
                                }`}
                              >
                                {isDpApproved ? (
                                  <QrCode className="w-3.5 h-3.5 shrink-0" />
                                ) : (
                                  <Lock className="w-3.5 h-3.5 shrink-0" />
                                )}
                                <span>
                                  {!isDpApproved
                                    ? `Menunggu Persetujuan DP Admin (${formatIDR(remNominal)})`
                                    : selectedBooking.status ===
                                        'Bukti Pelunasan Masuk (Menunggu Klik Lunas)' ||
                                      selectedBooking.pelunasanProofImageUrl
                                    ? 'Lihat / Ganti Bukti Pelunasan'
                                    : `Bayar Pelunasan Make-Up (${formatIDR(remNominal)})`}
                                </span>
                              </button>
                            );
                          })()}

                        <button
                          type="button"
                          onClick={() =>
                            onOpenQRISModal(selectedBooking, 'DP_50')
                          }
                          className="px-3.5 py-2 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Upload className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {selectedBooking.paymentProofImageUrl
                              ? 'Bukti DP / Pembayaran'
                              : 'Kirim Foto Bukti DP'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Schedule & Location details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pb-5 border-b border-[#141413]/10">
                    <div className="flex items-start gap-3">
                      <Calendar className="w-4 h-4 text-[#9E2A2B] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-[#5C5A55]">Tanggal Acara</p>
                        <p className="font-mono text-sm font-medium text-[#141413] tabular-nums">
                          {selectedBooking.eventDate}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock className="w-4 h-4 text-[#9E2A2B] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-[#5C5A55]">
                          {selectedBooking.scheduleMode === 'jam_mulai_selesai'
                            ? 'Jadwal Make-Up Akad Nikah & Resepsi (Jam Mulai – Selesai)'
                            : 'Jadwal Jam Selesai Make-Up'}
                        </p>
                        <p className="text-sm font-medium text-[#141413]">
                          {formatScheduleTimeLabel(
                            selectedBooking.timeSlotLabel,
                            selectedBooking.makeupStartTime ||
                              selectedBooking.prepLockTime,
                            selectedBooking.targetFinishTime
                          )}
                        </p>
                        <p className="text-[11px] text-[#9E2A2B] font-mono mt-0.5">
                          Estimasi Mulai jam{' '}
                          {selectedBooking.makeupStartTime ||
                            selectedBooking.prepLockTime ||
                            '04:30'}{' '}
                          – Selesai jam{' '}
                          {selectedBooking.targetFinishTime || '09:00'} WIB
                        </p>
                      </div>
                    </div>

                    <div className="sm:col-span-2 flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-[#9E2A2B] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-[#5C5A55]">
                          Zona & Alamat Pengerjaan
                        </p>
                        <p className="text-sm font-medium text-[#141413]">
                          {selectedBooking.locationZoneName}
                        </p>
                        <p className="text-xs text-[#5C5A55] mt-0.5">
                          {selectedBooking.venueAddress}
                        </p>
                      </div>
                    </div>

                    <div className="sm:col-span-2 flex items-start gap-3 pt-2 border-t border-[#141413]/10">
                      <Users className="w-4 h-4 text-[#9E2A2B] mt-0.5 shrink-0" />
                      <div className="space-y-1">
                        <p className="text-xs text-[#5C5A55]">
                          Jumlah yang di-Make-Up &amp; Keterangannya
                        </p>
                        {(() => {
                          const ps = getBookingMakeupPeopleSummary(selectedBooking);
                          return (
                            <>
                              <p className="text-sm font-semibold text-[#141413]">
                                Total {ps.totalPeople} Orang di-Make-Up
                              </p>
                              <ul className="text-xs text-[#5C5A55] space-y-0.5">
                                {ps.peopleBreakdownItems.map((item, idx) => (
                                  <li key={idx}>
                                    • <strong className="text-[#141413]">{item.count} Orang</strong> — {item.label} ({item.roleNote})
                                  </li>
                                ))}
                              </ul>
                              {selectedBooking.specialNotes && (
                                <p className="text-xs text-[#141413] italic pt-0.5">
                                  Keterangan Client: &ldquo;{selectedBooking.specialNotes}&rdquo;
                                </p>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </div>

                  {selectedBooking.paymentRejectionStatus && (
                    <div className="p-4 rounded-xl bg-[#9E2A2B]/10 border-2 border-[#9E2A2B]/40 space-y-2 text-xs">
                      <div className="font-semibold text-[#9E2A2B] flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>
                          {selectedBooking.paymentRejectionStatus === 'DP_DITOLAK'
                            ? 'Bukti Transfer DP Ditolak Admin (Dana Belum Masuk)'
                            : selectedBooking.paymentRejectionStatus === 'FULL_DITOLAK'
                            ? 'Bukti Pembayaran Lunas 100% Ditolak Admin (Dana Belum Masuk)'
                            : 'Bukti Transfer Pelunasan Ditolak Admin (Dana Belum Masuk)'}
                        </span>
                      </div>
                      <p className="text-[#141413]">
                        {selectedBooking.paymentRejectionNote ||
                          'Setelah dilakukan cross-check mutasi rekening oleh Admin, dana belum tercatat masuk. Silakan unggah ulang bukti transfer yang valid.'}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenQRISModal(
                            selectedBooking,
                            selectedBooking.paymentRejectionStatus === 'DP_DITOLAK'
                              ? 'DP_50'
                              : 'PELUNASAN_100'
                          )
                        }
                        className="px-3.5 py-2 rounded-xl bg-[#9E2A2B] text-white font-semibold hover:bg-[#822021] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Ulang Bukti Transfer Sekarang</span>
                      </button>
                    </div>
                  )}

                  {/* Transport Breakdown Box */}
                  {selectedBooking.transportBreakdown && (
                    <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between font-medium text-[#141413] pb-1.5 border-b border-[#141413]/10">
                        <span className="flex items-center gap-1.5">
                          <Navigation className="w-3.5 h-3.5 text-[#9E2A2B]" />
                          <span>
                            Transport (Dari {HOME_BASE_ORIGIN})
                          </span>
                        </span>
                        <span className="font-mono tabular-nums text-[#9E2A2B]">
                          Perjalanan PP - {selectedBooking.transportBreakdown.discountPercent}% + Tol
                        </span>
                      </div>

                      <div className="flex justify-between text-[#5C5A55]">
                        <span>
                          Perjalanan PP (-{selectedBooking.transportBreakdown.discountPercent}%):
                        </span>
                        <span className="font-mono tabular-nums text-[#141413]">
                          {formatIDR(
                            selectedBooking.transportBreakdown
                              .distanceCostRoundTrip
                          )}
                        </span>
                      </div>

                      <div className="flex justify-between text-[#5C5A55]">
                        <span>
                          {selectedBooking.transportBreakdown.roundTripTollFare > 0
                            ? `Tol PP (${selectedBooking.transportBreakdown.tollRouteName}):`
                            : 'Tol:'}
                        </span>
                        <span className="font-mono tabular-nums text-[#141413]">
                          {selectedBooking.transportBreakdown.roundTripTollFare > 0
                            ? formatIDR(
                                selectedBooking.transportBreakdown
                                  .roundTripTollFare
                              )
                            : 'Tidak Lewat Tol (Rp 0)'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Financial Breakdown */}
                  <div className="space-y-2.5 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[#141413]">
                        {selectedBooking.packageName}
                      </span>
                      <span className="font-mono tabular-nums text-[#141413]">
                        {formatIDR(selectedBooking.basePrice)}
                      </span>
                    </div>

                    {selectedBooking.isLoyaltyFreeRewardClaimed && (
                      <div className="p-2.5 rounded-xl bg-emerald-900/10 border border-emerald-800/25 space-y-1 text-xs">
                        <div className="flex items-center justify-between font-semibold text-emerald-900">
                          <span className="flex items-center gap-1.5">
                            <Gift className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              Klaim 5 Stamp Loyalitas (Gratis 1x Make-Up Reguler)
                            </span>
                          </span>
                          <span className="font-mono tabular-nums">
                            -
                            {formatIDR(
                              selectedBooking.loyaltyFreeDiscountAmount ||
                                selectedBooking.basePrice
                            )}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-emerald-800">
                          <span>Biaya Make-Up Reguler: Rp 0 (GRATIS)</span>
                          <span className="font-semibold">
                            Transport Tetap Bayar
                          </span>
                        </div>
                      </div>
                    )}

                    {selectedBooking.promoCode &&
                      (selectedBooking.promoDiscountAmount || 0) > 0 && (
                        <div className="flex items-center justify-between text-xs font-semibold text-emerald-800">
                          <span>
                            Potongan Kode Promo ({selectedBooking.promoCode})
                          </span>
                          <span className="font-mono tabular-nums">
                            -{formatIDR(selectedBooking.promoDiscountAmount || 0)}
                          </span>
                        </div>
                      )}

                    <div className="flex items-center justify-between text-xs text-[#5C5A55]">
                      <span>
                        {selectedBooking.isLoyaltyFreeRewardClaimed
                          ? 'Transport (Tetap Dibayar oleh Client)'
                          : 'Transport'}
                      </span>
                      <span className="font-mono tabular-nums font-medium text-[#141413]">
                        {selectedBooking.transportFee === 0
                          ? 'Gratis (Studio Cinere)'
                          : formatIDR(selectedBooking.transportFee)}
                      </span>
                    </div>

                    {selectedBooking.selectedAddOns.map((addon) => (
                      <div
                        key={addon.id}
                        className="flex items-center justify-between text-xs text-[#5C5A55]"
                      >
                        <span>
                          {addon.name} × {addon.quantity}
                        </span>
                        <span className="font-mono tabular-nums">
                          {formatIDR(addon.subtotal)}
                        </span>
                      </div>
                    ))}

                    <div className="pt-3 border-t border-[#141413]/10 flex items-baseline justify-between">
                      <span className="font-semibold text-[#141413]">
                        Total Keseluruhan Layanan
                      </span>
                      <span className="font-mono text-base font-semibold text-[#141413] tabular-nums">
                        {formatIDR(selectedBooking.totalAmount)}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between text-xs text-[#9E2A2B] font-medium">
                      <span>
                        Nominal{' '}
                        {selectedBooking.paymentPlan === 'dp_50'
                          ? 'Down Payment (DP 50% Kunci Jadwal)'
                          : 'Pelunasan Penuh (100%)'}
                      </span>
                      <span className="font-mono text-sm tabular-nums">
                        {formatIDR(selectedBooking.amountDueNow)}
                      </span>
                    </div>
                  </div>

                  {/* WhatsApp API Otomatis & Jadwal Pelunasan H-1 Card */}
                  {(() => {
                    const h1Calc = calculateHMinusOneInfo(
                      selectedBooking.eventDate
                    );
                    const isFullPaid =
                      selectedBooking.status === 'Lunas 100%' ||
                      selectedBooking.paymentPlan === 'full_100';
                    const remainingH1 = isFullPaid
                      ? 0
                      : Math.max(
                          0,
                          selectedBooking.totalAmount -
                            selectedBooking.amountDueNow
                        );
                    const waInfo = selectedBooking.whatsappNotification;
                    const normalizedPhone =
                      waInfo?.recipientPhone ||
                      normalizeWaPhone(selectedBooking.whatsapp);
                    const defaultWaText = [
                      `Halo Kak ${selectedBooking.clientName}, berikut rincian reservasi Alya Dara (${selectedBooking.bookingCode}):`,
                      `• Paket: ${selectedBooking.packageName}`,
                      `• Tanggal Acara: ${selectedBooking.eventDate} (${formatScheduleTimeLabel(
                        selectedBooking.timeSlotLabel,
                        selectedBooking.makeupStartTime ||
                          selectedBooking.prepLockTime,
                        selectedBooking.targetFinishTime
                      )})`,
                      `• Total Biaya: ${formatIDR(selectedBooking.totalAmount)}`,
                      `• DP Saat Ini: ${formatIDR(selectedBooking.amountDueNow)}`,
                      remainingH1 > 0
                        ? `• Sisa Pelunasan H-1 (${h1Calc.deadlineLabel}): ${formatIDR(remainingH1)}`
                        : `• Status: Lunas 100%`,
                    ].join('\n');
                    const directWaUrl =
                      waInfo?.waMeUrl ||
                      `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(
                        defaultWaText
                      )}`;

                    return (
                      <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 space-y-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#141413]/10">
                          <div className="flex items-center gap-2 font-semibold text-[#141413]">
                            <BellRing className="w-4 h-4 text-[#9E2A2B] shrink-0" />
                            <span>
                              Integrasi WhatsApp API & Jadwal Pelunasan H-1
                            </span>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-emerald-900/10 text-emerald-800 font-mono text-[11px] font-medium">
                            {waInfo?.status === 'TERKIRIM_GATEWAY'
                              ? 'Terkirim via Gateway WA'
                              : 'Terkirim Otomatis via API'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="p-2.5 rounded-lg bg-[#EFECE6]/60 border border-[#141413]/10 space-y-1">
                            <p className="text-[11px] text-[#5C5A55]">
                              Pengiriman Detail Pesanan ke WA Klien
                            </p>
                            <p className="font-mono text-xs font-semibold text-[#141413] tabular-nums">
                              +{normalizedPhone}
                            </p>
                            <p className="text-[11px] text-[#5C5A55] font-mono tabular-nums">
                              ID API: {waInfo?.messageId || 'WA-API-AUTO'}
                            </p>
                          </div>

                          <div className="p-2.5 rounded-lg bg-[#EFECE6]/60 border border-[#141413]/10 space-y-1">
                            <p className="text-[11px] text-[#5C5A55]">
                              Jadwal & Batas Waktu Pelunasan H-1
                            </p>
                            <p className="font-semibold text-[#141413]">
                              {waInfo?.hMinusOneDeadlineLabel ||
                                h1Calc.deadlineLabel}
                            </p>
                            <p className="text-[11px] font-mono tabular-nums text-[#9E2A2B] font-medium">
                              {remainingH1 > 0
                                ? `Sisa Pelunasan H-1: ${formatIDR(remainingH1)}`
                                : 'Lunas 100% (Tanpa Tagihan H-1)'}
                            </p>
                          </div>
                        </div>

                        {remainingH1 > 0 && (
                          <div className="flex items-center justify-between text-[11px] text-[#5C5A55] pt-1">
                            <span>
                              Pengingat WA Otomatis H-1 dijadwalkan pada:
                            </span>
                            <span className="font-mono text-[#141413] font-medium tabular-nums">
                              {waInfo?.scheduledSendTime ||
                                h1Calc.scheduledSendTime}
                            </span>
                          </div>
                        )}

                        <div className="pt-2 border-t border-[#141413]/10 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopySummary(selectedBooking)}
                            className="px-3 py-1.5 rounded-lg border border-[#141413]/20 bg-[#F7F6F2] text-[#141413] text-xs font-medium hover:bg-[#EFECE6] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {copiedId === selectedBooking.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-700" />
                                <span>Ringkasan Disalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Salin Ringkasan Invoice</span>
                              </>
                            )}
                          </button>

                          {onResendWhatsApp && (
                            <button
                              type="button"
                              disabled={isSendingWhatsApp}
                              onClick={() => onResendWhatsApp(selectedBooking)}
                              className="px-3 py-1.5 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>
                                {isSendingWhatsApp
                                  ? 'Mengirim via API...'
                                  : 'Kirim Ulang ke WA via API'}
                              </span>
                            </button>
                          )}

                          <a
                            href={directWaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg border border-[#141413]/20 bg-[#EFECE6] text-[#141413] text-xs font-medium hover:bg-[#E2DDD2] transition-colors inline-flex items-center gap-1.5"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Buka Pesan di WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Pelunasan Make-Up yang Sudah di-DP & Bukti Pembayaran Klien */}
                  {(() => {
                    const isDpOrder =
                      selectedBooking.paymentPlan === 'dp_50' ||
                      selectedBooking.status === 'Jadwal Terkunci (DP Lunas)' ||
                      selectedBooking.status ===
                        'Bukti Pelunasan Masuk (Menunggu Klik Lunas)';
                    const isFullPaid = selectedBooking.status === 'Lunas 100%';
                    const dpNominal =
                      selectedBooking.dpPaidAmount ||
                      Math.round(selectedBooking.totalAmount * 0.5);
                    const sisaPelunasan = isFullPaid
                      ? 0
                      : Math.max(0, selectedBooking.totalAmount - dpNominal);
                    const h1Info = calculateHMinusOneInfo(
                      selectedBooking.eventDate
                    );

                    return (
                      <div className="space-y-4">
                        {isDpOrder && (
                          <div className="p-4 rounded-xl bg-[#F7F6F2] border-2 border-[#9E2A2B]/35 space-y-3">
                            <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-[#141413]/10">
                              <div>
                                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#9E2A2B]">
                                  <QrCode className="w-3.5 h-3.5" />
                                  <span>
                                    Pelunasan Make-Up yang Sudah di-DP
                                  </span>
                                </div>
                                <h4 className="text-sm font-semibold text-[#141413] mt-0.5">
                                  {isFullPaid
                                    ? 'Pelunasan Make-Up Telah Lunas 100%'
                                    : selectedBooking.status ===
                                      'Bukti Pelunasan Masuk (Menunggu Klik Lunas)'
                                    ? 'Bukti Pelunasan Make-Up Terkirim (Menunggu Verifikasi Admin)'
                                    : `Sisa Tagihan Pelunasan Make-Up: ${formatIDR(
                                        sisaPelunasan
                                      )}`}
                                </h4>
                              </div>
                              <span
                                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                                  isFullPaid
                                    ? 'bg-emerald-800/15 text-emerald-800'
                                    : selectedBooking.status ===
                                      'Bukti Pelunasan Masuk (Menunggu Klik Lunas)'
                                    ? 'bg-amber-100 text-amber-950 border border-amber-300'
                                    : 'bg-[#9E2A2B]/10 text-[#9E2A2B]'
                                }`}
                              >
                                {isFullPaid
                                  ? 'Lunas 100%'
                                  : selectedBooking.status ===
                                    'Bukti Pelunasan Masuk (Menunggu Klik Lunas)'
                                  ? 'Menunggu Klik Lunas Admin'
                                  : 'Sudah DP 50% · Perlu Pelunasan'}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                              <div className="p-2.5 rounded-lg bg-[#EFECE6]/70 border border-[#141413]/10">
                                <span className="text-[11px] text-[#5C5A55] block">
                                  Total Biaya Make-Up
                                </span>
                                <span className="font-mono font-semibold text-[#141413] tabular-nums">
                                  {formatIDR(selectedBooking.totalAmount)}
                                </span>
                              </div>
                              <div className="p-2.5 rounded-lg bg-emerald-950/10 border border-emerald-800/20">
                                <span className="text-[11px] text-emerald-900 block">
                                  Sudah di-DP (50%)
                                </span>
                                <span className="font-mono font-semibold text-emerald-800 tabular-nums">
                                  {formatIDR(dpNominal)} ✓
                                </span>
                              </div>
                              <div className="p-2.5 rounded-lg bg-[#9E2A2B]/10 border border-[#9E2A2B]/25">
                                <span className="text-[11px] text-[#9E2A2B] font-medium block">
                                  Sisa Pelunasan (50%)
                                </span>
                                <span className="font-mono font-bold text-[#9E2A2B] tabular-nums">
                                  {formatIDR(sisaPelunasan)}
                                </span>
                              </div>
                            </div>

                            {!isFullPaid && (
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                                <p className="text-[11px] text-[#5C5A55]">
                                  Jatuh tempo pelunasan H-1:{' '}
                                  <strong className="text-[#141413]">
                                    {h1Info.deadlineLabel}
                                  </strong>
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenQRISModal(
                                      selectedBooking,
                                      'PELUNASAN_100'
                                    )
                                  }
                                  className="px-4 py-2.5 rounded-xl bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#822021] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
                                >
                                  <QrCode className="w-3.5 h-3.5 shrink-0" />
                                  <span>
                                    {selectedBooking.pelunasanProofImageUrl ||
                                    selectedBooking.status ===
                                      'Bukti Pelunasan Masuk (Menunggu Klik Lunas)'
                                      ? 'Lihat / Ganti Bukti Pelunasan Make-Up'
                                      : `Bayar & Upload Bukti Pelunasan (${formatIDR(
                                          sisaPelunasan
                                        )})`}
                                  </span>
                                </button>
                              </div>
                            )}

                            {(selectedBooking.pelunasanProofImageUrl ||
                              (selectedBooking.paymentProofType ===
                                'PELUNASAN_100' &&
                                selectedBooking.paymentProofImageUrl)) && (
                              <div className="pt-2.5 border-t border-[#141413]/10 flex items-center gap-3">
                                <img
                                  src={
                                    selectedBooking.pelunasanProofImageUrl ||
                                    selectedBooking.paymentProofImageUrl
                                  }
                                  alt="Foto Bukti Pelunasan Make-Up"
                                  className="w-14 h-14 rounded-lg object-cover border border-[#141413]/15 bg-white shrink-0"
                                />
                                <div className="text-xs min-w-0">
                                  <p className="font-semibold text-emerald-800 flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                    <span>
                                      Bukti Pelunasan Make-Up Telah Dikirim
                                    </span>
                                  </p>
                                  <p className="text-[11px] text-[#5C5A55] font-mono truncate">
                                    {selectedBooking.pelunasanProofFileName ||
                                      selectedBooking.paymentProofFileName ||
                                      'bukti-pelunasan.jpg'}
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Rating, Ulasan & Upload Foto Hasil Make-Up Klien untuk Pesanan Lunas 100% / Selesai */}
                        {(() => {
                          const isCompletedOrLunas =
                            selectedBooking.status === 'Lunas 100%' ||
                            Boolean(selectedBooking.isOrderCompletedAuto);
                          if (!isCompletedOrLunas) return null;

                          const review = clientReviews.find(
                            (r) =>
                              r.bookingId === selectedBooking.id &&
                              r.status !== 'deleted'
                          );

                          return (
                            <div className="p-4 rounded-xl bg-gradient-to-br from-[#F7F6F2] to-[#EFECE6] border-2 border-[#9E2A2B]/20 space-y-3 shadow-sm">
                              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#141413]/10">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 rounded-lg bg-[#9E2A2B] text-white flex items-center justify-center shrink-0">
                                    <Star className="w-4 h-4 fill-white" />
                                  </div>
                                  <div>
                                    <h4 className="text-xs font-semibold text-[#141413]">
                                      Rating, Ulasan &amp; Foto Hasil Make-Up
                                    </h4>
                                    <p className="text-[11px] text-[#5C5A55]">
                                      {review
                                        ? 'Terima kasih atas ulasan & foto hasil riasan Anda!'
                                        : 'Pesanan telah Lunas! Berikan rating & upload foto hasil riasan Anda.'}
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenReviewModal?.(selectedBooking)
                                  }
                                  className="px-3.5 py-1.5 rounded-xl bg-[#9E2A2B] hover:bg-[#822021] text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                                >
                                  <Sparkles className="w-3.5 h-3.5" />
                                  <span>
                                    {review
                                      ? 'Edit Ulasan / Foto'
                                      : 'Beri Rating & Foto'}
                                  </span>
                                </button>
                              </div>

                              {review ? (
                                <div className="space-y-2 text-xs">
                                  <div className="flex items-center gap-2">
                                    <div className="flex items-center text-amber-500">
                                      {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                          key={star}
                                          className={`w-3.5 h-3.5 ${
                                            star <= review.rating
                                              ? 'fill-amber-400 text-amber-500'
                                              : 'text-gray-300'
                                          }`}
                                        />
                                      ))}
                                    </div>
                                    <span className="font-semibold text-[#141413] text-xs">
                                      {review.rating} / 5 Bintang
                                    </span>
                                    <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                      Tampil di Beranda &amp; Portofolio
                                    </span>
                                  </div>
                                  <p className="text-[#141413] italic bg-white/70 p-2.5 rounded-lg border border-[#141413]/10">
                                    "{review.comment}"
                                  </p>
                                  {review.clientMakeupPhotoUrl && (
                                    <div className="flex items-center gap-2 pt-1">
                                      <img
                                        src={review.clientMakeupPhotoUrl}
                                        alt="Foto Hasil Make-Up Klien"
                                        className="w-14 h-14 rounded-lg object-cover border border-[#141413]/15"
                                      />
                                      <div className="text-[11px] text-[#5C5A55]">
                                        <p className="font-medium text-[#141413]">
                                          Foto Hasil Make-Up Nyata
                                        </p>
                                        <p>
                                          Foto Anda tampil di galeri beranda &amp;
                                          portofolio studio.
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-white/60 border border-dashed border-[#9E2A2B]/30 text-xs text-[#5C5A55]">
                                  <Camera className="w-5 h-5 text-[#9E2A2B] shrink-0" />
                                  <p>
                                    Abadikan momen spesial Anda! Upload foto selfie
                                    atau hasil riasan make-up hari ini agar tampil di
                                    galeri ulasan beranda Alya Dara.
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        <div className="p-4 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-xs font-semibold text-[#141413]">
                                Bukti Pembayaran DP / Awal Klien
                              </p>
                              <p className="text-[11px] text-[#5C5A55]">
                                Klien dapat mengirimkan foto bukti pembayaran DP maupun Pelunasan. Verifikasi dilakukan oleh Admin.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                onOpenQRISModal(selectedBooking, 'DP_50')
                              }
                              className="px-4 py-2 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              <Upload className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {selectedBooking.dpProofImageUrl ||
                                selectedBooking.paymentProofImageUrl
                                  ? 'Lihat / Ganti Bukti DP'
                                  : 'Kirim Foto Bukti DP'}
                              </span>
                            </button>
                          </div>

                          {(selectedBooking.dpProofImageUrl ||
                            selectedBooking.paymentProofImageUrl) && (
                            <div className="pt-2 border-t border-[#141413]/10 flex items-center gap-3">
                              <img
                                src={
                                  selectedBooking.dpProofImageUrl ||
                                  selectedBooking.paymentProofImageUrl
                                }
                                alt="Foto Bukti Pembayaran Klien"
                                className="w-16 h-16 rounded-lg object-cover border border-[#141413]/15 bg-white shrink-0"
                              />
                              <div className="text-xs min-w-0">
                                <p className="font-semibold text-emerald-800 flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                  <span>
                                    Foto Bukti Pembayaran Telah Dikirim
                                  </span>
                                </p>
                                <p className="text-[11px] text-[#5C5A55] font-mono truncate">
                                  {selectedBooking.dpProofFileName ||
                                    selectedBooking.paymentProofFileName ||
                                    'bukti-pembayaran.jpg'}
                                </p>
                                <p className="text-[11px] text-[#5C5A55] mt-0.5">
                                  Status Saat Ini:{' '}
                                  <strong className="text-[#141413]">
                                    {selectedBooking.status}
                                  </strong>
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12 border border-[#141413]/10 rounded-2xl bg-[#EFECE6]/40 p-6 space-y-2">
              <p className="text-base font-medium text-[#141413]">
                {bookings.length === 0
                  ? 'Belum Ada Riwayat Pemesanan'
                  : 'Tidak ada data reservasi yang cocok'}
              </p>
              <p className="text-xs text-[#5C5A55] max-w-md mx-auto">
                {bookings.length === 0
                  ? `Akun Google Anda (${clientUser?.email || 'Klien'}) belum memiliki riwayat pemesanan jadwal make-up. Silakan pilih layanan dan buat pesanan pada Formulir Reservasi.`
                  : 'Periksa kembali kata kunci pencarian kode booking Anda.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
