import { DIA_CHI } from '../../lib/astrology/constants';

interface CelestialAstrolabeProps {
  size?: number;
  fast?: boolean;
  showLogo?: boolean;
  className?: string;
}

export function CelestialAstrolabe({
  size = 220,
  fast = false,
  showLogo = true,
  className = '',
}: CelestialAstrolabeProps) {
  const cx = 120;
  const cy = 120;
  const outerR = 112;
  const midR = 92;
  const innerR = 72;

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 240 240"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="avh-aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#35BDBB" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#35BDBB" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#F7F2E7" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx={cx} cy={cy} r="118" fill="url(#avh-aura)" />

        {/* Outer rotating 12 Địa Chi compass ring */}
        <g
          className={fast ? 'animate-spin-fast' : 'animate-spin-slow'}
          style={{ transformOrigin: '120px 120px' }}
        >
          <circle
            cx={cx}
            cy={cy}
            r={outerR}
            fill="none"
            stroke="#B68942"
            strokeWidth="0.9"
            strokeOpacity="0.48"
          />
          <circle
            cx={cx}
            cy={cy}
            r={midR}
            fill="none"
            stroke="#188E8C"
            strokeWidth="0.8"
            strokeOpacity="0.35"
            strokeDasharray="2 3"
          />
          {DIA_CHI.map((chi, idx) => {
            const angleDeg = idx * 30 - 90;
            const rad = (angleDeg * Math.PI) / 180;
            const tx = cx + Math.cos(rad) * 101.5;
            const ty = cy + Math.sin(rad) * 101.5;
            const tickX1 = cx + Math.cos((angleDeg + 15) * (Math.PI / 180)) * midR;
            const tickY1 = cy + Math.sin((angleDeg + 15) * (Math.PI / 180)) * midR;
            const tickX2 = cx + Math.cos((angleDeg + 15) * (Math.PI / 180)) * outerR;
            const tickY2 = cy + Math.sin((angleDeg + 15) * (Math.PI / 180)) * outerR;
            return (
              <g key={chi}>
                <line
                  x1={tickX1}
                  y1={tickY1}
                  x2={tickX2}
                  y2={tickY2}
                  stroke="#B68942"
                  strokeWidth="0.6"
                  strokeOpacity="0.38"
                />
                <text
                  x={tx}
                  y={ty}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#5C5249"
                  fontSize="9.5"
                  fontFamily="Be Vietnam Pro, sans-serif"
                  fontWeight="500"
                  transform={`rotate(${angleDeg + 90} ${tx} ${ty})`}
                >
                  {chi}
                </text>
              </g>
            );
          })}
        </g>

        {/* Counter-rotating inner star octagon */}
        <g
          className={fast ? 'animate-spin-slow-rev' : 'animate-spin-slow-rev'}
          style={{ transformOrigin: '120px 120px' }}
        >
          <circle
            cx={cx}
            cy={cy}
            r={innerR}
            fill="rgba(253, 251, 246, 0.75)"
            stroke="#188E8C"
            strokeWidth="0.9"
            strokeOpacity="0.3"
          />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i * 45 * Math.PI) / 180;
            const r1 = innerR - 4;
            const r2 = innerR - 12;
            return (
              <circle
                key={i}
                cx={cx + Math.cos(a) * ((r1 + r2) / 2)}
                cy={cy + Math.sin(a) * ((r1 + r2) / 2)}
                r="1.8"
                fill={i % 2 === 0 ? '#35BDBB' : '#B68942'}
                fillOpacity="0.7"
              />
            );
          })}
          <polygon
            points="120,56 165,120 120,184 75,120"
            fill="none"
            stroke="#B68942"
            strokeWidth="0.7"
            strokeOpacity="0.35"
          />
          <polygon
            points="75,75 165,75 165,165 75,165"
            fill="none"
            stroke="#188E8C"
            strokeWidth="0.6"
            strokeOpacity="0.28"
          />
        </g>
      </svg>

      {showLogo && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <div className="rounded-full bg-[radial-gradient(circle_at_35%_28%,#FFFFFF_0%,#F4ECDC_100%)] border border-[#188E8C]/30 shadow-[0_8px_24px_-12px_rgba(24,142,140,0.45)] flex items-center justify-center animate-pulse-soft"
               style={{ width: size * 0.44, height: size * 0.44 }}>
            <img
              src="/avh-logo.png"
              alt="Tử Vi AVH"
              className="w-[66%] h-[66%] object-contain drop-shadow-[0_2px_6px_rgba(24,142,140,0.2)]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
