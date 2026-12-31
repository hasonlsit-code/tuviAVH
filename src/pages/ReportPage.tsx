import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowDown,
  Sparkles,
  Award,
  Check,
  Eye,
  MessageSquareText,
  MoreVertical,
  Printer,
  RotateCcw,
  Share2,
  X,
} from 'lucide-react';
import { FortuneCurveChart } from '../components/charts/FortuneCurveChart';
import { PalaceRadarChart } from '../components/charts/PalaceRadarChart';
import { LaSoModal } from '../components/chart/LaSoModal';
import { GlossaryModal, RichText } from '../components/common/GlossaryModal';
import { ReadingGuide } from './ReadingGuide';
import { ReportStory } from './ReportStory';
import { Landscape } from './Landscape';
import './experience.css';
import { AskDrawer } from '../components/report/AskDrawer';
import { BaZiPanel } from '../components/report/BaZiPanel';
import {
  decodeBirthToken,
  encodeBirthToken,
  SAMPLE_INPUT,
  saveReportHistoryEntry,
} from '../lib/astrology/encode';
import type { LifeStageScore } from '../lib/astrology/types';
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
  const [storyOpen, setStoryOpen] = useState(() => !window.location.hash);
  const summaryHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!storyOpen && !window.location.hash) summaryHeading.current?.focus({ preventScroll: true });
  }, [storyOpen]);

  const reportInput = useMemo(
    () => ({ ...initialInput, viewYear }),
    [initialInput, viewYear],
  );

  const report = useMemo(() => buildFullReport(reportInput), [reportInput]);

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

  const openPalaceInModal = (palaceIdx: number) => {
    setLaSoFocusPalace(palaceIdx);
    setLaSoOpen(true);
  };

  const { chart, bazi, formations, scores, chapters } = report;

  if (storyOpen) {
    return <ReportStory report={report} onBack={onBackHome} onFinish={() => {
      setStoryOpen(false);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }} />;
  }

  return (
    <div className="avh-report parchment-grain">
      <div className="reader">
        <ReadingGuide chapters={chapters} year={viewYear} onBack={onBackHome} actions={
          <div className="relative" onKeyDown={e => { if (e.key === 'Escape') setMenuOpen(false); }}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Tùy chọn lá số" aria-expanded={menuOpen}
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
                    <MessageSquareText className="w-4 h-4 text-[#B68942]" /> Hỏi sâu hơn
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
        } />
        <main id="ban-luan" className="reading-column">
          <section className="overview">
            <div className="report-cover">
              <Landscape />
              <div className="cover-heading">
                <p className="eyebrow">Tổng kết lá số</p>
                <h1 ref={summaryHeading} tabIndex={-1} className="outline-none">{chart.input.name}</h1>
                <p className="cover-year">{chart.yearCanChi} <span>·</span> {chart.genderLabel}</p>
                <div className="cover-buttons no-print">
                  <button type="button" className="open-chart" onClick={() => openPalaceInModal(chart.menhPos)}>
                    <Eye size={16}/> Xem lá số
                  </button>
                  <button type="button" className="story-replay" onClick={() => {
                    history.replaceState(history.state, '', location.pathname + location.search);
                    setStoryOpen(true);
                  }}>
                    <RotateCcw size={14}/> Xem lại câu chuyện
                  </button>
                </div>
              </div>
            </div>
            <dl className="identity">
              <div><dt>Bản mệnh</dt><dd>{chart.napAm}</dd></div>
              <div><dt>Cục</dt><dd>{chart.cucName}</dd></div>
              <div><dt>Thân cư</dt><dd>{chart.thanPalaceName.toLocaleLowerCase('vi')}</dd></div>
              <div><dt>Dụng thần</dt><dd>{bazi.dungThan.join(' / ')}</dd></div>
            </dl>
            <div className="life-stages">
              {scores.lifeStages.map((st, index) => {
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
                    className="life-item group"
                  >
                    <div className="stage-pair">
                      <span className="font-display text-[15px] font-semibold text-[#221E1C] underline decoration-dotted decoration-[#8A7E72]/70 underline-offset-4 group-hover:text-[#188E8C] transition-colors">
                        {st.label}
                      </span>
                      <span className="font-ui text-[10.5px] font-medium text-[#7B7065]">
                        {st.rating}
                      </span>
                    </div>
                    <div className="h-[3.5px] rounded-full bg-[#DFD3BE] overflow-hidden">
                      <div
                        className="life-bar h-full rounded-full"
                        style={{ width: `${st.score}%`, backgroundColor: barColor, animationDelay: (350 + index * 110) + 'ms' }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="year-curve">
              <div className="curve-heading">
                <h2>Vận hạn 10 năm</h2>
                <div className="year-switch font-ui">
                  <button type="button" className="no-print" aria-label="Năm trước"
                    disabled={viewYear <= scores.yearCurve[0].year} onClick={() => setViewYear(viewYear - 1)}>
                    <ChevronLeft size={16}/>
                  </button>
                  <span key={viewYear} aria-live="polite">{viewYear}</span>
                  <button type="button" className="no-print" aria-label="Năm sau"
                    disabled={viewYear >= scores.yearCurve[scores.yearCurve.length-1].year}
                    onClick={() => setViewYear(viewYear + 1)}>
                    <ChevronRight size={16}/>
                  </button>
                </div>
              </div>
              <FortuneCurveChart points={scores.yearCurve} selectedYear={viewYear} onSelectYear={setViewYear}/>
            </div>
            <a href={'#' + chapters[0].id} className="read-next no-print">Đọc luận giải <ArrowDown size={15}/></a>
          </section>
          <div className="chapters">
            {chapters.map(ch => (
              <section key={ch.id} id={ch.id} data-group={ch.group} className="chapter">
                <div className="chapter-intro">
                  <span className="chapter-number" aria-hidden="true">{ch.number}</span>
                  <div>
                    <p className="eyebrow">
                      {ch.group === 'annual' ? 'Vận hạn ' + chart.viewYear : 'Luận giải cuộc đời'}
                    </p>
                    <h2><span className="sr-only">Chương {ch.number}. </span>{ch.title}</h2>
                    <p className="chapter-subtitle">{ch.subtitle}</p>
                  </div>
                </div>
                {/* Chapter 01 Visualizations */}
                {ch.number === '01' && (
                  <div className="space-y-4">
                    <div className="manuscript-card radar-panel rounded-2xl p-5">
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
                  {ch.subsections.map((sub) => (
                    <article
                      key={sub.id}
                      className={sub.isAdvice ? 'reading-note' : 'reading-text'}
                    >
                      <h3>
                        {sub.isAdvice && <Sparkles size={18} aria-hidden="true" />}
                        {sub.title}
                      </h3>
                      <p className="reading-basis">
                        <RichText text={sub.basis} onSelectTerm={setGlossaryTerm} />
                      </p>
                      <div className="reading-body space-y-3">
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
            ))}
          </div>

          <footer className="reading-end mt-14 pt-8 border-t border-[#74624C]/18 text-center space-y-2">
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

      {/* Floating Deep Q&A Button */}
      <button
        type="button"
        onClick={() => setAskOpen(true)} aria-label="Hỏi sâu hơn"
        className="ask-shortcut no-print fixed bottom-5 right-5 z-40 px-4 py-3 rounded-full bg-[#188E8C] text-white shadow-xl shadow-[#188E8C]/30 hover:bg-[#106463] transition-all inline-flex items-center gap-2 font-ui text-[12.5px] font-semibold cursor-pointer"
      >
        <MessageSquareText className="w-4 h-4" /> <span>Hỏi sâu hơn</span>
      </button>

      {copied && <p role="status" className="copy-notice no-print">Đã sao chép liên kết</p>}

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
      <AskDrawer open={askOpen} onClose={() => setAskOpen(false)} />
    </div>
  );
}
