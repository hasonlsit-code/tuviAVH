import { mod12, PALACE_TITLE_CASE } from '../lib/astrology/constants';
import type { FullReportData, CalibrationContext } from '../lib/astrology/types';
import { annualOutlook } from '../lib/interpretation/rule-engine';

// The three readings for each palace follow the order of PALACE_TITLE_CASE.
// A month's point on the chart is the existing palace score, not a new prediction.
const monthsByPalace = [
  ['Một lựa chọn riêng có thể mở hướng mới. Hãy thử ở quy mô nhỏ.',
   'Chọn một việc quan trọng với bạn và dành cho nó một buổi mỗi tuần.',
   'Chậm lại trước một quyết định lớn. Cho mình thêm thời gian suy nghĩ.'],
  ['Một cuộc trò chuyện với người lớn tuổi có thể gợi ra cách làm hay.',
   'Hỏi thăm cha mẹ về điều họ đang cần thay vì tự đoán.',
   'Nếu khác ý người nhà, hãy nghe hết câu rồi mới trả lời.'],
  ['Bạn dễ tìm được sự nâng đỡ khi trở về bên người thân.',
   'Trở lại một thói quen từng giúp bạn thấy bình yên.',
   'Chuyện cũ có thể khiến bạn bận lòng. Hãy chia sẻ với người tin cậy.'],
  ['Dịp thuận để cả nhà cùng sửa sang một góc sống chung.',
   'Xem lại những việc trong nhà còn dang dở, bắt đầu từ việc nhỏ nhất.',
   'Dành thêm thời gian kiểm tra giấy tờ và chi phí trước khi sửa nhà.'],
  ['Một việc khó có thể giúp bạn thể hiện năng lực. Hãy chủ động đề xuất.',
   'Hoàn thành một dự án để có kết quả cụ thể cho lần đánh giá tới.',
   'Khi công việc dồn lại, hãy thống nhất lại thứ tự và thời hạn.'],
  ['Một lời giới thiệu có thể mở ra cơ hội hợp tác mới.',
   'Chủ động hẹn một người bạn lâu rồi chưa gặp.',
   'Thống nhất phần việc của từng người trước khi bắt tay làm chung.'],
  ['Ra khỏi môi trường quen thuộc, bạn dễ gặp một người cùng chí hướng.',
   'Đổi chỗ làm việc hoặc thử một lộ trình mới để có thêm cảm hứng.',
   'Chừa thời gian dự phòng khi di chuyển hoặc thay đổi lịch hẹn.'],
  ['Dành lúc còn nhiều năng lượng cho một sở thích bạn từng gác lại.',
   'Giữ một khoảng trống trong lịch để được nghỉ ngơi trọn vẹn.',
   'Bớt một cuộc hẹn chưa cần thiết khi lịch sinh hoạt quá dày.'],
  ['Một kỹ năng sẵn có có thể gợi mở cách tạo thêm thu nhập.',
   'Nhìn lại thu chi trong tháng để nhận ra khoản nào thực sự hữu ích.',
   'Rà lại những khoản phải trả trước khi nhận thêm một cam kết mới.'],
  ['Một hoạt động cùng trẻ nhỏ có thể đem lại niềm vui bất ngờ.',
   'Dành thời gian lắng nghe một người nhỏ tuổi hơn mình.',
   'Cho người trẻ khoảng riêng để thử sức, kể cả khi họ làm khác bạn.'],
  ['Một lời mời chân thành có thể đưa hai người lại gần hơn.',
   'Một lời hỏi thăm đúng lúc sẽ giúp bạn hiểu người mình quý hơn.',
   'Khi cảm xúc lên cao, hãy hẹn lúc cả hai bình tĩnh để nói tiếp.'],
  ['Bạn có thể tìm thấy một người đồng hành ngay trong gia đình.',
   'Nối lại một cuộc trò chuyện còn bỏ ngỏ với anh chị em.',
   'Việc chung trong nhà cần được bàn rõ để tránh hiểu lầm.'],
];

export function monthlyReadings({ chart, scores }: FullReportData) {
  return chart.palaces.map(palace => {
    const role = mod12(palace.index - chart.menhPos);
    const { score, tier } = scores.palaces[palace.index];
    const flows = chart.luuNienPhiTinh.filter(f => f.toPalace === palace.index).map(f => f.type);
    const level = flows.includes('Kỵ') || tier === 'Cần lưu ý' ? 2
      : flows.length || tier === 'Rất đẹp' || tier === 'Tốt' ? 0 : 1;
    return {
      month: palace.monthlyLimit, palace: PALACE_TITLE_CASE[role], score,
      tone: (['Thuận lợi', 'Ổn định', 'Lưu ý'] as const)[level],
      basis: flows.length ? flows.map(flow => 'Hóa ' + flow).join(' · ') : 'Cung tại ' + palace.chi,
      note: monthsByPalace[role][level],
    };
  }).sort((a,b) => a.month - b.month);
}

