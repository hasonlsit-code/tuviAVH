/**
 * Deterministic Tử Vi Đẩu Số Engine (Nam Phái Tam Hợp + Phi Tinh Tứ Hóa 3 layers + Lưu Niên).
 */
import {
  BAC_SY_RING,
  CAN_ELEMENT,
  CAN_POLARITY,
  CHI_ELEMENT,
  CHI_POLARITY,
  DIA_CHI,
  ELEMENT_TO_CUC,
  getCanChiName,
  getElementRelation,
  getNapAm,
  HOUR_SLOTS,
  MAIN_STAR_BRIGHTNESS,
  mod10,
  mod12,
  PALACE_NAMES,
  PALACE_SHORT,
  SECONDARY_BRIGHTNESS,
  STAR_ELEMENT,
  THAI_TUE_RING,
  THIEN_CAN,
  TRANG_SINH_NAMES,
  TU_HOA_TABLE,
} from './constants';
import { computeLunarDate } from './lunar';
import type {
  BirthInput,
  Element,
  Palace,
  PhiTinhFlow,
  StarBrightness,
  StarItem,
  TuViChart,
} from './types';

// Lộc Tồn placement indexed by Thiên Can 0=Giáp..9=Quý
const LOC_TON_POS = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];

// Thiên Khôi & Thiên Việt by Thiên Can
const THIEN_KHOI_POS = [1, 0, 11, 11, 1, 0, 6, 6, 3, 3];
const THIEN_VIET_POS = [7, 8, 9, 9, 7, 8, 2, 2, 5, 5];

// Thiên Quan & Thiên Phúc by Thiên Can
const THIEN_QUAN_POS = [7, 4, 5, 2, 3, 9, 11, 9, 10, 6];
const THIEN_PHUC_POS = [9, 8, 0, 11, 3, 2, 6, 5, 6, 5];

// Lưu Hà & Thiên Trù by Thiên Can
const LUU_HA_POS = [9, 10, 7, 8, 5, 6, 4, 3, 11, 2];
const THIEN_TRU_POS = [5, 6, 0, 5, 6, 8, 2, 6, 9, 10];

// Triệt Lộ Không Vong pair by Thiên Can (Giáp Kỷ -> Thân Dậu ...)
const TRIET_MAP: Record<number, [number, number]> = {
  0: [8, 9], 5: [8, 9],
  1: [6, 7], 6: [6, 7],
  2: [4, 5], 7: [4, 5],
  3: [2, 3], 8: [2, 3],
  4: [0, 1], 9: [0, 1],
};

// Nhị Hợp pairs (Tý-Sửu, Dần-Hợi, Mão-Tuất, Thìn-Dậu, Tỵ-Thân, Ngọ-Mùi)
const NHI_HOP_MAP = [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2];

// Chủ Mệnh & Chủ Thân by Địa Chi
const CHU_MENH_BY_MENH_CHI = [
  'Tham Lang', 'Cự Môn', 'Lộc Tồn', 'Văn Khúc', 'Liêm Trinh', 'Vũ Khúc',
  'Phá Quân', 'Vũ Khúc', 'Liêm Trinh', 'Văn Khúc', 'Lộc Tồn', 'Cự Môn',
];
const CHU_THAN_BY_YEAR_CHI = [
  'Linh Tinh', 'Thiên Tướng', 'Thiên Lương', 'Thiên Đồng', 'Văn Xương', 'Thiên Cơ',
  'Hỏa Tinh', 'Thiên Tướng', 'Thiên Lương', 'Thiên Đồng', 'Văn Xương', 'Thiên Cơ',
];

export function getPalaceRelations(palaceIdx: number): {
  self: number;
  opposite: number;
  triads: [number, number];
  adjacent: [number, number];
  nhiHop: number;
} {
  return {
    self: mod12(palaceIdx),
    opposite: mod12(palaceIdx + 6),
    triads: [mod12(palaceIdx + 4), mod12(palaceIdx + 8)],
    adjacent: [mod12(palaceIdx - 1), mod12(palaceIdx + 1)],
    nhiHop: NHI_HOP_MAP[mod12(palaceIdx)],
  };
}

