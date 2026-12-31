import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Compass, History, Trash2, X } from 'lucide-react';
import { CelestialAstrolabe } from '../components/common/CelestialAstrolabe';
import { WheelPicker, type WheelOption } from '../components/common/WheelPicker';
import { KhaoThoiModal } from '../components/onboarding/KhaoThoiModal';
import { buildBaZiChart } from '../lib/astrology/bazi-engine';
import { getCanChiName, HOUR_SLOTS } from '../lib/astrology/constants';
import {
  encodeBirthToken,
  loadReportHistory,
  removeReportHistoryEntry,
  SAMPLE_INPUT,
  type SavedReportEntry,
} from '../lib/astrology/encode';
import { convertSolar2Lunar } from '../lib/astrology/lunar';
import { computeChartScores } from '../lib/astrology/scoring';
import { buildTuViChart } from '../lib/astrology/tuvi-engine';
import type { BirthInput, CalibrationContext, Gender } from '../lib/astrology/types';

interface HomePageProps {
  onOpenReport: (token: string) => void;
}

type Stage =
  | 'gender'
  | 'date'
  | 'hour'
  | 'name'
  | 'analyzing'
  | 'reveal-best'
  | 'reveal-caution'
  | 'cal-love'
  | 'cal-work'
  | 'cal-concern'
  | 'compiling';

const AUTO_VIEW_YEAR = 2027;
const VIETNAM_TZ = 7;

const GRID_CHI_ORDER = [
  5, 6, 7, 8,
  4, -1, -2, 9,
  3, -3, -4, 10,
  2, 1, 0, 11,
];

const YEAR_OPTIONS: WheelOption<number>[] = Array.from({ length: 91 }, (_, i) => {
  const y = 2025 - i;
  return { value: y, label: String(y) };
});

const MONTH_OPTIONS: WheelOption<number>[] = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  label: `Tháng ${i + 1}`,
}));

const HOUR_OPTIONS: WheelOption<number>[] = HOUR_SLOTS.map((slot) => ({
  value: slot.slot,
  label: slot.label,
  sublabel: slot.nextDay ? `${slot.range} · +1 ngày` : slot.range,
}));

function daysInMonth(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}

