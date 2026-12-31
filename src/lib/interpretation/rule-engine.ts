/**
 * Complete Deterministic Classical Reading Engine.
 * Builds a rich, cohesive, zero-paywall 13-chapter report strictly anchored
 * in the verified TuViChart, BaZiChart, Formations, Scores, and CalibrationContext.
 */
import { buildBaZiChart } from '../astrology/bazi-engine';
import { mod12, PALACE_TITLE_CASE } from '../astrology/constants';
import { detectFormations } from '../astrology/formations';
import { computeChartScores } from '../astrology/scoring';
import { buildTuViChart, getPalaceRelations } from '../astrology/tuvi-engine';
import { CALIBRATION_LABELS, MAIN_STAR_KB, THAN_FOCUS_KB } from './star-kb';
import type {
  BaZiChart,
  BirthInput,
  ChartScores,
  FormationItem,
  FullReportData,
  Palace,
  ReportChapter,
  TuViChart,
} from '../astrology/types';

function primaryStars(palace: Palace): { names: string[]; display: string; isBorrowed: boolean } {
  const list = palace.isVoChinhDieu ? palace.borrowedMainStars : palace.mainStars;
  if (list.length === 0) {
    return { names: [], display: 'Vô Chính Diệu', isBorrowed: palace.isVoChinhDieu };
  }
  const display = list.map((s) => `${s.name}${s.brightness ? ` (${s.brightness})` : ''}`).join(', ');
  return { names: list.map((s) => s.name), display, isBorrowed: palace.isVoChinhDieu };
}

function getPalaceByRole(chart: TuViChart, roleOffset: number): Palace {
  return chart.palaces[mod12(chart.menhPos + roleOffset)];
}

function notableGood(p: Palace): string[] {
  const priority = new Set([
    'Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Lộc Tồn', 'Thiên Khôi', 'Thiên Việt',
    'Tả Phụ', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Thiên Mã', 'Đào Hoa', 'Hồng Loan',
    'Thiên Hỷ', 'Long Trì', 'Phượng Các', 'Ân Quang', 'Thiên Quý', 'Quốc Ấn', 'Thiên Quan', 'Thiên Phúc',
  ]);
  return p.goodStars.filter((s) => priority.has(s.name)).map((s) => s.name);
}

function notableBad(p: Palace): string[] {
  const priority = new Set([
    'Hóa Kỵ', 'Địa Không', 'Địa Kiếp', 'Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh',
    'Tang Môn', 'Bạch Hổ', 'Cô Thần', 'Quả Tú', 'Thiên Hình', 'Thiên Khốc', 'Thiên Hư', 'Thiên Không', 'Kiếp Sát',
  ]);
  return p.badStars.filter((s) => priority.has(s.name)).map((s) => s.name);
}

function starSummary(p: Palace): string {
  const mains = primaryStars(p);
  const g = notableGood(p).slice(0, 3);
  const b = notableBad(p).slice(0, 2);
  const parts = [mains.isBorrowed ? `Vô Chính Diệu (mượn ${mains.display})` : mains.display];
  if (g.length) parts.push(`cát tinh ${g.join(', ')}`);
  if (b.length) parts.push(`lưu ý ${b.join(', ')}`);
  if (p.hasTuan) parts.push('Tuần');
  if (p.hasTriet) parts.push('Triệt');
  return parts.join('; ');
}

function getProfile(name?: string) {
  return (name && MAIN_STAR_KB[name]) || MAIN_STAR_KB['Thiên Tướng'];
}

export function buildFullReport(input: BirthInput): FullReportData {
  const chart = buildTuViChart(input);
  const bazi = buildBaZiChart(input);
  const formations = detectFormations(chart);
  const scores = computeChartScores(chart, bazi);
  const chapters = generateChapters(chart, bazi, formations, scores);

  const menh = chart.palaces[chart.menhPos];
  const mMain = primaryStars(menh);
  const firstName = input.name.trim().split(/\s+/).slice(-1)[0] || 'bạn';
  const thanInfo = THAN_FOCUS_KB[chart.thanPalaceName] || THAN_FOCUS_KB.MỆNH;

  const masterSummary = `${firstName} (${chart.yearCanChi}, ${chart.genderLabel}, ${chart.napAm}, ${chart.cucName}). Mệnh tại ${menh.chi} (${mMain.isBorrowed ? `Vô Chính Diệu mượn ${mMain.display}` : mMain.display}), ${thanInfo.label}. Nhật Chủ Bát Tự ${bazi.dayMaster} (${bazi.dayMasterElement}, ${bazi.dayMasterStrength}), Dụng Thần ${bazi.dungThan.join('/')}. Điểm nổi trội: ${scores.topThree.map((p) => `${p.name} (top ${p.percentile}%)`).join(', ')}.`;

  return {
    chart,
    bazi,
    formations,
    scores,
    chapters,
    masterSummary,
    generatedAt: new Date().toISOString(),
  };
}

// Keep the short reading and chapters 11–13 on the same annual interpretation.
export function annualOutlook(chart: TuViChart) {
  const target = (type: 'Lộc' | 'Quyền' | 'Khoa' | 'Kỵ', fallback: string) => {
    const flow = chart.luuNienPhiTinh.find(f => f.type === type);
    return flow ? chart.palaces[flow.toPalace].name : fallback;
  };
  const locName = target('Lộc', 'MỆNH');
  const quyenName = target('Quyền', 'QUAN LỘC');
  const khoaName = target('Khoa', 'PHÚC ĐỨC');
  const kyName = target('Kỵ', 'TẬT ÁCH');
  const love = kyName === 'PHU THÊ' || kyName === 'MỆNH' ? 'care'
    : locName === 'PHU THÊ' || khoaName === 'PHU THÊ' ? 'open' : 'steady';
  const career = locName === 'QUAN LỘC' || quyenName === 'QUAN LỘC' ? 'open'
    : kyName === 'QUAN LỘC' ? 'care' : 'steady';
  const wealth = locName === 'TÀI BẠCH' || locName === 'ĐIỀN TRẠCH' ? 'open'
    : ['TÀI BẠCH', 'ĐIỀN TRẠCH', 'HUYNH ĐỆ'].includes(kyName) ? 'care' : 'steady';
  return { locName, quyenName, khoaName, kyName, love, career, wealth } as const;
}