function getDaoHoaPos(chi: number): number {
  const g = chi % 4; // 0=Thân Tý Thìn, 1=Tỵ Dậu Sửu, 2=Dần Ngọ Tuất, 3=Hợi Mão Mùi
  if (g === 0) return 9; // Dậu
  if (g === 1) return 6; // Ngọ
  if (g === 2) return 3; // Mão
  return 0; // Tý
}

function getThienMaPos(chi: number): number {
  const g = chi % 4;
  if (g === 0) return 2; // Dần
  if (g === 1) return 11; // Hợi
  if (g === 2) return 8; // Thân
  return 5; // Tỵ
}

function getHoaCaiPos(chi: number): number {
  const g = chi % 4;
  if (g === 0) return 4; // Thìn
  if (g === 1) return 1; // Sửu
  if (g === 2) return 10; // Tuất
  return 7; // Mùi
}

function getKiepSatPos(chi: number): number {
  const g = chi % 4;
  if (g === 0) return 5; // Tỵ
  if (g === 1) return 2; // Dần
  if (g === 2) return 11; // Hợi
  return 8; // Thân
}

function getCoThanQuaTu(chi: number): [number, number] {
  if ([11, 0, 1].includes(chi)) return [2, 10]; // Hợi Tý Sửu -> Dần, Tuất
  if ([2, 3, 4].includes(chi)) return [5, 1];   // Dần Mão Thìn -> Tỵ, Sửu
  if ([5, 6, 7].includes(chi)) return [8, 4];   // Tỵ Ngọ Mùi -> Thân, Thìn
  return [11, 7];                                // Thân Dậu Tuất -> Hợi, Mùi
}

function getPhaToaiPos(chi: number): number {
  const g = chi % 3;
  if (g === 0) return 5; // Tý Ngọ Mão Dậu -> Tỵ
  if (g === 1) return 1; // Sửu Mùi Thìn Tuất -> Sửu
  return 9;              // Dần Thân Tỵ Hợi -> Dậu
}

function getTrangSinhStart(cucNum: number): number {
  if (cucNum === 2 || cucNum === 5) return 8; // Thủy/Thổ -> Thân
  if (cucNum === 3) return 11;                // Mộc -> Hợi
  if (cucNum === 4) return 5;                 // Kim -> Tỵ
  return 2;                                   // Hỏa -> Dần
}

function getHoaLinhStart(yearChi: number): [number, number] {
  const g = yearChi % 4;
  if (g === 2) return [1, 3];  // Dần Ngọ Tuất -> Sửu, Mão
  if (g === 0) return [2, 10]; // Thân Tý Thìn -> Dần, Tuất
  if (g === 1) return [3, 10]; // Tỵ Dậu Sửu -> Mão, Tuất
  return [9, 10];              // Hợi Mão Mùi -> Dậu, Tuất
}

function getTieuHanStart(yearChi: number): number {
  const g = yearChi % 4;
  if (g === 2) return 4;  // Dần Ngọ Tuất -> Thìn
  if (g === 0) return 10; // Thân Tý Thìn -> Tuất
  if (g === 1) return 7;  // Tỵ Dậu Sửu -> Mùi
  return 1;               // Hợi Mão Mùi -> Sửu
}

function getTuViPos(lunarDay: number, cucNum: number): number {
  const q = Math.ceil(lunarDay / cucNum);
  const rem = q * cucNum - lunarDay;
  if (rem === 0) {
    return mod12(2 + q - 1);
  }
  if (rem % 2 === 1) {
    // Odd remainder: step backwards
    return mod12(2 + q - 1 - rem);
  }
  // Even remainder: step forwards
  return mod12(2 + q - 1 + rem);
}

function getStarBrightness(name: string, palaceIdx: number): StarBrightness | undefined {
  if (MAIN_STAR_BRIGHTNESS[name]) return MAIN_STAR_BRIGHTNESS[name][palaceIdx];
  if (SECONDARY_BRIGHTNESS[name]) return SECONDARY_BRIGHTNESS[name][palaceIdx];
  return undefined;
}

function buildStar(
  name: string,
  palaceIdx: number,
  kind: StarItem['kind'],
  layer: StarItem['layer'] = 'natal',
  isTuHoa?: StarItem['isTuHoa'],
): StarItem {
  const element: Element = STAR_ELEMENT[name] || 'Thổ';
  const brightness = getStarBrightness(name, palaceIdx);
  const polarity: '+' | '-' = CAN_POLARITY[palaceIdx % 10];
  return {
    name,
    element,
    kind,
    brightness,
    polarity,
    layer,
    isTuHoa,
  };
}

