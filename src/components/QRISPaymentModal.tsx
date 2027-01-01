import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import {
  X,
  Check,
  Copy,
  Download,
  QrCode,
  ShieldCheck,
  Clock,
  Upload,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  Image as ImageIcon,
  Lock,
  CreditCard,
  Send,
  FileText,
} from 'lucide-react';
import {
  BookingRecord,
  BookingStatus,
  BankAccountInfo,
  StudioConfig,
  DEFAULT_STUDIO_CONFIG,
  DEFAULT_BANK_ACCOUNTS,
  ADMIN_WHATSAPP_DISPLAY,
  buildAdminPaymentProofWaUrl,
  calculateHMinusOneInfo,
  resolveTermsAndConditionsList,
  formatIDR,
} from '../data/makeupData';

export const STORAGE_KEY_CUSTOM_QRIS = 'atelier_sora_custom_qris_image_v1';
export const STORAGE_KEY_CUSTOM_QRIS_NAME =
  'atelier_sora_custom_qris_filename_v1';

export const QRIS_MERCHANT_INFO = {
  merchantName: 'bythrift.21',
  nmid: 'ID1022184860321',
  terminalId: 'A01',
  printedBy: '93600915',
  printVersion: '1.0.08.10.26',
  acquirerDomain: 'ID.CO.DANA.WWW',
};

/**
 * Calculates standard EMVCo CRC16-CCITT (polynomial 0x1021, initial 0xFFFF)
 */
function computeCRC16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function formatTLV(tag: string, value: string): string {
  const len = value.length.toString().padStart(2, '0');
  return `${tag}${len}${value}`;
}

/**
 * Builds static Indonesian EMVCo QRIS payload string for bythrift.21 (NMID ID1022184860321).
 * Never injects dynamic amount or invoice ref so the barcode never mutates.
 */
export function buildQRISPayload(): string {
  const pfi = formatTLV('00', '01');
  const pim = formatTLV('01', '11'); // Always 11 (Static QRIS) - never changes

  // Tag 26: Merchant Account Info (NNS 93600915 - DANA)
  const tag26Inner =
    formatTLV('00', QRIS_MERCHANT_INFO.acquirerDomain) +
    formatTLV('01', '93600915022184860321') +
    formatTLV('02', '184860321') +
    formatTLV('03', 'UMI');
  const tag26 = formatTLV('26', tag26Inner);

  // Tag 51: Domestic Central Repository (ID.CO.QRIS.WWW + NMID ID1022184860321)
  const tag51Inner =
    formatTLV('00', 'ID.CO.QRIS.WWW') +
    formatTLV('02', QRIS_MERCHANT_INFO.nmid) +
    formatTLV('03', 'UMI');
  const tag51 = formatTLV('51', tag51Inner);

  const mcc = formatTLV('52', '7230');
  const currency = formatTLV('53', '360');
  const country = formatTLV('58', 'ID');
  const merchantName = formatTLV('59', QRIS_MERCHANT_INFO.merchantName);
  const merchantCity = formatTLV('60', 'DEPOK');
  const postalCode = formatTLV('61', '16514');

  const tag62Inner = formatTLV('07', QRIS_MERCHANT_INFO.terminalId);
  const tag62 = formatTLV('62', tag62Inner);

  const rawWithoutCrc =
    pfi +
    pim +
    tag26 +
    tag51 +
    mcc +
    currency +
    country +
    merchantName +
    merchantCity +
    postalCode +
    tag62 +
    '6304';

  const crc = computeCRC16(rawWithoutCrc);
  return rawWithoutCrc + crc;
}

export async function syncQrisPhotoToServer(
  photoDataUrl?: string,
  fileName?: string,
  extraConfig?: {
    qrisMerchantName?: string;
    qrisNmid?: string;
    bankAccounts?: BankAccountInfo[];
  }
): Promise<void> {
  try {
    await fetch('/api/qris/photo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...(photoDataUrl !== undefined ? { photoDataUrl } : {}),
        ...(fileName !== undefined ? { fileName } : {}),
        ...(extraConfig || {}),
      }),
    });
  } catch {
    // Ignore network error if offline
  }
}

export interface PaymentProofSubmission {
  paymentType: 'DP_50' | 'PELUNASAN_100';
  paidAmount: number;
  proofImageUrl: string;
  proofFileName: string;
  adminWaUrl: string;
  savedDirectlyByAdmin?: boolean;
}

interface QRISPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: BookingRecord | null;
  initialPaymentStage?: 'DP_50' | 'PELUNASAN_100';
  previewAmount?: number;
  previewTitle?: string;
  studioName?: string;
  studioConfig?: StudioConfig;
  isAdminAuthenticated?: boolean;
  onOpenAdminPaymentSettings?: () => void;
  draftProofImageUrl?: string | null;
  draftProofFileName?: string | null;
  onDraftProofUploaded?: (proofImageUrl: string, proofFileName: string) => void;
  onPaymentVerified?: (
    bookingId: string,
    rrnCode: string,
    submission?: PaymentProofSubmission
  ) => void;
  confirmingPaymentById?: Record<
    string,
    { targetStatus: BookingStatus; actionLabel: string }
  >;
  recentlyConfirmedById?: Record<
    string,
    { status: BookingStatus; confirmedAt: string }
  >;
}

