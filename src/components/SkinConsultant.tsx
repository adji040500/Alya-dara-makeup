import React, { useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { SERVICE_PACKAGES, formatIDR } from '../data/makeupData';

export interface SkinConsultationResult {
  occasionLabel: string;
  skinTypeLabel: string;
  undertoneLabel: string;
  finishLabel: string;
  summaryText: string;
  recommendedPackageId: string;
  prepProtocol: string;
  foundationFormula: string;
  settingStrategy: string;
  shadeCode: string;
}

interface SkinConsultantProps {
  onApplyRecommendation: (result: SkinConsultationResult) => void;
  appliedSummary?: string;
}

const OCCASION_OPTIONS = [
  {
    id: 'bridal',
    label: 'Akad & Resepsi',
    desc: 'Durasi 12–16 jam · Indoor & Outdoor',
    pkgId: 'pkg-royal-bridal',
  },
  {
    id: 'engagement',
    label: 'Lamaran / Sangjit',
    desc: 'Durasi 8–12 jam · Foto jarak dekat',
    pkgId: 'pkg-intimate-engagement',
  },
  {
    id: 'graduation',
    label: 'Wisuda / Pesta Gala',
    desc: 'Mulai subuh · Tahan panas & keringat',
    pkgId: 'pkg-radiant-gala',
  },
  {
    id: 'editorial',
    label: 'Pre-Wedding / Editorial',
    desc: 'Lensa 8K & blitz studio intensitas tinggi',
    pkgId: 'pkg-editorial-commercial',
  },
] as const;

const SKIN_TYPE_OPTIONS = [
  {
    id: 'normal_combo',
    label: 'Normal / Kombinasi',
    desc: 'Berminyak di T-zone, normal di pipi',
    prep: 'Hydrating Essence + Targeted Pore-Blur Primer khusus di zona T dan dagu',
    setting: 'Double-layer translucent micro-powder di area T-zone & mist pengunci polimer',
  },
  {
    id: 'dry_dehydrated',
    label: 'Kering / Dehidrasi',
    desc: 'Mudah tampak cakey atau tertarik',
    prep: 'Bio-Cellulose Sheet Mask 10 menit + Ceramide Cream + Squalane Oil Drop di tulang pipi',
    setting: 'Minimalis micro-powder hanya di bawah mata + glycerin hydrating glow mist',
  },
  {
    id: 'oily_acne',
    label: 'Berminyak / Berjerawat',
    desc: 'Kilap cepat muncul & tekstur aktif',
    prep: 'Centella Calming Pad + Oil-Control Niacinamide + Non-Comedogenic Mattifying Grip Primer',
    setting: 'Teknik Press-and-Roll Velvet Puff + Sebum-Locking Waterproof Spray bebas alkohol keras',
  },
  {
    id: 'sensitive_redness',
    label: 'Sensitif / Kemerahan',
    desc: 'Reaktif terhadap parfum atau gesekan kuas',
    prep: 'Thermal Spring Water + Panthenol Barrier Balm + Kuas Bulu Kambing Kumano ekstra lembut',
    setting: 'Bedak tabur mineral bebas talkum & pewangi dengan korektor hijau tipis di cuping hidung',
  },
] as const;

const UNDERTONE_OPTIONS = [
  {
    id: 'warm_langsat',
    label: 'Warm · Kuning Langsat',
    swatch: '#E3B98F',
    code: 'WL-240',
    formula: 'Golden Olive Base + Warm Peach Corrector agar bebas kusam atau keabuan saat malam',
  },
  {
    id: 'neutral_olive',
    label: 'Neutral · Olive Tropis',
    swatch: '#D4A57B',
    code: 'NO-310',
    formula: 'Balanced Neutral-Olive Pigment dengan sedikit campuran Ochre untuk menyatu di leher',
  },
  {
    id: 'warm_sawo',
    label: 'Warm · Sawo Matang Eksotis',
    swatch: '#B98356',
    code: 'WS-420',
    formula: 'Rich Amber-Honey Base + Terracotta Bronzer tanpa titanium dioksida berlebih (Zero Flashback)',
  },
  {
    id: 'cool_ivory',
    label: 'Cool · Cerah Rosy Ivory',
    swatch: '#EED2BC',
    code: 'CI-130',
    formula: 'Sheer Neutral-Rose Base + Soft Champagne Highlighter untuk rona segar alami',
  },
] as const;

const FINISH_OPTIONS = [
  {
    id: 'glass_dewy',
    label: 'Luminous Glass Skin',
    desc: 'Berkilau sehat, dimensi basah elegan di tulang pipi',
  },
  {
    id: 'velvet_satin',
    label: 'Soft Velvet Satin',
    desc: 'Halus seperti beludru, tahan keringat tanpa terlihat tebal',
  },
  {
    id: 'sculpted_glam',
    label: 'Sculpted Editorial Glam',
    desc: 'Kontur tegas, mata berdimensi dalam & bibir presisi',
  },
] as const;

export const SkinConsultant: React.FC<SkinConsultantProps> = ({
  onApplyRecommendation,
  appliedSummary,
}) => {
  const [occasionId, setOccasionId] = useState<string>('bridal');
  const [skinTypeId, setSkinTypeId] = useState<string>('normal_combo');
  const [undertoneId, setUndertoneId] = useState<string>('warm_langsat');
  const [finishId, setFinishId] = useState<string>('glass_dewy');
  const [justApplied, setJustApplied] = useState(false);

  const selectedOccasion =
    OCCASION_OPTIONS.find((o) => o.id === occasionId) || OCCASION_OPTIONS[0];
  const selectedSkin =
    SKIN_TYPE_OPTIONS.find((s) => s.id === skinTypeId) || SKIN_TYPE_OPTIONS[0];
  const selectedUndertone =
    UNDERTONE_OPTIONS.find((u) => u.id === undertoneId) || UNDERTONE_OPTIONS[0];
  const selectedFinish =
    FINISH_OPTIONS.find((f) => f.id === finishId) || FINISH_OPTIONS[0];

  const matchedPackage =
    SERVICE_PACKAGES.find((p) => p.id === selectedOccasion.pkgId) ||
    SERVICE_PACKAGES[0];

  const summaryText = `${selectedSkin.label} · ${selectedUndertone.label} (${selectedUndertone.code}) · ${selectedFinish.label}`;

  const handleApply = () => {
    onApplyRecommendation({
      occasionLabel: selectedOccasion.label,
      skinTypeLabel: selectedSkin.label,
      undertoneLabel: selectedUndertone.label,
      finishLabel: selectedFinish.label,
      summaryText,
      recommendedPackageId: matchedPackage.id,
      prepProtocol: selectedSkin.prep,
      foundationFormula: selectedUndertone.formula,
      settingStrategy: selectedSkin.setting,
      shadeCode: selectedUndertone.code,
    });
    setJustApplied(true);
    setTimeout(() => setJustApplied(false), 2500);
  };

  return (
    <section
      id="konsultasi-shade"
      className="py-20 border-t border-[#141413]/10 bg-[#EFECE6]/60"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl mb-12">
          <p className="text-xs text-[#5C5A55] mb-3">
            Diagnostik Complexion Personal · Kurasi Formula Anti-Oksidasi
          </p>
          <h2 className="text-3xl md:text-4xl font-semibold text-[#141413] tracking-tight mb-4">
            Simulasi Resep Complexion & Rekomendasi Paket
          </h2>
          <p className="text-base text-[#5C5A55] leading-relaxed">
            Setiap kulit memiliki respons berbeda terhadap kelembapan tropis dan
            sorot lampu acara. Pilih profil kulit Anda untuk mendapatkan rumusan
            skin-prep, kode campuran base, serta paket rias yang paling tepat.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 7 columns: Interactive parameters */}
          <div className="lg:col-span-7 space-y-8">
            {/* Step 1 */}
            <div>
              <h3 className="text-lg font-semibold text-[#141413] mb-3">
                01. Karakter Acara & Pencahayaan
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {OCCASION_OPTIONS.map((item) => {
                  const active = item.id === occasionId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setOccasionId(item.id)}
                      className={`text-left p-4 rounded-xl border transition-all duration-150 ${
                        active
                          ? 'bg-[#141413] text-[#F7F6F2] border-[#141413]'
                          : 'bg-[#F7F6F2] text-[#141413] border-[#141413]/10 hover:border-[#141413]/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-medium text-sm whitespace-nowrap truncate">
                          {item.label}
                        </span>
                        {active && <Check className="w-4 h-4 text-[#F7F6F2] shrink-0" />}
                      </div>
                      <p
                        className={`text-xs ${
                          active ? 'text-[#F7F6F2]/75' : 'text-[#5C5A55]'
                        }`}
                      >
                        {item.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2 */}
            <div>
              <h3 className="text-lg font-semibold text-[#141413] mb-3">
                02. Kondisi Kulit Saat Ini
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SKIN_TYPE_OPTIONS.map((item) => {
                  const active = item.id === skinTypeId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSkinTypeId(item.id)}
                      className={`text-left p-4 rounded-xl border transition-all duration-150 ${
                        active
                          ? 'bg-[#141413] text-[#F7F6F2] border-[#141413]'
                          : 'bg-[#F7F6F2] text-[#141413] border-[#141413]/10 hover:border-[#141413]/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-medium text-sm whitespace-nowrap truncate">
                          {item.label}
                        </span>
                        {active && <Check className="w-4 h-4 text-[#F7F6F2] shrink-0" />}
                      </div>
                      <p
                        className={`text-xs ${
                          active ? 'text-[#F7F6F2]/75' : 'text-[#5C5A55]'
                        }`}
                      >
                        {item.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3 */}
            <div>
              <h3 className="text-lg font-semibold text-[#141413] mb-3">
                03. Undertone & Rona Kulit
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {UNDERTONE_OPTIONS.map((item) => {
                  const active = item.id === undertoneId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setUndertoneId(item.id)}
                      className={`text-left p-4 rounded-xl border transition-all duration-150 flex items-center gap-3.5 ${
                        active
                          ? 'bg-[#141413] text-[#F7F6F2] border-[#141413]'
                          : 'bg-[#F7F6F2] text-[#141413] border-[#141413]/10 hover:border-[#141413]/30'
                      }`}
                    >
                      <span
                        className="w-8 h-8 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: item.swatch }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-sm whitespace-nowrap truncate">
                            {item.label}
                          </span>
                          <span
                            className={`font-mono text-xs tabular-nums ${
                              active ? 'text-[#F7F6F2]/75' : 'text-[#5C5A55]'
                            }`}
                          >
                            {item.code}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4 */}
            <div>
              <h3 className="text-lg font-semibold text-[#141413] mb-3">
                04. Hasil Akhir Complexion
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {FINISH_OPTIONS.map((item) => {
                  const active = item.id === finishId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFinishId(item.id)}
                      className={`text-left p-4 rounded-xl border transition-all duration-150 ${
                        active
                          ? 'bg-[#141413] text-[#F7F6F2] border-[#141413]'
                          : 'bg-[#F7F6F2] text-[#141413] border-[#141413]/10 hover:border-[#141413]/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-medium text-sm whitespace-nowrap truncate">
                          {item.label}
                        </span>
                        {active && <Check className="w-4 h-4 text-[#F7F6F2] shrink-0" />}
                      </div>
                      <p
                        className={`text-xs ${
                          active ? 'text-[#F7F6F2]/75' : 'text-[#5C5A55]'
                        }`}
                      >
                        {item.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 columns: Diagnostic Prescription Output */}
          <div className="lg:col-span-5 bg-[#F7F6F2] border border-[#141413]/10 rounded-2xl p-6 md:p-8 lg:sticky lg:top-24">
            <div className="flex items-center justify-between border-b border-[#141413]/10 pb-4 mb-5">
              <div>
                <p className="text-xs text-[#5C5A55] mb-1">
                  Kartu Resep Complexion Studio
                </p>
                <h3 className="text-2xl font-semibold text-[#141413]">
                  Formula {selectedFinish.label}
                </h3>
              </div>
              <span className="font-mono text-xs tabular-nums text-[#9E2A2B] font-medium">
                Kode {selectedUndertone.code}
              </span>
            </div>

            <div className="space-y-4 text-sm mb-6">
              <div className="pb-3 border-b border-[#141413]/10">
                <p className="text-xs text-[#5C5A55] mb-1">
                  Tahap Persiapan Kulit (Skin Prep)
                </p>
                <p className="text-[#141413] leading-relaxed">
                  {selectedSkin.prep}
                </p>
              </div>

              <div className="pb-3 border-b border-[#141413]/10">
                <p className="text-xs text-[#5C5A55] mb-1">
                  Campuran Pigmen & Base (Anti-Greyish)
                </p>
                <p className="text-[#141413] leading-relaxed">
                  {selectedUndertone.formula}
                </p>
              </div>

              <div className="pb-3 border-b border-[#141413]/10">
                <p className="text-xs text-[#5C5A55] mb-1">
                  Teknik Penguncian Cuaca Tropis
                </p>
                <p className="text-[#141413] leading-relaxed">
                  {selectedSkin.setting}
                </p>
              </div>

              <div className="pt-1">
                <p className="text-xs text-[#5C5A55] mb-1">
                  Rekomendasi Paket Layanan Utama
                </p>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-[#141413]">
                    {matchedPackage.name}
                  </span>
                  <span className="font-mono text-sm tabular-nums text-[#9E2A2B] font-medium whitespace-nowrap">
                    {formatIDR(matchedPackage.price)}
                  </span>
                </div>
                <p className="text-xs text-[#5C5A55] mt-1 font-mono tabular-nums">
                  Estimasi pengerjaan {matchedPackage.durationMinutes} menit ·{' '}
                  {matchedPackage.longevityClaim}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleApply}
              className="w-full py-3 px-5 rounded-xl bg-[#9E2A2B] text-white font-medium text-sm hover:bg-[#822021] transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              {justApplied ? (
                <>
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Profil Kulit & Paket Diterapkan ke Booking</span>
                </>
              ) : (
                <>
                  <span>Terapkan Profil & Pilih Paket Ini</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </>
              )}
            </button>

            {appliedSummary && (
              <p className="mt-3 text-xs text-[#5C5A55] text-center">
                Tersimpan di formulir: {appliedSummary}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
