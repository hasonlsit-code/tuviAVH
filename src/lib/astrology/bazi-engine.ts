/**
 * BaZi (Tứ Trụ) Cross-Check Engine.
 * Computes 4 Pillars using Solar Longitude (Tiết Khí), Day Master strength,
 * Dụng Thần / Hỷ Thần / Kỵ Thần, and annual element harmony scores.
 */
import {
  CAN_ELEMENT,
  CHI_ELEMENT,
  DIA_CHI,
  ELEMENT_KHAC,
  ELEMENT_SINH,
  getNapAm,
  HIDDEN_STEMS,
  HOUR_SLOTS,
  mod10,
  mod12,
  THIEN_CAN,
} from './constants';
import { getBaZiSolarYearMonth, jdFromDate } from './lunar';
import type { BaZiChart, BaZiPillar, BirthInput, Element } from './types';

const ALL_ELEMENTS: Element[] = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'];

export const ELEMENT_CAREERS: Record<Element, string[]> = {
  Mộc: ['Giáo dục & đào tạo', 'Y tế – dược liệu – chăm sóc sức khỏe', 'Kiến trúc cảnh quan – nội thất gỗ', 'Truyền thông – xuất bản – sáng tạo nội dung'],
  Hỏa: ['Công nghệ – truyền thông số – marketing', 'Nghệ thuật trình diễn – thiết kế – thương hiệu', 'Năng lượng – nhà hàng ẩm thực', 'Tâm lý – diễn thuyết – dẫn dắt cộng đồng'],
  Thổ: ['Bất động sản – xây dựng – quản lý tài sản', 'Quản trị vận hành – hành chính – logistics', 'Tài chính tích lũy – bảo hiểm – nông nghiệp', 'Tư vấn chiến lược – kiểm soát chất lượng'],
  Kim: ['Tài chính – ngân hàng – kiểm toán – pháp lý', 'Kỹ thuật chính xác – phần cứng – AI/hệ thống', 'Cơ khí – y khoa chuyên sâu – kim hoàn', 'Quản trị kỷ luật – đầu tư định lượng'],
  Thủy: ['Thương mại – xuất nhập khẩu – ngoại giao', 'Du lịch – vận tải – thương mại điện tử', 'Phân tích dữ liệu – nghiên cứu – tư vấn', 'Dịch vụ linh hoạt – truyền thông đa nền tảng'],
};

function getTenGod(dayCan: number, targetCan: number): string {
  const dmEl = CAN_ELEMENT[dayCan];
  const tgEl = CAN_ELEMENT[targetCan];
  const samePol = dayCan % 2 === targetCan % 2;

  if (dmEl === tgEl) return samePol ? 'Tỷ Kiên' : 'Kiếp Tài';
  if (ELEMENT_SINH[dmEl] === tgEl) return samePol ? 'Thực Thần' : 'Thương Quan';
  if (ELEMENT_KHAC[dmEl] === tgEl) return samePol ? 'Thiên Tài' : 'Chính Tài';
  if (ELEMENT_KHAC[tgEl] === dmEl) return samePol ? 'Thất Sát' : 'Chính Quan';
  return samePol ? 'Thiên Ấn' : 'Chính Ấn';
}

function getSupportingElements(el: Element): Element[] {
  const parent = ALL_ELEMENTS.find((e) => ELEMENT_SINH[e] === el)!;
  return [el, parent];
}

function getDrainingElements(el: Element): Element[] {
  const child = ELEMENT_SINH[el];
  const wealth = ELEMENT_KHAC[el];
  const officer = ALL_ELEMENTS.find((e) => ELEMENT_KHAC[e] === el)!;
  return [officer, wealth, child];
}

function makePillar(
  label: BaZiPillar['label'],
  canIndex: number,
  chiIndex: number,
  dayCan: number,
  isDayPillar = false,
): BaZiPillar {
  const c = mod10(canIndex);
  const h = mod12(chiIndex);
  const napAm = getNapAm(c, h).name;
  const hiddenStems = HIDDEN_STEMS[h].map((s) => ({
    can: THIEN_CAN[s.canIndex],
    element: CAN_ELEMENT[s.canIndex],
    weight: s.weight,
  }));
  return {
    label,
    can: THIEN_CAN[c],
    chi: DIA_CHI[h],
    canIndex: c,
    chiIndex: h,
    canElement: CAN_ELEMENT[c],
    chiElement: CHI_ELEMENT[h],
    hiddenStems,
    napAm,
    tenGod: isDayPillar ? 'Nhật Chủ' : getTenGod(dayCan, c),
  };
}