function generateChapters(
  chart: TuViChart,
  bazi: BaZiChart,
  formations: FormationItem[],
  scores: ChartScores,
): ReportChapter[] {
  const name = chart.input.name.trim() || 'bạn';
  const firstName = name.split(/\s+/).slice(-1)[0] || 'bạn';
  const cal = chart.input.calibration;

  // Core palaces
  const menh = getPalaceByRole(chart, 0);
  const phuMau = getPalaceByRole(chart, 1);
  const phucDuc = getPalaceByRole(chart, 2);
  const dienTrach = getPalaceByRole(chart, 3);
  const quanLoc = getPalaceByRole(chart, 4);
  const noBoc = getPalaceByRole(chart, 5);
  const thienDi = getPalaceByRole(chart, 6);
  const tatAch = getPalaceByRole(chart, 7);
  const taiBach = getPalaceByRole(chart, 8);
  const tuTuc = getPalaceByRole(chart, 9);
  const phuThe = getPalaceByRole(chart, 10);
  const huynhDe = getPalaceByRole(chart, 11);

  const mMain = primaryStars(menh);
  const mProf = getProfile(mMain.names[0]);
  const isMenhBright = !mMain.isBorrowed && menh.mainStars.some((s) => ['M', 'V', 'Đ'].includes(s.brightness || ''));

  const thanInfo = THAN_FOCUS_KB[chart.thanPalaceName] || THAN_FOCUS_KB.MỆNH;
  const relMenh = getPalaceRelations(menh.index);
  void relMenh;

  // Calibration tailored sentences
  const relText = cal ? CALIBRATION_LABELS.relationship[cal.relationship] : 'hiện tại của bạn';
  const workText = cal ? CALIBRATION_LABELS.work[cal.work] : 'hiện tại';
  const concernText = cal ? CALIBRATION_LABELS.concern[cal.concern] : 'định hướng tổng thể';

  // Annual context for viewYear
  const yr = chart.viewYear;
  const yrPoint = scores.yearCurve.find((p) => p.year === yr) || scores.yearCurve[0];
  const dvPalace = chart.palaces[chart.currentDaiVanPalace];
  const lnPalace = chart.palaces[chart.currentLuuNienPalace];

  const lnLocFlow = chart.luuNienPhiTinh.find((f) => f.type === 'Lộc');
  const lnKyFlow = chart.luuNienPhiTinh.find((f) => f.type === 'Kỵ');

  const dvLocFlow = chart.daiVanPhiTinh.find((f) => f.type === 'Lộc');
  const dvKyFlow = chart.daiVanPhiTinh.find((f) => f.type === 'Kỵ');

  const { locName, quyenName, khoaName, kyName, love, career, wealth } = annualOutlook(chart);

  const hasSongKy = dvKyFlow && lnKyFlow && dvKyFlow.toPalace === lnKyFlow.toPalace;
  const hasSongLoc = dvLocFlow && lnLocFlow && dvLocFlow.toPalace === lnLocFlow.toPalace;

  const isGoodYear = yrPoint.tone === 'great' || yrPoint.tone === 'good';
  const isCautionYear = yrPoint.tone === 'caution' || yrPoint.tone === 'challenge';

  const quanProf = getProfile(primaryStars(quanLoc).names[0]);
  const taiProf = getProfile(primaryStars(taiBach).names[0]);
  const phuProf = getProfile(primaryStars(phuThe).names[0]);

  const goodStarsMenh = notableGood(menh);
  const badStarsMenh = notableBad(menh);
  const formationsText = formations.length
    ? formations.map((f) => f.name).join(', ')
    : 'Bố cục hài hòa tự nhiên';

  return [
    // 01
    {
      number: '01',
      id: 'ch-01',
      group: 'lifetime',
      tocTitle: 'Đôi lời hữu duyên',
      tocSubtitle: 'Những nét cốt lõi nhất về bản thân & 12 cung',
      title: 'Đôi lời hữu duyên',
      subtitle: 'Tổng hợp từ cung Mệnh, Thân, Tam phương tứ chính và đối chiếu Bát Tự Dụng Thần',
      subsections: [
        {
          id: 'ch-01-self',
          title: 'Về bản thân',
          basis: `Luận từ cung Mệnh tại ${menh.chi} (${mMain.display}), ${thanInfo.label}, ${chart.cucName}`,
          starsCited: [...mMain.names, ...goodStarsMenh.slice(0, 2), ...badStarsMenh.slice(0, 2)],
          paragraphs: [
            `${firstName} mang cốt cách của ${mProf.archetype}. ${isMenhBright ? `Chính tinh ở thế sáng nên bạn sở hữu ${mProf.brightTrait}.` : `Vì chính tinh gặp thế cần rèn luyện (${mMain.display}${menh.hasTuan || menh.hasTriet ? ', lại chịu ảnh hưởng Tuần/Triệt' : ''}), nội tâm bạn thường có nhiều lớp suy tư: ${mProf.dimTrait}.`} ${mMain.isBorrowed ? `Riêng do cung Mệnh Vô Chính Diệu nên bạn cực kỳ nhạy bén với môi trường, dễ hấp thu năng lượng của những người đi cùng.` : ''}`,
            `Điều mà ${firstName} quan tâm và trăn trở sâu nhất trên hành trình dài chính là ${thanInfo.obsession} (${thanInfo.label}). Ở tuổi ${chart.ageMu} (tính theo năm ${yr}), khi ${workText} và ưu tiên ${concernText}, lá số nhắc bạn rằng thế mạnh không đến từ việc cố chạy nhanh hơn người khác, mà từ việc hiểu rõ nhịp độ tự nhiên của mình.`,
            `Đối chiếu thêm Bát Tự: Nhật Chủ ${bazi.dayMaster} (${bazi.dayMasterElement}) ở trạng thái ${bazi.dayMasterStrength.toLowerCase()}, rất hợp bổ trợ năng lượng hành ${bazi.dungThan.join(', ')} và ${bazi.hyThan.join(', ')}. ${thanInfo.advice}`,
          ],
        },
        {
          id: 'ch-01-patterns',
          title: 'Bức tranh cách cục nổi bật',
          basis: `Nhận diện từ Tam phương tứ chính Mệnh – Tài – Quan – Di & Giáp cung`,
          paragraphs: [
            `Hệ thống ghi nhận các cấu trúc đáng chú ý trên lá số của ${firstName}: ${formationsText}. ${formations[0] ? formations[0].description : 'Cấu trúc lá số tương đối cân bằng, không rơi vào thái cực quá lệch.'}`,
            `Đánh giá tương quan nền tảng: ${chart.menhCucRelation} và ${chart.amDuongHarmony}. Đây là thước đo cho thấy mức độ "thuận sóng" giữa khát vọng cá nhân với hoàn cảnh sống xung quanh.`,
          ],
        },
      ],
    },

    // 02
    {
      number: '02',
      id: 'ch-02',
      group: 'lifetime',
      tocTitle: 'Tố chất bản thân',
      tocSubtitle: 'Năng lực trời ban và điểm nghẽn tâm lý',
      title: 'Tố chất bản thân',
      subtitle: 'Giải mã thế mạnh, điểm yếu và động lực nội tâm từ cung Mệnh & Phúc Đức',
      subsections: [
        {
          id: 'ch-02-talent',
          title: 'Tố chất bẩm sinh',
          basis: `Luận từ cung Mệnh (${starSummary(menh)})`,
          paragraphs: [
            `Tổ hợp ${mMain.display} tại ${menh.chi} định hình cho ${firstName} phong cách làm việc thiên về ${mProf.archetype.toLowerCase()}. ${goodStarsMenh.length ? `Nhờ có ${goodStarsMenh.slice(0, 3).join(', ')} phò trợ, khả năng xoay xở và thu hút sự tin cậy của bạn nổi trội hơn mặt bằng chung.` : `Dù ít cát tinh phô trương tại bản cung, lá số cho thấy nội lực bền bỉ đến từ trải nghiệm thực tế và tinh thần tự học.`}`,
          ],
        },
        {
          id: 'ch-02-strength',
          title: 'Điểm mạnh nổi trội',
          basis: 'Luận từ Chính tinh, Cát tinh & Tam hợp Mệnh',
          bullets: mProf.strengths,
          paragraphs: [
            `Ba cung đang nâng đỡ rõ nhất trên lá số của ${firstName} là ${scores.topThree.map((p) => `${PALACE_TITLE_CASE[mod12(p.palaceIndex - chart.menhPos)]} (top ${p.percentile}%)`).join(', ')}. Đây chính là "bàn đạp tự nhiên" giúp bạn tạo khác biệt bền vững.`,
          ],
        },
        {
          id: 'ch-02-weakness',
          title: 'Điểm yếu cần hóa giải',
          basis: `Luận từ Sát tinh, độ sáng và thế Tuần/Triệt tại Mệnh`,
          bullets: [
            ...mProf.weaknesses,
            ...(badStarsMenh.length ? [`Chú ý năng lượng của ${badStarsMenh.slice(0, 3).join(', ')} dễ kéo theo cảm giác căng thẳng hoặc phản ứng nhanh quá mức khi chịu áp lực.`] : []),
          ],
          paragraphs: [
            `Cung cần lưu ý nhất toàn lá số hiện là ${scores.cautionPalace.name} (${scores.cautionPalace.tier}). Thay vì xem đây là hạn chế cố định, hãy coi đó là khu vực đòi hỏi bạn thiết lập kỷ luật và nguyên tắc rõ ràng nhất.`,
          ],
        },
        {
          id: 'ch-02-advice',
          title: 'Lời khuyên',
          basis: 'Tổng hợp cân bằng Mệnh – Thân',
          isAdvice: true,
          paragraphs: [
            `Hãy đầu tư vào đúng thế mạnh cốt lõi thay vì cố vá mọi điểm yếu cùng lúc. Khi ${firstName} giữ nhịp điềm tĩnh và neo quyết định vào hành ${bazi.dungThan[0]}, sự tự tin sẽ đến một cách rất tự nhiên.`,
          ],
        },
      ],
    },

    // 03
    {
      number: '03',
      id: 'ch-03',
      group: 'lifetime',
      tocTitle: 'Quá trình phát triển',
      tocSubtitle: 'Cuộc sống thuận lợi hay nhiều thử thách?',
      title: 'Sự phát triển',
      subtitle: 'Luận từ Mệnh – Cục, Âm Dương, Phúc Đức và Tật Ách',
      subsections: [
        {
          id: 'ch-03-ease',
          title: 'Sự thuận lợi trong cuộc đời',
          basis: `Luận từ ${chart.menhCucRelation} · ${chart.amDuongHarmony}`,
          paragraphs: [
            `Lá số của ${firstName} có nền tảng "${chart.menhCucRelation}" và "${chart.amDuongHarmony}". ${chart.menhCucRelation.includes('bình hòa') || chart.menhCucRelation.includes('đại cát') ? 'Nhìn chung hoàn cảnh bên ngoài không quá đối nghịch với bản chất của bạn, giúp mỗi bước nỗ lực dễ tạo ra kết quả tích lũy.' : 'Giai đoạn đầu có thể phải tự va vấp nhiều hơn người khác, nhưng chính những thử thách sớm lại rèn nên bản lĩnh vượt trội ở trung vận.'}`,
          ],
        },
        {
          id: 'ch-03-blessing',
          title: 'Phúc phần & nền tảng tinh thần',
          basis: `Luận từ cung Phúc Đức tại ${phucDuc.chi} (${starSummary(phucDuc)})`,
          paragraphs: [
            `Cung Phúc Đức xếp ở mức ${scores.palaces[phucDuc.index].tier.toLowerCase()} (top ${scores.palaces[phucDuc.index].percentile}%). Đây là "túi khí" tinh thần giúp ${firstName} cân bằng khi gặp biến cố. Càng hướng về sự tử tế, gắn kết gốc rễ gia đình và chăm sóc nội tâm, hậu vận càng thanh thản.`,
          ],
        },
        {
          id: 'ch-03-health',
          title: 'Sức khoẻ & năng lượng sống',
          basis: `Luận từ cung Tật Ách tại ${tatAch.chi} (${starSummary(tatAch)})`,
          paragraphs: [
            `Theo đặc tính sao thủ Mệnh và cung Tật Ách, ${firstName} cần lưu ý đặc biệt tới ${mProf.healthNote}. ${notableBad(tatAch).length ? `Cung Tật Ách có ${notableBad(tatAch).slice(0, 3).join(', ')}, nhắc bạn không nên chủ quan trước dấu hiệu mỏi mệt kéo dài hoặc thức khuya triền miên.` : `Nền tảng phục hồi sức khỏe khá ổn, chỉ cần duy trì nhịp ngủ và vận động đều đặn.`}`,
          ],
        },
        {
          id: 'ch-03-advice',
          title: 'Lời khuyên',
          basis: 'Cân bằng nhịp Đại vận',
          isAdvice: true,
          paragraphs: [
            `Hiện tại ${firstName} đang ở Đại vận cung ${dvPalace.name} (${dvPalace.daiVanStart}–${dvPalace.daiVanEnd} tuổi). Hãy xem mỗi giai đoạn 10 năm như một mùa riêng: có mùa gieo hạt tích lũy, có mùa gặt hái mở rộng.`,
          ],
        },
      ],
    },

    // 04
    {
      number: '04',
      id: 'ch-04',
      group: 'lifetime',
      tocTitle: 'Tình duyên một đời',
      tocSubtitle: 'Cách yêu, hình mẫu bạn đời & hôn nhân',
      title: 'Tình duyên',
      subtitle: 'Luận từ cung Phu Thê, Mệnh, Phúc Đức và bộ sao Đào Hồng',
      subsections: [
        {
          id: 'ch-04-style',
          title: 'Cách bạn yêu',
          basis: `Luận từ Mệnh (${mMain.display}) & trạng thái hiện tại (${relText})`,
          paragraphs: [
            `Trong tình cảm, ${firstName} là người ${mProf.loveStyle}. Với bối cảnh hiện tại là ${relText}, lá số khuyên bạn ưu tiên sự chân thành và rõ ràng về kỳ vọng ngay từ đầu thay vì giữ trong lòng rồi tự thất vọng.`,
          ],
        },
        {
          id: 'ch-04-spouse',
          title: 'Hình mẫu bạn đời',
          basis: `Luận từ cung Phu Thê tại ${phuThe.chi} (${starSummary(phuThe)})`,
          paragraphs: [
            `Cung Phu Thê tọa ${primaryStars(phuThe).display}, gợi mở hình mẫu người đồng hành là ${phuProf.spouseArchetype}. ${phuThe.hasTuan || phuThe.hasTriet ? 'Do gặp Tuần/Triệt tại Phu Thê, duyên lành thường bền vững nhất khi kết hôn hoặc chốt cam kết sâu sau giai đoạn đã thực sự trưởng thành về tâm lý.' : 'Hai người dễ hỗ trợ nhau rõ rệt khi cùng chia sẻ mục tiêu tài chính và nếp sống thực tế.'}`,
          ],
        },
        {
          id: 'ch-04-marriage',
          title: 'Bức tranh hôn nhân dài lâu',
          basis: `Điểm cung Phu Thê: ${scores.palaces[phuThe.index].tier} (top ${scores.palaces[phuThe.index].percentile}%)`,
          paragraphs: [
            `Tổng hòa Tam phương Phu Thê – Phúc Đức – Quan Lộc đạt mức ${scores.palaces[phuThe.index].tier.toLowerCase()}. ${notableGood(phuThe).length ? `Các cát tinh ${notableGood(phuThe).slice(0, 3).join(', ')} mang lại nhân duyên hỗ trợ lẫn nhau.` : ''} ${notableBad(phuThe).length ? `Tuy nhiên sự xuất hiện của ${notableBad(phuThe).slice(0, 2).join(', ')} nhắc cả hai nên rèn thói quen lắng nghe khi bất đồng thay vì im lặng kéo dài.` : ''}`,
          ],
        },
        {
          id: 'ch-04-advice',
          title: 'Lời khuyên',
          basis: 'Hòa hợp cảm xúc dài hạn',
          isAdvice: true,
          paragraphs: [
            `Tình yêu bền không đến từ việc tìm một người hoàn hảo, mà từ hai người đủ kiên nhẫn để cùng điều chỉnh nhịp sống. Đừng ngại chia sẻ nỗi lo thật của mình với người bạn tin tưởng.`,
          ],
        },
      ],
    },

    // 05
    {
      number: '05',
      id: 'ch-05',
      group: 'lifetime',
      tocTitle: 'Công việc và kinh doanh',
      tocSubtitle: 'Nên làm công ăn lương hay tự kinh doanh?',
      title: 'Sự nghiệp',
      subtitle: 'Kết hợp cung Quan Lộc, Thiên Di và Dụng Thần Bát Tự',
      subsections: [
        {
          id: 'ch-05-career-fit',
          title: 'Ngành nghề phù hợp nhất',
          basis: `Quan Lộc (${primaryStars(quanLoc).display}) + Dụng Thần Bát Tự (${bazi.dungThan.join(', ')})`,
          bullets: [...new Set([...quanProf.careerFit, ...bazi.favorableCareers])].slice(0, 6),
          paragraphs: [
            `Khi giao thoa giữa Tử Vi và Bát Tự (Dụng Thần ${bazi.dungThan.join(', ')}, Hỷ Thần ${bazi.hyThan.join(', ')}), ${firstName} phát huy mạnh nhất trong môi trường có thể kết hợp năng lực cốt lõi của cung Quan Lộc với nhóm ngành thuộc hành ${bazi.dungThan[0]}.`,
          ],
        },
        {
          id: 'ch-05-path',
          title: 'Đường công danh hay kinh doanh?',
          basis: `Luận từ cung Quan Lộc (${scores.palaces[quanLoc.index].tier}) & Tài Bạch (${scores.palaces[taiBach.index].tier})`,
          paragraphs: [
            `Bạn hiện ${workText}. Lá số cho thấy ${scores.palaces[taiBach.index].score >= scores.palaces[quanLoc.index].score ? 'tư duy thương mại và khả năng chủ động tạo dòng tiền khá tốt — về trung vận hoàn toàn có thể mở rộng kinh doanh riêng hoặc nhận dự án độc lập khi đã có kinh nghiệm và vốn dự phòng.' : 'nền tảng công danh, chuyên môn và uy tín trong tổ chức là thế mạnh lớn — nên xây vị thế chuyên gia hoặc quản lý vững vàng trước khi nghĩ tới mở rộng làm riêng.'}`,
          ],
        },
        {
          id: 'ch-05-network',
          title: 'Mối quan hệ công việc & đi xa lập nghiệp',
          basis: `Luận từ Thiên Di (${starSummary(thienDi)}) & Nô Bộc (${starSummary(noBoc)})`,
          paragraphs: [
            `Cung Thiên Di xếp top ${scores.palaces[thienDi.index].percentile}%, cho thấy ${scores.palaces[thienDi.index].score >= 60 ? 'bước ra môi trường lớn, đổi thành phố hoặc làm việc với đối tác quốc tế/mạng lưới rộng sẽ mở ra rất nhiều cơ hội quý.' : 'khi đi xa hay hợp tác lớn cần chuẩn bị kỹ thông tin và hậu phương vững vàng trước khi dấn thân.'} Về cộng sự (Nô Bộc), chọn ít người nhưng rõ nguyên tắc sẽ hiệu quả hơn đám đông ồn ào.`,
          ],
        },
        {
          id: 'ch-05-advice',
          title: 'Lời khuyên',
          basis: 'Định vị sự nghiệp 5 năm tới',
          isAdvice: true,
          paragraphs: [
            `Xây một "tài sản kỹ năng" thật sâu và khó thay thế. Dù làm thuê hay làm chủ, lợi thế bền nhất của ${firstName} luôn nằm ở uy tín thực chất và khả năng giải quyết vấn đề rõ ràng.`,
          ],
        },
      ],
    },

    // 06
    {
      number: '06',
      id: 'ch-06',
      group: 'lifetime',
      tocTitle: 'Tài sản trong đời',
      tocSubtitle: 'Cách kiếm tiền, giữ tiền và duyên đất cát',
      title: 'Tiền tài - tài sản',
      subtitle: 'Luận từ cung Tài Bạch, Điền Trạch, Lộc Tồn & Tứ Hóa',
      subsections: [
        {
          id: 'ch-06-money-mind',
          title: 'Tư duy kiếm tiền & nguồn tiền chính',
          basis: `Luận từ cung Tài Bạch tại ${taiBach.chi} (${starSummary(taiBach)})`,
          paragraphs: [
            `Cung Tài Bạch đạt điểm ${scores.palaces[taiBach.index].score}/100 (${scores.palaces[taiBach.index].tier}, top ${scores.palaces[taiBach.index].percentile}%). Phong cách tài chính của ${firstName}: ${taiProf.moneyStyle}.`,
            `${notableGood(taiBach).some((s) => ['Lộc Tồn', 'Hóa Lộc'].includes(s)) ? 'Lá số có dấu hiệu lộc tinh hội chiếu, báo hiệu khả năng thu hút cơ hội tài chính khá tốt nếu giữ kỷ luật.' : 'Tài lộc mang tính tích lũy bền bỉ theo năng lực — thu nhập tăng rõ rệt nhất từ giai đoạn sau 27–30 tuổi.'}`,
          ],
        },
        {
          id: 'ch-06-real-estate',
          title: 'Duyên với đất cát & tài sản cố định',
          basis: `Luận từ cung Điền Trạch tại ${dienTrach.chi} (${starSummary(dienTrach)})`,
          paragraphs: [
            `Cung Điền Trạch xếp mức ${scores.palaces[dienTrach.index].tier.toLowerCase()} (top ${scores.palaces[dienTrach.index].percentile}%). ${scores.palaces[dienTrach.index].score >= 60 ? 'Bạn có duyên tích lũy tài sản cố định như nhà đất hoặc tài sản giữ giá dài hạn; càng an cư sớm, tinh thần và sự nghiệp càng vững.' : 'Về bất động sản nên ưu tiên pháp lý sạch, mục đích ở thực hoặc dòng tiền ổn định, tránh lướt sóng dùng đòn bẩy quá cao.'}`,
          ],
        },
        {
          id: 'ch-06-advice',
          title: 'Lời khuyên',
          basis: 'Kỷ luật giữ của',
          isAdvice: true,
          paragraphs: [
            `Tách bạch rõ 3 quỹ: sinh hoạt thiết yếu, dự phòng an toàn và đầu tư tăng trưởng. Tiền chỉ thực sự ở lại lâu với người giữ được nhịp tâm lý điềm tĩnh trước cả nỗi sợ lẫn lòng tham.`,
          ],
        },
      ],
    },

    // 07
    {
      number: '07',
      id: 'ch-07',
      group: 'lifetime',
      tocTitle: 'Gia đình nhỏ',
      tocSubtitle: 'Tổ ấm, vợ chồng và duyên con cái',
      title: 'Gia đình nhỏ',
      subtitle: 'Luận từ cung Phu Thê, Tử Tức và Điền Trạch',
      subsections: [
        {
          id: 'ch-07-home',
          title: 'Không khí mái ấm',
          basis: `Điền Trạch (${dienTrach.chi}) & Phu Thê (${phuThe.chi})`,
          paragraphs: [
            `Không gian sống lý tưởng với ${firstName} là nơi có sự trật tự, ấm áp và tôn trọng nhịp riêng của mỗi thành viên. Khi áp lực công việc lớn, chính sự yên ổn trong mái nhà sẽ là nguồn nạp năng lượng quan trọng nhất.`,
          ],
        },
        {
          id: 'ch-07-children',
          title: 'Duyên con cái (Cung Tử Tức)',
          basis: `Luận từ cung Tử Tức tại ${tuTuc.chi} (${starSummary(tuTuc)})`,
          paragraphs: [
            `Cung Tử Tức đạt mức ${scores.palaces[tuTuc.index].tier.toLowerCase()} (top ${scores.palaces[tuTuc.index].percentile}%). Con cái và thế hệ kế thừa thường mang lại niềm vui tinh thần cũng như động lực phát triển lớn cho ${firstName}. ${notableBad(tuTuc).length ? `Lưu ý cách giao tiếp mềm mỏng và kiên nhẫn lắng nghe để hiểu suy nghĩ riêng của thế hệ sau.` : `Định hướng giáo dục tôn trọng năng khiếu tự nhiên sẽ giúp mối gắn kết cực kỳ thuận hòa.`}`,
          ],
        },
        {
          id: 'ch-07-advice',
          title: 'Lời khuyên',
          basis: 'Gìn giữ tổ ấm',
          isAdvice: true,
          paragraphs: [
            `Đừng mang căng thẳng bên ngoài về nhà thành sự im lặng lạnh lùng. Một vài phút trò chuyện thật lòng mỗi ngày có giá trị hơn rất nhiều món quà đắt tiền.`,
          ],
        },
      ],
    },

    // 08
    {
      number: '08',
      id: 'ch-08',
      group: 'lifetime',
      tocTitle: 'Gia đình lớn',
      tocSubtitle: 'Cha mẹ, anh chị em và dòng họ',
      title: 'Gia phả & gia đình lớn',
      subtitle: 'Luận từ cung Phụ Mẫu, Huynh Đệ và Phúc Đức',
      subsections: [
        {
          id: 'ch-08-parents',
          title: 'Duyên với cha mẹ & người bề trên',
          basis: `Luận từ cung Phụ Mẫu tại ${phuMau.chi} (${starSummary(phuMau)})`,
          paragraphs: [
            `Cung Phụ Mẫu xếp top ${scores.palaces[phuMau.index].percentile}% (${scores.palaces[phuMau.index].tier}). ${scores.palaces[phuMau.index].score >= 60 ? 'Bạn dễ nhận được sự che chở, dạy bảo hoặc nền tảng tinh thần tốt từ gia đình, đồng thời có duyên gặp cấp trên hiểu mình.' : 'Có thể tồn tại khác biệt thế hệ về quan điểm sống, nhưng nếu biết giữ khoảng cách tôn trọng và lắng nghe, tình cảm càng về sau càng sâu sắc.'}`,
          ],
        },
        {
          id: 'ch-08-siblings',
          title: 'Anh chị em & bạn bè ngang hàng',
          basis: `Luận từ cung Huynh Đệ tại ${huynhDe.chi} (${starSummary(huynhDe)})`,
          paragraphs: [
            `Cung Huynh Đệ đạt mức ${scores.palaces[huynhDe.index].tier.toLowerCase()} (top ${scores.palaces[huynhDe.index].percentile}%). Tình nghĩa anh em/bạn thân bền hơn khi mỗi người giữ được sự độc lập tài chính và tôn trọng ranh giới cá nhân.`,
          ],
        },
        {
          id: 'ch-08-advice',
          title: 'Lời khuyên',
          basis: 'Gắn kết cội nguồn',
          isAdvice: true,
          paragraphs: [
            `Giữ lòng biết ơn với cội nguồn nhưng không cần gánh trọn kỳ vọng của cả gia đình lên vai. Tự sống tốt và an vui chính là món quà ý nghĩa nhất bạn dành cho người thân.`,
          ],
        },
      ],
    },

    // 09
    {
      number: '09',
      id: 'ch-09',
      group: 'lifetime',
      tocTitle: 'Điểm tốt nổi bật & lưu ý',
      tocSubtitle: 'Quý nhân, đỉnh cao và điều cần tránh suốt đời',
      title: 'Điều nổi bật trong đời',
      subtitle: 'Tổng kết quý nhân (Khôi Việt), cơ hội vàng và điểm phòng thủ',
      subsections: [
        {
          id: 'ch-09-highlights',
          title: 'Quý nhân cuộc đời',
          basis: 'Luận từ Thiên Khôi, Thiên Việt, Tả Hữu & cung mạnh nhất',
          paragraphs: [
            `Cung sáng giá nhất trên toàn bộ lá số là ${scores.bestPalace.name} (${scores.bestPalace.score}/100 — top ${scores.bestPalace.percentile}%). Đây là nơi dễ xuất hiện bước ngoặt thuận lợi và những người sẵn sàng mở cửa cơ hội cho ${firstName}.`,
            `${chart.palaces.some((p) => p.goodStars.some((s) => s.name === 'Thiên Khôi' || s.name === 'Thiên Việt')) ? `Vị trí Thiên Khôi và Thiên Việt nằm tại ${chart.palaces.filter((p) => p.goodStars.some((s) => s.name === 'Thiên Khôi' || s.name === 'Thiên Việt')).map((p) => p.name).join(' và ')}, báo hiệu quý nhân thường hiện diện rõ nhất trong đúng hai lĩnh vực này.` : ''}`,
          ],
        },
        {
          id: 'ch-09-caution',
          title: 'Điều cần lưu tâm nhất',
          basis: `Cung cần củng cố: ${scores.cautionPalace.name}`,
          paragraphs: [
            `Trong đời, mỗi lần Đại vận hoặc Lưu niên đi qua trục ${scores.cautionPalace.name}, ${firstName} nên chủ động giảm tốc, kiểm tra kỹ các cam kết quan trọng và chăm sóc sức khỏe tinh thần tốt hơn.`,
          ],
        },
        {
          id: 'ch-09-advice',
          title: 'Lời khuyên',
          basis: 'Nguyên tắc xu cát tị hung',
          isAdvice: true,
          paragraphs: [
            `Mệnh là bản đồ địa hình, còn cách đi là lựa chọn của bạn. Hiểu rõ điểm sáng để tự tin tiến bước, hiểu rõ góc khuất để bình thản phòng bị — đó là tinh thần đúng đắn nhất khi xem Tử Vi.`,
          ],
        },
      ],
    },

    // 10 — Annual Overview
    {
      number: '10',
      id: 'ch-10',
      group: 'annual',
      tocTitle: `Hạn Tổng quan ${yr}`,
      tocSubtitle: `Bức tranh lớn năm ${yrPoint.canChi} (${yrPoint.label})`,
      title: `Tổng quan vận hạn ${yr}`,
      subtitle: `Năm ${yrPoint.canChi} · ${chart.ageMu} tuổi âm · Phi Tinh Lưu Niên & đối chiếu Bát Tự`,
      subsections: [
        {
          id: 'ch-10-dv',
          title: `Bối cảnh Đại vận & Lưu niên ${yr}`,
          basis: `ĐV. ${dvPalace.name} (${dvPalace.daiVanStart}–${dvPalace.daiVanEnd} tuổi) · LN. ${lnPalace.name} (${yrPoint.canChi})`,
          paragraphs: [
            `Năm ${yr} (${yrPoint.canChi}), ${firstName} bước sang tuổi ${chart.ageMu} (tuổi mụ), nằm trong Đại vận cung ${dvPalace.name} và Lưu niên Thái Tuế đặt tại cung ${lnPalace.name}. Tổng điểm vận thế kết hợp (80% Tử Vi + 20% Bát Tự) đạt ${yrPoint.score}/100 — xếp loại **${yrPoint.label}**.`,
            `Điểm nhấn Phi Tinh Tứ Hóa năm ${yr}: Lưu Hóa Lộc chiếu **${locName}**, Hóa Quyền nhập **${quyenName}**, Hóa Khoa nâng đỡ **${khoaName}** và Hóa Kỵ tác động vào **${kyName}**.${hasSongKy ? ` Đặc biệt lưu ý hiện tượng **Song Kỵ hội tụ tại ${kyName}** — đây là trọng điểm cần phòng thủ nhất trong năm!` : ''}${hasSongLoc ? ` Điểm sáng lớn là **Song Lộc cộng hưởng tại ${locName}** — rất đáng để chủ động nắm bắt!` : ''}`,
          ],
        },
        {
          id: 'ch-10-pro-con',
          title: `Thuận lợi & thử thách năm ${yr}`,
          basis: `Điểm Tử Vi: ${yrPoint.tuViScore}/100 · Điểm Bát Tự: ${yrPoint.baZiScore}/100`,
          paragraphs: [
            isGoodYear
              ? `Đây là năm có lực đẩy tích cực rõ rệt. Những kế hoạch bạn đã chuẩn bị từ 1–2 năm trước có cơ hội kết trái tại lĩnh vực ${locName} và ${quyenName}.`
              : isCautionYear
                ? `Đây là năm thiên về sàng lọc và điều chỉnh nội lực hơn là mở rộng ồ ạt. Những vấn đề âm ỉ ở cung ${kyName} có thể lộ rõ để buộc bạn giải quyết dứt điểm.`
                : `Đây là năm nhịp độ cân bằng, ít biến cố cực đoan. Phù hợp nhất để hoàn thiện nền tảng, nâng cấp chuyên môn và tối ưu quy trình hiện có.`,
          ],
        },
        {
          id: 'ch-10-do-dont',
          title: `Nên làm & không nên làm năm ${yr}`,
          basis: 'Ứng dụng xu cát tị hung từ Phi Tinh Tứ Hóa',
          bullets: [
            `NÊN: Tập trung phát triển thế mạnh tại trục ${locName} và tận dụng sự trợ giúp từ Hóa Khoa (${khoaName}).`,
            `NÊN: Duy trì thói quen sinh hoạt, ngủ nghỉ và bổ sung năng lượng hành ${bazi.dungThan[0]} trong năm ${yrPoint.canChi}.`,
            `KHÔNG NÊN: Đưa ra quyết định vội vàng, ký kết thiếu kiểm chứng hoặc tranh cãi cảm tính liên quan tới ${kyName}.`,
            `KHÔNG NÊN: Dùng đòn bẩy tài chính vượt quá ngưỡng an toàn khi chưa có quỹ dự phòng tối thiểu 6 tháng.`,
          ],
          paragraphs: [],
          isAdvice: true,
        },
      ],
    },

    // 11 — Annual Love
    {
      number: '11',
      id: 'ch-11',
      group: 'annual',
      tocTitle: `Hạn Tình duyên ${yr}`,
      tocSubtitle: `Cảm xúc, nhân duyên và thử thách năm ${yr}`,
      title: `Tình duyên ${yr}`,
      subtitle: `Phân tích tác động của Đào/Hồng lưu niên & Tứ Hóa lên trục Phu Thê`,
      subsections: [
        {
          id: 'ch-11-flow',
          title: `Vận tình cảm năm ${yr}`,
          basis: `Tình trạng hiện tại: ${relText} · Lưu Hóa Kỵ nhập ${kyName}`,
          paragraphs: [
            `Với người ${relText}, năm ${yrPoint.canChi} mang năng lượng ${love === 'care' ? 'nhiều cảm xúc đan xen và dễ nhạy cảm — cần kiên nhẫn trao đổi rõ ràng thay vì đoán ý nhau' : love === 'open' ? 'khởi sắc ấm áp, thuận lợi cho việc mở lòng, làm sâu sắc kết nối hoặc tính chuyện lâu dài' : 'ổn định, tình cảm tiến triển theo đúng mức độ chăm chút thực tế của cả hai'}.`,
          ],
        },
        {
          id: 'ch-11-advice',
          title: `Lời khuyên tình duyên ${yr}`,
          basis: 'Điều hòa cảm xúc theo Lưu niên',
          isAdvice: true,
          bullets: [
            'Nên chủ động lắng nghe và nói rõ nhu cầu cảm xúc bằng thái độ bình tĩnh.',
            'Không nên quyết định chia tay hay cam kết vội vàng ngay lúc đang nóng giận hoặc chịu áp lực công việc.',
          ],
          paragraphs: [],
        },
      ],
    },

    // 12 — Annual Career
    {
      number: '12',
      id: 'ch-12',
      group: 'annual',
      tocTitle: `Hạn Công việc ${yr}`,
      tocSubtitle: `Cơ hội thăng tiến, học tập & chuyển đổi`,
      title: `Công việc & học tập ${yr}`,
      subtitle: `Chiếu từ Lưu Hóa Quyền (${quyenName}), Hóa Khoa (${khoaName}) & cung Quan Lộc`,
      subsections: [
        {
          id: 'ch-12-opp',
          title: `Cơ hội & thử thách sự nghiệp ${yr}`,
          basis: `Đại vận ${dvPalace.name} · Trục Quan Lộc ${quanLoc.chi}`,
          paragraphs: [
            `Năm ${yr}, Lưu Hóa Quyền rơi vào **${quyenName}** mang lại tinh thần chủ động và muốn chứng minh năng lực. ${career === 'open' ? 'Công việc/học tập có bước tiến rõ rệt, dễ được giao trọng trách mới hoặc cơ hội thể hiện vai trò dẫn dắt.' : career === 'care' ? 'Áp lực công việc, thay đổi sếp/cơ cấu hoặc cảm giác muốn chuyển hướng có thể tăng mạnh — hãy chuẩn bị phương án song song trước khi nhảy việc.' : 'Nhịp công việc phù hợp để củng cố chuyên môn, hoàn tất bằng cấp/chứng chỉ hoặc nâng chất lượng đầu ra.'}`,
          ],
        },
        {
          id: 'ch-12-advice',
          title: `Lời khuyên công việc ${yr}`,
          basis: 'Kế hoạch hành động',
          isAdvice: true,
          bullets: [
            'Ưu tiên hoàn thành dứt điểm dự án cốt lõi thay vì ôm quá nhiều đầu việc dàn trải.',
            'Ghi chép, lưu vết rõ ràng các thỏa thuận công việc và học thêm 1 kỹ năng đón đầu năm sau.',
          ],
          paragraphs: [],
        },
      ],
    },

    // 13 — Annual Wealth / Business
    {
      number: '13',
      id: 'ch-13',
      group: 'annual',
      tocTitle: `Hạn Làm ăn ${yr}`,
      tocSubtitle: `Dòng tiền, đầu tư và hợp tác năm ${yr}`,
      title: `Làm ăn & tài chính ${yr}`,
      subtitle: `Đối chiếu cung Tài Bạch, Lưu Lộc Tồn & Phi Tinh năm ${yrPoint.canChi}`,
      subsections: [
        {
          id: 'ch-13-money',
          title: `Dòng tiền & cơ hội kinh doanh ${yr}`,
          basis: `Lưu Hóa Lộc (${locName}) · Lưu Hóa Kỵ (${kyName})`,
          paragraphs: [
            wealth === 'open'
              ? `Đây là tín hiệu sáng cho tài chính năm ${yr}: nguồn thu phụ, hợp đồng hoặc giá trị tài sản có khả năng tăng trưởng đáng kể khi ${firstName} chủ động mở rộng kết nối.`
              : wealth === 'care'
                ? `Năm ${yr} cần đề cao kỷ luật phòng thủ tiền bạc: tránh cho vay mượn thiếu ràng buộc, thận trọng trước lời mời đầu tư lợi nhuận cao bất thường và kiểm tra kỹ hợp đồng.`
                : `Dòng tiền năm ${yr} giữ nhịp tương đối đều; lợi nhuận tốt nhất đến từ chính công việc cốt lõi và sự tối ưu chi phí vận hành thay vì đầu cơ may rủi.`,
          ],
        },
        {
          id: 'ch-13-advice',
          title: `Lời khuyên làm ăn ${yr}`,
          basis: 'Bảo toàn & tăng trưởng bền vững',
          isAdvice: true,
          bullets: [
            `Mọi khoản chi lớn trong năm ${yr} nên qua quy tắc suy nghĩ ít nhất 72 giờ và đối chiếu bảng dòng tiền thực tế.`,
            'Chọn đối tác có chung giá trị minh bạch; giấy tờ pháp lý càng rõ, tình nghĩa càng bền lâu.',
          ],
          paragraphs: [],
        },
      ],
    },
  ];
}
