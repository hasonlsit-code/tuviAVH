/**
 * Classical Tử Vi Đẩu Số Formations (Cách Cục) Detector.
 * Analyzes Tam phương tứ chính, Giáp cung, Tứ Hóa, Tuần/Triệt, and Phi Tinh convergence.
 */
import { getPalaceRelations } from './tuvi-engine';
import type { FormationItem, Palace, TuViChart } from './types';

function starNamesIn(palace: Palace, includeBorrowed = false): Set<string> {
  const s = new Set<string>();
  palace.mainStars.forEach((st) => s.add(st.name));
  palace.goodStars.forEach((st) => s.add(st.name));
  palace.badStars.forEach((st) => s.add(st.name));
  palace.otherStars.forEach((st) => s.add(st.name));
  if (includeBorrowed && palace.isVoChinhDieu) {
    palace.borrowedMainStars.forEach((st) => s.add(st.name));
  }
  return s;
}

function getTamPhuongTuChinhNames(chart: TuViChart, palaceIdx: number): Set<string> {
  const rel = getPalaceRelations(palaceIdx);
  const idxs = [rel.self, rel.opposite, rel.triads[0], rel.triads[1]];
  const result = new Set<string>();
  idxs.forEach((i) => {
    const names = starNamesIn(chart.palaces[i]);
    names.forEach((n) => result.add(n));
  });
  return result;
}

function getAdjacentNames(chart: TuViChart, palaceIdx: number): Set<string> {
  const rel = getPalaceRelations(palaceIdx);
  const result = new Set<string>();
  rel.adjacent.forEach((i) => {
    starNamesIn(chart.palaces[i]).forEach((n) => result.add(n));
  });
  return result;
}

