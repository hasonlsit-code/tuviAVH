import { describe, expect, it } from 'vitest';
import { PALACE_TITLE_CASE } from '../lib/astrology/constants';
import { buildFullReport } from '../lib/interpretation/rule-engine';
import { SAMPLE_INPUT } from '../lib/astrology/encode';
import { monthlyReadings, topicReadings } from './storyData';

describe('Story calendar and topic readings', () => {
  it.each([2025,2027,2034])('matches all twelve lunar months to the palaces of %i', viewYear => {
    const report = buildFullReport({ ...SAMPLE_INPUT, viewYear });
    const months = monthlyReadings(report);
    expect(months.map(item => item.month)).toEqual(Array.from({length:12},(_,i) => i+1));
    expect(new Set(months.map(item => item.palace)).size).toBe(12);
    for (const month of months) {
      const p = report.chart.palaces.find(p => p.monthlyLimit === month.month)!;
      expect(month.palace.toLocaleUpperCase('vi')).toBe(p.name);
      expect(month.score).toBe(report.scores.palaces[p.index].score);
      expect(month.note.length).toBeGreaterThan(20);
      if (report.chart.luuNienPhiTinh.some(f => f.type === 'Kỵ' && f.toPalace === p.index))
        expect(month.tone).toBe('Lưu ý');
    }
    const topics = topicReadings(report);
    expect(topics.map(t => t.art)).toEqual(['career','wealth','love']);
    [4,8,10].forEach((role,i) => {
      const name = PALACE_TITLE_CASE[role];
      expect(topics[i].anchor).toContain(name + ' · Tháng ' + months.find(m => m.palace === name)!.month + ' âm lịch');
      expect(topics[i].label).toContain(String(viewYear));
    });
  });
  it('updates the calendar when the reader changes years', () => {
    const calendar = (viewYear: number) => monthlyReadings(buildFullReport({...SAMPLE_INPUT, viewYear}));
    expect(calendar(2026).map(m => m.palace)).not.toEqual(calendar(2027).map(m => m.palace));
  });
  it('personalizes work and love while retaining the same chart', () => {
    const a = topicReadings(buildFullReport({...SAMPLE_INPUT,
      calibration: {work:'studying',relationship:'single',concern:'career'}}));
    const b = topicReadings(buildFullReport({...SAMPLE_INPUT,
      calibration: {work:'business',relationship:'married',concern:'love'}}));
    expect(a[0].detail).not.toBe(b[0].detail);
    expect(a[2].detail).not.toBe(b[2].detail);
    expect(a.map(t => t.anchor)).toEqual(b.map(t => t.anchor));
  });
});