export const QRISPaymentModal: React.FC<QRISPaymentModalProps> = ({
  isOpen,
  onClose,
  booking,
  initialPaymentStage,
  previewAmount = 2900000,
  previewTitle = 'Down Payment (DP 50%) Reservasi Make-Up',
  studioName = 'Alya Dara',
  studioConfig,
  draftProofImageUrl = null,
  draftProofFileName = null,
  onDraftProofUploaded,
  onPaymentVerified,
  confirmingPaymentById = {},
  recentlyConfirmedById = {},
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [officialQrisPhoto, setOfficialQrisPhoto] = useState<string | null>(
    () => {
      try {
        return localStorage.getItem(STORAGE_KEY_CUSTOM_QRIS);
      } catch {
        return null;
      }
    }
  );
  const [officialQrisFileName, setOfficialQrisFileName] = useState<string>(
    () => {
      try {
        return (
          localStorage.getItem(STORAGE_KEY_CUSTOM_QRIS_NAME) ||
          'qr_ID1022184860321_08.10.26.jpeg'
        );
      } catch {
        return 'qr_ID1022184860321_08.10.26.jpeg';
      }
    }
  );
  const [serverBankAccounts, setServerBankAccounts] = useState<
    BankAccountInfo[] | null
  >(null);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [copiedNmid, setCopiedNmid] = useState(false);
  const [copiedBankId, setCopiedBankId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [isVerifying, setIsVerifying] = useState(false);

  // Payment stage is strictly Down Payment (DP 50%) or Harga Full / Pelunasan (100%)
  const [paymentStage, setPaymentStage] = useState<'DP_50' | 'PELUNASAN_100'>(
    'DP_50'
  );
  const [receiptFileName, setReceiptFileName] = useState<string | null>(null);
  const [receiptImageDataUrl, setReceiptImageDataUrl] = useState<string | null>(
    null
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [verifiedSuccess, setVerifiedSuccess] = useState(false);
  const [agreedModalTerms, setAgreedModalTerms] = useState(false);
  const [adminWaConfirmUrl, setAdminWaConfirmUrl] = useState<string>('');

  const receiptInputRef = useRef<HTMLInputElement | null>(null);

  const activeMerchantName =
    studioConfig?.qrisMerchantName || QRIS_MERCHANT_INFO.merchantName;
  const activeNmid = studioConfig?.qrisNmid || QRIS_MERCHANT_INFO.nmid;

  const activeBankAccounts = (
    studioConfig?.bankAccounts && studioConfig.bankAccounts.length > 0
      ? studioConfig.bankAccounts
      : serverBankAccounts && serverBankAccounts.length > 0
      ? serverBankAccounts
      : DEFAULT_BANK_ACCOUNTS
  ).filter((acc) => acc.isActive !== false);

  const isDpBooking = Boolean(
    booking &&
      (booking.paymentPlan === 'dp_50' ||
        booking.status === 'Jadwal Terkunci (DP Lunas)' ||
        booking.status === 'Bukti Pelunasan Masuk (Menunggu Klik Lunas)')
  );

  const dpAmount = booking
    ? booking.dpPaidAmount || Math.round(booking.totalAmount * 0.5)
    : previewAmount;
  const pelunasanAmount = booking
    ? isDpBooking
      ? Math.max(0, booking.totalAmount - dpAmount)
      : booking.totalAmount
    : previewAmount;

  const isAlreadyDpPaid =
    booking?.status === 'Jadwal Terkunci (DP Lunas)' ||
    booking?.status === 'Bukti Pelunasan Masuk (Menunggu Klik Lunas)';

  const activeAmount = booking
    ? paymentStage === 'PELUNASAN_100'
      ? pelunasanAmount
      : dpAmount
    : previewAmount;
  const isFullyPaidByAdmin = booking?.status === 'Lunas 100%';

  // Sync official untouched QRIS photo & bank accounts with backend server & localStorage
  useEffect(() => {
    let isMounted = true;
    try {
      const localPhoto = localStorage.getItem(STORAGE_KEY_CUSTOM_QRIS);
      const localName =
        localStorage.getItem(STORAGE_KEY_CUSTOM_QRIS_NAME) ||
        'qr_ID1022184860321_08.10.26.jpeg';
      if (localPhoto && localPhoto.startsWith('data:image/')) {
        setOfficialQrisPhoto(localPhoto);
        setOfficialQrisFileName(localName);
      }
    } catch {
      // Ignore storage error
    }

    fetch('/api/qris/photo')
      .then((r) => r.json())
      .then((data) => {
        if (!isMounted) return;
        const serverPhoto = data?.qrisPhoto?.photoDataUrl;
        const serverName =
          data?.qrisPhoto?.fileName || 'qr_ID1022184860321_08.10.26.jpeg';
        if (serverPhoto && typeof serverPhoto === 'string') {
          setOfficialQrisPhoto((prev) => {
            if (!prev) {
              try {
                localStorage.setItem(STORAGE_KEY_CUSTOM_QRIS, serverPhoto);
                localStorage.setItem(STORAGE_KEY_CUSTOM_QRIS_NAME, serverName);
              } catch {
                // Ignore
              }
              setOfficialQrisFileName(serverName);
              return serverPhoto;
            }
            return prev;
          });
        }
        if (Array.isArray(data?.qrisPhoto?.bankAccounts)) {
          setServerBankAccounts(data.qrisPhoto.bankAccounts);
        }
      })
      .catch(() => {
        // Ignore network error
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setVerifiedSuccess(false);
    setIsVerifying(false);
    setUploadError(null);
    setAgreedModalTerms(false);
    setSecondsLeft(15 * 60);

    if (booking) {
      const defaultStage =
        initialPaymentStage ||
        (booking.status === 'Jadwal Terkunci (DP Lunas)' ||
        booking.status === 'Bukti Pelunasan Masuk (Menunggu Klik Lunas)' ||
        booking.paymentPlan === 'full_100'
          ? 'PELUNASAN_100'
          : 'DP_50');
      setPaymentStage(defaultStage);
      if (defaultStage === 'PELUNASAN_100') {
        setReceiptFileName(
          booking.pelunasanProofFileName ||
            (booking.paymentProofType === 'PELUNASAN_100'
              ? booking.paymentProofFileName || null
              : null)
        );
        setReceiptImageDataUrl(
          booking.pelunasanProofImageUrl ||
            (booking.paymentProofType === 'PELUNASAN_100'
              ? booking.paymentProofImageUrl || null
              : null)
        );
      } else {
        setReceiptFileName(
          booking.dpProofFileName || booking.paymentProofFileName || null
        );
        setReceiptImageDataUrl(
          booking.dpProofImageUrl || booking.paymentProofImageUrl || null
        );
      }
      setAdminWaConfirmUrl(booking.adminConfirmWaUrl || '');
    } else {
      setPaymentStage('DP_50');
      setReceiptFileName(draftProofFileName || null);
      setReceiptImageDataUrl(draftProofImageUrl || null);
      setAdminWaConfirmUrl('');
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [
    isOpen,
    booking?.id,
    initialPaymentStage,
    draftProofFileName,
    draftProofImageUrl,
  ]);

  // Generate static fallback QRIS only once (never changes when amount/booking changes!)
  useEffect(() => {
    const payload = buildQRISPayload();

    QRCode.toDataURL(payload, {
      width: 560,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, []);

  if (!isOpen) return null;

  const minutes = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, '0');
  const seconds = (secondsLeft % 60).toString().padStart(2, '0');

  const handleCopyAmount = () => {
    navigator.clipboard?.writeText(activeAmount.toString());
    setCopiedAmount(true);
    setTimeout(() => setCopiedAmount(false), 2000);
  };

  const handleCopyNmid = () => {
    navigator.clipboard?.writeText(activeNmid);
    setCopiedNmid(true);
    setTimeout(() => setCopiedNmid(false), 2000);
  };

  const handleCopyBankAccount = (acc: BankAccountInfo) => {
    navigator.clipboard?.writeText(acc.accountNumber);
    setCopiedBankId(acc.id);
    setTimeout(() => setCopiedBankId(null), 2000);
  };

  // Client ONLY action: Choose & upload payment proof photo (Kirim Foto Bukti Pembayaran)
  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setVerifiedSuccess(false);
    setReceiptFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setReceiptImageDataUrl(dataUrl);
      if (!booking && onDraftProofUploaded && dataUrl) {
        onDraftProofUploaded(dataUrl, file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadQR = () => {
    const targetUrl = officialQrisPhoto || qrDataUrl;
    if (!targetUrl) return;
    const link = document.createElement('a');
    link.href = targetUrl;
    link.download =
      officialQrisFileName || `qr_${activeNmid}_08.10.26.jpeg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Client ONLY sends payment proof photo (status saving/verifying is handled by Admin in Dashboard Admin)
  const handleSendPaymentProofPhoto = async () => {
    setUploadError(null);

    if (!agreedModalTerms) {
      setUploadError(
        'Mohon baca dan centang persetujuan Terms & Conditions (Syarat & Ketentuan) sebelum mengirim bukti pembayaran.'
      );
      return;
    }

    if (!receiptImageDataUrl || !receiptFileName) {
      setUploadError(
        'Silakan pilih foto bukti pembayaran terlebih dahulu sebelum mengirim.'
      );
      return;
    }

    if (!booking) {
      if (onDraftProofUploaded) {
        onDraftProofUploaded(receiptImageDataUrl, receiptFileName);
      }
      setVerifiedSuccess(true);
      return;
    }

    setIsVerifying(true);
    const rrn = `9360${Math.floor(10000000 + Math.random() * 90000000)}`;

    let finalAdminWaUrl = buildAdminPaymentProofWaUrl({
      booking,
      paymentType: paymentStage,
      paidAmount: activeAmount,
      proofFileName: receiptFileName,
      rrnCode: rrn,
      studioName,
    });

    try {
      const res = await fetch('/api/whatsapp/confirm-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking,
          paymentType: paymentStage,
          paidAmount: activeAmount,
          proofFileName: receiptFileName,
          rrnCode: rrn,
          studioName,
        }),
      });
      const data = await res.json();
      if (data?.adminWaMeUrl) {
        finalAdminWaUrl = data.adminWaMeUrl;
      }
    } catch {
      // Fallback to local buildAdminPaymentProofWaUrl if offline
    }

    setIsVerifying(false);
    setVerifiedSuccess(true);
    setAdminWaConfirmUrl(finalAdminWaUrl);

    if (onPaymentVerified) {
      onPaymentVerified(booking.id, rrn, {
        paymentType: paymentStage,
        paidAmount: activeAmount,
        proofImageUrl: receiptImageDataUrl,
        proofFileName: receiptFileName,
        adminWaUrl: finalAdminWaUrl,
        savedDirectlyByAdmin: false,
      });
    }
  };

  const clientConfirmWaUrl = booking
    ? buildAdminPaymentProofWaUrl({
        booking,
        paymentType: paymentStage,
        paidAmount: activeAmount,
        proofFileName: 'Konfirmasi Pembayaran QRIS / Transfer Rekening',
        rrnCode: booking.bookingCode,
        studioName,
      })
    : `https://wa.me/6281558696018?text=${encodeURIComponent(
        `Halo Admin ${studioName}, saya ingin konfirmasi pembayaran sebesar ${formatIDR(
          activeAmount
        )}.`
      )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 md:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qris-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#F7F6F2] text-[#141413] rounded-2xl overflow-hidden border border-[#141413]/15 my-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#141413]/10 bg-[#EFECE6]">
          <div className="flex items-center gap-2.5">
            <QrCode className="w-5 h-5 text-[#9E2A2B] shrink-0" />
            <div>
              <h2
                id="qris-modal-title"
                className="text-lg font-semibold text-[#141413] leading-tight"
              >
                Pembayaran Resmi QRIS & Rekening — {activeMerchantName}
              </h2>
              <p className="text-xs text-[#5C5A55] font-mono tabular-nums">
                NMID: {activeNmid} · Klien Hanya Kirim Foto Bukti Pembayaran
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F7F6F2] border border-[#141413]/15 hover:bg-[#141413] hover:text-[#F7F6F2] transition-colors cursor-pointer"
          >
            <span>Tutup</span>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 6 Cols: Official QRIS Photo + Official Bank Accounts (Read-only for Client) */}
          <div className="lg:col-span-6 p-6 md:p-8 bg-[#EFECE6]/60 border-b lg:border-b-0 lg:border-r border-[#141413]/10 flex flex-col items-center justify-between space-y-4">
            {/* Header Bar above QRIS */}
            <div className="w-full flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141413]">
                <Lock className="w-3.5 h-3.5 text-[#9E2A2B]" />
                <span>
                  {officialQrisPhoto
                    ? 'Foto QRIS Resmi Studio'
                    : 'QRIS Resmi Studio'}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleDownloadQR}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-[#F7F6F2] border border-[#141413]/15 hover:bg-[#141413] hover:text-[#F7F6F2] transition-colors inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3 h-3" />
                  <span>Unduh QRIS</span>
                </button>
              </div>
            </div>

            {/* If the Admin's Original QRIS Photo is loaded, render the 100% UNTOUCHED FULL PHOTO directly */}
            {officialQrisPhoto ? (
              <div className="w-full max-w-[360px] bg-white rounded-xl border border-black/15 shadow-md overflow-hidden">
                <img
                  src={officialQrisPhoto}
                  alt={`Foto QRIS Resmi ${activeMerchantName} (${activeNmid})`}
                  className="w-full h-auto object-contain block"
                />
              </div>
            ) : (
              /* Static Fallback Poster when Admin hasn't uploaded custom photo yet */
              <div className="relative w-full max-w-[360px] bg-white rounded-xl border border-black/15 shadow-md overflow-hidden select-none text-[#141413]">
                <div
                  className="absolute left-0 top-[20%] w-20 h-44 bg-[#E31E24] pointer-events-none"
                  style={{ clipPath: 'polygon(0 0, 100% 50%, 0 100%)' }}
                  aria-hidden="true"
                />
                <div
                  className="absolute right-0 bottom-0 w-72 h-40 bg-[#E31E24] pointer-events-none"
                  style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
                  aria-hidden="true"
                />

                <div className="relative z-10 p-5 pb-4">
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <div className="flex items-center gap-1.5">
                      <div className="border-l-2 border-t-2 border-black pl-1 pt-0.5">
                        <span className="font-sans font-black text-2xl tracking-tighter text-black leading-none">
                          QRIS
                        </span>
                      </div>
                      <div className="text-[8px] font-bold leading-tight text-black uppercase">
                        <div>QR Code Standar</div>
                        <div>Pembayaran Nasional</div>
                      </div>
                    </div>

                    <div className="flex flex-col items-center">
                      <div className="w-7 h-5 flex items-center justify-center">
                        <svg
                          viewBox="0 0 36 26"
                          className="w-7 h-5"
                          aria-hidden="true"
                        >
                          <path
                            d="M4 6 C12 2, 20 8, 30 3 C24 10, 18 14, 8 14 Z"
                            fill="#E31E24"
                          />
                          <path
                            d="M10 13 C18 11, 25 14, 32 9 C26 16, 19 20, 12 19 Z"
                            fill="#E31E24"
                          />
                        </svg>
                      </div>
                      <span className="font-sans font-extrabold text-xs tracking-tight text-[#1A3B6E] leading-none">
                        GPN
                      </span>
                    </div>
                  </div>

                  <div className="text-center space-y-0.5 mb-3">
                    <h3 className="font-sans font-bold text-xl text-black tracking-tight">
                      {activeMerchantName}
                    </h3>
                    <p className="font-sans text-xs font-semibold text-neutral-900 tracking-wide">
                      NMID : {activeNmid}
                    </p>
                    <p className="font-sans text-sm font-medium text-neutral-800">
                      {QRIS_MERCHANT_INFO.terminalId}
                    </p>
                  </div>

                  <div className="relative mx-auto w-[220px] h-[220px] bg-white p-2 rounded-lg border border-neutral-200 flex items-center justify-center">
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt={`QRIS Barcode ${activeMerchantName} NMID ${activeNmid}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="text-xs text-neutral-500">
                        Memuat Barcode QRIS...
                      </div>
                    )}
                  </div>

                  <div className="text-center mt-3 mb-4">
                    <p className="font-sans text-xs font-bold tracking-wide text-neutral-900">
                      SATU QRIS UNTUK SEMUA
                    </p>
                    <p className="font-sans text-[10px] text-neutral-600 mt-0.5">
                      Cek aplikasi penyelenggara di: www.aspi-qris.id
                    </p>
                  </div>

                  <div className="flex items-end justify-between gap-2 pt-2">
                    <div className="text-[9px] text-neutral-800 leading-snug font-sans">
                      <div>Dicetak oleh: {QRIS_MERCHANT_INFO.printedBy}</div>
                      <div>Versi cetak: {QRIS_MERCHANT_INFO.printVersion}</div>
                    </div>

                    <div className="text-right text-white">
                      <p className="text-[8px] font-semibold mb-1">
                        Cara bayar dengan QRIS:
                      </p>
                      <div className="flex items-center justify-end gap-2 text-[7px] leading-tight">
                        <div className="flex flex-col items-center">
                          <span className="w-5 h-5 rounded-full bg-white text-[#E31E24] flex items-center justify-center font-bold mb-0.5">
                            1
                          </span>
                          <span>Buka Aplikasi</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="w-5 h-5 rounded-full bg-white text-[#E31E24] flex items-center justify-center font-bold mb-0.5">
                            2
                          </span>
                          <span>Scan & Cek</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="w-5 h-5 rounded-full bg-white text-[#E31E24] flex items-center justify-center font-bold mb-0.5">
                            3
                          </span>
                          <span>Bayar</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Official Bank Accounts List (Added & Managed by Admin in Dashboard Admin) */}
            <div className="w-full p-3.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#141413] inline-flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-[#9E2A2B]" />
                  <span>Nomor Rekening Transfer Resmi Studio</span>
                </span>
                <span className="text-[10px] font-mono text-[#5C5A55]">
                  {activeBankAccounts.length} Rekening Aktif
                </span>
              </div>

              {activeBankAccounts.length > 0 ? (
                <div className="space-y-2">
                  {activeBankAccounts.map((acc) => (
                    <div
                      key={acc.id}
                      className="p-2.5 rounded-lg bg-[#EFECE6]/70 border border-[#141413]/10 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded bg-[#141413] text-[#F7F6F2] text-[10px] font-bold uppercase tracking-wide">
                            {acc.bankName}
                          </span>
                          <span className="font-mono text-xs font-bold text-[#9E2A2B] tabular-nums">
                            {acc.accountNumber}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#141413] font-medium truncate mt-0.5">
                          a.n. {acc.accountHolder}
                          {acc.branchOrNote ? ` · ${acc.branchOrNote}` : ''}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyBankAccount(acc)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#F7F6F2] border border-[#141413]/15 text-[11px] font-medium text-[#141413] hover:bg-[#141413] hover:text-[#F7F6F2] transition-colors inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        {copiedBankId === acc.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-700" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Salin No. Rek</span>
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-[#5C5A55]">
                  Belum ada nomor rekening tambahan. Silakan gunakan QRIS di atas.
                </p>
              )}
            </div>
          </div>

          {/* Right 6 Cols: Payment Details & Admin-Only Photo/Save Controls */}
          <div className="lg:col-span-6 p-6 md:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              {/* Countdown & Active Status Banner */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#EFECE6] border border-[#141413]/10">
                <div className="flex items-center gap-2 text-xs text-[#141413]">
                  <Clock className="w-4 h-4 text-[#9E2A2B] shrink-0" />
                  <span>Batas Waktu Kunci Slot Otomatis</span>
                </div>
                <span className="font-mono text-sm font-semibold text-[#9E2A2B] tabular-nums">
                  {minutes}:{seconds}
                </span>
              </div>

              {booking && confirmingPaymentById[booking.id] && (
                <div className="p-3.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-950 flex items-center gap-2.5 text-xs font-semibold animate-pulse transition-all duration-300">
                  <RefreshCw className="w-4 h-4 animate-spin text-[#9E2A2B] shrink-0" />
                  <span>{confirmingPaymentById[booking.id].actionLabel}</span>
                </div>
              )}

              {booking &&
                !confirmingPaymentById[booking.id] &&
                recentlyConfirmedById[booking.id] && (
                  <div className="p-3.5 rounded-xl bg-emerald-950/10 border border-emerald-700/35 text-emerald-900 flex items-center gap-2.5 text-xs font-semibold ring-2 ring-emerald-600/30 transition-all duration-500">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      Status pembayaran diperbarui Admin:{' '}
                      <strong>{booking.status}</strong> (
                      {recentlyConfirmedById[booking.id].confirmedAt})
                    </span>
                  </div>
                )}

              {/* Pilihan Pembayaran Klien: Down Payment (DP 50%) atau Pelunasan Make-Up yang Sudah di-DP */}
              {booking && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#141413]">
                    {isDpBooking
                      ? 'Pilih Tahap Pembayaran (DP 50% atau Pelunasan Make-Up yang Sudah di-DP):'
                      : 'Bayar Sesuai Pilihan (Down Payment 50% atau Harga Full 100%):'}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentStage('DP_50');
                        setVerifiedSuccess(false);
                        setReceiptFileName(
                          booking.dpProofFileName ||
                            (booking.paymentProofType !== 'PELUNASAN_100'
                              ? booking.paymentProofFileName || null
                              : null)
                        );
                        setReceiptImageDataUrl(
                          booking.dpProofImageUrl ||
                            (booking.paymentProofType !== 'PELUNASAN_100'
                              ? booking.paymentProofImageUrl || null
                              : null)
                        );
                      }}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        paymentStage === 'DP_50'
                          ? 'bg-[#141413] text-[#F7F6F2] border-[#141413]'
                          : 'bg-[#F7F6F2] text-[#141413] border-[#141413]/15 hover:border-[#141413]/35'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold">
                          Down Payment (DP 50%)
                        </span>
                        {isAlreadyDpPaid && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                            DP Lunas
                          </span>
                        )}
                      </div>
                      <div
                        className={`font-mono text-xs font-semibold tabular-nums mt-0.5 ${
                          paymentStage === 'DP_50'
                            ? 'text-[#F7F6F2]'
                            : 'text-[#9E2A2B]'
                        }`}
                      >
                        {formatIDR(dpAmount)}
                      </div>
                      <div
                        className={`text-[10px] mt-0.5 ${
                          paymentStage === 'DP_50'
                            ? 'text-[#F7F6F2]/75'
                            : 'text-[#5C5A55]'
                        }`}
                      >
                        {isAlreadyDpPaid
                          ? 'Sudah di-DP (Jadwal Terkunci)'
                          : 'Kunci jadwal booking 50%'}
                      </div>
                    </button>

                    <button
                      type="button"
                      disabled={isDpBooking && !isAlreadyDpPaid}
                      onClick={() => {
                        if (isDpBooking && !isAlreadyDpPaid) return;
                        setPaymentStage('PELUNASAN_100');
                        setVerifiedSuccess(false);
                        setReceiptFileName(
                          booking.pelunasanProofFileName ||
                            (booking.paymentProofType === 'PELUNASAN_100'
                              ? booking.paymentProofFileName || null
                              : null)
                        );
                        setReceiptImageDataUrl(
                          booking.pelunasanProofImageUrl ||
                            (booking.paymentProofType === 'PELUNASAN_100'
                              ? booking.paymentProofImageUrl || null
                              : null)
                        );
                      }}
                      className={`p-3 rounded-xl border text-left transition-colors ${
                        isDpBooking && !isAlreadyDpPaid
                          ? 'bg-[#EFECE6] text-[#5C5A55] border-[#141413]/15 cursor-not-allowed opacity-70'
                          : paymentStage === 'PELUNASAN_100'
                          ? 'bg-[#9E2A2B] text-white border-[#9E2A2B] cursor-pointer'
                          : 'bg-[#F7F6F2] text-[#141413] border-[#141413]/15 hover:border-[#9E2A2B]/40 cursor-pointer'
                      }`}
                    >
                      <div className="text-xs font-semibold flex items-center justify-between gap-1">
                        <span>
                          {isDpBooking
                            ? 'Pelunasan Make-Up (Sisa DP)'
                            : 'Harga Full (Lunas 100%)'}
                        </span>
                        {isDpBooking && !isAlreadyDpPaid && (
                          <Lock className="w-3 h-3 text-[#5C5A55] shrink-0" />
                        )}
                      </div>
                      <div
                        className={`font-mono text-xs font-semibold tabular-nums mt-0.5 ${
                          paymentStage === 'PELUNASAN_100'
                            ? 'text-white'
                            : 'text-[#9E2A2B]'
                        }`}
                      >
                        {formatIDR(pelunasanAmount)}
                      </div>
                      <div
                        className={`text-[10px] mt-0.5 ${
                          paymentStage === 'PELUNASAN_100'
                            ? 'text-white/85'
                            : 'text-[#5C5A55]'
                        }`}
                      >
                        {isDpBooking
                          ? !isAlreadyDpPaid
                            ? 'Menunggu persetujuan DP Admin'
                            : 'Pelunasan sisa 50% setelah DP'
                          : 'Bayar penuh tanpa sisa H-1'}
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* Nominal & Merchant Breakdown */}
              <div className="p-4 rounded-2xl bg-[#EFECE6]/50 border border-[#141413]/10 space-y-3">
                <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#141413]/10">
                  <div>
                    <p className="text-xs text-[#5C5A55]">
                      {booking ? `Kode Invoice: ${booking.bookingCode}` : previewTitle}
                    </p>
                    <p className="text-sm font-semibold text-[#141413] mt-0.5">
                      {booking
                        ? `${booking.packageName} — ${booking.clientName}`
                        : 'Pembayaran Barcode QRIS & Transfer Rekening'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyNmid}
                    className="text-xs text-[#5C5A55] hover:text-[#141413] font-mono tabular-nums inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <span>{copiedNmid ? 'NMID Tersalin' : 'Salin NMID'}</span>
                    <Copy className="w-3 h-3" />
                  </button>
                </div>

                <div>
                  <p className="text-xs text-[#5C5A55] mb-1">
                    Nominal Wajib Dibayar Sekarang (
                    {paymentStage === 'PELUNASAN_100'
                      ? isDpBooking
                        ? 'Pelunasan Make-Up Sisa DP 50%'
                        : 'Harga Full 100%'
                      : 'Down Payment DP 50%'}
                    )
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-2xl md:text-3xl font-semibold text-[#9E2A2B] tabular-nums">
                      {formatIDR(activeAmount)}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyAmount}
                      className="px-3 py-1.5 rounded-lg bg-[#F7F6F2] border border-[#141413]/15 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-[#F7F6F2] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      {copiedAmount ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin Nominal</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {booking && paymentStage === 'PELUNASAN_100' && isDpBooking && (
                  <div className="p-3 rounded-xl bg-[#F7F6F2] border border-[#9E2A2B]/30 space-y-1.5 text-xs">
                    <div className="font-semibold text-[#141413] flex items-center justify-between">
                      <span>Rincian Pelunasan Make-Up (Sudah di-DP)</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[#9E2A2B]/10 text-[#9E2A2B] font-semibold">
                        Tahap Pelunasan
                      </span>
                    </div>
                    <div className="flex justify-between text-[#5C5A55]">
                      <span>Total Keseluruhan Make-Up & Layanan:</span>
                      <span className="font-mono font-semibold text-[#141413] tabular-nums">
                        {formatIDR(booking.totalAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between text-emerald-800">
                      <span>Nominal DP 50% Sebelumnya:</span>
                      <span className="font-mono font-semibold tabular-nums">
                        - {formatIDR(dpAmount)}
                      </span>
                    </div>
                    <div className="pt-1.5 border-t border-[#141413]/10 flex justify-between font-semibold text-[#9E2A2B]">
                      <span>Sisa Pelunasan Make-Up Sekarang:</span>
                      <span className="font-mono tabular-nums">
                        {formatIDR(pelunasanAmount)}
                      </span>
                    </div>
                  </div>
                )}

                {booking && paymentStage === 'DP_50' && (
                  <div className="p-2.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/10 text-xs flex items-center justify-between gap-2">
                    <span className="text-[#5C5A55]">
                      Jadwal Pelunasan H-1 (
                      {calculateHMinusOneInfo(booking.eventDate).deadlineLabel}):
                    </span>
                    <span className="font-mono font-semibold text-[#141413] tabular-nums shrink-0">
                      Sisa {formatIDR(Math.max(0, booking.totalAmount - dpAmount))}
                    </span>
                  </div>
                )}

                <div className="pt-2 border-t border-[#141413]/10 text-xs text-[#5C5A55] space-y-1">
                  <div className="flex justify-between">
                    <span>Merchant QRIS Resmi:</span>
                    <span className="font-medium text-[#141413]">
                      {activeMerchantName} ({activeNmid})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>WhatsApp Konfirmasi Admin:</span>
                    <span className="font-mono font-semibold text-[#141413] tabular-nums">
                      {ADMIN_WHATSAPP_DISPLAY}
                    </span>
                  </div>
                </div>
              </div>

              {/* T&C Sebelum Melakukan Pembayaran (Dapat Diedit Admin di Pengaturan) */}
              <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#141413]/20 space-y-2">
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#141413]/10">
                  <span className="text-xs font-semibold text-[#141413] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
                    <span>
                      {studioConfig?.termsAndConditionsTitle ||
                        'Terms & Conditions (Syarat & Ketentuan Pembayaran)'}
                    </span>
                  </span>
                  <span className="text-[10px] font-semibold text-[#9E2A2B] uppercase tracking-wider shrink-0">
                    * Wajib Setuju
                  </span>
                </div>
                <ul className="space-y-1 text-[11px] text-[#5C5A55] leading-relaxed max-h-32 overflow-y-auto pr-1">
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
                <label className="pt-1.5 border-t border-[#141413]/10 flex items-start gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={agreedModalTerms}
                    onChange={(e) => {
                      setAgreedModalTerms(e.target.checked);
                      if (uploadError) setUploadError(null);
                    }}
                    className="mt-0.5 w-4 h-4 accent-[#9E2A2B] rounded cursor-pointer shrink-0"
                  />
                  <span className="text-[11px] font-semibold text-[#141413] leading-snug">
                    Saya telah membaca dan menyetujui{' '}
                    <span className="text-[#9E2A2B]">
                      Terms &amp; Conditions (Syarat &amp; Ketentuan)
                    </span>{' '}
                    sebelum melakukan pembayaran.
                  </span>
                </label>
              </div>

              {/* CLIENT SECTION: Klien HANYA Bisa Kirim Foto Bukti Pembayaran */}
              <div className="p-4 rounded-xl border-2 border-[#9E2A2B]/35 bg-[#EFECE6]/60 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-[#9E2A2B] shrink-0" />
                      <p className="text-xs font-semibold text-[#141413]">
                        Kirim Foto Bukti Pembayaran
                      </p>
                    </div>
                    <p className="text-[11px] text-[#5C5A55] mt-0.5 leading-relaxed">
                      Silakan unggah foto screenshot bukti pembayaran QRIS atau struk transfer rekening sebesar{' '}
                      <strong className="text-[#141413]">
                        {formatIDR(activeAmount)}
                      </strong>
                      .
                    </p>
                  </div>

                  <input
                    ref={receiptInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleReceiptUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => receiptInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-lg bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {receiptImageDataUrl
                        ? 'Ganti Foto Bukti Pembayaran'
                        : 'Pilih Foto Bukti Pembayaran'}
                    </span>
                  </button>
                </div>

                {receiptImageDataUrl ? (
                  <div className="p-3 rounded-xl bg-[#F7F6F2] border border-[#141413]/15 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={receiptImageDataUrl}
                        alt="Pratinjau Foto Bukti Pembayaran Klien"
                        className="w-16 h-16 object-cover rounded-lg border border-[#141413]/15 shrink-0 bg-white"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-emerald-800 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {verifiedSuccess
                              ? 'Foto Bukti Pembayaran Terkirim ke Admin'
                              : 'Foto Bukti Pembayaran Siap Dikirim'}
                          </span>
                        </p>
                        <p className="text-[11px] text-[#5C5A55] font-mono truncate">
                          {receiptFileName}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => receiptInputRef.current?.click()}
                    className="p-4 rounded-xl border border-dashed border-[#141413]/25 bg-[#F7F6F2]/70 hover:bg-[#F7F6F2] transition-colors text-center cursor-pointer space-y-1"
                  >
                    <Upload className="w-5 h-5 text-[#9E2A2B] mx-auto" />
                    <p className="text-xs font-medium text-[#141413]">
                      Klik untuk memilih foto bukti pembayaran dari perangkat Anda
                    </p>
                    <p className="text-[10px] text-[#5C5A55]">
                      Format JPG, PNG, atau Screenshot M-Banking / E-Wallet
                    </p>
                  </div>
                )}

                {uploadError && (
                  <div
                    role="alert"
                    className="p-2.5 rounded-lg bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 text-xs text-[#9E2A2B] flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{uploadError}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Action Bar: Klien HANYA Kirim Foto Bukti Pembayaran */}
            <div className="pt-4 border-t border-[#141413]/10 space-y-3">
              {verifiedSuccess || isFullyPaidByAdmin ? (
                <div className="p-4 rounded-xl bg-emerald-950/10 border border-emerald-800/30 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-[#141413]">
                        {isFullyPaidByAdmin
                          ? 'Pembayaran Telah Disimpan & Dikonfirmasi Lunas oleh Admin'
                          : 'Foto Bukti Pembayaran Berhasil Dikirim!'}
                      </p>
                      <p className="text-[11px] text-[#5C5A55] mt-0.5">
                        {isFullyPaidByAdmin
                          ? 'Terima kasih, pembayaran pesanan Anda sudah lunas 100%.'
                          : 'Foto bukti pembayaran Anda telah masuk ke Dashboard Admin dan menunggu disimpan/diverifikasi oleh Admin.'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={adminWaConfirmUrl || clientConfirmWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 px-4 rounded-xl bg-[#9E2A2B] text-white text-xs font-medium hover:bg-[#822021] transition-colors inline-flex items-center justify-center gap-1.5 text-center"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span>Kirim Notifikasi ke WA Admin ({ADMIN_WHATSAPP_DISPLAY})</span>
                    </a>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] cursor-pointer"
                    >
                      Selesai
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={isVerifying}
                    onClick={handleSendPaymentProofPhoto}
                    className="w-full py-3.5 px-5 rounded-xl bg-[#9E2A2B] text-white font-medium text-xs md:text-sm hover:bg-[#822021] transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    {isVerifying ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                        <span>Mengirim Foto Bukti Pembayaran...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 shrink-0" />
                        <span>
                          {paymentStage === 'PELUNASAN_100'
                            ? isDpBooking
                              ? `Kirim Bukti Pelunasan Make-Up (${formatIDR(activeAmount)})`
                              : `Kirim Foto Bukti Pembayaran (Harga Full 100%)`
                            : `Kirim Foto Bukti Pembayaran (Down Payment 50%)`}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
