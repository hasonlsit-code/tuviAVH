import { useState } from 'react';
import type { YearForecastPoint } from '../../lib/astrology/types';

interface FortuneCurveChartProps {
  points: YearForecastPoint[];
  selectedYear: number;
  onSelectYear: (year: number) => void;
}

function buildSmoothPath(coords: { x: number; y: number }[]): string {
  if (coords.length < 2) return '';
  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[Math.max(0, i - 1)];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[Math.min(coords.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function FortuneCurveChart({ points, selectedYear, onSelectYear }: FortuneCurveChartProps) {
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);
  const w = 520;
  const h = 210;
  const padX = 28;
  const padTop = 52;
  const padBottom = 34;
  const plotW = w - padX * 2;
  const plotH = h - padTop - padBottom;

  const minScore = 18;
  const maxScore = 98;

  const coords = points.map((p, idx) => ({
    x: padX + (idx / (points.length - 1)) * plotW,
    y: padTop + (1 - (p.score - minScore) / (maxScore - minScore)) * plotH,
    point: p,
  }));

  const linePath = buildSmoothPath(coords);
  const baselineY = h - padBottom;
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baselineY} L ${coords[0].x.toFixed(1)} ${baselineY} Z`;

  const activeCoord =
    coords.find((c) => c.point.year === (hoveredYear ?? selectedYear)) || coords[0];
  const isCaution =
    activeCoord.point.tone === 'caution' || activeCoord.point.tone === 'challenge';
  const activeColor = isCaution ? '#A6342F' : '#188E8C';

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
        <span className="font-ui text-[11px] font-semibold tracking-[0.14em] uppercase text-[#8A7E72]">
          Đường cong vận hạn 10 năm
        </span>
        <span className="font-ui text-[11px] text-[#5C5249]">
          Chạm vào từng năm để đổi phần luận vận hạn
        </span>
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Biểu đồ vận hạn 10 năm 2025-2034"
      >
        <defs>
          <linearGradient id="avh-curve-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#35BDBB" stopOpacity="0.34" />
            <stop offset="68%" stopColor="#188E8C" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#F7F2E7" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle horizontal guide lines */}
        {[25, 50, 75].map((pct) => {
          const gy = padTop + (1 - pct / 100) * plotH;
          return (
            <line
              key={pct}
              x1={padX}
              x2={w - padX}
              y1={gy}
              y2={gy}
              stroke="#74624C"
              strokeWidth="0.6"
              strokeOpacity="0.14"
              strokeDasharray="3 4"
            />
          );
        })}

        {/* Baseline */}
        <line
          x1={padX}
          x2={w - padX}
          y1={baselineY}
          y2={baselineY}
          stroke="#74624C"
          strokeWidth="0.8"
          strokeOpacity="0.22"
        />

        {/* Gradient fill area */}
        <path d={areaPath} fill="url(#avh-curve-fill)" />

        {/* Vertical dashed guide for active year */}
        <line
          x1={activeCoord.x}
          x2={activeCoord.x}
          y1={30}
          y2={baselineY}
          stroke={activeColor}
          strokeWidth="1.2"
          strokeDasharray="3 3"
          strokeOpacity="0.65"
        />

        {/* Smooth line curve */}
        <path
          d={linePath}
          fill="none"
          stroke="#188E8C"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Floating label pinned cleanly above curve peaks so it never collides with adjacent nodes */}
        <g transform={`translate(${Math.min(w - 68, Math.max(68, activeCoord.x))}, 18)`}>
          <rect
            x="-64"
            y="-12"
            width="128"
            height="22"
            rx="11"
            fill={isCaution ? '#F9EBE9' : '#E6F6F5'}
            stroke={activeColor}
            strokeWidth="0.95"
          />
          <text
            x="0"
            y="-0.5"
            textAnchor="middle"
            dominantBaseline="central"
            fill={activeColor}
            fontSize="10.2"
            fontFamily="Be Vietnam Pro, sans-serif"
            fontWeight="600"
          >
            {activeCoord.point.label} ({activeCoord.point.score})
          </text>
        </g>

        {/* Interactive nodes */}
        {coords.map(({ x, y, point }) => {
          const isSelected = point.year === selectedYear;
          const isHovered = point.year === hoveredYear;
          const bad = point.tone === 'caution' || point.tone === 'challenge';
          const dotFill = isSelected
            ? bad
              ? '#A6342F'
              : '#188E8C'
            : '#FDFBF6';
          const dotStroke = isSelected || isHovered
            ? bad
              ? '#A6342F'
              : '#188E8C'
            : '#5C5249';
          const showLabel = true;

          return (
            <g
              key={point.year}
              className="cursor-pointer"
              onClick={() => onSelectYear(point.year)}
              onMouseEnter={() => setHoveredYear(point.year)}
              onMouseLeave={() => setHoveredYear(null)}
            >
              {/* Hit area */}
              <circle cx={x} cy={y} r="18" fill="transparent" />
              {isSelected && (
                <circle
                  cx={x}
                  cy={y}
                  r="9.5"
                  fill={bad ? '#A6342F' : '#35BDBB'}
                  fillOpacity="0.2"
                />
              )}
              <circle
                cx={x}
                cy={y}
                r={isSelected ? 5.2 : isHovered ? 4.4 : 3.2}
                fill={dotFill}
                stroke={dotStroke}
                strokeWidth={isSelected ? 2 : 1.5}
              />
              {showLabel && (
                <text
                  x={x}
                  y={h - 12}
                  textAnchor="middle"
                  fill={isSelected ? (bad ? '#A6342F' : '#106463') : '#7B7065'}
                  fontSize={isSelected ? '11.5' : '10'}
                  fontFamily="Be Vietnam Pro, sans-serif"
                  fontWeight={isSelected ? '700' : '500'}
                >
                  {point.year}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Active Year Micro Summary */}
      <div className="mt-1 px-3 py-2 rounded-xl bg-[#F5EEE0]/85 border border-[#74624C]/15 flex flex-wrap items-center justify-between gap-2 text-[12px] font-ui">
        <div className="text-[#453D36]">
          <strong className={isCaution ? 'text-[#A6342F]' : 'text-[#106463]'}>
            Năm {activeCoord.point.year} ({activeCoord.point.canChi})
          </strong>
          <span className="text-[#8A7E72] mx-1.5">·</span>
          <span>{activeCoord.point.ageMu} tuổi âm</span>
        </div>
        <span className="text-[#5C5249]">{activeCoord.point.keyHighlight}</span>
      </div>
    </div>
  );
}
