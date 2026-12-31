import { ELEMENT_COLORS } from '../../lib/astrology/constants';
import type { BaZiChart, Element } from '../../lib/astrology/types';

const ELEMENTS_ORDER: Element[] = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'];

export function BaZiPanel({ bazi }: { bazi: BaZiChart }) {
  return (
    <div className="manuscript-card rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <span className="font-ui text-[10px] font-semibold tracking-[0.18em] uppercase text-[#188E8C]">
            Đối chiếu Bát Tự (Tứ Trụ)
          </span>
          <h3 className="font-display text-xl italic font-semibold text-[#221E1C] mt-0.5">
            Ngũ hành & Dụng Thần cân bằng
          </h3>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#FAF2E2] border border-[#B68942]/35 font-ui text-[11px] font-semibold text-[#8C621B]">
          Nhật Chủ: {bazi.dayMaster} ({bazi.dayMasterElement} · {bazi.dayMasterStrength})
        </span>
      </div>

      {/* 4 Pillars Grid */}
      <div className="grid grid-cols-4 gap-2">
        {bazi.pillars.map((p) => {
          const canCol = ELEMENT_COLORS[p.canElement];
          const chiCol = ELEMENT_COLORS[p.chiElement];
          return (
            <div
              key={p.label}
              className="rounded-xl border border-[#74624C]/18 bg-[#F7F2E7]/65 p-2.5 text-center"
            >
              <div className="font-ui text-[9px] sm:text-[10px] uppercase tracking-wider text-[#8A7E72] whitespace-nowrap">
                Trụ {p.label}
              </div>
              <div
                className="font-ui text-[9.5px] sm:text-[10.5px] font-semibold mt-0.5 leading-tight min-h-[14px]"
                style={{ color: p.tenGod === 'Nhật Chủ' ? '#106463' : '#6F6258' }}
              >
                {p.tenGod}
              </div>
              <div className="font-display text-lg font-bold leading-tight mt-1" style={{ color: canCol.text }}>
                {p.can}
              </div>
              <div className="font-display text-lg font-semibold leading-tight" style={{ color: chiCol.text }}>
                {p.chi}
              </div>
              <div className="font-ui text-[9.5px] text-[#8A7E72] mt-1 leading-tight">
                {p.napAm}
              </div>
            </div>
          );
        })}
      </div>

      {/* 5-Element Distribution Bars */}
      <div className="space-y-2 pt-1">
        {ELEMENTS_ORDER.map((el) => {
          const pct = bazi.elementPercents[el];
          const col = ELEMENT_COLORS[el];
          const isDung = bazi.dungThan.includes(el);
          const isHy = bazi.hyThan.includes(el);
          const isKy = bazi.kyThan.includes(el);
          return (
            <div key={el} className="grid grid-cols-[54px_1fr_76px] items-center gap-2 font-ui text-[11.5px]">
              <span className="font-semibold flex items-center gap-1.5" style={{ color: col.text }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: col.dot }} />
                {el}
              </span>
              <div className="h-2 rounded-full bg-[#EDE4D2] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${Math.max(4, pct)}%`, backgroundColor: col.dot }}
                />
              </div>
              <div className="text-right flex items-center justify-end gap-1">
                <span className="font-medium text-[#453D36]">{pct}%</span>
                {isDung && (
                  <span className="px-1.5 py-[1px] rounded bg-[#E6F6F5] text-[#106463] text-[9px] font-bold">
                    Dụng
                  </span>
                )}
                {isHy && (
                  <span className="px-1.5 py-[1px] rounded bg-[#FAF2E2] text-[#8C621B] text-[9px] font-bold">
                    Hỷ
                  </span>
                )}
                {isKy && !isDung && !isHy && (
                  <span className="px-1.5 py-[1px] rounded bg-[#F9EBE9] text-[#A6342F] text-[9px] font-bold">
                    Kỵ
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <p className="font-body text-[13.5px] leading-relaxed text-[#4E453E] bg-[#F5EEE0]/75 rounded-xl px-3.5 py-2.5 border border-[#74624C]/12">
        {bazi.summary}
      </p>
    </div>
  );
}
