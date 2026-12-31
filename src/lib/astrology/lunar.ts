/**
 * Astronomical Vietnamese Lunar Calendar & Solar Terms (based on Ho Ngoc Duc's algorithm).
 * Accurate for 1900 - 2100 with configurable timezone offset (UTC+7 VN, UTC+8 South VN 1960-1975).
 */
import { HOUR_SLOTS, mod10, mod12 } from './constants';
import type { LunarDate } from './types';

const PI = Math.PI;

export function jdFromDate(dd: number, mm: number, yy: number): number {
  const a = Math.floor((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd =
    dd +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;
  if (jd < 2299161) {
    jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
  }
  return jd;
}

export function jdToDate(jd: number): [number, number, number] {
  let a: number;
  let b: number;
  let c: number;
  if (jd > 2299160) {
    a = jd + 32044;
    b = Math.floor((4 * a + 3) / 146097);
    c = a - Math.floor((b * 146097) / 4);
  } else {
    b = 0;
    c = jd + 32082;
  }
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = b * 100 + d - 4800 + Math.floor(m / 10);
  return [day, month, year];
}

function getNewMoonDay(k: number, timeZone: number): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = PI / 180;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
  C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
  C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
  C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 = C1 + 0.001 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  let deltat: number;
  if (T < -11) {
    deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
  } else {
    deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
  }
  const JdNew = Jd1 + C1 - deltat;
  return Math.floor(JdNew + 0.5 + timeZone / 24);
}

/** Sun ecliptic longitude in degrees [0..360) for a given Julian Day (UT). */
export function getSunLongitudeDegrees(jdn: number): number {
  const T = (jdn - 2451545.0) / 36525;
  const T2 = T * T;
  const dr = PI / 180;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M);
  let L = L0 + DL;
  L = L - 360 * Math.floor(L / 360);
  if (L < 0) L += 360;
  return L;
}

function getSunLongitudeSector(dayNumber: number, timeZone: number): number {
  const deg = getSunLongitudeDegrees(dayNumber - 0.5 - timeZone / 24);
  return Math.floor(deg / 30);
}

function getLunarMonth11(yy: number, timeZone: number): number {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = Math.floor(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  const sunLong = getSunLongitudeSector(nm, timeZone);
  if (sunLong >= 9) {
    nm = getNewMoonDay(k - 1, timeZone);
  }
  return nm;
}

function getLeapMonthOffset(a11: number, timeZone: number): number {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitudeSector(getNewMoonDay(k + i, timeZone), timeZone);
  do {
    last = arc;
    i++;
    arc = getSunLongitudeSector(getNewMoonDay(k + i, timeZone), timeZone);
  } while (arc !== last && i < 14);
  return i - 1;
}

export function convertSolar2Lunar(
  dd: number,
  mm: number,
  yy: number,
  timeZone = 7,
): { day: number; month: number; year: number; leap: boolean; jd: number } {
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, timeZone);
  if (monthStart > dayNumber) {
    monthStart = getNewMoonDay(k, timeZone);
  }
  let a11 = getLunarMonth11(yy, timeZone);
  let b11 = a11;
  let lunarYear: number;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, timeZone);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, timeZone);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = Math.floor((monthStart - a11) / 29);
  let lunarLeap = false;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) {
        lunarLeap = true;
      }
    }
  }
  if (lunarMonth > 12) {
    lunarMonth = lunarMonth - 12;
  }
  if (lunarMonth >= 11 && diff < 4) {
    lunarYear -= 1;
  }
  return { day: lunarDay, month: lunarMonth, year: lunarYear, leap: lunarLeap, jd: dayNumber };
}

export function computeLunarDate(
  dd: number,
  mm: number,
  yy: number,
  hourSlot: number,
  tzOffset = 7,
): LunarDate {
  const slot = HOUR_SLOTS[Math.max(0, Math.min(12, hourSlot))];
  let effSolarDay = dd;
  let effSolarMonth = mm;
  let effSolarYear = yy;
  let shiftedNextDay = false;

  // Giờ Tý muộn (23h-24h): Tử Vi truyền thống tính sang ngày hôm sau
  if (slot.nextDay) {
    const nextJd = jdFromDate(dd, mm, yy) + 1;
    [effSolarDay, effSolarMonth, effSolarYear] = jdToDate(nextJd);
    shiftedNextDay = true;
  }

  const lunar = convertSolar2Lunar(effSolarDay, effSolarMonth, effSolarYear, tzOffset);
  // Quy tắc tháng nhuận chuẩn: ngày 1–15 tính tháng trước, từ ngày 16 tính tháng sau
  let effectiveMonth = lunar.month;
  if (lunar.leap && lunar.day > 15) {
    effectiveMonth = (lunar.month % 12) + 1;
  }

  const yearCan = mod10(lunar.year + 6);
  const yearChi = mod12(lunar.year + 8);
  const monthChi = mod12(effectiveMonth + 1); // Tháng 1 = Dần (2)
  const monthCan = mod10(((yearCan % 5) * 2 + 2) + (effectiveMonth - 1));

  // Day Can Chi from Julian Day Number
  const dayCan = mod10(lunar.jd + 9);
  const dayChi = mod12(lunar.jd + 1);

  // Hour Can Chi (Ngũ Thử Độn)
  const hourChi = slot.chiIndex;
  const hourCan = mod10((dayCan % 5) * 2 + hourChi);

  return {
    day: lunar.day,
    month: lunar.month,
    year: lunar.year,
    leap: lunar.leap,
    effectiveMonth,
    yearCan,
    yearChi,
    monthCan,
    monthChi,
    dayCan,
    dayChi,
    hourCan,
    hourChi,
    jd: lunar.jd,
    shiftedNextDay,
  };
}

/** Determine the exact BaZi year and month pillar indices using Solar Longitude (Tiết Khí). */
export function getBaZiSolarYearMonth(
  dd: number,
  mm: number,
  yy: number,
  hourMid: number,
  tzOffset = 7,
): { yearCan: number; yearChi: number; monthCan: number; monthChi: number } {
  const jd = jdFromDate(dd, mm, yy);
  const jdUt = jd - 0.5 + (hourMid - tzOffset) / 24;
  const lon = getSunLongitudeDegrees(jdUt);

  // Lập Xuân = 315°. If before Feb 10 and sun lon < 315°, it still belongs to previous BaZi year.
  let baziYear = yy;
  if ((mm === 1) || (mm === 2 && lon < 315 && lon >= 270)) {
    baziYear = yy - 1;
  }

  // Month index starting from Dần (Lập Xuân 315° -> 345° = 0, Kinh Trập 345° -> 15° = 1, ...)
  const offsetFromLapXuan = (lon - 315 + 360) % 360;
  const monthIdxFromDan = Math.floor(offsetFromLapXuan / 30); // 0..11
  const yearCan = mod10(baziYear + 6);
  const yearChi = mod12(baziYear + 8);
  const monthChi = mod12(2 + monthIdxFromDan);
  const monthCan = mod10((yearCan % 5) * 2 + 2 + monthIdxFromDan);

  return { yearCan, yearChi, monthCan, monthChi };
}