export function HomePage({ onOpenReport }: HomePageProps) {
  const [showSplash, setShowSplash] = useState(true);
  const [splashFading, setSplashFading] = useState(false);

  const [stage, setStage] = useState<Stage>('gender');
  const [isLeaving, setIsLeaving] = useState(false);
  const [enterKey, setEnterKey] = useState(0);

  const [gender, setGender] = useState<Gender>('male');
  const [day, setDay] = useState(15);
  const [month, setMonth] = useState(6);
  const [year, setYear] = useState(1998);
  const [hourSlot, setHourSlot] = useState(6); // Giờ Ngọ
  const [name, setName] = useState('');
  const [calibration, setCalibration] = useState<CalibrationContext>({
    relationship: 'single',
    work: 'employed',
    concern: 'career',
  });

  const [analyzeTick, setAnalyzeTick] = useState(0);
  const [compileTick, setCompileTick] = useState(0);
  const [khaoThoiOpen, setKhaoThoiOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState<SavedReportEntry[]>(() => loadReportHistory());

  const transitionTimerRef = useRef<number | null>(null);

  // Initial AVH logo entrance splash -> smooth dissolve straight into "Giới tính của bạn là?"
  useEffect(() => {
    const t1 = window.setTimeout(() => setSplashFading(true), 1020);
    const t2 = window.setTimeout(() => setShowSplash(false), 1460);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    };
  }, []);

  const goToStage = (next: Stage) => {
    if (isLeaving) return;
    setIsLeaving(true);
    if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = window.setTimeout(() => {
      setStage(next);
      setIsLeaving(false);
      setEnterKey((k) => k + 1);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }, 200);
  };

  // Day options adjust cleanly to selected month/year
  const maxDay = daysInMonth(month, year);
  const safeDay = Math.min(day, maxDay);
  const dayOptions = useMemo<WheelOption<number>[]>(
    () =>
      Array.from({ length: maxDay }, (_, i) => ({
        value: i + 1,
        label: String(i + 1).padStart(2, '0'),
      })),
    [maxDay],
  );

  // Live lunar preview underneath the Date wheel
  const lunarPreview = useMemo(() => {
    const l = convertSolar2Lunar(safeDay, month, year, VIETNAM_TZ);
    const yCan = ((l.year + 6) % 10 + 10) % 10;
    const yChi = ((l.year + 8) % 12 + 12) % 12;
    return `Âm lịch: ${l.day}/${l.month}${l.leap ? ' (nhuận)' : ''}/${l.year} · ${getCanChiName(yCan, yChi)}`;
  }, [safeDay, month, year]);

  // Preview chart data for analyzing/reveal steps
  const previewData = useMemo(() => {
    if (!['analyzing', 'reveal-best', 'reveal-caution', 'cal-love', 'cal-work', 'cal-concern', 'compiling'].includes(stage)) {
      return null;
    }
    const input: BirthInput = {
      name: name.trim() || 'Bạn',
      gender,
      day: safeDay,
      month,
      year,
      hourSlot,
      viewYear: AUTO_VIEW_YEAR,
      tzOffset: VIETNAM_TZ,
    };
    const chart = buildTuViChart(input);
    const bazi = buildBaZiChart(input);
    const scores = computeChartScores(chart, bazi);
    return { chart, scores };
  }, [stage, name, gender, safeDay, month, year, hourSlot]);

  // Auto-advance analyzing animation -> reveal-best
  useEffect(() => {
    if (stage !== 'analyzing') return;
    setAnalyzeTick(0);
    const t1 = window.setTimeout(() => setAnalyzeTick(1), 380);
    const t2 = window.setTimeout(() => setAnalyzeTick(2), 780);
    const t3 = window.setTimeout(() => setAnalyzeTick(3), 1180);
    const t4 = window.setTimeout(() => goToStage('reveal-best'), 1550);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [stage]);

  // Auto-advance compiling animation -> navigate directly to report
  useEffect(() => {
    if (stage !== 'compiling') return;
    setCompileTick(0);
    const t1 = window.setTimeout(() => setCompileTick(1), 380);
    const t2 = window.setTimeout(() => setCompileTick(2), 820);
    const t3 = window.setTimeout(() => setCompileTick(3), 1240);
    const t4 = window.setTimeout(() => {
      const input: BirthInput = {
        name: name.trim() || 'Bạn',
        gender,
        day: safeDay,
        month,
        year,
        hourSlot,
        viewYear: AUTO_VIEW_YEAR,
        tzOffset: VIETNAM_TZ,
        calibration,
      };
      onOpenReport(encodeBirthToken(input));
    }, 1520);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [stage, name, gender, safeDay, month, year, hourSlot, calibration, onOpenReport]);

  const handleDeleteHistory = (token: string) => {
    removeReportHistoryEntry(token);
    setHistory(loadReportHistory());
  };

  const displayName = name.trim() || 'bạn';

  return (
    <div className="min-h-[100dvh] parchment-grain flex flex-col relative overflow-x-clip">
      {/* Opening AVH Logo Splash Screen */}
      {showSplash && (
        <div
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F7F2E7] transition-all duration-500 ease-out ${
            splashFading ? 'opacity-0 scale-[1.03] blur-sm pointer-events-none' : 'opacity-100'
          }`}
          aria-hidden={splashFading}
        >
          <div className="relative flex items-center justify-center w-44 h-44 animate-splash-bloom">
            <span className="absolute inset-4 rounded-full border border-[#35BDBB]/35 animate-ring-expand" />
            <span
              className="absolute inset-4 rounded-full border border-[#B68942]/28 animate-ring-expand"
              style={{ animationDelay: '0.55s' }}
            />
            <div className="relative w-28 h-28 rounded-full bg-[#FDFBF6] border border-[#188E8C]/25 shadow-[0_14px_40px_-14px_rgba(24,142,140,0.42)] flex items-center justify-center p-5 overflow-hidden">
              <img
                src="/avh-logo.png"
                alt="Tử Vi AVH"
                className="w-full h-full object-contain scale-[1.22] translate-y-[20%]"
              />
            </div>
          </div>
          <div className="mt-4 font-display text-2xl italic font-semibold tracking-wide text-[#221E1C] animate-splash-bloom">
            Tử Vi <span className="text-[#188E8C]">AVH</span>
          </div>
          <div className="mt-5 w-24 h-[2px] rounded-full bg-[#EDE4D2] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#35BDBB] via-[#188E8C] to-[#B68942]"
              style={{ animation: 'loadingSweep 1.1s cubic-bezier(0.22, 1, 0.36, 1) both' }}
            />
          </div>
        </div>
      )}

      {/* Minimal Top Bar */}
      <header className="w-full max-w-[560px] mx-auto px-5 h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={() => goToStage('gender')}
          className="inline-flex items-center gap-2 opacity-85 hover:opacity-100 transition-opacity cursor-pointer"
        >
          <img
            src="/avh-logo.png"
            alt="Tử Vi AVH"
            className="w-7 h-7 object-contain translate-y-0.5"
          />
          <span className="font-display text-[17px] italic font-semibold text-[#221E1C]">
            Tử Vi <span className="text-[#188E8C]">AVH</span>
          </span>
        </button>

        {history.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setHistory(loadReportHistory());
              setHistoryOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[#5C5249] hover:bg-[#EDE4D2]/80 font-ui text-[12px] font-medium transition-colors cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-[#188E8C]" />
            <span>Đã xem ({history.length})</span>
          </button>
        )}
      </header>

      {/* Main Centered Stage */}
      <main className="flex-1 w-full max-w-[460px] mx-auto px-5 flex flex-col justify-center pb-12 pt-2">
        <div
          key={enterKey}
          className={`step-stage ${isLeaving ? 'step-stage-leaving' : 'step-stage-entering'}`}
        >
          {/* Stage 1: Gender */}
          {stage === 'gender' && (
            <div className="flex flex-col items-center text-center">
              <CelestialAstrolabe size={164} className="mb-6" />

              <h1 className="font-display text-[31px] sm:text-[35px] italic font-semibold leading-[1.2] text-[#221E1C]">
                Giới tính của bạn là?
              </h1>

              <div className="grid grid-cols-2 gap-3.5 w-full mt-8">
                {(['male', 'female'] as Gender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setGender(g);
                      goToStage('date');
                    }}
                    className="group py-6 px-4 rounded-2xl border border-[#74624C]/22 bg-[#FDFBF6]/85 hover:bg-[#E6F6F5]/85 hover:border-[#188E8C]/60 shadow-[0_8px_24px_-18px_rgba(45,34,24,0.22)] transition-all duration-200 cursor-pointer"
                  >
                    <span className="font-display text-[26px] italic font-semibold text-[#221E1C] group-hover:text-[#106463] transition-colors">
                      {g === 'male' ? 'Nam' : 'Nữ'}
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onOpenReport(encodeBirthToken(SAMPLE_INPUT))}
                className="mt-7 font-ui text-[12px] text-[#8A7E72] hover:text-[#188E8C] transition-colors underline underline-offset-4 decoration-dotted cursor-pointer"
              >
                Xem lá số mẫu
              </button>
            </div>
          )}

          {/* Stage 2: Solar Birth Date — Custom Scroll Wheel (Vietnam default, no timezone selector) */}
          {stage === 'date' && (
            <div className="flex flex-col items-center text-center">
              <BackLink onClick={() => goToStage('gender')} />
              <h2 className="font-display text-[30px] sm:text-[32px] italic font-semibold text-[#221E1C] leading-snug">
                Ngày sinh của bạn?
              </h2>
              <p className="font-ui text-[12.5px] text-[#8A7E72] mt-1">
                Chọn theo Dương lịch
              </p>

              <div className="w-full grid grid-cols-[1fr_1.3fr_1.1fr] gap-2 mt-7 px-1">
                <WheelPicker
                  items={dayOptions}
                  value={safeDay}
                  onChange={setDay}
                  ariaLabel="Chọn ngày sinh"
                />
                <WheelPicker
                  items={MONTH_OPTIONS}
                  value={month}
                  onChange={setMonth}
                  ariaLabel="Chọn tháng sinh"
                />
                <WheelPicker
                  items={YEAR_OPTIONS}
                  value={year}
                  onChange={setYear}
                  ariaLabel="Chọn năm sinh"
                />
              </div>

              <p className="mt-4 font-ui text-[12px] text-[#188E8C] font-medium">
                {lunarPreview}
              </p>

              <PrimaryPillButton onClick={() => goToStage('hour')} className="mt-7">
                Tiếp tục
              </PrimaryPillButton>
            </div>
          )}

          {/* Stage 3: Birth Hour — Custom Scroll Wheel */}
          {stage === 'hour' && (
            <div className="flex flex-col items-center text-center">
              <BackLink onClick={() => goToStage('date')} />
              <h2 className="font-display text-[30px] sm:text-[32px] italic font-semibold text-[#221E1C] leading-snug">
                Giờ sinh của bạn?
              </h2>
              <p className="font-ui text-[12.5px] text-[#8A7E72] mt-1">
                Cuộn để chọn đúng khung giờ
              </p>

              <div className="w-full max-w-[300px] mt-6">
                <WheelPicker
                  items={HOUR_OPTIONS}
                  value={hourSlot}
                  onChange={setHourSlot}
                  itemHeight={50}
                  visibleRows={5}
                  ariaLabel="Chọn giờ sinh"
                />
              </div>

              <button
                type="button"
                onClick={() => setKhaoThoiOpen(true)}
                className="mt-5 inline-flex items-center gap-1.5 font-ui text-[12px] text-[#8C621B] hover:text-[#188E8C] underline underline-offset-4 decoration-dotted transition-colors cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" /> Không nhớ giờ sinh? Khảo thời nhanh
              </button>

              <PrimaryPillButton onClick={() => goToStage('name')} className="mt-7">
                Tiếp tục
              </PrimaryPillButton>
            </div>
          )}

          {/* Stage 4: Name (auto year 2027 — no year selector) */}
          {stage === 'name' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                goToStage('analyzing');
              }}
              className="flex flex-col items-center text-center"
            >
              <BackLink onClick={() => goToStage('hour')} />
              <h2 className="font-display text-[30px] sm:text-[32px] italic font-semibold text-[#221E1C] leading-snug">
                Bạn muốn được gọi là?
              </h2>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tên của bạn"
                autoFocus
                className="w-full max-w-[320px] mt-9 pb-3 px-2 bg-transparent border-0 border-b-2 border-[#74624C]/28 focus:border-[#188E8C] focus:outline-none text-center font-display text-[28px] italic text-[#221E1C] placeholder:text-[#A99E92] transition-colors"
              />

              <PrimaryPillButton type="submit" className="mt-10">
                Tiếp tục
              </PrimaryPillButton>
            </form>
          )}

          {/* Stage 5: Analyzing Animation */}
          {stage === 'analyzing' && (
            <div className="flex flex-col items-center text-center py-4">
              <CelestialAstrolabe size={172} fast />
              <h2 className="font-display text-[25px] italic font-semibold text-[#221E1C] mt-6">
                Đang nghiên cứu lá số cho {displayName}
              </h2>
              <div className="mt-5 space-y-2 text-left w-full max-w-[260px] font-ui text-[12.5px]">
                {[
                  'An 12 cung & Chính phụ tinh',
                  'Tính Phi Tinh Tứ Hóa năm 2027',
                  'Đối chiếu Bát Tự Dụng Thần',
                ].map((label, idx) => {
                  const done = analyzeTick > idx;
                  return (
                    <div
                      key={label}
                      className={`flex items-center gap-2.5 transition-all duration-300 ${
                        done ? 'text-[#106463] opacity-100' : 'text-[#9C9082] opacity-60'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center border text-[10px] transition-colors ${
                          done
                            ? 'bg-[#188E8C] border-[#188E8C] text-white'
                            : 'border-[#74624C]/30'
                        }`}
                      >
                        {done && <Check className="w-2.5 h-2.5" />}
                      </span>
                      <span>{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stage 6a & 6b: Best & Caution Palace Teaser Reveals */}
          {(stage === 'reveal-best' || stage === 'reveal-caution') && previewData && (
            <div className="flex flex-col items-center text-center">
              <h2 className="font-display text-[26px] sm:text-[28px] italic font-semibold text-[#221E1C] leading-snug max-w-[380px]">
                {stage === 'reveal-best' ? (
                  <>
                    Ở lá số của {displayName}, cung{' '}
                    <span className="text-[#188E8C]">{previewData.scores.bestPalace.name}</span> rất đẹp
                  </>
                ) : (
                  <>
                    Ngược lại, cung{' '}
                    <span className="text-[#A6342F]">{previewData.scores.cautionPalace.name}</span> cần lưu ý nhất
                  </>
                )}
              </h2>
              <p className="font-ui text-[12.5px] text-[#6F6258] mt-1.5">
                {stage === 'reveal-best'
                  ? `Thuộc nhóm Top ${previewData.scores.bestPalace.percentile}%`
                  : `Mức ${previewData.scores.cautionPalace.tier}`}
              </p>

              {/* Minimal parchment 4x4 grid */}
              <div className="w-full max-w-[300px] mt-6 grid grid-cols-4 gap-1 bg-[#E5D8C1]/80 p-1.5 rounded-2xl border border-[#74624C]/18">
                {GRID_CHI_ORDER.map((chiIdx) => {
                  if (chiIdx < 0) {
                    if (chiIdx === -1) {
                      return (
                        <div
                          key="center"
                          className="col-span-2 row-span-2 bg-[#FDFBF6] rounded-xl flex flex-col items-center justify-center p-2"
                        >
                          <img
                            src="/avh-logo.png"
                            alt="AVH"
                            className="w-8 h-8 object-contain translate-y-0.5 mb-1"
                          />
                          <span className="font-ui text-[9.5px] font-semibold text-[#188E8C]">
                            {previewData.chart.yearCanChi}
                          </span>
                          <span className="font-ui text-[8.5px] text-[#8A7E72]">
                            {previewData.chart.cucName}
                          </span>
                        </div>
                      );
                    }
                    return null;
                  }
                  const p = previewData.chart.palaces[chiIdx];
                  const isBest =
                    stage === 'reveal-best' &&
                    p.index === previewData.scores.bestPalace.palaceIndex;
                  const isCaution =
                    stage === 'reveal-caution' &&
                    p.index === previewData.scores.cautionPalace.palaceIndex;
                  return (
                    <div
                      key={chiIdx}
                      className={`aspect-square rounded-lg flex flex-col items-center justify-center p-1 font-ui text-[8.5px] leading-tight transition-all duration-300 ${
                        isBest
                          ? 'bg-[#188E8C] text-white font-bold shadow-md scale-[1.06] z-10'
                          : isCaution
                            ? 'bg-[#A6342F] text-white font-bold shadow-md scale-[1.06] z-10'
                            : 'bg-[#FDFBF6]/75 text-[#8A7E72]'
                      }`}
                    >
                      <span className="truncate max-w-full">{p.shortName}</span>
                      <span className="opacity-70 text-[7.5px]">{p.chi}</span>
                    </div>
                  );
                })}
              </div>

              <PrimaryPillButton
                onClick={() =>
                  goToStage(stage === 'reveal-best' ? 'reveal-caution' : 'cal-love')
                }
                className="mt-8"
              >
                Tiếp tục
              </PrimaryPillButton>
            </div>
          )}

          {/* Stage 7a: Calibration — Love */}
          {stage === 'cal-love' && (
            <CalibrationStep
              percent={48}
              question="Tình trạng tình duyên?"
              onBack={() => goToStage('reveal-caution')}
              options={[
                { v: 'single', l: 'Độc thân' },
                { v: 'dating', l: 'Đang tìm hiểu' },
                { v: 'relationship', l: 'Đang trong mối quan hệ' },
                { v: 'married', l: 'Đã kết hôn' },
                { v: 'other', l: 'Khác' },
              ]}
              value={calibration.relationship}
              onPick={(v) => {
                setCalibration((prev) => ({
                  ...prev,
                  relationship: v as CalibrationContext['relationship'],
                }));
                goToStage('cal-work');
              }}
            />
          )}

          {/* Stage 7b: Calibration — Work */}
          {stage === 'cal-work' && (
            <CalibrationStep
              percent={72}
              question="Tình trạng công việc?"
              onBack={() => goToStage('cal-love')}
              options={[
                { v: 'employed', l: 'Đang đi làm' },
                { v: 'business', l: 'Kinh doanh / Tự do' },
                { v: 'job_seeking', l: 'Đang tìm việc' },
                { v: 'studying', l: 'Đang đi học' },
                { v: 'other', l: 'Khác' },
              ]}
              value={calibration.work}
              onPick={(v) => {
                setCalibration((prev) => ({
                  ...prev,
                  work: v as CalibrationContext['work'],
                }));
                goToStage('cal-concern');
              }}
            />
          )}

          {/* Stage 7c: Calibration — Main Concern */}
          {stage === 'cal-concern' && (
            <CalibrationStep
              percent={92}
              question="Điều bạn quan tâm nhất lúc này?"
              onBack={() => goToStage('cal-work')}
              options={[
                { v: 'career', l: 'Sự nghiệp' },
                { v: 'wealth', l: 'Tài chính' },
                { v: 'love', l: 'Tình duyên' },
                { v: 'direction', l: 'Phương hướng' },
                { v: 'family', l: 'Gia đình' },
                { v: 'health', l: 'Sức khỏe' },
              ]}
              value={calibration.concern}
              onPick={(v) => {
                setCalibration((prev) => ({
                  ...prev,
                  concern: v as CalibrationContext['concern'],
                }));
                goToStage('compiling');
              }}
            />
          )}

          {/* Stage 8: Compiling -> Smoothly enters the Report Page */}
          {stage === 'compiling' && (
            <div className="flex flex-col items-center text-center py-6">
              <div className="relative w-24 h-24 flex items-center justify-center">
                <span className="absolute inset-0 rounded-full border border-[#35BDBB]/35 animate-ring-expand" />
                <div className="w-20 h-20 rounded-full bg-[#FDFBF6] border border-[#188E8C]/30 shadow-md flex items-center justify-center p-3.5 animate-pulse-soft overflow-hidden">
                  <img
                    src="/avh-logo.png"
                    alt="AVH"
                    className="w-full h-full object-contain scale-[1.22] translate-y-[20%]"
                  />
                </div>
              </div>
              <h2 className="font-display text-[25px] italic font-semibold text-[#221E1C] mt-6">
                Đang hoàn thiện bản luận 2027
              </h2>
              <div className="mt-4 w-48 h-[2.5px] rounded-full bg-[#EDE4D2] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#35BDBB] via-[#188E8C] to-[#B68942]"
                  style={{ animation: 'loadingSweep 1.35s cubic-bezier(0.22, 1, 0.36, 1) both' }}
                />
              </div>
              <div className="mt-5 space-y-1.5 font-ui text-[12px] text-[#7B7065]">
                {[
                  'Tổng hợp lá số 12 cung',
                  'Luận vận hạn năm Đinh Mùi 2027',
                  'Mở sẵn trọn bộ 13 chương',
                ].map((label, idx) => (
                  <div
                    key={label}
                    className={`transition-all duration-300 ${
                      compileTick >= idx ? 'opacity-100 text-[#106463]' : 'opacity-35'
                    }`}
                  >
                    {compileTick > idx ? '✓ ' : ''}
                    {label}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Whisper-quiet Footer */}
      <footer className="py-5 text-center px-4">
        <p className="font-ui text-[11px] tracking-wide text-[#9C9082]">
          Tử Vi AVH · tuviAVH.pages.dev
        </p>
      </footer>

      {/* Khảo Thời Modal */}
      <KhaoThoiModal
        open={khaoThoiOpen}
        onClose={() => setKhaoThoiOpen(false)}
        day={safeDay}
        month={month}
        year={year}
        gender={gender}
        tzOffset={VIETNAM_TZ}
        onPickHour={(slot) => setHourSlot(slot)}
      />

      {/* Saved History Drawer */}
      {historyOpen && (
        <div
          className="fixed inset-0 z-[85] bg-[#1E1A18]/45 backdrop-blur-[2px] flex justify-end animate-fade-up"
          onClick={() => setHistoryOpen(false)}
        >
          <div
            className="w-full sm:max-w-sm h-full bg-[#FDFBF6] border-l border-[#74624C]/22 shadow-2xl p-5 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#74624C]/15">
              <h3 className="font-display text-xl italic font-semibold text-[#221E1C]">
                Lá số đã xem
              </h3>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                aria-label="Đóng lịch sử"
                className="p-1.5 rounded-full hover:bg-[#EDE4D2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5">
              {history.map((item) => (
                <div
                  key={item.token}
                  className="p-3 rounded-xl border border-[#74624C]/18 bg-[#F7F2E7]/70 flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setHistoryOpen(false);
                      onOpenReport(item.token);
                    }}
                    className="text-left flex-1 cursor-pointer"
                  >
                    <div className="font-display text-base font-semibold text-[#221E1C]">
                      {item.name}
                    </div>
                    <div className="font-ui text-[11px] text-[#6F6258]">
                      {item.solarDate} · {item.yearCanChi} · {item.menhLabel}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteHistory(item.token)}
                    aria-label="Xóa lá số"
                    className="p-1.5 rounded-lg text-[#8A7E72] hover:text-[#A6342F] hover:bg-[#F9EBE9] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function BackLink({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 font-ui text-[12px] text-[#8A7E72] hover:text-[#188E8C] mb-4 transition-colors cursor-pointer"
    >
      <ArrowLeft className="w-3.5 h-3.5" /> Quay lại
    </button>
  );
}

function PrimaryPillButton({
  children,
  onClick,
  type = 'button',
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`px-9 py-3.5 rounded-full bg-[#188E8C] hover:bg-[#106463] text-white font-ui text-[14px] font-semibold shadow-[0_10px_26px_-12px_rgba(24,142,140,0.6)] inline-flex items-center gap-2 transition-all duration-200 cursor-pointer ${className}`}
    >
      {children}
      <ArrowRight className="w-4 h-4" />
    </button>
  );
}

function CalibrationStep({
  percent,
  question,
  options,
  value,
  onPick,
  onBack,
}: {
  percent: number;
  question: string;
  options: { v: string; l: string }[];
  value: string;
  onPick: (v: string) => void;
  onBack: () => void;
}) {
  const r = 24;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - percent / 100);

  return (
    <div className="flex flex-col items-center text-center">
      <BackLink onClick={onBack} />

      {/* Delicate circular completion gauge */}
      <div className="relative w-16 h-16 flex items-center justify-center mb-4">
        <svg viewBox="0 0 60 60" className="w-full h-full -rotate-90">
          <circle cx="30" cy="30" r={r} fill="none" stroke="#E5D8C1" strokeWidth="3.5" />
          <circle
            cx="30"
            cy="30"
            r={r}
            fill="none"
            stroke="#188E8C"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>
        <span className="absolute font-ui text-[12px] font-bold text-[#106463]">
          {percent}%
        </span>
      </div>

      <h2 className="font-display text-[28px] sm:text-[30px] italic font-semibold text-[#221E1C] leading-snug">
        {question}
      </h2>

      <div className="w-full max-w-[360px] mt-7 space-y-2.5">
        {options.map((opt) => {
          const active = value === opt.v;
          return (
            <button
              key={opt.v}
              type="button"
              onClick={() => onPick(opt.v)}
              className={`w-full py-3.5 px-5 rounded-2xl border font-ui text-[14px] font-medium transition-all duration-150 cursor-pointer ${
                active
                  ? 'bg-[#E6F6F5] border-[#188E8C] text-[#106463]'
                  : 'bg-[#FDFBF6]/85 border-[#74624C]/20 text-[#2E2722] hover:bg-[#E6F6F5]/65 hover:border-[#188E8C]/50'
              }`}
            >
              {opt.l}
            </button>
          );
        })}
      </div>
    </div>
  );
}
