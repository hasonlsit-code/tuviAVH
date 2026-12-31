/**
 * Khảo Thời (Birth-Hour Verification) Engine.
 * Compares candidate birth hours within a selected time range using observable
 * personality, sibling/family, and career/life-focus traits derived from each chart.
 */
import { buildBaZiChart } from './bazi-engine';
import { HOUR_SLOTS } from './constants';
import { computeChartScores } from './scoring';
import { buildTuViChart } from './tuvi-engine';
import type { Gender } from './types';

export interface KhaoThoiWindow {
  id: string;
  label: string;
  range: string;
  slots: number[];
}

export const KHAO_THOI_WINDOWS: KhaoThoiWindow[] = [
  { id: 'morning', label: 'Buổi sáng', range: '5h - 11h', slots: [3, 4, 5] },
  { id: 'afternoon', label: 'Buổi trưa / chiều', range: '11h - 17h', slots: [6, 7, 8] },
  { id: 'evening', label: 'Buổi tối', range: '17h - 23h', slots: [9, 10, 11] },
  { id: 'night', label: 'Đêm khuya / rạng sáng', range: '23h - 5h', slots: [12, 0, 1, 2] },
];

export interface KhaoThoiOption {
  id: string;
  label: string;
  traits: string[];
}

export interface KhaoThoiQuestion {
  id: string;
  prompt: string;
  options: KhaoThoiOption[];
}

export interface KhaoThoiCandidate {
  hourSlot: number;
  label: string;
  range: string;
  menhChi: string;
  menhMain: string;
  thanPalace: string;
  matchScore: number;
  summary: string;
}

const STAR_TEMPERAMENT: Record<string, { style: string; optionKey: 'command' | 'adapt' | 'reason' | 'drive' }> = {
  'Tử Vi': { style: 'có chính kiến, giữ phong thái chững chạc, thích tự chủ định hướng', optionKey: 'command' },
  'Thiên Phủ': { style: 'điềm tĩnh, trọng an toàn, giỏi giữ gìn và tích lũy nguồn lực', optionKey: 'command' },
  'Vũ Khúc': { style: 'thực tế, quyết đoán, ưu tiên kết quả rõ ràng và năng lực tài chính', optionKey: 'drive' },
  'Thiên Tướng': { style: 'trọng nghĩa khí, tinh tế ngoại giao, hay quan tâm đến sự công bằng', optionKey: 'command' },
  'Thất Sát': { style: 'mạnh mẽ, ưa thử thách, hành động nhanh và không ngại đi đầu', optionKey: 'drive' },
  'Phá Quân': { style: 'phá cách, thích đổi mới, hay tự tay làm lại từ đầu để tốt hơn', optionKey: 'drive' },
  'Tham Lang': { style: 'linh hoạt, giao tiếp cuốn hút, nhiều khát vọng và đa tài', optionKey: 'adapt' },
  'Thiên Cơ': { style: 'nhạy bén tư duy, suy nghĩ nhiều phương án, giỏi hoạch định và ứng biến', optionKey: 'reason' },
  'Thái Âm': { style: 'sống nội tâm, giàu cảm xúc, chu đáo và có khiếu thẩm mỹ', optionKey: 'adapt' },
  'Thái Dương': { style: 'nhiệt thành, thích sẻ chia và dẫn dắt, dễ được người khác chú ý', optionKey: 'command' },
  'Thiên Đồng': { style: 'hòa đồng, chuộng sự thoải mái, tâm hồn trẻ trung và dễ đồng cảm', optionKey: 'adapt' },
  'Thiên Lương': { style: 'trọng nguyên tắc, hay che chở người xung quanh, thích chiều sâu tinh thần', optionKey: 'reason' },
  'Cự Môn': { style: 'sâu sắc, phân tích kỹ vấn đề, thẳng thắn và giỏi phản biện', optionKey: 'reason' },
  'Liêm Trinh': { style: 'kỷ luật, rõ ràng yêu ghét, trọng danh dự và có tiêu chuẩn cao', optionKey: 'drive' },
};

