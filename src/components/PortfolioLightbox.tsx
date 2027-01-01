import React, { useEffect } from 'react';
import { X, ArrowRight, Star, Camera } from 'lucide-react';
import {
  PortfolioItem,
  SERVICE_PACKAGES,
  formatIDR,
  ClientReview,
} from '../data/makeupData';
import { ResilientImage } from './ResilientImage';

interface PortfolioLightboxProps {
  item: PortfolioItem | null;
  onClose: () => void;
  onSelectLookForBooking: (item: PortfolioItem) => void;
  clientReviews?: ClientReview[];
}

export const PortfolioLightbox: React.FC<PortfolioLightboxProps> = ({
  item,
  onClose,
  onSelectLookForBooking,
  clientReviews = [],
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (item) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const recommendedPkg = SERVICE_PACKAGES.find(
    (p) => p.id === item.recommendedPackageId
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 md:p-8 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-[#F7F6F2] text-[#141413] rounded-2xl overflow-hidden border border-[#141413]/15 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar with metadata & ESC close */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#141413]/10 bg-[#EFECE6]/70">
          <div className="flex items-center gap-2 text-xs text-[#5C5A55] truncate">
            <span>{item.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{item.dateLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {item.durationMinutes} Menit Pengerjaan
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Ketahanan {item.longevityHours} Jam
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#141413] bg-[#F7F6F2] border border-[#141413]/15 hover:bg-[#141413] hover:text-[#F7F6F2] transition-colors cursor-pointer shrink-0"
            aria-label="Tutup pratinjau karya"
          >
            <span>Tutup</span>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 6 cols: High-res image */}
          <div className="lg:col-span-6 bg-[#141413] flex flex-col justify-between">
            <div className="aspect-[4/3] lg:aspect-auto lg:h-full w-full relative overflow-hidden">
              <ResilientImage
                src={item.imageUrl}
                alt={item.title}
                fallbackTitle={item.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6 text-[#F7F6F2]">
                <p className="text-xs text-[#F7F6F2]/80 mb-1">
                  Klien: {item.clientName} · {item.eventVenue}
                </p>
                <p className="text-xs text-[#F7F6F2]/75 leading-relaxed">
                  {item.lightingNotes}
                </p>
              </div>
            </div>
          </div>

          {/* Right 6 cols: Technical Breakdown & Booking CTA */}
          <div className="lg:col-span-6 p-6 md:p-8 flex flex-col justify-between max-h-[80vh] overflow-y-auto">
            <div>
              <p className="text-xs text-[#9E2A2B] font-medium mb-1">
                {item.subtitle}
              </p>
              <h2
                id="lightbox-title"
                className="text-2xl md:text-3xl font-semibold text-[#141413] mb-4"
              >
                {item.title}
              </h2>

              <div className="text-xs text-[#5C5A55] pb-4 mb-5 border-b border-[#141413]/10">
                <span>Kesesuaian Kulit: {item.skinTypeCompatibility}</span>
                <span className="mx-2" aria-hidden="true">
                  ·
                </span>
                <span>Lokasi: {item.eventVenue}</span>
              </div>

              <h3 className="text-base font-semibold text-[#141413] mb-3">
                Arsip Rincian Teknik & Produk
              </h3>

              <div className="space-y-3 text-sm mb-6">
                <div className="pb-2.5 border-b border-[#141413]/10">
                  <span className="block text-xs text-[#5C5A55]">
                    01. Persiapan Kulit (Skin Prep)
                  </span>
                  <span className="text-[#141413]">
                    {item.complexionRecipe.skinPrep}
                  </span>
                </div>
                <div className="pb-2.5 border-b border-[#141413]/10">
                  <span className="block text-xs text-[#5C5A55]">
                    02. Formula Complexion & Base
                  </span>
                  <span className="text-[#141413]">
                    {item.complexionRecipe.baseFormula}
                  </span>
                </div>
                <div className="pb-2.5 border-b border-[#141413]/10">
                  <span className="block text-xs text-[#5C5A55]">
                    03. Riasan Mata & Dimensi Pipi
                  </span>
                  <span className="text-[#141413]">
                    {item.complexionRecipe.eyeAndCheek}
                  </span>
                </div>
                <div className="pb-2.5 border-b border-[#141413]/10">
                  <span className="block text-xs text-[#5C5A55]">
                    04. Warna Bibir & Penguncian Akhir
                  </span>
                  <span className="text-[#141413]">
                    {item.complexionRecipe.lipFinish} —{' '}
                    {item.complexionRecipe.settingTechnique}
                  </span>
                </div>
              </div>

              {/* Attributable Testimonial */}
              <blockquote className="p-4 rounded-xl bg-[#EFECE6] border border-[#141413]/10 mb-6">
                <p className="font-serif italic text-base text-[#141413] leading-relaxed mb-2">
                  “{item.clientQuote.quote}”
                </p>
                <footer className="text-xs text-[#5C5A55]">
                  <strong className="font-medium text-[#141413]">
                    {item.clientQuote.author}
                  </strong>{' '}
                  · {item.clientQuote.roleAndEvent}
                </footer>
              </blockquote>

              {/* Verified Client Reviews for this Category */}
              {(() => {
                const categoryReviews = clientReviews.filter(
                  (r) =>
                    r.status !== 'deleted' &&
                    (r.category === item.category ||
                      r.packageName
                        ?.toLowerCase()
                        .includes(item.categoryLabel.toLowerCase()))
                );
                if (categoryReviews.length === 0) return null;

                return (
                  <div className="mb-6 p-4 rounded-xl bg-white border border-[#141413]/10 space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#141413]/10">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#141413]">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        <span>Ulasan Klien Nyata ({categoryReviews.length})</span>
                      </div>
                      <span className="text-[11px] text-[#9E2A2B] font-medium">
                        Terverifikasi
                      </span>
                    </div>

                    <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                      {categoryReviews.slice(0, 3).map((rev) => (
                        <div
                          key={rev.id}
                          className="text-xs space-y-1 bg-[#F7F6F2] p-2.5 rounded-lg border border-[#141413]/5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[#141413]">
                              {rev.clientName}
                            </span>
                            <div className="flex items-center text-amber-500">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3 h-3 ${
                                    s <= rev.rating
                                      ? 'fill-amber-400 text-amber-500'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-[#5C5A55] text-[11px] leading-relaxed">
                            "{rev.comment}"
                          </p>
                          {rev.clientMakeupPhotoUrl && (
                            <div className="flex items-center gap-2 pt-1">
                              <img
                                src={rev.clientMakeupPhotoUrl}
                                alt="Foto Hasil Make-Up Klien"
                                className="w-10 h-10 rounded object-cover border border-[#141413]/15"
                              />
                              <span className="text-[10px] text-[#9E2A2B] flex items-center gap-1 font-medium">
                                <Camera className="w-3 h-3" /> Foto Asli Klien
                              </span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="pt-4 border-t border-[#141413]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {recommendedPkg && (
                <div>
                  <p className="text-xs text-[#5C5A55]">
                    Tersedia dalam {recommendedPkg.name}
                  </p>
                  <p className="font-mono text-sm font-medium text-[#141413] tabular-nums">
                    {formatIDR(recommendedPkg.price)}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => onSelectLookForBooking(item)}
                className="px-5 py-3 rounded-xl bg-[#9E2A2B] text-white text-sm font-medium hover:bg-[#822021] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <span>Gunakan Referensi Look Ini untuk Booking</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
