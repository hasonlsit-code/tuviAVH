/**
 * Transparent 12-Palace Scoring & 10-Year Fortune Curve (80% Tử Vi + 20% Bát Tự).
 */
import { scoreBaZiYearHarmony } from './bazi-engine';
import { getCanChiName, mod10, mod12, PALACE_SHORT, TU_HOA_TABLE } from './constants';
import { getPalaceRelations } from './tuvi-engine';
import type {
  BaZiChart,
  ChartScores,
  LifeStageScore,
  Palace,
  PalaceScore,
  StarBrightness,
  TuViChart,
  YearForecastPoint,
} from './types';

const BRIGHTNESS_SCORE: Record<StarBrightness, number> = {
  M: 12,
  V: 9,
  Đ: 5,
  B: 1,
  H: -6,
};

const MAJOR_GOOD = new Set([
  'Tả Phụ', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Thiên Khôi', 'Thiên Việt',
  'Lộc Tồn', 'Thiên Mã', 'Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa',
  'Ân Quang', 'Thiên Quý', 'Long Trì', 'Phượng Các', 'Đào Hoa', 'Hồng Loan',
  'Thiên Hỷ', 'Thiên Đức', 'Nguyệt Đức', 'Thiên Quan', 'Thiên Phúc', 'Quốc Ấn',
  'Thanh Long', 'Tam Thai', 'Bát Tọa', 'Thiên Giải', 'Địa Giải',
]);

const MAJOR_BAD = new Set([
  'Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp',
  'Hóa Kỵ', 'Tang Môn', 'Bạch Hổ', 'Thiên Khốc', 'Thiên Hư', 'Cô Thần', 'Quả Tú',
  'Kiếp Sát', 'Phá Toái', 'Thiên Không', 'Thiên Hình', 'Tiểu Hao', 'Đại Hao',
  'Lưu Hà', 'Bệnh Phù', 'Phục Binh', 'Quan Phủ',
]);

function scoreSinglePalaceRaw(palace: Palace): { raw: number; reasons: string[] } {
  let raw = 50;
  const reasons: string[] = [];

  const mainList = palace.isVoChinhDieu ? palace.borrowedMainStars : palace.mainStars;
  if (palace.isVoChinhDieu) {
    raw -= 4;
    reasons.push('Vô Chính Diệu (mượn lực đối cung)');
  }

  for (const st of mainList) {
    const bScore = st.brightness ? BRIGHTNESS_SCORE[st.brightness] : 0;
    raw += palace.isVoChinhDieu ? bScore * 0.65 : bScore;
    if (st.brightness === 'M' || st.brightness === 'V') {
      reasons.push(`${st.name} (${st.brightness}) đắc cách`);
    } else if (st.brightness === 'H') {
      reasons.push(`${st.name} (H) cần rèn luyện`);
    }
  }

  for (const st of palace.goodStars) {
    if (st.name === 'Hóa Lộc') { raw += 10; reasons.push('Hóa Lộc gia cát'); }
    else if (st.name === 'Hóa Quyền') { raw += 8; reasons.push('Hóa Quyền nâng lực'); }
    else if (st.name === 'Hóa Khoa') { raw += 8; reasons.push('Hóa Khoa hóa giải'); }
    else if (st.name === 'Lộc Tồn') { raw += 9; reasons.push('Lộc Tồn tọa thủ'); }
    else if (['Thiên Khôi', 'Thiên Việt', 'Tả Phụ', 'Hữu Bật', 'Văn Xương', 'Văn Khúc'].includes(st.name)) {
      raw += 5.5;
    } else if (MAJOR_GOOD.has(st.name)) {
      raw += 2.6;
    } else {
      raw += 0.9;
    }
  }

  for (const st of palace.badStars) {
    if (st.name === 'Hóa Kỵ') { raw -= 9; reasons.push('Hóa Kỵ gây vướng mắc'); }
    else if (['Địa Không', 'Địa Kiếp'].includes(st.name)) { raw -= 6.5; reasons.push(`${st.name} gây biến động`); }
    else if (['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh'].includes(st.name)) { raw -= 4.2; }
    else if (MAJOR_BAD.has(st.name)) { raw -= 2.2; }
    else { raw -= 0.6; }
  }

  // Vòng Trường Sinh subtle adjustment
  if (['Trường Sinh', 'Lâm Quan', 'Đế Vượng', 'Quan Đới'].includes(palace.trangSinh)) raw += 3.5;
  else if (['Tử', 'Tuyệt', 'Bệnh'].includes(palace.trangSinh)) raw -= 2.5;

  // Tuần / Triệt moderates extremes
  if (palace.hasTuan) {
    raw = raw > 56 ? raw - 5 : raw + 3;
    reasons.push('Gặp Tuần điều hòa');
  }
  if (palace.hasTriet) {
    raw = raw > 56 ? raw - 6 : raw + 2;
    reasons.push('Gặp Triệt rèn giũa tiền vận');
  }

  if (palace.isThan) {
    raw += 3;
    reasons.push('Cung Thân đồng tọa (trọng tâm cuộc đời)');
  }

  return { raw, reasons: reasons.slice(0, 4) };
}