export function detectFormations(chart: TuViChart): FormationItem[] {
  const formations: FormationItem[] = [];
  const menh = chart.palaces[chart.menhPos];
  const menhSelf = starNamesIn(menh, false);
  const menhTptc = getTamPhuongTuChinhNames(chart, chart.menhPos);
  const menhAdj = getAdjacentNames(chart, chart.menhPos);
  const menhMains = new Set(menh.mainStars.map((s) => s.name));
  const relMenh = getPalaceRelations(chart.menhPos);
  const opp = chart.palaces[relMenh.opposite];
  const oppMains = new Set(opp.mainStars.map((s) => s.name));

  // 1. Mệnh Vô Chính Diệu
  if (menh.isVoChinhDieu) {
    const hasTuanTriet = menh.hasTuan || menh.hasTriet;
    const hasKhong = menhSelf.has('Địa Không') || menhSelf.has('Địa Kiếp') || menhSelf.has('Thiên Không');
    const borrowed = menh.borrowedMainStars.map((s) => s.name).join(', ') || 'Chính tinh đối cung';
    formations.push({
      id: 'vcd',
      name: hasTuanTriet || hasKhong ? 'Mệnh Vô Chính Diệu đắc Không/Tuần Triệt' : 'Mệnh Vô Chính Diệu',
      polarity: hasTuanTriet ? 'auspicious' : 'mixed',
      palaceFocus: 'Mệnh – Thiên Di',
      starsInvolved: ['Vô Chính Diệu', ...menh.borrowedMainStars.map((s) => s.name)],
      description: `Cung Mệnh tại ${menh.chi} không có Chính tinh tọa thủ, mượn ánh sáng từ cung Thiên Di (${borrowed}). Người mang cách này cực kỳ linh hoạt, nắm bắt thời cuộc nhanh và chịu ảnh hưởng lớn từ môi trường sống.${hasTuanTriet ? ' Nhờ có Tuần/Triệt trấn giữ nên nội lực dần vững chắc, dễ bứt phá sau tuổi 30.' : ''}`,
      advice: 'Chọn môi trường làm việc tích cực, người thầy và cộng sự chuẩn mực vì bạn hấp thu năng lượng xung quanh rất mạnh.',
    });
  }

  // 2. Bốn Đại Cách Cục Nam Phái (Tử Phủ Vũ Tướng / Sát Phá Lang / Cơ Nguyệt Đồng Lương / Cự Nhật)
  if (['Tử Vi', 'Thiên Phủ', 'Vũ Khúc', 'Thiên Tướng'].filter((n) => menhTptc.has(n)).length >= 3) {
    formations.push({
      id: 'tu-phu-vu-tuong',
      name: 'Tử Phủ Vũ Tướng cách',
      polarity: 'auspicious',
      palaceFocus: 'Mệnh – Tài – Quan',
      starsInvolved: ['Tử Vi', 'Thiên Phủ', 'Vũ Khúc', 'Thiên Tướng'].filter((n) => menhTptc.has(n)),
      description:
        'Tam phương hội tụ bộ sao đế tinh và tài khố kinh điển, tạo khí chất quản trị, coi trọng quy củ, uy tín và đường dài bền vững.',
      advice: 'Phát huy mạnh nhất khi đi theo lộ trình quản lý, xây dựng hệ thống hoặc nắm giữ vai trò điều phối nguồn lực.',
    });
  } else if (['Thất Sát', 'Phá Quân', 'Tham Lang'].filter((n) => menhTptc.has(n)).length >= 2 && (menhMains.has('Thất Sát') || menhMains.has('Phá Quân') || menhMains.has('Tham Lang'))) {
    formations.push({
      id: 'sat-pha-lang',
      name: 'Sát Phá Lang cách (Trúc La tam hạn)',
      polarity: 'mixed',
      palaceFocus: 'Mệnh – Tài – Quan',
      starsInvolved: ['Thất Sát', 'Phá Quân', 'Tham Lang'].filter((n) => menhTptc.has(n)),
      description:
        'Bộ sao tiên phong, dám nghĩ dám làm, ưa đổi mới và bứt phá khỏi lối mòn. Cuộc đời thường có những bước ngoặt lớn tạo nên thành tựu riêng.',
      advice: 'Rèn luyện kỷ luật quản trị rủi ro và kiên nhẫn hoàn tất dự án thay vì liên tục mở hướng mới khi chưa ổn định.',
    });
  } else if (['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].filter((n) => menhTptc.has(n)).length >= 3) {
    formations.push({
      id: 'co-nguyet-dong-luong',
      name: 'Cơ Nguyệt Đồng Lương cách',
      polarity: 'auspicious',
      palaceFocus: 'Mệnh – Tài – Quan',
      starsInvolved: ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].filter((n) => menhTptc.has(n)),
      description:
        'Mẫu người trí tuệ, điềm đạm, giỏi hoạch định chiến lược, nghiên cứu, giáo dục hoặc giữ vai trò tham mưu tin cậy trong tổ chức.',
      advice: 'Ưu tiên nền tảng chuyên môn sâu và tích lũy uy tín từng bước thay vì chạy theo lợi nhuận chớp nhoáng.',
    });
  } else if (menhTptc.has('Cự Môn') && menhTptc.has('Thái Dương')) {
    formations.push({
      id: 'cu-nhat',
      name: 'Cự Nhật hội chiếu',
      polarity: 'mixed',
      palaceFocus: 'Mệnh – Di / Quan',
      starsInvolved: ['Cự Môn', 'Thái Dương'],
      description:
        'Nổi trội ở năng lực ngôn ngữ, phản biện, phân tích và trình bày trước đám đông. Hợp nghề tư vấn, pháp lý, truyền thông, đào tạo hoặc ngoại giao.',
      advice: 'Chú trọng sự mềm mỏng khi giao tiếp và kiểm soát thẳng thắn quá mức để tránh thị phi không đáng có.',
    });
  }

  // 3. Specific classic paired formations
  if (menhMains.has('Tử Vi') && menhMains.has('Thiên Phủ')) {
    formations.push({
      id: 'tu-phu-dong-cung',
      name: 'Tử Phủ Đồng Cung',
      polarity: 'auspicious',
      palaceFocus: `Mệnh tại ${menh.chi}`,
      starsInvolved: ['Tử Vi', 'Thiên Phủ'],
      description: 'Đế tinh và Kho tinh hội cùng một cung, biểu trưng cho nội lực lớn, khả năng tích lũy và bản lĩnh tự chủ vượt trội.',
      advice: 'Càng khiêm tốn học hỏi và chọn cộng sự giỏi, tầm vóc thành tựu càng mở rộng.',
    });
  }

  if (menhMains.has('Thái Dương') && menh.chi === 'Ngọ') {
    formations.push({
      id: 'nhat-le-trung-thien',
      name: 'Nhật Lệ Trung Thiên',
      polarity: 'auspicious',
      palaceFocus: 'Mệnh tại Ngọ',
      starsInvolved: ['Thái Dương'],
      description: 'Mặt trời đứng bóng giữa trưa — rực rỡ về danh tiếng, tinh thần cống hiến và sức ảnh hưởng xã hội.',
      advice: 'Giữ cân bằng sức khỏe, giấc ngủ và đừng gánh vác thay trách nhiệm của quá nhiều người.',
    });
  }

  if (menhMains.has('Thái Âm') && menh.chi === 'Hợi') {
    formations.push({
      id: 'nguyet-lang-thien-mon',
      name: 'Nguyệt Lãng Thiên Môn',
      polarity: 'auspicious',
      palaceFocus: 'Mệnh tại Hợi',
      starsInvolved: ['Thái Âm'],
      description: 'Trăng sáng nơi cửa trời — trí tuệ tinh tế, thẩm mỹ cao, phú quý bền bỉ và có duyên với điền sản, tài chính.',
      advice: 'Tin vào trực giác kết hợp phân tích dữ liệu khi đầu tư dài hạn.',
    });
  }

  if (menhMains.has('Cự Môn') && ['Tý', 'Ngọ'].includes(menh.chi)) {
    formations.push({
      id: 'thach-trung-an-ngoc',
      name: 'Thạch Trung Ẩn Ngọc',
      polarity: 'auspicious',
      palaceFocus: `Mệnh tại ${menh.chi}`,
      starsInvolved: ['Cự Môn'],
      description: 'Ngọc quý ẩn trong đá — tiền vận trải qua rèn giũa, thử thách để bộc lộ tài năng thực chất, trung vận và hậu vận rất sáng.',
      advice: 'Kiên nhẫn mài giũa chuyên môn và không nản lòng trước những đánh giá sớm từ bên ngoài.',
    });
  }

  if (menhMains.has('Vũ Khúc') && menhMains.has('Tham Lang')) {
    formations.push({
      id: 'vu-tham',
      name: 'Vũ Tham Đồng Hành',
      polarity: 'mixed',
      palaceFocus: `Mệnh tại ${menh.chi}`,
      starsInvolved: ['Vũ Khúc', 'Tham Lang'],
      description: 'Cách cục "bất phát thiếu niên nhân" — càng trải nghiệm nhiều, khả năng thương mại, nắm bắt cơ hội tài chính càng sắc bén.',
      advice: 'Đừng nóng vội giàu nhanh trước tuổi 30; tập trung xây uy tín và kinh nghiệm kinh doanh thực chiến.',
    });
  }

  if (menhMains.has('Liêm Trinh') && menhMains.has('Tham Lang') && ['Tỵ', 'Hợi'].includes(menh.chi)) {
    formations.push({
      id: 'liem-tham',
      name: 'Liêm Tham Tỵ Hợi',
      polarity: 'caution',
      palaceFocus: `Mệnh tại ${menh.chi}`,
      starsInvolved: ['Liêm Trinh', 'Tham Lang'],
      description: 'Khí chất cuốn hút, giàu tham vọng nhưng dễ trải qua biến động tình cảm hoặc cám dỗ nếu thiếu kỷ luật tự thân.',
      advice: 'Thiết lập ranh giới rõ ràng trong tiền bạc, pháp lý và các mối quan hệ phức tạp.',
    });
  }

  // 4. Lộc Mã Giao Trì & Song Lộc
  if (menhTptc.has('Thiên Mã') && (menhTptc.has('Lộc Tồn') || menhTptc.has('Hóa Lộc'))) {
    formations.push({
      id: 'loc-ma-giao-tri',
      name: 'Lộc Mã Giao Trì',
      polarity: 'auspicious',
      palaceFocus: 'Mệnh – Tài – Di',
      starsInvolved: ['Thiên Mã', menhTptc.has('Lộc Tồn') ? 'Lộc Tồn' : 'Hóa Lộc'],
      description: 'Tài lộc gắn liền với sự dịch chuyển, giao thương, đi xa, mở rộng thị trường hoặc làm việc với yếu tố quốc tế.',
      advice: 'Đừng ngại bước ra khỏi vùng an toàn địa lý; càng năng động kết nối, dòng tiền càng lưu thông tốt.',
    });
  }

  if (menhTptc.has('Lộc Tồn') && menhTptc.has('Hóa Lộc')) {
    formations.push({
      id: 'song-loc',
      name: 'Song Lộc Triều Viên',
      polarity: 'auspicious',
      palaceFocus: 'Mệnh – Tài – Quan',
      starsInvolved: ['Lộc Tồn', 'Hóa Lộc'],
      description: 'Nguồn lực tài chính và cơ hội gặp gỡ dồi dào; có duyên với tích lũy lẫn tạo thêm nguồn thu song song.',
      advice: 'Xây dựng quỹ dự phòng và kế hoạch tái đầu tư rõ ràng để giữ được lộc bền.',
    });
  }

  // 5. Quý tinh hội tụ (Khôi Việt / Tả Hữu / Xương Khúc)
  if ((menhTptc.has('Thiên Khôi') && menhTptc.has('Thiên Việt')) || (menhSelf.has('Thiên Khôi') && opp.goodStars.some((s) => s.name === 'Thiên Việt'))) {
    formations.push({
      id: 'toa-quy-huong-quy',
      name: 'Tọa Quý Hướng Quý (Khôi Việt hội)',
      polarity: 'auspicious',
      palaceFocus: 'Mệnh – Thiên Di / Tam Hợp',
      starsInvolved: ['Thiên Khôi', 'Thiên Việt'],
      description: 'Mệnh có quý nhân phò trợ, dễ gặp người dẫn đường, cấp trên công tâm hoặc cơ hội nâng đỡ đúng lúc then chốt.',
      advice: 'Giữ chữ tín và nuôi dưỡng mạng lưới quan hệ chất lượng dài hạn.',
    });
  }

  if (menhTptc.has('Văn Xương') && menhTptc.has('Văn Khúc')) {
    formations.push({
      id: 'xuong-khuc',
      name: 'Xương Khúc hội tụ',
      polarity: 'auspicious',
      palaceFocus: 'Mệnh – Quan – Tài',
      starsInvolved: ['Văn Xương', 'Văn Khúc'],
      description: 'Tư duy học thuật, năng khiếu ngôn ngữ, viết lách, thẩm mỹ và khả năng tiếp thu kiến thức mới nổi trội.',
      advice: 'Tận dụng lợi thế thương hiệu cá nhân qua nội dung, bằng cấp hoặc chuyên môn sâu.',
    });
  }

  if (menhTptc.has('Tả Phụ') && menhTptc.has('Hữu Bật')) {
    formations.push({
      id: 'ta-huu',
      name: 'Tả Hữu đồng hội',
      polarity: 'auspicious',
      palaceFocus: 'Mệnh – Tam Hợp',
      starsInvolved: ['Tả Phụ', 'Hữu Bật'],
      description: 'Dễ có cộng sự đắc lực, năng lực phối hợp đội nhóm và xây dựng hệ thống hỗ trợ tốt.',
      advice: 'Phân quyền rõ ràng và ghi nhận công sức đồng đội để sức mạnh tập thể nhân đôi.',
    });
  }

  // 6. Cautionary formations: Không Kiếp / Kình Đà giáp / Tuần Triệt đồng cung
  if (menhAdj.has('Địa Không') && menhAdj.has('Địa Kiếp')) {
    formations.push({
      id: 'khong-kiep-giap',
      name: 'Không Kiếp giáp Mệnh',
      polarity: 'caution',
      palaceFocus: `Mệnh tại ${menh.chi}`,
      starsInvolved: ['Địa Không', 'Địa Kiếp'],
      description: 'Bối cảnh xung quanh dễ xuất hiện những biến động bất ngờ về tài chính hoặc tâm lý, buộc bạn phải trưởng thành nhanh hơn bạn bè cùng lứa.',
      advice: 'Hạn chế đòn bẩy quá lớn, luôn giữ phương án B và ưu tiên tài sản an toàn khi thị trường nóng.',
    });
  }

  if (menh.hasTuan && menh.hasTriet) {
    formations.push({
      id: 'tuan-triet-dong-cung',
      name: 'Tuần Triệt đồng cung tại Mệnh',
      polarity: 'mixed',
      palaceFocus: `Mệnh tại ${menh.chi}`,
      starsInvolved: ['Tuần', 'Triệt'],
      description: 'Giai đoạn đầu đời dễ trải qua cảm giác chững lại, phải tự lực nhiều hoặc thay đổi định hướng. Tuy nhiên càng về trung vận càng giảm hung, tăng bản lĩnh nội tâm.',
      advice: 'Đừng so sánh nhịp phát triển của mình với người khác; xây nền móng chắc trước tuổi 30 sẽ rất vững sau này.',
    });
  }

  if (menhSelf.has('Kình Dương') && menh.chi === 'Ngọ') {
    formations.push({
      id: 'ma-dau-doi-kiem',
      name: 'Mã Đầu Đới Kiếm',
      polarity: 'mixed',
      palaceFocus: 'Mệnh tại Ngọ',
      starsInvolved: ['Kình Dương'],
      description: 'Ý chí sắt đá, năng lực vượt khó rất cao, hợp lĩnh vực cạnh tranh mạnh hoặc cần tính quyết đoán cao độ.',
      advice: 'Tiết chế nóng nảy, đặt an toàn pháp lý và sức khỏe lên hàng đầu.',
    });
  }

  // 7. Phi Tinh Tứ Hóa convergence for the selected viewYear
  const dvKy = chart.daiVanPhiTinh.find((f) => f.type === 'Kỵ');
  const lnKy = chart.luuNienPhiTinh.find((f) => f.type === 'Kỵ');
  if (dvKy && lnKy && dvKy.toPalace === lnKy.toPalace) {
    const pName = chart.palaces[lnKy.toPalace].name;
    formations.push({
      id: 'phi-tinh-song-ky',
      name: `Phi Tinh Song Kỵ nhập ${pName}`,
      polarity: 'caution',
      palaceFocus: `Vận năm ${chart.viewYear} (${pName})`,
      starsInvolved: ['ĐV. Hóa Kỵ', 'L. Hóa Kỵ', lnKy.starName],
      description: `Cả Đại vận lẫn Lưu niên năm ${chart.viewYear} cùng phi Hóa Kỵ vào cung ${pName} (${chart.palaces[lnKy.toPalace].chi}). Đây là tín hiệu cảnh báo rõ nét nhất của Bắc Phái về áp lực, trì trệ hoặc bài học lớn tại lĩnh vực này.`,
      advice: `Chủ động phòng thủ, tránh quyết định cảm tính và kiểm tra kỹ giấy tờ/cam kết liên quan tới ${pName} trong năm ${chart.viewYear}.`,
    });
  }

  const dvLoc = chart.daiVanPhiTinh.find((f) => f.type === 'Lộc');
  const lnLoc = chart.luuNienPhiTinh.find((f) => f.type === 'Lộc');
  if (dvLoc && lnLoc && dvLoc.toPalace === lnLoc.toPalace) {
    const pName = chart.palaces[lnLoc.toPalace].name;
    formations.push({
      id: 'phi-tinh-song-loc',
      name: `Phi Tinh Song Lộc hội ${pName}`,
      polarity: 'auspicious',
      palaceFocus: `Vận năm ${chart.viewYear} (${pName})`,
      starsInvolved: ['ĐV. Hóa Lộc', 'L. Hóa Lộc', lnLoc.starName],
      description: `Năm ${chart.viewYear}, Đại vận và Lưu niên cùng phi Hóa Lộc vào cung ${pName}. Cơ hội, nhân duyên và dòng năng lượng thuận lợi cộng hưởng rất rõ.`,
      advice: `Chủ động nắm bắt cơ hội liên quan đến ${pName}, biến thuận lợi năm ${chart.viewYear} thành nền tảng dài hạn.`,
    });
  }

  // Fallback if opposite palace holds notable star pair
  if (formations.length === 0 && (oppMains.has('Tử Vi') || oppMains.has('Thiên Phủ'))) {
    formations.push({
      id: 'doi-cung-de-tinh',
      name: 'Hướng Tâm Đế Tinh',
      polarity: 'auspicious',
      palaceFocus: 'Mệnh – Thiên Di',
      starsInvolved: Array.from(oppMains),
      description: 'Cung Thiên Di vững vàng với Chính tinh lớn, càng bước ra xã hội càng gặp cơ hội mở rộng tầm vóc và vị thế.',
      advice: 'Chủ động kết nối cộng đồng chuyên môn và mở rộng môi trường hoạt động.',
    });
  }

  return formations;
}