export function buildBaZiChart(input: BirthInput): BaZiChart {
  const tz = input.tzOffset ?? 7;
  const slot = HOUR_SLOTS[Math.max(0, Math.min(12, input.hourSlot))];
  const hourMid = slot.nextDay ? 23.5 : slot.slot === 0 ? 0.5 : slot.chiIndex * 2;

  const { yearCan, yearChi, monthCan, monthChi } = getBaZiSolarYearMonth(
    input.day,
    input.month,
    input.year,
    hourMid,
    tz,
  );

  let jd = jdFromDate(input.day, input.month, input.year);
  if (slot.nextDay) jd += 1;

  const dayCan = mod10(jd + 9);
  const dayChi = mod12(jd + 1);
  const hourChi = slot.chiIndex;
  const hourCan = mod10((dayCan % 5) * 2 + hourChi);

  const pillars: [BaZiPillar, BaZiPillar, BaZiPillar, BaZiPillar] = [
    makePillar('Năm', yearCan, yearChi, dayCan),
    makePillar('Tháng', monthCan, monthChi, dayCan),
    makePillar('Ngày', dayCan, dayChi, dayCan, true),
    makePillar('Giờ', hourCan, hourChi, dayCan),
  ];

  // Weighted 5-element tally (month branch carries seasonal weight)
  const scores: Record<Element, number> = { Kim: 0, Mộc: 0, Thủy: 0, Hỏa: 0, Thổ: 0 };
  pillars.forEach((p, idx) => {
    const stemWeight = idx === 2 ? 1.2 : 1.0;
    const branchWeight = idx === 1 ? 2.4 : idx === 2 ? 1.4 : 1.1;
    scores[p.canElement] += stemWeight;
    for (const hs of p.hiddenStems) {
      scores[hs.element] += hs.weight * branchWeight;
    }
  });

  const total = Object.values(scores).reduce((a, b) => a + b, 0) || 1;
  const elementPercents = ALL_ELEMENTS.reduce(
    (acc, el) => {
      acc[el] = Math.round((scores[el] / total) * 100);
      return acc;
    },
    {} as Record<Element, number>,
  );

  const dayMasterElement = CAN_ELEMENT[dayCan];
  const supportEls = getSupportingElements(dayMasterElement);
  const supportShare =
    (scores[supportEls[0]] + scores[supportEls[1]]) / total;

  let dayMasterStrength: BaZiChart['dayMasterStrength'];
  if (supportShare >= 0.48) {
    dayMasterStrength = 'Vượng';
  } else if (supportShare <= 0.34) {
    dayMasterStrength = 'Nhược';
  } else {
    dayMasterStrength = 'Trung hòa';
  }

  // Pick Dụng Thần & Hỷ Thần balancing the chart
  let dungThan: Element[];
  let hyThan: Element[];
  let kyThan: Element[];

  if (dayMasterStrength === 'Vượng') {
    const drains = getDrainingElements(dayMasterElement);
    // Favor the least-represented draining element to regulate excess
    const sorted = [...drains].sort((a, b) => scores[a] - scores[b]);
    dungThan = [sorted[0]];
    hyThan = [sorted[1]];
    kyThan = supportEls;
  } else if (dayMasterStrength === 'Nhược') {
    const parent = supportEls[1];
    dungThan = scores[parent] <= scores[dayMasterElement] ? [parent] : [dayMasterElement];
    hyThan = dungThan[0] === parent ? [dayMasterElement] : [parent];
    const strongestDrain = getDrainingElements(dayMasterElement).sort(
      (a, b) => scores[b] - scores[a],
    );
    kyThan = [strongestDrain[0], strongestDrain[1]];
  } else {
    // Trung hòa: pick weakest element in the chart for smooth flow
    const sortedAll = [...ALL_ELEMENTS].sort((a, b) => scores[a] - scores[b]);
    dungThan = [sortedAll[0]];
    hyThan = [sortedAll[1]];
    kyThan = [sortedAll[4]];
  }

  const careerSet = new Set<string>();
  for (const el of [...dungThan, ...hyThan]) {
    for (const c of ELEMENT_CAREERS[el]) careerSet.add(c);
  }
  const favorableCareers = Array.from(careerSet).slice(0, 6);

  const summary = `Nhật Chủ ${THIEN_CAN[dayCan]} (${dayMasterElement}) ở trạng thái ${dayMasterStrength.toLowerCase()} (${Math.round(
    supportShare * 100,
  )}% năng lượng tương trợ). Dụng Thần ưu tiên hành ${dungThan.join(', ')} và Hỷ Thần hành ${hyThan.join(
    ', ',
  )} để điều hòa nhịp sống và chọn hướng phát triển bền vững.`;

  return {
    pillars,
    dayMaster: THIEN_CAN[dayCan],
    dayMasterElement,
    dayMasterStrength,
    elementScores: scores,
    elementPercents,
    dungThan,
    hyThan,
    kyThan,
    favorableCareers,
    summary,
  };
}

/** Score how harmonious a given target year is with the BaZi chart (0..100). */
export function scoreBaZiYearHarmony(bazi: BaZiChart, targetYear: number): number {
  const yearCan = mod10(targetYear + 6);
  const yearChi = mod12(targetYear + 8);
  const cEl = CAN_ELEMENT[yearCan];
  const hEl = CHI_ELEMENT[yearChi];

  let score = 56;
  const evalEl = (el: Element, w: number) => {
    if (bazi.dungThan.includes(el)) score += 16 * w;
    else if (bazi.hyThan.includes(el)) score += 10 * w;
    else if (bazi.kyThan.includes(el)) score -= 12 * w;
  };
  evalEl(cEl, 0.9);
  evalEl(hEl, 1.1);

  return Math.max(22, Math.min(95, Math.round(score)));
}