function tierFromScore(score: number): PalaceScore['tier'] {
  if (score >= 76) return 'Rất đẹp';
  if (score >= 64) return 'Tốt';
  if (score >= 52) return 'Khá';
  if (score >= 40) return 'Trung bình';
  return 'Cần lưu ý';
}

function yearLabel(score: number): { label: YearForecastPoint['label']; tone: YearForecastPoint['tone'] } {
  if (score >= 76) return { label: 'Năm đại cát', tone: 'great' };
  if (score >= 62) return { label: 'Năm tốt', tone: 'good' };
  if (score >= 48) return { label: 'Năm bình hòa', tone: 'neutral' };
  if (score >= 36) return { label: 'Năm thử thách', tone: 'challenge' };
  return { label: 'Năm cần thận trọng', tone: 'caution' };
}

function computeYearCurve(chart: TuViChart, bazi: BaZiChart, palaceScores: PalaceScore[]): YearForecastPoint[] {
  const starLoc = new Map<string, number>();
  for (const p of chart.palaces) {
    for (const s of [...p.mainStars, ...p.goodStars, ...p.badStars]) {
      starLoc.set(s.name, p.index);
    }
  }

  const points: YearForecastPoint[] = [];
  for (let yr = 2025; yr <= 2034; yr++) {
    const yCan = mod10(yr + 6);
    const yChi = mod12(yr + 8);
    const ageMu = yr - chart.lunar.year + 1;

    // Locate Đại Vận palace for that year
    let dvIdx = chart.menhPos;
    for (const p of chart.palaces) {
      if (ageMu >= p.daiVanStart && ageMu <= p.daiVanEnd) {
        dvIdx = p.index;
        break;
      }
    }
    const dvBase = palaceScores[dvIdx].score;
    const lnBase = palaceScores[yChi].score;

    // Phi Tinh Tứ Hóa of year vs core palaces (Mệnh, Tài, Quan, Di, dvIdx, yChi)
    const coreSet = new Set([
      chart.menhPos,
      mod12(chart.menhPos + 4),
      mod12(chart.menhPos + 8),
      mod12(chart.menhPos + 6),
      dvIdx,
      yChi,
    ]);
    const dvTransforms = TU_HOA_TABLE[chart.palaces[dvIdx].canIndex];
    const yrTransforms = TU_HOA_TABLE[yCan];

    let tuViScore = dvBase * 0.45 + lnBase * 0.55;
    let highlight = '';

    // Check annual Tứ Hóa
    const [yrLoc, yrQuyen, yrKhoa, yrKy] = yrTransforms;
    const locPalace = starLoc.get(yrLoc);
    const quyenPalace = starLoc.get(yrQuyen);
    const khoaPalace = starLoc.get(yrKhoa);
    const kyPalace = starLoc.get(yrKy);

    if (locPalace !== undefined && coreSet.has(locPalace)) {
      tuViScore += 10;
      highlight = `Hóa Lộc kích hoạt ${PALACE_SHORT[mod12(locPalace - chart.menhPos)]}`;
    }
    if (quyenPalace !== undefined && coreSet.has(quyenPalace)) {
      tuViScore += 6;
    }
    if (khoaPalace !== undefined && coreSet.has(khoaPalace)) {
      tuViScore += 5;
    }
    if (kyPalace !== undefined && coreSet.has(kyPalace)) {
      tuViScore -= 11;
      highlight = `Hóa Kỵ tác động cung ${PALACE_SHORT[mod12(kyPalace - chart.menhPos)]}`;
    }

    // Double Phi Tinh resonance
    const dvKyPalace = starLoc.get(dvTransforms[3]);
    const dvLocPalace = starLoc.get(dvTransforms[0]);
    if (dvKyPalace !== undefined && kyPalace === dvKyPalace) {
      tuViScore -= 12;
      highlight = `Song Kỵ nhập cung ${PALACE_SHORT[mod12(kyPalace - chart.menhPos)]}`;
    } else if (dvLocPalace !== undefined && locPalace === dvLocPalace) {
      tuViScore += 11;
      highlight = `Song Lộc hội cung ${PALACE_SHORT[mod12(locPalace - chart.menhPos)]}`;
    }

    // Conflict / Harmony with birth year branch (Xung Thái Tuế / Tam Hợp)
    if (mod12(yChi - chart.lunar.yearChi) === 6) tuViScore -= 7;
    if (yChi === chart.lunar.yearChi) tuViScore -= 3;
    if ([4, 8].includes(mod12(yChi - chart.lunar.yearChi))) tuViScore += 6;

    tuViScore = Math.max(20, Math.min(96, Math.round(tuViScore)));
    const baZiScore = scoreBaZiYearHarmony(bazi, yr);
    const combined = Math.max(20, Math.min(96, Math.round(tuViScore * 0.8 + baZiScore * 0.2)));
    const { label, tone } = yearLabel(combined);

    if (!highlight) {
      highlight =
        tone === 'great' || tone === 'good'
          ? `Lưu niên tại cung ${chart.palaces[yChi].name.toLowerCase()} thuận khí`
          : tone === 'caution' || tone === 'challenge'
            ? `Lưu ý điều tiết tại trục ${chart.palaces[yChi].name.toLowerCase()}`
            : `Nhịp vận ổn định, hợp củng cố nền tảng`;
    }

    points.push({
      year: yr,
      canChi: getCanChiName(yCan, yChi),
      ageMu,
      score: combined,
      tuViScore,
      baZiScore,
      label,
      tone,
      daiVanPalaceName: chart.palaces[dvIdx].name,
      luuNienPalaceName: chart.palaces[yChi].name,
      keyHighlight: highlight,
    });
  }

  return points;
}

