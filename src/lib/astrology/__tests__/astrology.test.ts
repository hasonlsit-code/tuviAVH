import { describe, expect, it } from 'vitest';
import { buildBaZiChart, scoreBaZiYearHarmony } from '../bazi-engine';
import { decodeBirthToken, encodeBirthToken } from '../encode';
import { detectFormations } from '../formations';
import { evaluateKhaoThoi } from '../khaothoi';
import { computeLunarDate, convertSolar2Lunar } from '../lunar';
import { computeChartScores } from '../scoring';
import { buildTuViChart } from '../tuvi-engine';
import type { BirthInput } from '../types';

describe('Vietnamese Lunar Calendar', () => {
  it('converts 13/01/2004 solar to 22/12/2003 lunar accurately', () => {
    const lunar = convertSolar2Lunar(13, 1, 2004, 7);
    expect(lunar.day).toBe(22);
    expect(lunar.month).toBe(12);
    expect(lunar.year).toBe(2003);
    expect(lunar.leap).toBe(false);
  });

  it('converts Tết Giáp Thân 22/01/2004 to 01/01/2004 lunar', () => {
    const lunar = convertSolar2Lunar(22, 1, 2004, 7);
    expect(lunar.day).toBe(1);
    expect(lunar.month).toBe(1);
    expect(lunar.year).toBe(2004);
  });

  it('advances Giờ Tý muộn (slot 12, 23h-24h) to the next lunar day', () => {
    const early = computeLunarDate(13, 1, 2004, 0, 7); // 0h-1h
    const late = computeLunarDate(13, 1, 2004, 12, 7); // 23h-24h
    expect(early.day).toBe(22);
    expect(late.day).toBe(23);
    expect(late.shiftedNextDay).toBe(true);
  });
});

describe('Tử Vi Engine Parity — Reference Chart (Hà Thái Sơn)', () => {
  const refInput: BirthInput = {
    name: 'Hà Thái Sơn',
    gender: 'male',
    day: 13,
    month: 1,
    year: 2004,
    hourSlot: 4, // Giờ Thìn (7h-9h)
    viewYear: 2026,
    tzOffset: 7,
  };
  const chart = buildTuViChart(refInput);

  it('matches Thiên Bàn metadata 100%', () => {
    expect(chart.yearCanChi).toBe('Quý Mùi');
    expect(chart.genderLabel).toBe('Âm Nam');
    expect(chart.napAm).toBe('Dương Liễu Mộc');
    expect(chart.cucName).toBe('Mộc Tam Cục');
    expect(chart.menhCucRelation).toBe('Cục Mệnh bình hòa');
    expect(chart.amDuongHarmony).toBe('Âm Dương thuận lý');
    expect(chart.palaces[chart.menhPos].chi).toBe('Dậu');
    expect(chart.thanPalaceName).toBe('TÀI BẠCH');
    expect(chart.palaces[chart.thanPos].chi).toBe('Tỵ');
  });

  it('matches exact Chính tinh, brightness, Trường Sinh, Tuần, and Đại vận labels', () => {
    const dau = chart.palaces[9]; // Dậu (Mệnh)
    const mui = chart.palaces[7]; // Mùi (Phu Thê)
    const hoi = chart.palaces[11]; // Hợi (Phúc Đức)
    const than = chart.palaces[8]; // Thân (Huynh Đệ)

    expect(dau.mainStars.map((s) => `${s.name} (${s.brightness})`)).toContain('Thiên Tướng (H)');
    expect(mui.mainStars.map((s) => `${s.name} (${s.brightness})`)).toContain('Vũ Khúc (M)');
    expect(hoi.mainStars.map((s) => `${s.name} (${s.brightness})`)).toContain('Tử Vi (B)');
    expect(than.mainStars.map((s) => `${s.name} (${s.brightness})`)).toContain('Cự Môn (Đ)');
    expect(than.mainStars.some((s) => s.name === 'Thái Dương')).toBe(true);
    expect(dau.trangSinh).toBe('Quan Đới');
    expect(dau.hasTuan).toBe(true);
    expect(than.hasTuan).toBe(true);
    expect(dau.daiVanLabel).toBe('ĐV. Phúc');
  });

  it('places all 14 main stars and 3-layer Tứ Hóa cleanly', () => {
    const allMains = chart.palaces.flatMap((p) => p.mainStars);
    expect(allMains.length).toBe(14);
    expect(chart.natalPhiTinh.length).toBe(4);
    expect(chart.daiVanPhiTinh.length).toBe(4);
    expect(chart.luuNienPhiTinh.length).toBe(4);
  });
});

describe('BaZi, Formations, Scoring, Khảo Thời & Token Encoding', () => {
  it('respects Lập Xuân boundary for BaZi year pillar', () => {
    const before = buildBaZiChart({
      name: 'A', gender: 'male', day: 1, month: 2, year: 2024, hourSlot: 6, viewYear: 2027,
    });
    const after = buildBaZiChart({
      name: 'B', gender: 'male', day: 6, month: 2, year: 2024, hourSlot: 6, viewYear: 2027,
    });
    expect(before.pillars[0].can + ' ' + before.pillars[0].chi).toBe('Quý Mão');
    expect(after.pillars[0].can + ' ' + after.pillars[0].chi).toBe('Giáp Thìn');
    expect(before.dungThan.length).toBeGreaterThan(0);
    expect(scoreBaZiYearHarmony(after, 2027)).toBeGreaterThanOrEqual(20);
  });

  it('computes formations, 12-palace scores and 10-year curve deterministically', () => {
    const input: BirthInput = {
      name: 'An',
      gender: 'female',
      day: 15,
      month: 6,
      year: 1998,
      hourSlot: 6,
      viewYear: 2027,
    };
    const chart = buildTuViChart(input);
    const bazi = buildBaZiChart(input);
    const formations = detectFormations(chart);
    const scores = computeChartScores(chart, bazi);

    expect(Array.isArray(formations)).toBe(true);
    expect(scores.palaces.length).toBe(12);
    expect(scores.topThree.length).toBe(3);
    expect(scores.yearCurve.length).toBe(10);
    expect(scores.yearCurve[0].year).toBe(2025);
    expect(scores.yearCurve[9].year).toBe(2034);
    expect(scores.lifeStages.length).toBe(3);
    scores.lifeStages.forEach((st) => {
      expect(st.score).toBeGreaterThanOrEqual(20);
      expect(st.score).toBeLessThanOrEqual(96);
    });
    scores.yearCurve.forEach((p) => {
      expect(p.score).toBeGreaterThanOrEqual(20);
      expect(p.score).toBeLessThanOrEqual(96);
    });
  });

  it('ranks Khảo Thời candidates and round-trips URL tokens cleanly', () => {
    const ranked = evaluateKhaoThoi(
      { day: 13, month: 1, year: 2004, gender: 'male', viewYear: 2027 },
      [3, 4, 5],
      { temperament: 'command', focus: 'TÀI BẠCH', childhood: 'self_made' },
    );
    expect(ranked.length).toBe(3);
    expect(ranked[0].matchScore).toBeGreaterThanOrEqual(ranked[1].matchScore);

    const orig: BirthInput = {
      name: 'Nguyễn Minh An',
      gender: 'female',
      day: 18,
      month: 9,
      year: 1996,
      hourSlot: 12,
      viewYear: 2028,
      tzOffset: 8,
      calibration: { relationship: 'dating', work: 'business', concern: 'wealth' },
    };
    const token = encodeBirthToken(orig);
    const decoded = decodeBirthToken(token);
    expect(decoded).toEqual(orig);
  });
});
