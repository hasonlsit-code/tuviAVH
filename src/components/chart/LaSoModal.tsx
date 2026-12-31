import { useMemo, useState } from 'react';
import { Eye, Sparkles, X } from 'lucide-react';
import { ELEMENT_COLORS } from '../../lib/astrology/constants';
import { getPalaceRelations } from '../../lib/astrology/tuvi-engine';
import type { ChartScores, Palace, StarItem, TuViChart } from '../../lib/astrology/types';

interface LaSoModalProps {
  open: boolean;
  onClose: () => void;
  chart: TuViChart;
  scores: ChartScores;
  initialPalace?: number | null;
}

// Traditional 4x4 perimeter grid mapping: [row (0..3), col (0..3)] -> Địa Chi index (0=Tý..11=Hợi)
const GRID_POS: Record<number, { row: number; col: number }> = {
  5: { row: 0, col: 0 },  // Tỵ
  6: { row: 0, col: 1 },  // Ngọ
  7: { row: 0, col: 2 },  // Mùi
  8: { row: 0, col: 3 },  // Thân
  4: { row: 1, col: 0 },  // Thìn
  9: { row: 1, col: 3 },  // Dậu
  3: { row: 2, col: 0 },  // Mão
  10: { row: 2, col: 3 }, // Tuất
  2: { row: 3, col: 0 },  // Dần
  1: { row: 3, col: 1 },  // Sửu
  0: { row: 3, col: 2 },  // Tý
  11: { row: 3, col: 3 }, // Hợi
};

// Center coordinate (%) of each palace cell in a 4x4 grid for SVG lines
function cellCenter(chiIdx: number): { x: number; y: number } {
  const { row, col } = GRID_POS[chiIdx];
  return { x: (col + 0.5) * 25, y: (row + 0.5) * 25 };
}

function starTextColor(star: StarItem, showElementColor: boolean): string {
  if (!showElementColor) {
    if (star.kind === 'main') return '#221E1C';
    if (star.kind === 'bad' || star.isTuHoa === 'Kỵ') return '#A6342F';
    if (star.kind === 'transform' || star.kind === 'yearly') return '#188E8C';
    return '#4A423B';
  }
  return ELEMENT_COLORS[star.element].text;
}

