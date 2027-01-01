import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Check,
  Eye,
  Play,
  Pause,
  Calendar,
  Star,
  Camera,
} from 'lucide-react';
import {
  PortfolioItem,
  MakeupCategoryInfo,
  normalizeMakeupCategoryId,
  MAX_PORTFOLIO_PER_CATEGORY,
  ClientReview,
} from '../data/makeupData';
import { ResilientImage } from './ResilientImage';

interface PortfolioDashboardProps {
  portfolioItems: PortfolioItem[];
  makeupCategories: MakeupCategoryInfo[];
  initialCategory?: string;
  selectedReferenceLookId?: string;
  onSelectLookForBooking: (item: PortfolioItem) => void;
  onOpenLightbox: (item: PortfolioItem) => void;
  onBackToBooking: () => void;
  clientReviews?: ClientReview[];
}

export const PortfolioDashboard: React.FC<PortfolioDashboardProps> = ({
  portfolioItems,
  makeupCategories,
  initialCategory = 'all',
  selectedReferenceLookId,
  onSelectLookForBooking,
  onOpenLightbox,
  onBackToBooking,
  clientReviews = [],
}) => {
  const [selectedCategory, setSelectedCategory] =
    useState<string>(initialCategory);
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(true);
  // Per-category slide index map for unified category sliders
  const [categorySlideIndices, setCategorySlideIndices] = useState<
    Record<string, number>
  >({});

  const topCatScrollRef = useRef<HTMLDivElement | null>(null);
  const mainThumbScrollRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const dragStartXRef = useRef<number | null>(null);
  const didSwipeRef = useRef<boolean>(false);

  const scrollHorizontal = (
    ref: React.RefObject<HTMLDivElement | null>,
    delta: number
  ) => {
    ref.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  useEffect(() => {
    setSelectedCategory(initialCategory);
    setActiveSlideIndex(0);
  }, [initialCategory]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'all') return portfolioItems;
    return portfolioItems.filter(
      (item) => normalizeMakeupCategoryId(item.category) === selectedCategory
    );
  }, [portfolioItems, selectedCategory]);

  // Reset slide index when category changes
  useEffect(() => {
    setActiveSlideIndex((prev) => (prev === 0 ? prev : 0));
  }, [selectedCategory, filteredItems.length]);

  // Auto-slide timer for the main stage
  useEffect(() => {
    if (!isAutoPlaying || filteredItems.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % filteredItems.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [isAutoPlaying, filteredItems.length]);

  const currentSlideItem =
    filteredItems[activeSlideIndex] || filteredItems[0] || null;

  const handlePrevMain = () => {
    if (filteredItems.length <= 1) return;
    setActiveSlideIndex(
      (prev) => (prev - 1 + filteredItems.length) % filteredItems.length
    );
  };

  const handleNextMain = () => {
    if (filteredItems.length <= 1) return;
    setActiveSlideIndex((prev) => (prev + 1) % filteredItems.length);
  };

  const handleCategorySlideStep = (
    catId: string,
    totalInCat: number,
    delta: number
  ) => {
    if (totalInCat <= 1) return;
    setCategorySlideIndices((prev) => {
      const current = prev[catId] || 0;
      const next = (current + delta + totalInCat) % totalInCat;
      return { ...prev, [catId]: next };
    });
  };

  return (
    <div className="min-h-full bg-[#F7F6F2] text-[#141413] flex flex-col">
      {/* Sticky Non-Scrolling Portfolio Dashboard Sub-Header (Bisa Digeser Kanan Kiri) */}
      <div className="sticky top-0 z-30 bg-[#F7F6F2]/95 backdrop-blur-sm border-b border-[#141413]/10 px-6 py-3.5">
        <div className="max-w-[1160px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBackToBooking}
              className="px-3 py-1.5 rounded-lg bg-[#EFECE6] hover:bg-[#141413] text-[#141413] hover:text-[#F7F6F2] text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Booking</span>
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-semibold text-[#141413] tracking-tight">
                Dashboard Portofolio Hasil Make-Up
              </h1>
              <p className="text-[11px] text-[#5C5A55]">
                Seluruh kategori dijadikan satu & katalog per kategori
              </p>
            </div>
          </div>

          {/* Category Filter Tabs inside Sticky Sub-Header with Left/Right Slide Controls */}
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={() => scrollHorizontal(topCatScrollRef, -200)}
              className="w-7 h-7 rounded-lg border border-[#141413]/15 bg-[#EFECE6] hover:bg-[#141413] text-[#141413] hover:text-[#F7F6F2] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              aria-label="Geser Kategori ke Kiri"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <div
              ref={topCatScrollRef}
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5"
            >
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-[#141413] text-[#F7F6F2]'
                    : 'bg-[#EFECE6] text-[#5C5A55] hover:text-[#141413]'
                }`}
              >
                Semua Kategori ({portfolioItems.length})
              </button>
              {makeupCategories.map((cat) => {
                const count = portfolioItems.filter(
                  (i) => normalizeMakeupCategoryId(i.category) === cat.id
                ).length;
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#141413] text-[#F7F6F2]'
                        : 'bg-[#EFECE6] text-[#5C5A55] hover:text-[#141413]'
                    }`}
                  >
                    {cat.label} ({count})
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollHorizontal(topCatScrollRef, 200)}
              className="w-7 h-7 rounded-lg border border-[#141413]/15 bg-[#EFECE6] hover:bg-[#141413] text-[#141413] hover:text-[#F7F6F2] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              aria-label="Geser Kategori ke Kanan"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-[1160px] w-full mx-auto px-6 py-8 space-y-12">
        {/* 1. Main Interactive Auto-Slide Stage (Bisa Digeser Kanan Kiri) */}
        {currentSlideItem ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs text-[#5C5A55] flex items-center gap-2">
                <span className="font-medium text-[#141413]">
                  Slide Utama:{' '}
                  {selectedCategory === 'all'
                    ? 'Semua Kategori Make-Up'
                    : makeupCategories.find((c) => c.id === selectedCategory)
                        ?.label}
                </span>
                <span>·</span>
                <span className="font-mono tabular-nums">
                  Slide {activeSlideIndex + 1} dari {filteredItems.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                  className="px-2.5 py-1 rounded-lg border border-[#141413]/15 text-[11px] font-medium text-[#5C5A55] hover:text-[#141413] inline-flex items-center gap-1 cursor-pointer"
                >
                  {isAutoPlaying ? (
                    <>
                      <Pause className="w-3 h-3 text-[#9E2A2B]" />
                      <span>Auto-Geser Aktif</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3" />
                      <span>Lanjutkan Auto-Geser</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handlePrevMain}
                  className="w-8 h-8 rounded-lg border border-[#141413]/15 bg-[#EFECE6] hover:bg-[#141413] hover:text-[#F7F6F2] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Slide sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMain}
                  className="w-8 h-8 rounded-lg border border-[#141413]/15 bg-[#EFECE6] hover:bg-[#141413] hover:text-[#F7F6F2] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Slide berikutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              onTouchStart={(e) => {
                touchStartXRef.current = e.touches[0]?.clientX ?? null;
                didSwipeRef.current = false;
              }}
              onTouchEnd={(e) => {
                if (touchStartXRef.current !== null) {
                  const endX =
                    e.changedTouches[0]?.clientX ?? touchStartXRef.current;
                  const diff = touchStartXRef.current - endX;
                  if (Math.abs(diff) > 35) {
                    didSwipeRef.current = true;
                    if (diff > 0) handleNextMain();
                    else handlePrevMain();
                  }
                }
                touchStartXRef.current = null;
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
                    if (diff > 0) handleNextMain();
                    else handlePrevMain();
                  }
                }
                dragStartXRef.current = null;
              }}
              className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#141413]/15 bg-[#EFECE6]/60 select-none"
            >
              {/* Left 7 Cols: Slide Image */}
              <div
                onClick={() => {
                  if (didSwipeRef.current) {
                    didSwipeRef.current = false;
                    return;
                  }
                  onOpenLightbox(currentSlideItem);
                }}
                className="lg:col-span-7 relative aspect-[16/10] bg-[#141413] overflow-hidden cursor-grab active:cursor-grabbing group"
              >
                <ResilientImage
                  src={currentSlideItem.imageUrl}
                  alt={currentSlideItem.title}
                  fallbackTitle={currentSlideItem.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02] pointer-events-none"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrevMain();
                  }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Geser Slide ke Kiri"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNextMain();
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Geser Slide ke Kanan"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5 flex items-end justify-between gap-4">
                  <div className="text-[#F7F6F2]">
                    <p className="text-xs text-[#F7F6F2]/80">
                      {currentSlideItem.categoryLabel} ·{' '}
                      {currentSlideItem.clientName}
                    </p>
                    <p className="font-serif italic text-lg text-[#F7F6F2]">
                      {currentSlideItem.title}
                    </p>
                  </div>
                  <span className="px-3 py-1.5 rounded-lg bg-[#F7F6F2] text-[#141413] text-xs font-medium inline-flex items-center gap-1.5 shrink-0">
                    <Eye className="w-3.5 h-3.5 text-[#9E2A2B]" />
                    <span>Perbesar</span>
                  </span>
                </div>
              </div>

              {/* Right 5 Cols: Slide Information & Direct Booking Action */}
              <div className="lg:col-span-5 p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-[#5C5A55]">
                    <span className="font-semibold text-[#9E2A2B]">
                      {currentSlideItem.categoryLabel}
                    </span>
                    <span>·</span>
                    <span className="font-mono tabular-nums">
                      {currentSlideItem.durationMinutes} Menit
                    </span>
                    <span>·</span>
                    <span className="font-mono tabular-nums">
                      Tahan {currentSlideItem.longevityHours} Jam
                    </span>
                  </div>

                  <h2 className="text-2xl font-semibold text-[#141413] leading-snug">
                    {currentSlideItem.title}
                  </h2>

                  <p className="text-xs text-[#5C5A55]">
                    {currentSlideItem.subtitle} — {currentSlideItem.eventVenue}
                  </p>

                  <div className="pt-3 border-t border-[#141413]/10 space-y-2 text-xs">
                    <div>
                      <span className="text-[#5C5A55] block text-[11px]">
                        Formula Complexion:
                      </span>
                      <span className="text-[#141413]">
                        {currentSlideItem.complexionRecipe.baseFormula}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#5C5A55] block text-[11px]">
                        Riasan Mata & Bibir:
                      </span>
                      <span className="text-[#141413]">
                        {currentSlideItem.complexionRecipe.eyeAndCheek} ·{' '}
                        {currentSlideItem.complexionRecipe.lipFinish}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#141413]/10 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(currentSlideItem)}
                    className="text-xs font-medium text-[#5C5A55] hover:text-[#141413] cursor-pointer"
                  >
                    Lihat Detail Lengkap
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectLookForBooking(currentSlideItem)}
                    className="px-4 py-2.5 rounded-xl bg-[#9E2A2B] text-white text-xs font-medium hover:bg-[#822021] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {selectedReferenceLookId === currentSlideItem.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Terpilih · Lanjut ke Booking</span>
                      </>
                    ) : (
                      <>
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Booking dengan Look Ini</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Thumbnail Strip for Active Slide (Bisa Digeser Kanan Kiri) */}
            {filteredItems.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollHorizontal(mainThumbScrollRef, -240)}
                  className="w-8 h-8 rounded-lg border border-[#141413]/15 bg-[#EFECE6] hover:bg-[#141413] text-[#141413] hover:text-[#F7F6F2] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  aria-label="Geser Thumbnail ke Kiri"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div
                  ref={mainThumbScrollRef}
                  className="flex-1 flex items-center gap-2.5 overflow-x-auto no-scrollbar scroll-smooth py-1"
                >
                  {filteredItems.map((item, idx) => {
                    const active = idx === activeSlideIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveSlideIndex(idx)}
                        className={`group relative w-24 sm:w-28 aspect-[4/3] rounded-xl overflow-hidden border transition-all shrink-0 cursor-pointer ${
                          active
                            ? 'border-[#9E2A2B] ring-2 ring-[#9E2A2B]/30'
                            : 'border-[#141413]/15 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <ResilientImage
                          src={item.imageUrl}
                          alt={item.title}
                          fallbackTitle={item.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/70 text-[10px] font-mono text-white tabular-nums">
                          {idx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => scrollHorizontal(mainThumbScrollRef, 240)}
                  className="w-8 h-8 rounded-lg border border-[#141413]/15 bg-[#EFECE6] hover:bg-[#141413] text-[#141413] hover:text-[#F7F6F2] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  aria-label="Geser Thumbnail ke Kanan"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="p-12 text-center border border-dashed border-[#141413]/15 rounded-2xl text-xs text-[#5C5A55]">
            Belum ada foto portofolio pada kategori ini.
          </div>
        )}

        {/* 2. Semua Kategori Dijadikan 1 — Slide Per Kategori Make-Up */}
        <div className="space-y-8 pt-6 border-t border-[#141413]/10">
          <div>
            <h2 className="text-xl font-semibold text-[#141413]">
              Katalog Slide Portofolio Per Kategori Make-Up
            </h2>
            <p className="text-xs text-[#5C5A55] mt-0.5">
              Geser slide pada masing-masing kategori make-up (maksimal{' '}
              {MAX_PORTFOLIO_PER_CATEGORY} foto pilihan per kategori).
            </p>
          </div>

          <div className="space-y-8">
            {makeupCategories.map((cat) => {
              const catItems = portfolioItems.filter(
                (i) => normalizeMakeupCategoryId(i.category) === cat.id
              );
              const catReviews = clientReviews.filter(
                (r) =>
                  r.status !== 'deleted' &&
                  (r.category === cat.id ||
                    r.packageName?.toLowerCase().includes(cat.label.toLowerCase()))
              );
              const currentIdx = Math.min(
                categorySlideIndices[cat.id] || 0,
                Math.max(0, catItems.length - 1)
              );
              const activeCatItem = catItems[currentIdx] || null;

              return (
                <div
                  key={cat.id}
                  className="p-5 rounded-2xl border border-[#141413]/10 bg-[#EFECE6]/45 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#141413]/10">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-[#141413]">
                          {cat.label}
                        </h3>
                        <span className="font-mono text-xs text-[#5C5A55] tabular-nums">
                          ({catItems.length} Foto)
                        </span>
                        {catReviews.length > 0 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-900">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                            <span>
                              {(
                                catReviews.reduce((sum, r) => sum + r.rating, 0) /
                                catReviews.length
                              ).toFixed(1)}{' '}
                              ({catReviews.length} Ulasan)
                            </span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5C5A55]">{cat.description}</p>
                    </div>

                    {catItems.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#5C5A55] tabular-nums">
                          Slide {currentIdx + 1} / {catItems.length}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCategorySlideStep(cat.id, catItems.length, -1)
                          }
                          disabled={catItems.length <= 1}
                          className="w-8 h-8 rounded-lg border border-[#141413]/15 bg-[#F7F6F2] hover:bg-[#141413] hover:text-[#F7F6F2] disabled:opacity-40 flex items-center justify-center transition-colors cursor-pointer"
                          aria-label={`Slide sebelumnya kategori ${cat.label}`}
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleCategorySlideStep(cat.id, catItems.length, 1)
                          }
                          disabled={catItems.length <= 1}
                          className="w-8 h-8 rounded-lg border border-[#141413]/15 bg-[#F7F6F2] hover:bg-[#141413] hover:text-[#F7F6F2] disabled:opacity-40 flex items-center justify-center transition-colors cursor-pointer"
                          aria-label={`Slide berikutnya kategori ${cat.label}`}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {activeCatItem ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                        <div
                          onClick={() => onOpenLightbox(activeCatItem)}
                          className="md:col-span-6 aspect-[16/10] rounded-xl overflow-hidden bg-[#141413] cursor-pointer relative group"
                        >
                          <ResilientImage
                            src={activeCatItem.imageUrl}
                            alt={activeCatItem.title}
                            fallbackTitle={activeCatItem.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </div>

                        <div className="md:col-span-6 space-y-3">
                          <div className="text-xs text-[#5C5A55] flex items-center gap-2">
                            <span>{activeCatItem.clientName}</span>
                            <span>·</span>
                            <span className="font-mono tabular-nums">
                              {activeCatItem.durationMinutes} Menit
                            </span>
                          </div>

                          <h4 className="text-xl font-semibold text-[#141413]">
                            {activeCatItem.title}
                          </h4>

                          <p className="text-xs text-[#5C5A55] leading-relaxed">
                            {activeCatItem.subtitle} ·{' '}
                            {activeCatItem.lightingNotes}
                          </p>

                          <div className="pt-2 flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                onSelectLookForBooking(activeCatItem)
                              }
                              className="px-4 py-2 rounded-xl bg-[#141413] text-[#F7F6F2] text-xs font-medium hover:bg-[#2A2A28] transition-colors cursor-pointer"
                            >
                              Pilih Look & Booking
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenLightbox(activeCatItem)}
                              className="px-3.5 py-2 rounded-xl border border-[#141413]/15 text-xs font-medium text-[#141413] hover:bg-[#F7F6F2] transition-colors cursor-pointer"
                            >
                              Detail Produk
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Slide Dots / Mini Thumbnails for this Category */}
                      {catItems.length > 1 && (
                        <div className="flex items-center gap-2 overflow-x-auto pt-1">
                          {catItems.map((item, idx) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() =>
                                setCategorySlideIndices((prev) => ({
                                  ...prev,
                                  [cat.id]: idx,
                                }))
                              }
                              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors shrink-0 cursor-pointer ${
                                idx === currentIdx
                                  ? 'bg-[#141413] text-[#F7F6F2]'
                                  : 'bg-[#F7F6F2] text-[#5C5A55] border border-[#141413]/10 hover:text-[#141413]'
                              }`}
                            >
                              {idx + 1}. {item.title.slice(0, 22)}
                              {item.title.length > 22 ? '…' : ''}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-[#5C5A55] py-4">
                      Belum ada foto hasil make-up di kategori ini.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
