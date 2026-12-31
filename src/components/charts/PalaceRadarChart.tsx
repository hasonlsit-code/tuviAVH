import { mod12 } from '../../lib/astrology/constants';
import type { ChartScores, TuViChart } from '../../lib/astrology/types';

interface PalaceRadarChartProps {
  chart: TuViChart;
  scores: ChartScores;
  onSelectPalace?: (palaceIndex: number) => void;
}

export function PalaceRadarChart({ chart, scores, onSelectPalace }: PalaceRadarChartProps) {
  const size = 286;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 96;
  const labelR = 118;

  // Order clockwise starting from Mệnh at 12 o'clock
  const ordered = Array.from({ length: 12 }, (_, i) => {
    const pIdx = mod12(chart.menhPos + i);
    return scores.palaces[pIdx];
  });
  const topIds = new Set(scores.topThree.map((p) => p.palaceIndex));

  const pt = (i: number, radius: number) => {
    const angle = (-90 + i * 30) * (Math.PI / 180);
    return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
  };

  const ringPolys = [0.28, 0.52, 0.76, 1].map((frac) =>
    ordered.map((_, i) => {
      const p = pt(i, maxR * frac);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' '),
  );

  // Reference baseline polygon (~56 score)
  const medianPoly = ordered
    .map(() => (56 / 100) * maxR)
    .map((r, i) => {
      const p = pt(i, r);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const dataPoints = ordered.map((s, i) => {
    const r = Math.max(18, (s.score / 100) * maxR);
    return { ...pt(i, r), scoreItem: s };
  });
  const dataPoly = dataPoints.map((d) => `${d.x.toFixed(1)},${d.y.toFixed(1)}`).join(' ');

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[296px] h-auto overflow-visible"
        role="img"
        aria-label="Biểu đồ nhện 12 cung Tử Vi"
      >
        {/* Grid rings */}
        {ringPolys.map((pts, i) => (
          <polygon
            key={i}
            points={pts}
            fill={i === 3 ? 'rgba(245, 238, 224, 0.45)' : 'none'}
            stroke="#74624C"
            strokeWidth={i === 3 ? '0.9' : '0.55'}
            strokeOpacity={i === 3 ? '0.26' : '0.16'}
          />
        ))}

        {/* Radial spokes */}
        {ordered.map((_, i) => {
          const end = pt(i, maxR);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              stroke="#74624C"
              strokeWidth="0.55"
              strokeOpacity="0.18"
            />
          );
        })}

        {/* Population average dashed ring */}
        <polygon
          points={medianPoly}
          fill="none"
          stroke="#B68942"
          strokeWidth="1.1"
          strokeDasharray="3 3"
          strokeOpacity="0.72"
        />

        {/* Subject score filled polygon */}
        <polygon
          points={dataPoly}
          fill="rgba(53, 189, 187, 0.24)"
          stroke="#188E8C"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Vertex dots */}
        {dataPoints.map(({ x, y, scoreItem }) => {
          const isTop = topIds.has(scoreItem.palaceIndex);
          return (
            <circle
              key={scoreItem.palaceIndex}
              cx={x}
              cy={y}
              r={isTop ? 4.2 : 2.8}
              fill={isTop ? '#B68942' : '#188E8C'}
              stroke="#FDFBF6"
              strokeWidth="1.2"
              className="cursor-pointer"
              onClick={() => onSelectPalace?.(scoreItem.palaceIndex)}
            />
          );
        })}

        {/* Labels */}
        {ordered.map((item, i) => {
          const lp = pt(i, labelR);
          const isTop = topIds.has(item.palaceIndex);
          return (
            <text
              key={item.palaceIndex}
              x={lp.x}
              y={lp.y}
              textAnchor="middle"
              dominantBaseline="central"
              fill={isTop ? '#106463' : '#5C5249'}
              fontSize={isTop ? '11' : '10.2'}
              fontWeight={isTop ? '700' : '500'}
              fontFamily="Be Vietnam Pro, sans-serif"
              className="cursor-pointer select-none"
              onClick={() => onSelectPalace?.(item.palaceIndex)}
            >
              {item.shortName}
              {isTop ? ' ★' : ''}
            </text>
          );
        })}
      </svg>

      <div className="flex items-center gap-4 mt-2 font-ui text-[11px] text-[#7B7065]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2 rounded-sm bg-[#35BDBB]/35 border border-[#188E8C]" />
          Lá số của bạn
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 border-t border-dashed border-[#B68942]" />
          Mức trung bình
        </span>
      </div>
    </div>
  );
}