function formatMenhCucRelation(menhEl: Element, cucEl: Element): string {
  const rel = getElementRelation(menhEl, cucEl);
  if (rel === 'same') return 'Cục Mệnh bình hòa';
  if (rel === 'b_sinh_a') return 'Cục sinh Mệnh (đại cát)';
  if (rel === 'a_sinh_b') return 'Mệnh sinh Cục (hao sức nhưng đắc lực)';
  if (rel === 'b_khac_a') return 'Cục khắc Mệnh (nhiều thử thách)';
  return 'Mệnh khắc Cục (tự chủ vươn lên)';
}

export function buildTuViChart(input: BirthInput): TuViChart {
  const tz = input.tzOffset ?? 7;
  const lunar = computeLunarDate(input.day, input.month, input.year, input.hourSlot, tz);
  const viewYear = input.viewYear || 2027;
  const viewYearCan = mod10(viewYear + 6);
  const viewYearChi = mod12(viewYear + 8);
  const ageMu = viewYear - lunar.year + 1;

  const isYearYang = lunar.yearCan % 2 === 0;
  const isMale = input.gender === 'male';
  // Thuận hành: Dương Nam / Âm Nữ
  const isClockwise = (isYearYang && isMale) || (!isYearYang && !isMale);

  const genderLabel: TuViChart['genderLabel'] = isYearYang
    ? isMale
      ? 'Dương Nam'
      : 'Dương Nữ'
    : isMale
      ? 'Âm Nam'
      : 'Âm Nữ';

  const yearNapAm = getNapAm(lunar.yearCan, lunar.yearChi);

  // An Mệnh & Thân (Dần = 2)
  const menhPos = mod12(2 + (lunar.effectiveMonth - 1) - lunar.hourChi);
  const thanPos = mod12(2 + (lunar.effectiveMonth - 1) + lunar.hourChi);

  // Âm Dương thuận / nghịch lý: polarity of year Can vs polarity of Mệnh Chi
  const isMenhYang = menhPos % 2 === 0;
  const amDuongHarmony =
    isYearYang === isMenhYang ? 'Âm Dương thuận lý' : 'Âm Dương nghịch lý';

  // Ngũ Hổ Độn for each palace's Thiên Can
  const danCan = ((lunar.yearCan % 5) * 2 + 2) % 10;
  const palaceCans: number[] = Array.from({ length: 12 }, (_, idx) => {
    const offsetFromDan = mod12(idx - 2);
    return mod10(danCan + offsetFromDan);
  });

  // Cục from Nạp Âm of Mệnh palace (Can, Chi)
  const menhNapAm = getNapAm(palaceCans[menhPos], menhPos);
  const cucInfo = ELEMENT_TO_CUC[menhNapAm.element];
  const cucNum = cucInfo.num;

  const menhCucRelation = formatMenhCucRelation(yearNapAm.element, menhNapAm.element);

  // Initialize 12 empty palaces indexed 0=Tý .. 11=Hợi
  const palaces: Palace[] = Array.from({ length: 12 }, (_, idx) => {
    // Clockwise from Mệnh: Mệnh(0), Phụ(1), Phúc(2)...
    const roleIdx = mod12(idx - menhPos);
    const daiVanStep = isClockwise ? mod12(idx - menhPos) : mod12(menhPos - idx);
    const daiVanStart = cucNum + daiVanStep * 10;
    const daiVanEnd = daiVanStart + 9;
    return {
      index: idx,
      chi: DIA_CHI[idx],
      can: THIEN_CAN[palaceCans[idx]],
      canIndex: palaceCans[idx],
      element: CHI_ELEMENT[idx],
      polarity: CHI_POLARITY[idx],
      name: PALACE_NAMES[roleIdx],
      shortName: PALACE_SHORT[roleIdx],
      isMenh: idx === menhPos,
      isThan: idx === thanPos,
      mainStars: [],
      goodStars: [],
      badStars: [],
      otherStars: [],
      yearlyStars: [],
      daiVanTuHoaStars: [],
      trangSinh: '',
      daiVanStart,
      daiVanEnd,
      isCurrentDaiVan: false,
      isCurrentLuuNien: false,
      daiVanLabel: '',
      luuNienLabel: '',
      tieuHanChi: '',
      monthlyLimit: 1,
      hasTuan: false,
      hasTriet: false,
      isVoChinhDieu: false,
      borrowedMainStars: [],
    };
  });

  // Track star name -> palace index for Tứ Hóa
  const starLocations = new Map<string, number>();

  const addMain = (idx: number, name: string) => {
    const p = mod12(idx);
    palaces[p].mainStars.push(buildStar(name, p, 'main'));
    starLocations.set(name, p);
  };
  const addGood = (idx: number, name: string) => {
    const p = mod12(idx);
    palaces[p].goodStars.push(buildStar(name, p, 'good'));
    starLocations.set(name, p);
  };
  const addBad = (idx: number, name: string) => {
    const p = mod12(idx);
    palaces[p].badStars.push(buildStar(name, p, 'bad'));
    starLocations.set(name, p);
  };
  const addOther = (idx: number, name: string) => {
    const p = mod12(idx);
    palaces[p].otherStars.push(buildStar(name, p, 'neutral'));
    starLocations.set(name, p);
  };
  const addYearly = (idx: number, name: string, isTuHoa?: StarItem['isTuHoa']) => {
    const p = mod12(idx);
    palaces[p].yearlyStars.push(buildStar(name, p, isTuHoa ? 'transform' : 'yearly', 'yearly', isTuHoa));
  };

  // 1) 14 Chính Tinh
  const tuViPos = getTuViPos(lunar.day, cucNum);
  const thienPhuPos = mod12(4 - tuViPos);

  addMain(tuViPos, 'Tử Vi');
  addMain(tuViPos - 1, 'Thiên Cơ');
  addMain(tuViPos - 3, 'Thái Dương');
  addMain(tuViPos - 4, 'Vũ Khúc');
  addMain(tuViPos - 5, 'Thiên Đồng');
  addMain(tuViPos - 8, 'Liêm Trinh');

  addMain(thienPhuPos, 'Thiên Phủ');
  addMain(thienPhuPos + 1, 'Thái Âm');
  addMain(thienPhuPos + 2, 'Tham Lang');
  addMain(thienPhuPos + 3, 'Cự Môn');
  addMain(thienPhuPos + 4, 'Thiên Tướng');
  addMain(thienPhuPos + 5, 'Thiên Lương');
  addMain(thienPhuPos + 6, 'Thất Sát');
  addMain(thienPhuPos + 10, 'Phá Quân');

  // Mark Vô Chính Diệu and borrow opposite main stars
  for (const p of palaces) {
    if (p.mainStars.length === 0) {
      p.isVoChinhDieu = true;
      const opp = palaces[mod12(p.index + 6)];
      p.borrowedMainStars = opp.mainStars.map((s) => ({ ...s }));
    }
  }

  // 2) Lộc Tồn, Kình Dương, Đà La & Vòng Bác Sỹ
  const locTon = LOC_TON_POS[lunar.yearCan];
  addGood(locTon, 'Lộc Tồn');
  addBad(locTon + 1, 'Kình Dương');
  addBad(locTon - 1, 'Đà La');
  addGood(locTon + 8, 'Quốc Ấn');
  addOther(locTon - 7, 'Đường Phù');

  for (let i = 0; i < 12; i++) {
    const pos = isClockwise ? mod12(locTon + i) : mod12(locTon - i);
    const starName = BAC_SY_RING[i];
    if (['Bác Sỹ', 'Thanh Long', 'Tấu Thư', 'Hỷ Thần'].includes(starName)) {
      addGood(pos, starName);
    } else if (['Tiểu Hao', 'Đại Hao', 'Phục Binh', 'Quan Phủ', 'Bệnh Phù'].includes(starName)) {
      addBad(pos, starName);
    } else {
      addOther(pos, starName);
    }
  }

  // 3) Vòng Thái Tuế
  for (let i = 0; i < 12; i++) {
    const pos = mod12(lunar.yearChi + i);
    const name = THAI_TUE_RING[i];
    if (['Long Đức', 'Phúc Đức', 'Thiếu Dương', 'Thiếu Âm'].includes(name)) {
      addGood(pos, name);
    } else if (['Tang Môn', 'Bạch Hổ', 'Tuế Phá', 'Điếu Khách', 'Quan Phù', 'Tử Phù'].includes(name)) {
      addBad(pos, name);
    } else {
      addOther(pos, name);
    }
  }

  // 4) Can-year stars
  addGood(THIEN_KHOI_POS[lunar.yearCan], 'Thiên Khôi');
  addGood(THIEN_VIET_POS[lunar.yearCan], 'Thiên Việt');
  addGood(THIEN_QUAN_POS[lunar.yearCan], 'Thiên Quan');
  addGood(THIEN_PHUC_POS[lunar.yearCan], 'Thiên Phúc');
  addBad(LUU_HA_POS[lunar.yearCan], 'Lưu Hà');
  addGood(THIEN_TRU_POS[lunar.yearCan], 'Thiên Trù');

  // 5) Chi-year stars
  addBad(lunar.yearChi + 1, 'Thiên Không');
  addGood(getDaoHoaPos(lunar.yearChi), 'Đào Hoa');
  addGood(mod12(3 - lunar.yearChi), 'Hồng Loan');
  addGood(mod12(3 - lunar.yearChi + 6), 'Thiên Hỷ');
  addGood(getThienMaPos(lunar.yearChi), 'Thiên Mã');
  addOther(getHoaCaiPos(lunar.yearChi), 'Hoa Cái');
  addBad(getKiepSatPos(lunar.yearChi), 'Kiếp Sát');
  const [coThan, quaTu] = getCoThanQuaTu(lunar.yearChi);
  addBad(coThan, 'Cô Thần');
  addBad(quaTu, 'Quả Tú');
  addBad(getPhaToaiPos(lunar.yearChi), 'Phá Toái');
  addBad(mod12(6 - lunar.yearChi), 'Thiên Khốc');
  addBad(mod12(6 + lunar.yearChi), 'Thiên Hư');
  addGood(mod12(4 + lunar.yearChi), 'Long Trì');
  addGood(mod12(10 - lunar.yearChi), 'Phượng Các');
  addGood(mod12(10 - lunar.yearChi), 'Giải Thần');
  addGood(mod12(9 + lunar.yearChi), 'Thiên Đức');
  addGood(mod12(5 + lunar.yearChi), 'Nguyệt Đức');
  addOther(mod12(lunar.yearChi - (lunar.effectiveMonth - 1) + lunar.hourChi), 'Đẩu Quân');

  // 6) Month-based stars
  const taPhu = mod12(4 + (lunar.effectiveMonth - 1));
  const huuBat = mod12(10 - (lunar.effectiveMonth - 1));
  addGood(taPhu, 'Tả Phụ');
  addGood(huuBat, 'Hữu Bật');
  addBad(mod12(9 + (lunar.effectiveMonth - 1)), 'Thiên Hình');
  addBad(mod12(1 + (lunar.effectiveMonth - 1)), 'Thiên Diêu');
  addGood(mod12(1 + (lunar.effectiveMonth - 1)), 'Thiên Y');
  addGood(mod12(8 + (lunar.effectiveMonth - 1)), 'Thiên Giải');
  addGood(mod12(7 + (lunar.effectiveMonth - 1)), 'Địa Giải');
  addBad(mod12(2 - (lunar.effectiveMonth - 1) * 2), 'Âm Sát');

  // 7) Day-based stars
  addGood(mod12(taPhu + (lunar.day - 1)), 'Tam Thai');
  addGood(mod12(huuBat - (lunar.day - 1)), 'Bát Tọa');

  // 8) Hour-based stars
  const vanXuong = mod12(10 - lunar.hourChi);
  const vanKhuc = mod12(4 + lunar.hourChi);
  addGood(vanXuong, 'Văn Xương');
  addGood(vanKhuc, 'Văn Khúc');
  addGood(mod12(vanXuong + (lunar.day - 1) - 1), 'Ân Quang');
  addGood(mod12(vanKhuc - (lunar.day - 1) + 1), 'Thiên Quý');
  addBad(mod12(11 - lunar.hourChi), 'Địa Không');
  addBad(mod12(11 + lunar.hourChi), 'Địa Kiếp');
  addGood(mod12(6 + lunar.hourChi), 'Thai Phụ');
  addGood(mod12(2 + lunar.hourChi), 'Phong Cáo');

  const [hoaStart, linhStart] = getHoaLinhStart(lunar.yearChi);
  const hoaPos = isClockwise ? mod12(hoaStart + lunar.hourChi) : mod12(hoaStart - lunar.hourChi);
  const linhPos = isClockwise ? mod12(linhStart - lunar.hourChi) : mod12(linhStart + lunar.hourChi);
  addBad(hoaPos, 'Hỏa Tinh');
  addBad(linhPos, 'Linh Tinh');

  // 9) Fixed special stars
  addOther(4, 'Thiên La');
  addOther(10, 'Địa Võng');
  addOther(mod12(menhPos + 5), 'Thiên Thương');
  addOther(mod12(menhPos + 7), 'Thiên Sứ');
  addGood(mod12(menhPos + lunar.yearChi), 'Thiên Tài');
  addGood(mod12(thanPos + lunar.yearChi), 'Thiên Thọ');

  // 10) Vòng Trường Sinh
  const tsStart = getTrangSinhStart(cucNum);
  for (let i = 0; i < 12; i++) {
    const pos = isClockwise ? mod12(tsStart + i) : mod12(tsStart - i);
    palaces[pos].trangSinh = TRANG_SINH_NAMES[i];
  }

  // 11) Tuần & Triệt
  const tuanStart = mod12(10 + lunar.yearChi - lunar.yearCan);
  const tuanIndices: [number, number] = [mod12(tuanStart), mod12(tuanStart + 1)];
  palaces[tuanIndices[0]].hasTuan = true;
  palaces[tuanIndices[1]].hasTuan = true;

  const trietIndices = TRIET_MAP[lunar.yearCan];
  palaces[trietIndices[0]].hasTriet = true;
  palaces[trietIndices[1]].hasTriet = true;

  // 12) Natal Tứ Hóa
  const tuHoaLabels: ('Lộc' | 'Quyền' | 'Khoa' | 'Kỵ')[] = ['Lộc', 'Quyền', 'Khoa', 'Kỵ'];
  const natalTuHoaNames = TU_HOA_TABLE[lunar.yearCan];
  const natalPhiTinh: PhiTinhFlow[] = [];
  natalTuHoaNames.forEach((starName, i) => {
    const pIdx = starLocations.get(starName);
    if (pIdx !== undefined) {
      const thType = tuHoaLabels[i];
      const item = buildStar(`Hóa ${thType}`, pIdx, 'transform', 'natal', thType);
      if (thType === 'Kỵ') {
        palaces[pIdx].badStars.push(item);
      } else {
        palaces[pIdx].goodStars.push(item);
      }
      natalPhiTinh.push({ type: thType, starName, fromPalace: menhPos, toPalace: pIdx });
    }
  });

  // 13) Current Đại Vận & Lưu Niên (for viewYear)
  let currentDaiVanPalace = menhPos;
  for (const p of palaces) {
    if (ageMu >= p.daiVanStart && ageMu <= p.daiVanEnd) {
      currentDaiVanPalace = p.index;
      break;
    }
  }
  if (ageMu < cucNum) {
    currentDaiVanPalace = menhPos;
  }

  // Tiểu Hạn position (Ngũ Hành / Địa Chi year formula)
  const thStart = getTieuHanStart(lunar.yearChi);
  const yearsSinceBirth = Math.max(0, ageMu - 1);
  const tieuHanPos = isMale
    ? mod12(thStart + yearsSinceBirth)
    : mod12(thStart - yearsSinceBirth);

  // Lưu Niên Thái Tuế sits at viewYearChi
  const currentLuuNienPalace = viewYearChi;

  for (const p of palaces) {
    p.isCurrentDaiVan = p.index === currentDaiVanPalace;
    p.isCurrentLuuNien = p.index === currentLuuNienPalace;
    p.daiVanLabel = `ĐV. ${PALACE_SHORT[mod12(p.index - currentDaiVanPalace)]}`;
    p.luuNienLabel = `LN. ${PALACE_SHORT[mod12(p.index - currentLuuNienPalace)]}`;
    const thAgeOffset = isMale ? mod12(p.index - thStart) : mod12(thStart - p.index);
    p.tieuHanChi = DIA_CHI[mod12(lunar.yearChi + thAgeOffset)];
    // Nguyệt hạn: Tháng 1 starts from tieuHanPos - (effectiveMonth - 1) + hourChi
    const thang1Pos = mod12(viewYearChi - (lunar.effectiveMonth - 1) + lunar.hourChi);
    p.monthlyLimit = mod12(p.index - thang1Pos) + 1;
  }

  // 14) Đại Vận Phi Tinh Tứ Hóa (from Can of current Đại Vận palace)
  const dvCan = palaces[currentDaiVanPalace].canIndex;
  const daiVanPhiTinh: PhiTinhFlow[] = [];
  TU_HOA_TABLE[dvCan].forEach((starName, i) => {
    const targetIdx = starLocations.get(starName);
    if (targetIdx !== undefined) {
      const thType = tuHoaLabels[i];
      palaces[targetIdx].daiVanTuHoaStars.push(
        buildStar(`ĐV. Hóa ${thType}`, targetIdx, 'transform', 'daivan', thType),
      );
      daiVanPhiTinh.push({
        type: thType,
        starName,
        fromPalace: currentDaiVanPalace,
        toPalace: targetIdx,
      });
    }
  });

  // 15) Lưu Niên Stars & Lưu Niên Phi Tinh Tứ Hóa
  const lnLoc = LOC_TON_POS[viewYearCan];
  addYearly(viewYearChi, 'L. Thái Tuế');
  addYearly(lnLoc, 'L. Lộc Tồn');
  addYearly(lnLoc + 1, 'L. Kình Dương');
  addYearly(lnLoc - 1, 'L. Đà La');
  addYearly(viewYearChi + 2, 'L. Tang Môn');
  addYearly(viewYearChi + 8, 'L. Bạch Hổ');
  addYearly(mod12(6 - viewYearChi), 'L. Thiên Khốc');
  addYearly(mod12(6 + viewYearChi), 'L. Thiên Hư');
  addYearly(getThienMaPos(viewYearChi), 'L. Thiên Mã');
  addYearly(THIEN_KHOI_POS[viewYearCan], 'L. Thiên Khôi');
  addYearly(THIEN_VIET_POS[viewYearCan], 'L. Thiên Việt');
  addYearly(getDaoHoaPos(viewYearChi), 'L. Đào Hoa');
  addYearly(mod12(3 - viewYearChi), 'L. Hồng Loan');

  const luuNienPhiTinh: PhiTinhFlow[] = [];
  TU_HOA_TABLE[viewYearCan].forEach((starName, i) => {
    const targetIdx = starLocations.get(starName);
    if (targetIdx !== undefined) {
      const thType = tuHoaLabels[i];
      addYearly(targetIdx, `L. Hóa ${thType}`, thType);
      luuNienPhiTinh.push({
        type: thType,
        starName,
        fromPalace: currentLuuNienPalace,
        toPalace: targetIdx,
      });
    }
  });

  // Suppress unused variable warnings cleanly
  void tieuHanPos;
  void CAN_ELEMENT;

  const slotInfo = HOUR_SLOTS[Math.max(0, Math.min(12, input.hourSlot))];

  return {
    input,
    lunar,
    viewYear,
    viewYearCan,
    viewYearChi,
    viewYearCanChi: getCanChiName(viewYearCan, viewYearChi),
    ageMu,
    genderLabel,
    yearCanChi: getCanChiName(lunar.yearCan, lunar.yearChi),
    monthCanChi: getCanChiName(lunar.monthCan, lunar.monthChi),
    dayCanChi: getCanChiName(lunar.dayCan, lunar.dayChi),
    hourCanChi: getCanChiName(lunar.hourCan, lunar.hourChi),
    hourLabel: `${slotInfo.label} (${slotInfo.range})`,
    napAm: yearNapAm.name,
    napAmElement: yearNapAm.element,
    cucNum,
    cucName: cucInfo.name,
    cucElement: menhNapAm.element,
    menhCucRelation,
    amDuongHarmony,
    menhPos,
    thanPos,
    thanPalaceName: palaces[thanPos].name,
    currentDaiVanPalace,
    currentLuuNienPalace,
    tuanIndices,
    trietIndices,
    chuMenh: CHU_MENH_BY_MENH_CHI[menhPos],
    chuThan: CHU_THAN_BY_YEAR_CHI[lunar.yearChi],
    palaces,
    daiVanPhiTinh,
    luuNienPhiTinh,
    natalPhiTinh,
  };
}
