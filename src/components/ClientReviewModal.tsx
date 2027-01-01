import React, { useState, useRef } from 'react';
import {
  X,
  Star,
  Upload,
  Camera,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { BookingRecord, ClientReview } from '../data/makeupData';

interface ClientReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: BookingRecord;
  existingReview?: ClientReview | null;
  onSaveReview: (review: {
    id: string;
    bookingId: string;
    bookingCode: string;
    packageName: string;
    category: string;
    rating: number;
    comment: string;
    clientMakeupPhotoUrl?: string;
    eventDate: string;
  }) => Promise<void> | void;
}

export const ClientReviewModal: React.FC<ClientReviewModalProps> = ({
  isOpen,
  onClose,
  booking,
  existingReview,
  onSaveReview,
}) => {
  const [rating, setRating] = useState<number>(existingReview?.rating || 5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState<string>(existingReview?.comment || '');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(
    existingReview?.clientMakeupPhotoUrl || null
  );
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Harap unggah file gambar (JPG, PNG, atau WEBP).');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setErrorMessage('Ukuran file foto maksimal 8 MB.');
      return;
    }

    setErrorMessage(null);

    // Compress client photo using canvas to a high-quality, lightweight JPEG
    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const maxDimension = 1200;
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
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
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.85);
          setPhotoDataUrl(compressed);
        } else {
          setPhotoDataUrl(src);
        }
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      setErrorMessage('Harap berikan ulasan singkat mengenai hasil riasan.');
      return;
    }
    if (rating < 1 || rating > 5) {
      setErrorMessage('Harap pilih rating antara 1 sampai 5 bintang.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const reviewId =
        existingReview?.id ||
        `rev-${booking.id.replace(/[^a-zA-Z0-9_-]/g, '')}-${Date.now().toString(36)}`;

      await onSaveReview({
        id: reviewId,
        bookingId: booking.id,
        bookingCode: booking.bookingCode,
        packageName: booking.packageName,
        category: booking.packageId?.includes('wedding')
          ? 'wedding'
          : booking.packageId?.includes('wisuda')
          ? 'wisuda'
          : booking.packageId?.includes('lamaran')
          ? 'lamaran'
          : 'party',
        rating,
        comment: comment.trim(),
        clientMakeupPhotoUrl: photoDataUrl || undefined,
        eventDate: booking.eventDate,
      });

      setSuccessMessage('Ulasan & foto hasil riasan berhasil disimpan dan dipublikasikan!');
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan ulasan. Silakan coba lagi.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const ratingLabels: Record<number, string> = {
    1: 'Sangat Kurang Puas',
    2: 'Kurang Puas',
    3: 'Cukup Baik',
    4: 'Sangat Memuaskan',
    5: 'Sempurna / Luar Biasa! ✨',
  };

  const activeRatingDisplay = hoverRating || rating;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl bg-[#F7F6F2] border border-[#141413]/15 shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="px-6 py-4 bg-[#EFECE6] border-b border-[#141413]/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#9E2A2B]/10 text-[#9E2A2B] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#141413]">
                {existingReview ? 'Edit Rating & Ulasan' : 'Beri Rating & Ulasan Make-Up'}
              </h3>
              <p className="text-[11px] text-[#5C5A55]">
                {booking.packageName} · {booking.clientName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-[#5C5A55] hover:text-[#141413] hover:bg-black/5 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span className="font-medium">{successMessage}</span>
            </div>
          )}

          {/* Star Rating Section */}
          <div className="text-center space-y-2 py-1">
            <label className="text-xs font-semibold text-[#141413] block">
              Bagaimana Kepuasan Hasil Riasan Anda?
            </label>
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => {
                const isFilled = star <= activeRatingDisplay;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    className="p-1 rounded-lg hover:scale-110 transition-transform cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#9E2A2B]/20"
                    aria-label={`Bintang ${star}`}
                  >
                    <Star
                      className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                        isFilled
                          ? 'fill-amber-400 text-amber-500 drop-shadow-sm'
                          : 'text-[#141413]/25 hover:text-[#141413]/50'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <p className="text-xs font-medium text-[#9E2A2B] h-4">
              {ratingLabels[activeRatingDisplay]}
            </p>
          </div>

          {/* Upload Client Makeup Photo */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#141413] flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-[#9E2A2B]" />
                <span>Upload Foto Hasil Make-Up (Opsional)</span>
              </label>
              {photoDataUrl && (
                <button
                  type="button"
                  onClick={() => setPhotoDataUrl(null)}
                  className="text-[11px] text-red-600 hover:text-red-700 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Hapus Foto</span>
                </button>
              )}
            </div>

            {photoDataUrl ? (
              <div className="relative rounded-xl overflow-hidden border border-[#141413]/15 bg-black/5 aspect-[16/10] max-h-56">
                <img
                  src={photoDataUrl}
                  alt="Foto Hasil Make-Up Klien"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/70 to-transparent flex items-center justify-between text-white text-[11px]">
                  <span className="flex items-center gap-1 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Foto Siap Ditampilkan di Beranda
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2 py-0.5 rounded bg-white/20 hover:bg-white/30 backdrop-blur-sm cursor-pointer"
                  >
                    Ganti Foto
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#141413]/20 hover:border-[#9E2A2B] rounded-xl p-5 text-center cursor-pointer transition-colors bg-[#EFECE6]/50 hover:bg-[#EFECE6]"
              >
                <div className="w-10 h-10 rounded-full bg-[#9E2A2B]/10 text-[#9E2A2B] flex items-center justify-center mx-auto mb-2">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-[#141413]">
                  Klik untuk Memilih Foto Hasil Riasan
                </p>
                <p className="text-[11px] text-[#5C5A55] mt-0.5">
                  Foto selfie atau potret hasil make-up di hari acara Anda (akan ditampilkan di Beranda & Portofolio).
                </p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Comment / Review Textarea */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#141413] block">
              Ceritakan Pengalaman & Ketahanan Make-Up Anda:
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Contoh: Riasan kak Alya Dara super awet dari pagi sampai malam! Complexion-nya flawless di foto dan nyaman banget di kulit..."
              rows={4}
              maxLength={2000}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#141413]/15 bg-white text-xs text-[#141413] placeholder-[#5C5A55]/60 focus:outline-none focus:border-[#9E2A2B] focus:ring-1 focus:ring-[#9E2A2B] resize-none"
            />
            <div className="flex justify-between items-center text-[10px] text-[#5C5A55]">
              <span>Ulasan Anda membantu calon klien lain melihat hasil riasan nyata.</span>
              <span>{comment.length} / 2000</span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[#141413]/10">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl border border-[#141413]/15 text-xs font-medium text-[#141413] hover:bg-[#EFECE6] transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !comment.trim()}
              className="px-5 py-2.5 rounded-xl bg-[#9E2A2B] hover:bg-[#822021] text-white text-xs font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Menyimpan Ulasan...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Kirim Ulasan &amp; Foto</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