function stageRating(score: number): LifeStageScore['rating'] {
  if (score >= 72) return 'Rất sáng';
  if (score >= 60) return 'Thuận lợi';
  if (score >= 48) return 'Ổn định';
  return 'Rèn luyện';
}

function computeLifeStages(
  chart: TuViChart,
  palaceScores: PalaceScore[],
): [LifeStageScore, LifeStageScore, LifeStageScore] {
  const avgOverlapping = (minAge: number, maxAge: number, anchorNames: string[]) => {
    const overlapping = chart.palaces.filter(
      (p) => p.daiVanEnd >= minAge && p.daiVanStart <= maxAge,
    );
    const dvAvg = overlapping.length
      ? overlapping.reduce((sum, p) => sum + palaceScores[p.index].score, 0) / overlapping.length
      : 56;
    const anchors = chart.palaces.filter((p) => anchorNames.includes(p.name));
    const anchorAvg = anchors.length
      ? anchors.reduce((sum, p) => sum + palaceScores[p.index].score, 0) / anchors.length
      : dvAvg;
    const score = Math.max(20, Math.min(96, Math.round(dvAvg * 0.65 + anchorAvg * 0.35)));
    const names = overlapping.map((p) => `${p.name} (${p.daiVanStart}–${p.daiVanEnd}t)`).join(' · ');
    return { score, names };
  };

  const tien = avgOverlapping(3, 29, ['MỆNH', 'PHỤ MẪU']);
  const trung = avgOverlapping(30, 50, ['QUAN LỘC', 'TÀI BẠCH']);
  const hau = avgOverlapping(51, 79, ['PHÚC ĐỨC', 'ĐIỀN TRẠCH', chart.thanPalaceName]);

  return [
    {
      id: 'tien',
      label: 'Tiền vận',
      ageRange: 'Trước 30 tuổi',
      score: tien.score,
      rating: stageRating(tien.score),
      desc: 'Phản ánh nền tảng gia đình, học vấn, tư duy khởi đầu và những bài học đầu đời giúp định hình bản lĩnh.',
      palacesText: tien.names,
    },
    {
      id: 'trung',
      label: 'Trung vận',
      ageRange: '30 – 50 tuổi',
      score: trung.score,
      rating: stageRating(trung.score),
      desc: 'Giai đoạn bản lĩnh thực thi mạnh mẽ nhất — sự nghiệp, năng lực tạo dòng tiền và vị thế xã hội bộc lộ rõ.',
      palacesText: trung.names,
    },
    {
      id: 'hau',
      label: 'Hậu vận',
      ageRange: 'Sau 50 tuổi',
      score: hau.score,
      rating: stageRating(hau.score),
      desc: 'Phản ánh khả năng tích lũy tài sản bền vững, phúc khí tinh thần, mái ấm gia đình và sự an yên dài lâu.',
      palacesText: hau.names,
    },
  ];
}

