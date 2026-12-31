/**
 * Compact verified JSON Fact Sheet sent to AI endpoints.
 * Guarantees the LLM ONLY reasons over mathematically verified stars, formations,
 * Phi Tinh flows, and BaZi Dụng Thần — preventing hallucinated placements.
 */
import type { FullReportData } from '../astrology/types';

export interface VerifiedFactSheet {
  subject: {
    name: string;
    genderLabel: string;
    solarDate: string;
    lunarDate: string;
    hourLabel: string;
    yearCanChi: string;
    napAm: string;
    cucName: string;
    menhCucRelation: string;
    amDuongHarmony: string;
    thanPalace: string;
    viewYear: number;
    viewYearCanChi: string;
    ageMu: number;
    calibration?: {
      relationship: string;
      work: string;
      concern: string;
    };
  };
  palaces: {
    name: string;
    chi: string;
    can: string;
    isMenh: boolean;
    isThan: boolean;
    isVoChinhDieu: boolean;
    mainStars: string[];
    goodStars: string[];
    badStars: string[];
    yearlyStars: string[];
    tuanTriet: string[];
    trangSinh: string;
    daiVanRange: string;
    score: number;
    percentile: number;
  }[];
  bazi: {
    pillars: string[];
    dayMaster: string;
    strength: string;
    dungThan: string[];
    hyThan: string[];
    kyThan: string[];
  };
  formations: { name: string; polarity: string; palaceFocus: string; summary: string }[];
  phiTinh: {
    daiVanPalace: string;
    luuNienPalace: string;
    daiVanFlows: string[];
    luuNienFlows: string[];
  };
  yearCurve: { year: number; canChi: string; score: number; label: string }[];
}

export function buildFactSheet(report: FullReportData): VerifiedFactSheet {
  const { chart, bazi, formations, scores } = report;
  const { input, lunar } = chart;

  return {
    subject: {
      name: input.name,
      genderLabel: chart.genderLabel,
      solarDate: `${input.day}/${input.month}/${input.year}`,
      lunarDate: `${lunar.day}/${lunar.month}${lunar.leap ? ' nhuận' : ''}/${lunar.year}`,
      hourLabel: chart.hourLabel,
      yearCanChi: chart.yearCanChi,
      napAm: chart.napAm,
      cucName: chart.cucName,
      menhCucRelation: chart.menhCucRelation,
      amDuongHarmony: chart.amDuongHarmony,
      thanPalace: chart.thanPalaceName,
      viewYear: chart.viewYear,
      viewYearCanChi: chart.viewYearCanChi,
      ageMu: chart.ageMu,
      calibration: input.calibration,
    },
    palaces: chart.palaces.map((p) => {
      const sc = scores.palaces[p.index];
      const tuanTriet: string[] = [];
      if (p.hasTuan) tuanTriet.push('Tuần');
      if (p.hasTriet) tuanTriet.push('Triệt');
      const mainList = p.isVoChinhDieu ? p.borrowedMainStars : p.mainStars;
      return {
        name: p.name,
        chi: p.chi,
        can: p.can,
        isMenh: p.isMenh,
        isThan: p.isThan,
        isVoChinhDieu: p.isVoChinhDieu,
        mainStars: mainList.map((s) => `${s.name}${s.brightness ? ` (${s.brightness})` : ''}`),
        goodStars: p.goodStars.slice(0, 8).map((s) => s.name),
        badStars: p.badStars.slice(0, 8).map((s) => s.name),
        yearlyStars: p.yearlyStars.map((s) => s.name),
        tuanTriet,
        trangSinh: p.trangSinh,
        daiVanRange: `${p.daiVanStart}-${p.daiVanEnd}`,
        score: sc.score,
        percentile: sc.percentile,
      };
    }),
    bazi: {
      pillars: bazi.pillars.map((p) => `${p.label}: ${p.can} ${p.chi} (${p.tenGod})`),
      dayMaster: `${bazi.dayMaster} (${bazi.dayMasterElement})`,
      strength: bazi.dayMasterStrength,
      dungThan: bazi.dungThan,
      hyThan: bazi.hyThan,
      kyThan: bazi.kyThan,
    },
    formations: formations.map((f) => ({
      name: f.name,
      polarity: f.polarity,
      palaceFocus: f.palaceFocus,
      summary: f.description,
    })),
    phiTinh: {
      daiVanPalace: chart.palaces[chart.currentDaiVanPalace].name,
      luuNienPalace: chart.palaces[chart.currentLuuNienPalace].name,
      daiVanFlows: chart.daiVanPhiTinh.map(
        (f) => `ĐV Hóa ${f.type} (${f.starName}) → ${chart.palaces[f.toPalace].name}`,
      ),
      luuNienFlows: chart.luuNienPhiTinh.map(
        (f) => `LN Hóa ${f.type} (${f.starName}) → ${chart.palaces[f.toPalace].name}`,
      ),
    },
    yearCurve: scores.yearCurve.map((y) => ({
      year: y.year,
      canChi: y.canChi,
      score: y.score,
      label: y.label,
    })),
  };
}