export function LaSoModal({ open, onClose, chart, scores, initialPalace = null }: LaSoModalProps) {
  const [selectedIdx, setSelectedIdx] = useState<number>(initialPalace ?? chart.menhPos);
  const [showYearly, setShowYearly] = useState(true);
  const [showPhiTinh, setShowPhiTinh] = useState(true);
  const [showElementColor, setShowElementColor] = useState(true);

  const activePalace: Palace = chart.palaces[selectedIdx] ?? chart.palaces[chart.menhPos];
  const activeScore = scores.palaces[activePalace.index];
  const rel = useMemo(() => getPalaceRelations(selectedIdx), [selectedIdx]);

  if (!open) return null;

  const isTriad = (idx: number) => rel.triads.includes(idx);
  const isOpposite = (idx: number) => rel.opposite === idx;
  const isNhiHop = (idx: number) => rel.nhiHop === idx;

  // Ordered 4x4 cells: skip inner 2x2 (handled by Thiên Bàn)
  const layoutSlots: { row: number; col: number; chiIdx: number }[] = Object.entries(GRID_POS).map(
    ([chi, pos]) => ({ chiIdx: Number(chi), ...pos }),
  );

  const selfC = cellCenter(rel.self);
  const oppC = cellCenter(rel.opposite);
  const t1C = cellCenter(rel.triads[0]);
  const t2C = cellCenter(rel.triads[1]);

  return (
    <div
      className="fixed inset-0 z-[80] bg-[#1E1A18]/55 backdrop-blur-[3px] flex items-start md:items-center justify-center p-0 md:p-4 overflow-y-auto animate-fade-up"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-[1140px] min-h-screen md:min-h-0 md:max-h-[94vh] overflow-y-auto bg-[#F7F2E7] md:rounded-2xl border border-[#74624C]/25 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 px-4 md:px-6 py-3.5 bg-[#F7F2E7]/95 backdrop-blur border-b border-[#74624C]/18">
          <div className="flex items-center gap-2.5">
            <img src="/avh-logo.png" alt="AVH" className="w-7 h-7 object-contain translate-y-0.5" />
            <div>
              <h2 className="font-display text-lg md:text-xl italic font-semibold leading-tight text-[#221E1C]">
                Lá số Tử Vi của {chart.input.name}
              </h2>
              <p className="font-ui text-[11px] text-[#7B7065]">
                {chart.yearCanChi} · {chart.genderLabel} · Lưu niên {chart.viewYear} ({chart.viewYearCanChi})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <ToggleChip active={showYearly} onClick={() => setShowYearly((v) => !v)} label={`Sao lưu ${chart.viewYear}`} />
            <ToggleChip active={showPhiTinh} onClick={() => setShowPhiTinh((v) => !v)} label="Phi Tinh" />
            <ToggleChip active={showElementColor} onClick={() => setShowElementColor((v) => !v)} label="Màu Ngũ Hành" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng lá số"
              className="p-2 rounded-full hover:bg-[#EDE4D2] text-[#453D36] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-3 md:p-5 pb-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-4">
          {/* 4x4 Lá Số Grid with SVG Tam Phương Overlay */}
          <div className="overflow-x-auto pb-1 min-w-0">
            <div className="relative min-w-[620px] w-full grid grid-cols-4 grid-rows-[repeat(4,minmax(130px,1fr))] gap-[3px] bg-[#D8CBB5] p-[3px] rounded-xl shadow-inner">
              {/* Dynamic SVG Tam Phương Tứ Chính Connection Lines */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 w-full h-full z-10"
                aria-hidden="true"
              >
                <polygon
                  points={`${selfC.x},${selfC.y} ${t1C.x},${t1C.y} ${t2C.x},${t2C.y}`}
                  fill="rgba(53, 189, 187, 0.045)"
                  stroke="#188E8C"
                  strokeWidth="0.32"
                  strokeOpacity="0.62"
                  strokeDasharray="1.2 1"
                />
                <line
                  x1={selfC.x}
                  y1={selfC.y}
                  x2={oppC.x}
                  y2={oppC.y}
                  stroke="#188E8C"
                  strokeWidth="0.36"
                  strokeOpacity="0.72"
                />
              </svg>

              {/* Center 2x2 Thiên Bàn */}
              <div
                className="relative col-start-2 col-span-2 row-start-2 row-span-2 bg-[#FDFBF6] flex flex-col items-center justify-center p-3 md:p-4 text-center overflow-hidden"
              >
                {/* Subtle AVH watermark */}
                <img
                  src="/avh-logo.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute w-40 h-40 object-contain opacity-[0.06]"
                />
                <span className="font-ui text-[10px] font-semibold tracking-[0.2em] uppercase text-[#188E8C]">
                  Tử Vi AVH · Thiên Bàn
                </span>
                <h3 className="font-display text-lg md:text-2xl italic font-semibold text-[#221E1C] mt-0.5">
                  {chart.input.name}
                </h3>
                <p className="font-ui text-[11px] font-semibold text-[#A6342F] mb-2">
                  {chart.genderLabel} · {chart.yearCanChi}
                </p>

                <div className="relative z-10 w-full max-w-[270px] grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-left font-ui text-[11px] leading-snug text-[#453D36]">
                  <span className="text-[#8A7E72]">Dương lịch:</span>
                  <span className="font-medium">{chart.input.day}/{chart.input.month}/{chart.input.year}</span>
                  <span className="text-[#8A7E72]">Âm lịch:</span>
                  <span className="font-medium">
                    {chart.lunar.day}/{chart.lunar.month}{chart.lunar.leap ? ' (nhuận)' : ''}/{chart.lunar.year}
                  </span>
                  <span className="text-[#8A7E72]">Giờ sinh:</span>
                  <span className="font-medium">{chart.hourLabel}</span>
                  <span className="text-[#8A7E72]">Mệnh:</span>
                  <span className="font-medium">{chart.napAm}</span>
                  <span className="text-[#8A7E72]">Cục:</span>
                  <span className="font-medium">{chart.cucName}</span>
                  <span className="text-[#8A7E72]">Thân cư:</span>
                  <span className="font-semibold text-[#106463]">{chart.thanPalaceName}</span>
                  <span className="text-[#8A7E72]">Mệnh – Cục:</span>
                  <span>{chart.menhCucRelation}</span>
                  <span className="text-[#8A7E72]">Âm – Dương:</span>
                  <span>{chart.amDuongHarmony}</span>
                  <span className="text-[#8A7E72]">Năm xem:</span>
                  <span className="font-semibold text-[#A6342F]">
                    {chart.viewYear} ({chart.viewYearCanChi}) · {chart.ageMu}t
                  </span>
                </div>
              </div>

              {/* 12 Perimeter Palace Cells */}
              {layoutSlots.map(({ chiIdx, row, col }) => {
                const p = chart.palaces[chiIdx];
                const isSelected = chiIdx === selectedIdx;
                const isRelated = isTriad(chiIdx) || isOpposite(chiIdx);
                const isNH = isNhiHop(chiIdx);

                return (
                  <button
                    key={chiIdx}
                    type="button"
                    onClick={() => setSelectedIdx(chiIdx)}
                    style={{ gridRowStart: row + 1, gridColumnStart: col + 1 }}
                    className={`relative text-left p-1.5 flex flex-col justify-between transition-all cursor-pointer overflow-hidden ${
                      isSelected
                        ? 'bg-[#E6F6F5] ring-2 ring-[#188E8C] z-10'
                        : isRelated
                          ? 'bg-[#F0F9F8]'
                          : isNH
                            ? 'bg-[#FAF5E9]'
                            : 'bg-[#FDFBF6] hover:bg-[#F5EEE0]'
                    }`}
                  >
                    {/* Header Row: Chi / Palace Name / Đại vận age */}
                    <div className="flex items-start justify-between gap-0.5 leading-[1.15] border-b border-[#74624C]/12 pb-1">
                      <span
                        className="font-ui text-[9px] font-medium shrink-0"
                        style={{ color: showElementColor ? ELEMENT_COLORS[p.element].text : '#7B7065' }}
                      >
                        {p.polarity}{p.chi}
                      </span>
                      <span className="font-ui text-[9.5px] font-bold tracking-tight text-center text-[#221E1C] leading-[1.15]">
                        {p.name}
                        {p.isThan && (
                          <span className="block text-[7.5px] text-[#A6342F] font-semibold mt-[1px]">
                            ‹THÂN›
                          </span>
                        )}
                      </span>
                      <span className="font-ui text-[9px] font-semibold text-[#5C5249] shrink-0">
                        {p.daiVanStart}
                      </span>
                    </div>

                    {/* Main Stars */}
                    <div className="my-0.5 text-center leading-tight min-h-[24px]">
                      {p.mainStars.length > 0 ? (
                        p.mainStars.map((st) => (
                          <div
                            key={st.name}
                            className="font-ui text-[10.5px] font-bold tracking-tight"
                            style={{ color: starTextColor(st, showElementColor) }}
                          >
                            {st.name}
                            {st.brightness && (
                              <span className="text-[8.5px] font-semibold ml-0.5 opacity-80">
                                ({st.brightness})
                              </span>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="font-ui text-[8.5px] italic text-[#9C9082]">
                          Vô Chính Diệu
                        </div>
                      )}
                    </div>

                    {/* Good & Bad Minor Stars (2 columns) */}
                    <div className="grid grid-cols-2 gap-x-1 text-[8px] font-ui leading-[1.22] flex-1 overflow-hidden">
                      <div className="space-y-[1px]">
                        {p.goodStars.slice(0, 5).map((st) => (
                          <div
                            key={st.name}
                            className="truncate font-medium"
                            style={{ color: st.isTuHoa ? '#188E8C' : starTextColor(st, showElementColor) }}
                          >
                            {st.isTuHoa ? `★${st.name}` : st.name}
                          </div>
                        ))}
                        {showPhiTinh &&
                          p.daiVanTuHoaStars.slice(0, 2).map((st) => (
                            <div
                              key={st.name}
                              className="truncate font-semibold text-[#B68942]"
                            >
                              {st.name}
                            </div>
                          ))}
                      </div>
                      <div className="space-y-[1px] text-right">
                        {p.badStars.slice(0, 5).map((st) => (
                          <div
                            key={st.name}
                            className="truncate font-medium"
                            style={{ color: st.isTuHoa === 'Kỵ' ? '#A6342F' : showElementColor ? ELEMENT_COLORS[st.element].text : '#A6342F' }}
                          >
                            {st.isTuHoa === 'Kỵ' ? `▲${st.name}` : st.name}
                          </div>
                        ))}
                        {showYearly &&
                          p.yearlyStars
                            .filter((s) => s.isTuHoa || ['L. Thái Tuế', 'L. Lộc Tồn', 'L. Thiên Mã', 'L. Kình Dương', 'L. Đà La', 'L. Hồng Loan'].includes(s.name))
                            .slice(0, 3)
                            .map((st) => (
                              <div key={st.name} className="truncate font-semibold text-[#188E8C]">
                                {st.name}
                              </div>
                            ))}
                      </div>
                    </div>

                    {/* Tuần / Triệt seals */}
                    {(p.hasTuan || p.hasTriet) && (
                      <div className="flex justify-center gap-1 pt-1 pb-0.5 shrink-0">
                        {p.hasTuan && (
                          <span className="px-1.5 py-[1px] rounded-[2px] bg-[#A6342F] text-white text-[7px] font-ui font-bold leading-none">
                            TUẦN
                          </span>
                        )}
                        {p.hasTriet && (
                          <span className="px-1.5 py-[1px] rounded-[2px] bg-[#221E1C] text-white text-[7px] font-ui font-bold leading-none">
                            TRIỆT
                          </span>
                        )}
                      </div>
                    )}

                    {/* Bottom metadata: ĐV / Trường Sinh / LN & Month */}
                    <div className="flex items-center justify-between text-[7.5px] font-ui text-[#7B7065] border-t border-[#74624C]/12 pt-[3px] mt-[2px] leading-none shrink-0">
                      <span className={p.isCurrentDaiVan ? 'font-bold text-[#B68942]' : ''}>
                        {p.daiVanLabel}
                      </span>
                      <span className="font-medium text-[#5C5249]">{p.trangSinh}</span>
                      <span className={p.isCurrentLuuNien ? 'font-bold text-[#188E8C]' : ''}>
                        Th.{p.monthlyLimit}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="font-ui text-[11px] text-[#7B7065] mt-2 flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-[#188E8C]" />
              Chạm vào bất kỳ cung nào để nối đường Tam phương tứ chính và xem chi tiết Ngũ hành từng sao.
            </p>
          </div>

          {/* Right Palace Detail Inspector */}
          <div className="manuscript-card rounded-xl p-4 flex flex-col gap-3 h-fit">
            <div className="border-b border-[#74624C]/15 pb-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-ui text-[10px] font-semibold uppercase tracking-widest text-[#188E8C]">
                  Chi tiết cung vị
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#E6F6F5] text-[#106463] font-ui text-[10.5px] font-semibold">
                  {activeScore.tier} · Top {activeScore.percentile}%
                </span>
              </div>
              <h4 className="font-display text-2xl italic font-semibold text-[#221E1C] mt-1">
                Cung {activePalace.name}
                {activePalace.isThan && (
                  <span className="ml-2 text-xs font-ui not-italic font-semibold px-2 py-0.5 rounded bg-[#F9EBE9] text-[#A6342F]">
                    ‹THÂN›
                  </span>
                )}
              </h4>
              <p className="font-ui text-[12px] text-[#6F6258] mt-0.5">
                {activePalace.can} {activePalace.chi} · Hành {activePalace.element} · Điểm {activeScore.score}/100
              </p>
            </div>

            {/* Meta Grid */}
            <div className="grid grid-cols-2 gap-2 font-ui text-[11px]">
              <MetaBox label="Đại vận" value={`${activePalace.daiVanStart}–${activePalace.daiVanEnd} tuổi`} />
              <MetaBox label="Trường Sinh" value={activePalace.trangSinh} />
              <MetaBox label="ĐV. tọa" value={activePalace.daiVanLabel} />
              <MetaBox label="LN. tọa" value={`${activePalace.luuNienLabel} (Th.${activePalace.monthlyLimit})`} />
            </div>

            {/* Star Pill Groups */}
            <StarGroup
              title="Chính tinh"
              stars={activePalace.isVoChinhDieu ? activePalace.borrowedMainStars : activePalace.mainStars}
              emptyText="Vô Chính Diệu"
              subtitle={activePalace.isVoChinhDieu ? 'Mượn ánh sáng từ cung đối diện' : undefined}
            />
            <StarGroup title="Cát tinh & Tứ Hóa" stars={activePalace.goodStars.slice(0, 10)} emptyText="Không có nổi bật" />
            <StarGroup title="Sát tinh & Lưu ý" stars={activePalace.badStars.slice(0, 10)} emptyText="Ít sát tinh" />
            {showYearly && activePalace.yearlyStars.length > 0 && (
              <StarGroup title={`Sao Lưu năm ${chart.viewYear}`} stars={activePalace.yearlyStars} />
            )}

            {activeScore.reasons.length > 0 && (
              <div className="pt-2 border-t border-[#74624C]/15">
                <div className="font-ui text-[10px] font-semibold uppercase tracking-wider text-[#8A7E72] mb-1.5 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#B68942]" /> Nhận định nhanh
                </div>
                <ul className="space-y-1 font-ui text-[11.5px] text-[#453D36]">
                  {activeScore.reasons.map((r, i) => (
                    <li key={i}>• {r}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ToggleChip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-2.5 py-1 rounded-full font-ui text-[11px] font-medium border transition-colors cursor-pointer ${
        active
          ? 'bg-[#E6F6F5] border-[#188E8C]/45 text-[#106463]'
          : 'bg-transparent border-[#74624C]/25 text-[#7B7065] hover:bg-[#EDE4D2]'
      }`}
    >
      {label}
    </button>
  );
}

function MetaBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-2.5 py-1.5 rounded-lg bg-[#F5EEE0]/80 border border-[#74624C]/12">
      <div className="text-[9.5px] text-[#8A7E72] uppercase tracking-wider">{label}</div>
      <div className="font-semibold text-[#221E1C] mt-0.5">{value}</div>
    </div>
  );
}

function StarGroup({
  title,
  stars,
  emptyText,
  subtitle,
}: {
  title: string;
  stars: StarItem[];
  emptyText?: string;
  subtitle?: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="font-ui text-[10px] font-semibold uppercase tracking-wider text-[#8A7E72]">
          {title}
        </span>
        {subtitle && <span className="font-ui text-[9.5px] italic text-[#8A7E72]">{subtitle}</span>}
      </div>
      {stars.length === 0 ? (
        <span className="font-ui text-[11px] italic text-[#9C9082]">{emptyText}</span>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {stars.map((st, idx) => {
            const ec = ELEMENT_COLORS[st.element];
            return (
              <span
                key={`${st.name}-${idx}`}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-ui text-[10.5px] font-medium border"
                style={{ backgroundColor: ec.bg, borderColor: ec.border, color: ec.text }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: ec.dot }} />
                {st.name}
                {st.brightness ? ` (${st.brightness})` : ''}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