export function computeChartScores(chart: TuViChart, bazi: BaZiChart): ChartScores {
  const baseScores = chart.palaces.map((p) => scoreSinglePalaceRaw(p));

  // Blend Tam phương tứ chính (self 60% + opposite 18% + triads 11% each)
  const blended: PalaceScore[] = chart.palaces.map((p, idx) => {
    const rel = getPalaceRelations(idx);
    const composite =
      baseScores[idx].raw * 0.6 +
      baseScores[rel.opposite].raw * 0.18 +
      baseScores[rel.triads[0]].raw * 0.11 +
      baseScores[rel.triads[1]].raw * 0.11;

    const score = Math.max(20, Math.min(96, Math.round(composite)));
    // Map 20..96 to radar display scale 8..28
    const displayScore = Number((8 + ((score - 20) / 76) * 20).toFixed(1));
    // Deterministic realistic percentile estimation
    const percentile = Math.max(3, Math.min(95, Math.round(100 - Math.pow((score - 10) / 86, 1.35) * 95)));

    return {
      palaceIndex: idx,
      name: p.name,
      shortName: p.shortName,
      score,
      displayScore,
      percentile,
      tier: tierFromScore(score),
      reasons: baseScores[idx].reasons,
    };
  });

  const rankedPalaces = [...blended].sort((a, b) => b.score - a.score);
  const topThree = rankedPalaces.slice(0, 3);
  const bestPalace = rankedPalaces[0];
  const cautionPalace = rankedPalaces[rankedPalaces.length - 1];
  const overallScore = Math.round(blended.reduce((acc, p) => acc + p.score, 0) / blended.length);
  const yearCurve = computeYearCurve(chart, bazi, blended);
  const lifeStages = computeLifeStages(chart, blended);

  return {
    palaces: blended,
    rankedPalaces,
    topThree,
    bestPalace,
    cautionPalace,
    overallScore,
    yearCurve,
    lifeStages,
  };
}