export type MonthReading = ReturnType<typeof monthlyReadings>[number];

const workNotes: Record<CalibrationContext['work'], string> = {
  employed: 'Trước lần trao đổi với quản lý, hãy chọn một kết quả cho thấy bạn đã giúp cả nhóm tiến bộ ra sao.',
  studying: 'Chọn một bài tập có thể phát triển thành sản phẩm đầu tay và nhờ thầy cô góp ý.',
  job_seeking: 'Kể lại một lần bạn giải quyết việc khó, rồi đặt câu chuyện ấy vào hồ sơ ứng tuyển.',
  business: 'Thử hỏi ba khách hàng cũ điều gì khiến họ muốn quay lại với bạn.',
  other: 'Thử một dự án nhỏ để nhận ra khâu nào khiến bạn muốn làm tốt hơn mỗi ngày.',
};
const loveNotes: Record<CalibrationContext['relationship'], string> = {
  single: 'Một buổi gặp gỡ quanh sở thích chung có thể giúp bạn bắt chuyện tự nhiên hơn.',
  dating: 'Ở lần hẹn tới, thử kể cho nhau nghe một ngày bình thường mà cả hai đều thích.',
  relationship: 'Mỗi người hãy chọn một điều nhỏ mình mong được người kia quan tâm hơn.',
  married: 'Dành một buổi tối cho hai người, tạm gác những câu chuyện về chi phí và việc nhà.',
  other: 'Khi thấy an toàn, hãy nói rõ điều bạn mong đợi ở một mối quan hệ.',
};

export function topicReadings({ chart }: FullReportData) {
  const { career, wealth, love } = annualOutlook(chart);
  const { work, relationship } = chart.input.calibration ?? {};
  const anchor = (role: number) => {
    const p = chart.palaces[mod12(chart.menhPos + role)];
    return 'Cung ' + PALACE_TITLE_CASE[role] + ' · Tháng ' + p.monthlyLimit + ' âm lịch';
  };
  const careerText = {
    open: ['Đến lượt bạn dẫn dắt', 'Một nhiệm vụ mới có thể là dịp để bạn đứng ra điều phối và cho mọi người thấy cách mình làm việc.'],
    steady: ['Đào sâu một sở trường', 'Năm nay, tiến bộ dễ thấy nhất khi bạn theo một việc đến cùng và có sản phẩm để nhìn lại.'],
    care: ['Một lối rẽ cần cân nhắc', 'Áp lực dễ khiến bạn muốn đổi hướng. Hãy thử công việc mới ở phạm vi nhỏ trước khi quyết định.'],
  }[career];
  const wealthText = {
    open: ['Một nguồn thu mới', 'Một mối quen có thể tìm đến bạn vì kỹ năng mà bạn vẫn xem là chuyện nhỏ.', 'Nếu có lời mời làm thêm, hãy nói rõ khối lượng công việc và thời điểm nhận tiền.'],
    steady: ['Những khoản nhỏ cộng lại', 'Nguồn thu quen thuộc vẫn là điểm tựa. Một khoản chi lặp lại mỗi tháng có thể đáng xem xét hơn bạn nghĩ.', 'Thử xem lại ba giao dịch gần đây. Bạn vẫn sẽ chọn chi cho điều nào?'],
    care: ['Rõ ràng chuyện tiền bạc', 'Những thỏa thuận chỉ nói miệng có thể khiến đôi bên hiểu khác nhau, nhất là với người quen.', 'Trước khi cùng góp tiền, hãy ghi lại phần của mỗi người và cách xử lý khi kế hoạch thay đổi.'],
  }[wealth];
  const loveText = {
    open: ['Gần nhau thêm một chút', 'Một lời bày tỏ chân thành có thể đưa câu chuyện từ những điều thường ngày đến những dự định xa hơn.'],
    steady: ['Thương từ điều nhỏ nhất', 'Sự gần gũi đến từ những lần bạn nhớ một chi tiết nhỏ hoặc giữ đúng một lời hẹn.'],
    care: ['Đừng để im lặng nói thay', 'Bạn có thể nhạy cảm hơn với một tin nhắn ngắn. Thử hỏi lại trước khi tự đoán điều người kia nghĩ.'],
  }[love];
  return [
    { art: 'career', label: 'Sự nghiệp · ' + chart.viewYear, title: careerText[0],
      line: careerText[1], detail: workNotes[work ?? 'other'] ?? workNotes.other, anchor: anchor(4) },
    { art: 'wealth', label: 'Tài chính · ' + chart.viewYear, title: wealthText[0],
      line: wealthText[1], detail: wealthText[2], anchor: anchor(8) },
    { art: 'love', label: 'Tình duyên · ' + chart.viewYear, title: loveText[0],
      line: loveText[1], detail: loveNotes[relationship ?? 'other'] ?? loveNotes.other, anchor: anchor(10) },
  ] as const;
}
