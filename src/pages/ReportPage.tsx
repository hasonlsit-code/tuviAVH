import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  Eye,
  Loader2,
  MessageSquareText,
  MoreVertical,
  Printer,
  Share2,
  Wand2,
  X,
} from 'lucide-react';
import { FortuneCurveChart } from '../components/charts/FortuneCurveChart';
import { PalaceRadarChart } from '../components/charts/PalaceRadarChart';
import { LaSoModal } from '../components/chart/LaSoModal';
import { GlossaryModal, RichText } from '../components/common/GlossaryModal';
import { ScrollReveal } from '../components/common/ScrollReveal';
import { AskDrawer } from '../components/report/AskDrawer';
import { BaZiPanel } from '../components/report/BaZiPanel';
import {
  decodeBirthToken,
  encodeBirthToken,
  SAMPLE_INPUT,
  saveReportHistoryEntry,
} from '../lib/astrology/encode';
import type { LifeStageScore, ReportChapter, ReportSubsection } from '../lib/astrology/types';
import { buildFactSheet } from '../lib/interpretation/fact-sheet';
import { buildFullReport } from '../lib/interpretation/rule-engine';

interface ReportPageProps {
  token: string;
  onBackHome: () => void;
}

export function ReportPage({ token, onBackHome }: ReportPageProps) {
  const initialInput = useMemo(() => decodeBirthToken(token) ?? SAMPLE_INPUT, [token]);
  const [viewYear, setViewYear] = useState<number>(initialInput.viewYear || 2027);
  const [laSoOpen, setLaSoOpen] = useState(false);
  const [laSoFocusPalace, setLaSoFocusPalace] = useState<number | null>(null);
  const [glossaryTerm, setGlossaryTerm] = useState<string | null>(null);
  const [stageModal, setStageModal] = useState<LifeStageScore | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [aiStatus, setAiStatus] = useState<{ aiEnabled: boolean; provider: string; model: string }>({
    aiEnabled: false,
    provider: 'none',
    model: '',
  });
  const [aiOverrides, setAiOverrides] = useState<Record<string, ReportSubsection[]>>({});
  const [enhancingChapter, setEnhancingChapter] = useState<string | null>(null);
  const [enhanceNotice, setEnhanceNotice] = useState<string | null>(null);

  const reportInput = useMemo(
    () => ({ ...initialInput, viewYear }),
    [initialInput, viewYear],
  );

  const report = useMemo(() => buildFullReport(reportInput), [reportInput]);

  useEffect(() => {
    setAiOverrides((prev) => {
      const next: Record<string, ReportSubsection[]> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (!['10', '11', '12', '13'].includes(k)) next[k] = v;
      }
      return next;
    });
  }, [viewYear]);

  useEffect(() => {
    const shareToken = encodeBirthToken(reportInput);
    saveReportHistoryEntry({
      token: shareToken,
      name: report.chart.input.name,
      gender: report.chart.input.gender,
      solarDate: `${report.chart.input.day}/${report.chart.input.month}/${report.chart.input.year}`,
      yearCanChi: report.chart.yearCanChi,
      menhLabel: report.chart.napAm,
      viewYear: report.chart.viewYear,
      savedAt: new Date().toISOString(),
    });
  }, [reportInput, report]);

  useEffect(() => {
    let active = true;
    fetch('/api/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d && typeof d.aiEnabled === 'boolean') setAiStatus(d);
      })
      .catch(() => {
        // Ignore offline/static mode
      });
    return () => {
      active = false;
    };
  }, []);

  const handleShare = async () => {
    setMenuOpen(false);
    const shareToken = encodeBirthToken(reportInput);
    const url = `${window.location.origin}/report/${shareToken}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt('Sao chép liên kết lá số:', url);
    }
  };

  const handleEnhanceChapter = async (ch: ReportChapter) => {
    if (!aiStatus.aiEnabled) {
      setEnhanceNotice(
        'Chưa gắn API key AI. Bạn đang đọc trọn bộ luận giải Cổ thư tất định miễn phí. Khi thêm GEMINI_API_KEY (hoặc OPENAI_API_KEY) vào Cloudflare Pages / .env.local, nút này sẽ nâng cấp chương bằng AI.',
      );
      window.setTimeout(() => setEnhanceNotice(null), 6000);
      return;
    }
    setEnhancingChapter(ch.number);
    setEnhanceNotice(null);
    try {
      const res = await fetch('/api/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          factSheet: buildFactSheet(report),
          chapterNumber: ch.number,
          chapterTitle: ch.title,
          subsectionTitles: ch.subsections.map((s) => s.title),
        }),
      });
      const data = (await res.json()) as {
        subsections?: { title: string; paragraphs: string[]; bullets?: string[] }[];
        error?: string;
      };
      if (data.error) {
        setEnhanceNotice(data.error);
      } else if (Array.isArray(data.subsections) && data.subsections.length > 0) {
        const merged: ReportSubsection[] = ch.subsections.map((orig, idx) => {
          const match =
            data.subsections!.find((s) => s.title === orig.title) || data.subsections![idx];
          if (!match) return orig;
          return {
            ...orig,
            paragraphs:
              Array.isArray(match.paragraphs) && match.paragraphs.length
                ? match.paragraphs
                : orig.paragraphs,
            bullets:
              Array.isArray(match.bullets) && match.bullets.length ? match.bullets : orig.bullets,
          };
        });
        setAiOverrides((prev) => ({ ...prev, [ch.number]: merged }));
      }
    } catch {
      setEnhanceNotice('Không thể kết nối máy chủ AI lúc này.');
    } finally {
      setEnhancingChapter(null);
    }
  };

  const openPalaceInModal = (palaceIdx: number) => {
    setLaSoFocusPalace(palaceIdx);
    setLaSoOpen(true);
  };

  const { chart, bazi, formations, scores, chapters } = report;

  return (
    <div className="min-h-screen parchment-grain pb-24">
      {/* Minimal Centered Sticky Header */}
      <header className="no-print sticky top-0 z-30 bg-[#F7F2E7]/90 backdrop-blur-md">
        <div className="max-w-[660px] mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackHome}
            aria-label="Quay lại"
            className="p-2 -ml-2 rounded-full hover:bg-[#EDE4D2]/80 text-[#3B332D] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <span className="font-display text-[19px] italic font-semibold text-[#221E1C] truncate px-2">
            {chart.input.name}
          </span>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Tùy chọn lá số"
              className="p-2 -mr-2 rounded-full hover:bg-[#EDE4D2]/80 text-[#3B332D] transition-colors cursor-pointer"
            >
              <MoreVertical className="w-5 h-5" />
            </button>
            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 mt-1.5 z-50 w-52 rounded-2xl bg-[#FDFBF6] border border-[#74624C]/22 shadow-xl p-1.5 font-ui text-[12.5px] text-[#2E2722] animate-fade-up">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setLaSoFocusPalace(chart.menhPos);
                      setLaSoOpen(true);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl hover:bg-[#E6F6F5] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Eye className="w-4 h-4 text-[#188E8C]" /> Xem lá số 12 cung
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setAskOpen(true);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl hover:bg-[#E6F6F5] flex items-center gap-2.5 cursor-pointer"
                  >
                    <MessageSquareText className="w-4 h-4 text-[#B68942]" /> Hỏi đáp trên lá số
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="w-full px-3 py-2.5 rounded-xl hover:bg-[#E6F6F5] flex items-center gap-2.5 cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-[#188E8C]" />
                    ) : (
                      <Share2 className="w-4 h-4 text-[#6F6258]" />
                    )}
                    {copied ? 'Đã sao chép liên kết' : 'Chia sẻ liên kết'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      window.print();
                    }}
                    className="w-full px-3 py-2.5 rounded-xl hover:bg-[#E6F6F5] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Printer className="w-4 h-4 text-[#6F6258]" /> In / Lưu PDF
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Manuscript Flow */}
      <div className="max-w-[1100px] mx-auto px-4 pt-3 xl:grid xl:grid-cols-[200px_1fr] xl:gap-10 xl:items-start">
        {/* Subtle Sticky TOC Rail on Extra-Wide Screens */}
        <aside className="no-print hidden xl:block sticky top-20 pt-2">
          <div className="font-ui text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8A7E72] mb-3 px-2">
            — Mục lục
          </div>
          <nav className="space-y-0.5">
            {chapters.map((ch) => (
              <a
                key={ch.id}
                href={`#${ch.id}`}
                className="flex items-baseline gap-2 px-2 py-1.5 rounded-lg hover:bg-[#EDE4D2]/60 transition-colors group"
              >
                <span className="font-num text-[13px] font-semibold text-[#9C9082] group-hover:text-[#188E8C]">
                  {ch.number}
                </span>
                <span className="font-ui text-[11.5px] text-[#5C5249] group-hover:text-[#106463] leading-snug">
                  {ch.tocTitle}
                </span>
              </a>
            ))}
          </nav>
        </aside>

        {/* Central Parchment Scroll Column */}
        <main className="w-full max-w-[540px] mx-auto step-stage-entering">
          {/* Calm Hero Directly on Parchment */}
          <section className="pt-4 pb-8">
            <div className="flex items-center gap-6 sm:gap-8">
              {/* Circular AVH Ngọc Bích Thiên Ấn Medallion */}
              <div className="flex flex-col items-center shrink-0">
                <div className="relative w-[128px] h-[128px] sm:w-[138px] sm:h-[138px] flex items-center justify-center">
                  {/* Delicate gold dashed outer compass ring + 12 fine ticks */}
                  <svg
                    viewBox="0 0 140 140"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    aria-hidden="true"
                  >
                    <circle
                      cx="70"
                      cy="70"
                      r="66"
                      fill="none"
                      stroke="#B68942"
                      strokeWidth="0.9"
                      strokeOpacity="0.45"
                      strokeDasharray="2.5 3.5"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r="59"
                      fill="none"
                      stroke="#188E8C"
                      strokeWidth="0.8"
                      strokeOpacity="0.42"
                    />
                    {Array.from({ length: 12 }).map((_, i) => {
                      const a = (i * 30 * Math.PI) / 180;
                      const x1 = 70 + Math.cos(a) * 60;
                      const y1 = 70 + Math.sin(a) * 60;
                      const x2 = 70 + Math.cos(a) * 64.5;
                      const y2 = 70 + Math.sin(a) * 64.5;
                      return (
                        <line
                          key={i}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke="#B68942"
                          strokeWidth="0.9"
                          strokeOpacity="0.52"
                        />
                      );
                    })}
                  </svg>

                  {/* Soft warm ivory inner medallion with crisp teal emblem */}
                  <div className="w-[104px] h-[104px] sm:w-[112px] sm:h-[112px] rounded-full bg-[radial-gradient(circle_at_35%_28%,#FFFFFF_0%,#F4ECDC_100%)] border border-[#188E8C]/35 shadow-[inset_0_2px_10px_rgba(116,98,76,0.08),0_10px_28px_-14px_rgba(24,142,140,0.42)] flex items-center justify-center">
                    <img
                      src="/avh-logo.png"
                      alt="Tử Vi AVH"
                      className="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-[0_3px_10px_rgba(24,142,140,0.22)]"
                    />
                  </div>
                </div>
                <span className="mt-2 px-2.5 py-0.5 rounded-full bg-[#F5EEE0]/90 border border-[#74624C]/18 font-ui text-[10.5px] font-medium text-[#5C5249]">
                  {chart.yearCanChi} · {chart.genderLabel}
                </span>
              </div>

              {/* 3 Clickable Tam Vận Progress Bars */}
              <div className="flex-1 space-y-4">
                {scores.lifeStages.map((st) => {
                  const barColor =
                    st.score >= 70
                      ? '#188E8C'
                      : st.score >= 52
                        ? '#5C5249'
                        : '#A6342F';
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStageModal(st)}
                      className="w-full text-left group cursor-pointer"
                    >
                      <div className="flex items-baseline justify-between gap-2 mb-1.5">
                        <span className="font-display text-[15px] font-semibold text-[#221E1C] underline decoration-dotted decoration-[#8A7E72]/70 underline-offset-4 group-hover:text-[#188E8C] transition-colors">
                          {st.label}
                        </span>
                        <span className="font-ui text-[10.5px] font-medium text-[#7B7065]">
                          {st.rating}
                        </span>
                      </div>
                      <div className="h-[3.5px] rounded-full bg-[#DFD3BE] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${st.score}%`, backgroundColor: barColor }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quiet Identity Whisper Line */}
            <p className="mt-5 text-center font-ui text-[11.5px] text-[#7B7065] leading-relaxed">
              {chart.napAm} · {chart.cucName} · Thân cư{' '}
              <strong className="text-[#106463] font-semibold">{chart.thanPalaceName}</strong> ·{' '}
              <span className="whitespace-nowrap">
                Dụng Thần <strong className="text-[#221E1C] font-semibold">{bazi.dungThan.join('/')}</strong>
              </span>
            </p>

            {/* 10-Year Fortune Curve floating directly on parchment */}
            <div className="mt-8">
              <FortuneCurveChart
                points={scores.yearCurve}
                selectedYear={viewYear}
                onSelectYear={(yr) => setViewYear(yr)}
              />
            </div>

            {/* Understated Xem lá số Trigger */}
            <div className="no-print mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  setLaSoFocusPalace(chart.menhPos);
                  setLaSoOpen(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-[#188E8C]/35 bg-[#FDFBF6]/80 hover:bg-[#E6F6F5] text-[#106463] font-ui text-[12.5px] font-semibold transition-colors cursor-pointer"
              >
                <Eye className="w-4 h-4 text-[#188E8C]" /> Xem lá số
              </button>
            </div>

            {enhanceNotice && (
              <div className="mt-5 px-4 py-3 rounded-xl bg-[#FAF2E2] border border-[#B68942]/35 font-ui text-[12px] text-[#7A5415] leading-relaxed">
                {enhanceNotice}
              </div>
            )}
          </section>

          {/* Clean Hairline MỤC LỤC */}
          <section className="no-print pt-2 pb-8">
            <div className="font-ui text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#8A7E72] mb-3">
              — Mục lục
            </div>
            <div className="divide-y divide-[#74624C]/16 border-b border-[#74624C]/16">
              {chapters.map((ch) => (
                <a
                  key={ch.id}
                  href={`#${ch.id}`}
                  className="flex items-baseline justify-between gap-3 py-3.5 group transition-colors"
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span className="font-num text-[17px] font-medium text-[#9C9082] group-hover:text-[#188E8C] w-5 shrink-0 transition-colors">
                      {ch.number}
                    </span>
                    <div className="min-w-0">
                      <div className="font-display text-[18px] font-semibold text-[#221E1C] group-hover:text-[#106463] leading-snug transition-colors">
                        {ch.tocTitle}
                      </div>
                      <div className="font-ui text-[11.5px] text-[#8A7E72] truncate">
                        {ch.tocSubtitle}
                      </div>
                    </div>
                  </div>
                  <span className="text-[#9C9082] group-hover:text-[#188E8C] group-hover:translate-x-0.5 transition-all text-sm shrink-0">
                    →
                  </span>
                </a>
              ))}
            </div>
          </section>

          {/* Continuous Scroll-Down 13 Chapters with Blur-to-Crisp Reveal */}
          <div className="space-y-12 pt-4">
            {chapters.map((ch) => {
              const subs = aiOverrides[ch.number] ?? ch.subsections;
              const isAiUpgraded = Boolean(aiOverrides[ch.number]);

              return (
                <ScrollReveal key={ch.id}>
                  <section id={ch.id} className="scroll-mt-20 space-y-4">
                    <div className="flex items-end justify-between gap-3 pb-2 border-b border-[#74624C]/20">
                      <div>
                        <div className="flex items-center gap-2 font-ui text-[10px] font-semibold uppercase tracking-[0.2em]">
                          <span
                            className={
                              ch.group === 'annual' ? 'text-[#A6342F]' : 'text-[#188E8C]'
                            }
                          >
                            {ch.group === 'annual'
                              ? `Vận hạn ${chart.viewYear}`
                              : `Chương ${ch.number}`}
                          </span>
                          {isAiUpgraded && (
                            <span className="px-2 py-0.5 rounded-full bg-[#E6F6F5] text-[#106463] text-[9.5px]">
                              AI nâng cao
                            </span>
                          )}
                        </div>
                        <h2 className="font-display text-[26px] sm:text-[29px] italic font-semibold text-[#221E1C] mt-0.5 leading-tight">
                          {ch.title}
                        </h2>
                        <p className="font-ui text-[11.5px] text-[#7B7065] mt-1">{ch.subtitle}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleEnhanceChapter(ch)}
                        disabled={enhancingChapter === ch.number}
                        aria-label={isAiUpgraded ? `Luận lại chương ${ch.number} bằng AI` : `Viết sâu chương ${ch.number} bằng AI`}
                        className="no-print shrink-0 px-2.5 py-1.5 rounded-full border border-[#188E8C]/30 text-[#106463] font-ui text-[10.5px] font-medium hover:bg-[#E6F6F5] transition-colors inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        {enhancingChapter === ch.number ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Wand2 className="w-3 h-3" />
                        )}
                        <span className="hidden sm:inline">
                          {isAiUpgraded ? 'Luận lại AI' : 'Viết sâu AI'}
                        </span>
                      </button>
                    </div>

                    {/* Chapter 01 Visualizations */}
                    {ch.number === '01' && (
                      <div className="space-y-4">
                        <div className="manuscript-card rounded-2xl p-5">
                          <div className="text-center mb-2">
                            <span className="font-ui text-[10px] font-semibold uppercase tracking-[0.18em] text-[#188E8C]">
                              Đánh giá 12 cung
                            </span>
                            <h3 className="font-display text-xl italic font-semibold text-[#221E1C]">
                              Mức độ nổi trội trên lá số
                            </h3>
                          </div>
                          <PalaceRadarChart
                            chart={chart}
                            scores={scores}
                            onSelectPalace={openPalaceInModal}
                          />
                          <div className="grid grid-cols-3 gap-2 mt-4">
                            {scores.topThree.map((p, idx) => (
                              <button
                                key={p.palaceIndex}
                                type="button"
                                onClick={() => openPalaceInModal(p.palaceIndex)}
                                className="p-2.5 rounded-xl bg-[#F5EEE0]/85 border border-[#74624C]/16 hover:border-[#188E8C]/50 text-center transition-colors cursor-pointer"
                              >
                                <div className="font-ui text-[9.5px] font-semibold text-[#B68942] uppercase">
                                  ★ Hạng {idx + 1}
                                </div>
                                <div className="font-display text-[15px] font-semibold text-[#221E1C] mt-0.5">
                                  {p.name}
                                </div>
                                <div className="font-ui text-[10.5px] text-[#106463] font-medium">
                                  Top {p.percentile}%
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        <BaZiPanel bazi={bazi} />

                        {formations.length > 0 && (
                          <div className="manuscript-card rounded-2xl p-5">
                            <div className="flex items-center gap-2 mb-3">
                              <Award className="w-4 h-4 text-[#B68942]" />
                              <h3 className="font-display text-xl italic font-semibold text-[#221E1C]">
                                Cách cục nổi bật ({formations.length})
                              </h3>
                            </div>
                            <div className="space-y-2.5">
                              {formations.map((f) => {
                                const badgeStyle =
                                  f.polarity === 'auspicious'
                                    ? 'bg-[#E6F6F5] text-[#106463] border-[#188E8C]/30'
                                    : f.polarity === 'caution'
                                      ? 'bg-[#F9EBE9] text-[#A6342F] border-[#A6342F]/30'
                                      : 'bg-[#FAF2E2] text-[#8C621B] border-[#B68942]/30';
                                return (
                                  <div
                                    key={f.id}
                                    className="p-3.5 rounded-xl bg-[#F7F2E7]/75 border border-[#74624C]/14"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                                      <span className="font-display text-[16.5px] font-semibold text-[#221E1C]">
                                        {f.name}
                                      </span>
                                      <span
                                        className={`px-2 py-0.5 rounded-full font-ui text-[9.5px] font-semibold border ${badgeStyle}`}
                                      >
                                        {f.polarity === 'auspicious'
                                          ? 'Cát cách'
                                          : f.polarity === 'caution'
                                            ? 'Lưu ý'
                                            : 'Rèn luyện'}
                                      </span>
                                    </div>
                                    <p className="font-body text-[13.5px] leading-relaxed text-[#453D36]">
                                      {f.description}
                                    </p>
                                    <p className="font-ui text-[11.5px] text-[#106463] mt-1.5">
                                      <strong>Gợi ý:</strong> {f.advice}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Subsection Cards */}
                    <div className="space-y-3.5">
                      {subs.map((sub) => (
                        <article
                          key={sub.id}
                          className={`rounded-2xl p-5 border ${
                            sub.isAdvice
                              ? 'bg-[#E6F6F5]/55 border-[#188E8C]/25'
                              : 'manuscript-card'
                          }`}
                        >
                          <h3 className="font-display text-[19.5px] font-semibold text-[#221E1C] leading-snug">
                            {sub.title}
                          </h3>
                          <p className="font-ui text-[11px] text-[#8A7E72] mt-0.5 mb-3">
                            <RichText text={sub.basis} onSelectTerm={setGlossaryTerm} />
                          </p>
                          <div className="space-y-3 font-body text-[15px] leading-[1.78] text-[#2F2924]">
                            {sub.paragraphs.map((para, pi) => (
                              <p key={pi}>
                                <RichText text={para} onSelectTerm={setGlossaryTerm} />
                              </p>
                            ))}
                          </div>
                          {sub.bullets && sub.bullets.length > 0 && (
                            <ul className="mt-3 space-y-1.5 font-body text-[14.5px] leading-relaxed text-[#2F2924]">
                              {sub.bullets.map((b, bi) => (
                                <li key={bi} className="flex items-start gap-2">
                                  <span className="text-[#188E8C] font-bold mt-0.5">•</span>
                                  <span>
                                    <RichText text={b} onSelectTerm={setGlossaryTerm} />
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </article>
                      ))}
                    </div>
                  </section>
                </ScrollReveal>
              );
            })}
          </div>

          {/* Quiet Closing Footer */}
          <footer className="mt-14 pt-8 border-t border-[#74624C]/18 text-center space-y-2">
            <img
              src="/avh-logo.png"
              alt="Tử Vi AVH"
              className="w-8 h-8 object-contain mx-auto opacity-90"
            />
            <div className="font-display italic font-semibold text-[#221E1C]">
              Tử Vi <span className="text-[#188E8C]">AVH</span>
            </div>
            <p className="font-ui text-[11.5px] text-[#8A7E72] max-w-sm mx-auto leading-relaxed">
              Nội dung mang tính chiêm nghiệm và định hướng tích cực · tuviAVH.pages.dev
            </p>
          </footer>
        </main>
      </div>

      {/* Floating Ask Button */}
      <button
        type="button"
        onClick={() => setAskOpen(true)}
        className="no-print fixed bottom-5 right-5 z-40 px-4 py-3 rounded-full bg-[#188E8C] text-white shadow-xl shadow-[#188E8C]/30 hover:bg-[#106463] transition-all inline-flex items-center gap-2 font-ui text-[12.5px] font-semibold cursor-pointer"
      >
        <MessageSquareText className="w-4 h-4" /> Hỏi đáp
      </button>

      {/* Tam Vận Detail Modal */}
      {stageModal && (
        <div
          className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-[#221E1C]/45 backdrop-blur-[2px] p-0 sm:p-4 animate-fade-up"
          onClick={() => setStageModal(null)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-[#FDFBF6] border border-[#74624C]/25 shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <span className="font-ui text-[10.5px] font-semibold uppercase tracking-widest text-[#188E8C]">
                  Tam Vận · {stageModal.ageRange}
                </span>
                <h3 className="font-display text-2xl italic font-semibold text-[#221E1C] mt-0.5">
                  {stageModal.label} — {stageModal.rating} ({stageModal.score}/100)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setStageModal(null)}
                aria-label="Đóng"
                className="p-1.5 rounded-full hover:bg-[#EDE4D2] text-[#5C5249] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="font-body text-[14.5px] leading-relaxed text-[#453D36]">
              {stageModal.desc}
            </p>
            <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-[#F5EEE0]/80 border border-[#74624C]/14 font-ui text-[11.5px] text-[#5C5249]">
              <strong className="text-[#221E1C]">Đại vận chi phối:</strong>{' '}
              {stageModal.palacesText}
            </div>
          </div>
        </div>
      )}

      <LaSoModal
        open={laSoOpen}
        onClose={() => setLaSoOpen(false)}
        chart={chart}
        scores={scores}
        initialPalace={laSoFocusPalace}
      />
      <GlossaryModal termKey={glossaryTerm} onClose={() => setGlossaryTerm(null)} />
      <AskDrawer
        open={askOpen}
        onClose={() => setAskOpen(false)}
        report={report}
        aiEnabled={aiStatus.aiEnabled}
      />
    </div>
  );
}