export function buildKhaoThoiQuestions(): KhaoThoiQuestion[] {
  return [
    {
      id: 'temperament',
      prompt: 'Khi đứng trước một quyết định lớn, phản xạ tự nhiên nhất của bạn là gì?',
      options: [
        { id: 'command', label: 'Quan sát tổng thể, giữ vững nguyên tắc và chọn hướng bền vững nhất', traits: ['Tử Vi', 'Thiên Phủ', 'Thiên Tướng', 'Thái Dương'] },
        { id: 'drive', label: 'Quyết nhanh, hành động dứt khoát, sẵn sàng thay đổi để bứt phá', traits: ['Thất Sát', 'Phá Quân', 'Vũ Khúc', 'Liêm Trinh'] },
        { id: 'reason', label: 'Phân tích kỹ dữ liệu, cân nhắc mọi rủi ro rồi mới chốt phương án', traits: ['Thiên Cơ', 'Cự Môn', 'Thiên Lương'] },
        { id: 'adapt', label: 'Lắng nghe cảm nhận, linh hoạt xoay chuyển tùy hoàn cảnh và con người', traits: ['Thái Âm', 'Thiên Đồng', 'Tham Lang'] },
      ],
    },
    {
      id: 'focus',
      prompt: 'Hiện tại hoặc từ sau tuổi 25, tâm trí bạn dồn nhiều nhất vào lĩnh vực nào?',
      options: [
        { id: 'TÀI BẠCH', label: 'Tiền bạc, tích lũy tài sản và năng lực tự chủ tài chính', traits: ['TÀI BẠCH'] },
        { id: 'QUAN LỘC', label: 'Sự nghiệp, vị thế nghề nghiệp, học vấn và thành tựu công việc', traits: ['QUAN LỘC'] },
        { id: 'THIÊN DI', label: 'Bước ra ngoài, đi xa lập nghiệp, mở rộng môi trường và trải nghiệm', traits: ['THIÊN DI'] },
        { id: 'PHU THÊ', label: 'Tình cảm, người bạn đời, mái ấm hoặc sự cân bằng đời sống riêng', traits: ['PHU THÊ', 'PHÚC ĐỨC', 'MỆNH'] },
      ],
    },
    {
      id: 'childhood',
      prompt: 'Nhìn lại thời đi học và gia đình gốc, điều nào giống bạn hơn?',
      options: [
        { id: 'self_made', label: 'Thường phải tự lo, tự quyết từ sớm hoặc có giai đoạn chuyển hướng bất ngờ', traits: ['tuan_triet'] },
        { id: 'supported', label: 'Được gia đình, thầy cô hoặc người xung quanh định hướng tương đối thuận lợi', traits: ['good_parent'] },
        { id: 'independent_mind', label: 'Cá tính riêng rõ nét, ít chịu đi theo khuôn mẫu người khác áp đặt', traits: ['sat_pha_lang'] },
        { id: 'sensitive', label: 'Suy nghĩ sâu sắc, dễ trăn trở trước áp lực vô hình dù bề ngoài ổn', traits: ['vcd_or_am'] },
      ],
    },
  ];
}

export function evaluateKhaoThoi(
  input: { day: number; month: number; year: number; gender: Gender; tzOffset?: number; viewYear?: number },
  windowSlots: number[],
  answers: Record<string, string>,
): KhaoThoiCandidate[] {
  const candidates: KhaoThoiCandidate[] = windowSlots.map((slot) => {
    const chart = buildTuViChart({
      name: 'Khảo thời',
      gender: input.gender,
      day: input.day,
      month: input.month,
      year: input.year,
      hourSlot: slot,
      viewYear: input.viewYear ?? 2027,
      tzOffset: input.tzOffset ?? 7,
    });
    const bazi = buildBaZiChart(chart.input);
    const scores = computeChartScores(chart, bazi);
    const menh = chart.palaces[chart.menhPos];
    const mains = menh.isVoChinhDieu ? menh.borrowedMainStars : menh.mainStars;
    const mainNames = mains.map((m) => m.name);

    let pts = 35;

    // Q1: temperament
    const q1 = answers.temperament;
    if (q1) {
      for (const name of mainNames) {
        if (STAR_TEMPERAMENT[name]?.optionKey === q1) pts += 28;
      }
    }

    // Q2: Thân cư palace focus
    const q2 = answers.focus;
    if (q2) {
      if (chart.thanPalaceName === q2) pts += 26;
      else if (q2 === 'PHU THÊ' && ['PHÚC ĐỨC', 'MỆNH'].includes(chart.thanPalaceName)) pts += 18;
    }

    // Q3: childhood / family
    const q3 = answers.childhood;
    if (q3) {
      const parentPalace = chart.palaces[(chart.menhPos + 1) % 12];
      const parentScore = scores.palaces[parentPalace.index].score;
      if (q3 === 'self_made' && (menh.hasTuan || menh.hasTriet)) pts += 18;
      if (q3 === 'supported' && parentScore >= 60) pts += 18;
      if (q3 === 'independent_mind' && mainNames.some((n) => ['Thất Sát', 'Phá Quân', 'Tham Lang', 'Cự Môn', 'Liêm Trinh'].includes(n))) pts += 18;
      if (q3 === 'sensitive' && (menh.isVoChinhDieu || mainNames.some((n) => ['Thái Âm', 'Thiên Cơ', 'Thiên Đồng'].includes(n)))) pts += 18;
    }

    const matchScore = Math.min(98, pts);
    const slotInfo = HOUR_SLOTS[slot];
    const mainText = menh.isVoChinhDieu
      ? `Vô Chính Diệu (mượn ${mainNames.join(' · ')})`
      : mainNames.join(' · ');

    const styleDesc = mainNames
      .map((n) => STAR_TEMPERAMENT[n]?.style)
      .filter(Boolean)[0] ?? 'nội lực cân bằng và linh hoạt';

    return {
      hourSlot: slot,
      label: slotInfo.label,
      range: slotInfo.range,
      menhChi: menh.chi,
      menhMain: mainText,
      thanPalace: chart.thanPalaceName,
      matchScore,
      summary: `Mệnh tại ${menh.chi} (${mainText}), Thân cư ${chart.thanPalaceName}. Khí chất ${styleDesc}.`,
    };
  });

  return candidates.sort((a, b) => b.matchScore - a.matchScore);
}
