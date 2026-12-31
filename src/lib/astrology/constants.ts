import type { Element, StarBrightness } from './types';

export const THIEN_CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'] as const;
export const DIA_CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'] as const;

export const CAN_ELEMENT: Element[] = ['Mộc', 'Mộc', 'Hỏa', 'Hỏa', 'Thổ', 'Thổ', 'Kim', 'Kim', 'Thủy', 'Thủy'];
export const CHI_ELEMENT: Element[] = ['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa', 'Hỏa', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thủy'];
export const CAN_POLARITY: ('+' | '-')[] = ['+', '-', '+', '-', '+', '-', '+', '-', '+', '-'];
export const CHI_POLARITY: ('+' | '-')[] = ['+', '-', '+', '-', '+', '-', '+', '-', '+', '-', '+', '-'];

export const PALACE_NAMES = [
  'MỆNH',
  'PHỤ MẪU',
  'PHÚC ĐỨC',
  'ĐIỀN TRẠCH',
  'QUAN LỘC',
  'NÔ BỘC',
  'THIÊN DI',
  'TẬT ÁCH',
  'TÀI BẠCH',
  'TỬ TỨC',
  'PHU THÊ',
  'HUYNH ĐỆ',
] as const;

export const PALACE_TITLE_CASE = [
  'Mệnh',
  'Phụ Mẫu',
  'Phúc Đức',
  'Điền Trạch',
  'Quan Lộc',
  'Nô Bộc',
  'Thiên Di',
  'Tật Ách',
  'Tài Bạch',
  'Tử Tức',
  'Phu Thê',
  'Huynh Đệ',
] as const;

export const PALACE_SHORT = [
  'Mệnh',
  'Phụ',
  'Phúc',
  'Điền',
  'Quan',
  'Nô',
  'Di',
  'Tật',
  'Tài',
  'Tử',
  'Phu',
  'Huynh',
] as const;

export interface HourSlot {
  slot: number;
  chiIndex: number;
  chiName: string;
  label: string;
  range: string;
  nextDay: boolean;
}

export const HOUR_SLOTS: HourSlot[] = [
  { slot: 0, chiIndex: 0, chiName: 'Tý', label: 'Giờ Tý sớm', range: '0h - 1h', nextDay: false },
  { slot: 1, chiIndex: 1, chiName: 'Sửu', label: 'Giờ Sửu', range: '1h - 3h', nextDay: false },
  { slot: 2, chiIndex: 2, chiName: 'Dần', label: 'Giờ Dần', range: '3h - 5h', nextDay: false },
  { slot: 3, chiIndex: 3, chiName: 'Mão', label: 'Giờ Mão', range: '5h - 7h', nextDay: false },
  { slot: 4, chiIndex: 4, chiName: 'Thìn', label: 'Giờ Thìn', range: '7h - 9h', nextDay: false },
  { slot: 5, chiIndex: 5, chiName: 'Tỵ', label: 'Giờ Tỵ', range: '9h - 11h', nextDay: false },
  { slot: 6, chiIndex: 6, chiName: 'Ngọ', label: 'Giờ Ngọ', range: '11h - 13h', nextDay: false },
  { slot: 7, chiIndex: 7, chiName: 'Mùi', label: 'Giờ Mùi', range: '13h - 15h', nextDay: false },
  { slot: 8, chiIndex: 8, chiName: 'Thân', label: 'Giờ Thân', range: '15h - 17h', nextDay: false },
  { slot: 9, chiIndex: 9, chiName: 'Dậu', label: 'Giờ Dậu', range: '17h - 19h', nextDay: false },
  { slot: 10, chiIndex: 10, chiName: 'Tuất', label: 'Giờ Tuất', range: '19h - 21h', nextDay: false },
  { slot: 11, chiIndex: 11, chiName: 'Hợi', label: 'Giờ Hợi', range: '21h - 23h', nextDay: false },
  { slot: 12, chiIndex: 0, chiName: 'Tý', label: 'Giờ Tý muộn', range: '23h - 24h', nextDay: true },
];

// 30 pairs of Hoa Giáp Nạp Âm (index = floor(sexagenary / 2))
export const NAP_AM_30: { name: string; element: Element }[] = [
  { name: 'Hải Trung Kim', element: 'Kim' },
  { name: 'Lư Trung Hỏa', element: 'Hỏa' },
  { name: 'Đại Lâm Mộc', element: 'Mộc' },
  { name: 'Lộ Bàng Thổ', element: 'Thổ' },
  { name: 'Kiếm Phong Kim', element: 'Kim' },
  { name: 'Sơn Đầu Hỏa', element: 'Hỏa' },
  { name: 'Giản Hạ Thủy', element: 'Thủy' },
  { name: 'Thành Đầu Thổ', element: 'Thổ' },
  { name: 'Bạch Lạp Kim', element: 'Kim' },
  { name: 'Dương Liễu Mộc', element: 'Mộc' },
  { name: 'Tuyền Trung Thủy', element: 'Thủy' },
  { name: 'Ốc Thượng Thổ', element: 'Thổ' },
  { name: 'Tích Lịch Hỏa', element: 'Hỏa' },
  { name: 'Tùng Bách Mộc', element: 'Mộc' },
  { name: 'Trường Lưu Thủy', element: 'Thủy' },
  { name: 'Sa Trung Kim', element: 'Kim' },
  { name: 'Sơn Hạ Hỏa', element: 'Hỏa' },
  { name: 'Bình Địa Mộc', element: 'Mộc' },
  { name: 'Bích Thượng Thổ', element: 'Thổ' },
  { name: 'Kim Bạch Kim', element: 'Kim' },
  { name: 'Phúc Đăng Hỏa', element: 'Hỏa' },
  { name: 'Thiên Hà Thủy', element: 'Thủy' },
  { name: 'Đại Trạch Thổ', element: 'Thổ' },
  { name: 'Thoa Xuyến Kim', element: 'Kim' },
  { name: 'Tang Đố Mộc', element: 'Mộc' },
  { name: 'Đại Khê Thủy', element: 'Thủy' },
  { name: 'Sa Trung Thổ', element: 'Thổ' },
  { name: 'Thiên Thượng Hỏa', element: 'Hỏa' },
  { name: 'Thạch Lựu Mộc', element: 'Mộc' },
  { name: 'Đại Hải Thủy', element: 'Thủy' },
];

export const ELEMENT_TO_CUC: Record<Element, { num: number; name: string }> = {
  Thủy: { num: 2, name: 'Thủy Nhị Cục' },
  Mộc: { num: 3, name: 'Mộc Tam Cục' },
  Kim: { num: 4, name: 'Kim Tứ Cục' },
  Thổ: { num: 5, name: 'Thổ Ngũ Cục' },
  Hỏa: { num: 6, name: 'Hỏa Lục Cục' },
};

export const ELEMENT_SINH: Record<Element, Element> = {
  Mộc: 'Hỏa',
  Hỏa: 'Thổ',
  Thổ: 'Kim',
  Kim: 'Thủy',
  Thủy: 'Mộc',
};

export const ELEMENT_KHAC: Record<Element, Element> = {
  Mộc: 'Thổ',
  Thổ: 'Thủy',
  Thủy: 'Hỏa',
  Hỏa: 'Kim',
  Kim: 'Mộc',
};

export const ELEMENT_COLORS: Record<Element, { text: string; bg: string; border: string; dot: string }> = {
  Kim: { text: '#57534E', bg: '#F4F2EE', border: '#D6D1C7', dot: '#8D867C' },
  Mộc: { text: '#16654E', bg: '#E8F4EF', border: '#B9DDD0', dot: '#1D8A6B' },
  Thủy: { text: '#1E4E79', bg: '#E9F1F8', border: '#BDD4E8', dot: '#2B6CA3' },
  Hỏa: { text: '#9B2C28', bg: '#FBECEB', border: '#E7BDB9', dot: '#B83A35' },
  Thổ: { text: '#8C621B', bg: '#F9F1E1', border: '#E4CFA2', dot: '#B68942' },
};

// Classical Nam Phái brightness tables indexed by Địa Chi 0=Tý..11=Hợi
export const MAIN_STAR_BRIGHTNESS: Record<string, StarBrightness[]> = {
  'Tử Vi':       ['B', 'Đ', 'M', 'B', 'V', 'M', 'M', 'Đ', 'M', 'B', 'V', 'B'],
  'Thiên Cơ':    ['Đ', 'Đ', 'H', 'M', 'M', 'V', 'Đ', 'Đ', 'V', 'M', 'M', 'H'],
  'Thái Dương':  ['H', 'Đ', 'V', 'V', 'V', 'M', 'M', 'Đ', 'H', 'H', 'H', 'H'],
  'Vũ Khúc':     ['V', 'M', 'V', 'Đ', 'M', 'H', 'V', 'M', 'V', 'Đ', 'M', 'H'],
  'Thiên Đồng':  ['V', 'H', 'M', 'Đ', 'H', 'Đ', 'H', 'H', 'M', 'H', 'H', 'Đ'],
  'Liêm Trinh':  ['V', 'Đ', 'V', 'H', 'M', 'H', 'V', 'Đ', 'V', 'H', 'M', 'H'],
  'Thiên Phủ':   ['M', 'B', 'M', 'B', 'V', 'Đ', 'M', 'Đ', 'M', 'B', 'V', 'Đ'],
  'Thái Âm':     ['V', 'Đ', 'H', 'H', 'H', 'H', 'H', 'Đ', 'V', 'M', 'M', 'M'],
  'Tham Lang':   ['H', 'M', 'Đ', 'H', 'V', 'H', 'H', 'M', 'Đ', 'H', 'V', 'H'],
  'Cự Môn':      ['V', 'H', 'V', 'M', 'H', 'H', 'V', 'H', 'Đ', 'M', 'H', 'Đ'],
  'Thiên Tướng': ['V', 'Đ', 'M', 'H', 'V', 'Đ', 'V', 'Đ', 'M', 'H', 'V', 'Đ'],
  'Thiên Lương': ['V', 'Đ', 'V', 'V', 'M', 'H', 'M', 'Đ', 'V', 'H', 'M', 'H'],
  'Thất Sát':    ['M', 'Đ', 'M', 'H', 'H', 'V', 'M', 'Đ', 'M', 'H', 'H', 'V'],
  'Phá Quân':    ['M', 'V', 'H', 'H', 'Đ', 'H', 'M', 'V', 'H', 'H', 'Đ', 'H'],
};

export const SECONDARY_BRIGHTNESS: Record<string, StarBrightness[]> = {
  'Văn Xương': ['H', 'Đ', 'H', 'M', 'H', 'Đ', 'H', 'Đ', 'H', 'M', 'H', 'Đ'],
  'Văn Khúc':  ['H', 'Đ', 'H', 'M', 'H', 'Đ', 'H', 'Đ', 'H', 'M', 'H', 'Đ'],
  'Kình Dương': ['H', 'Đ', 'H', 'H', 'Đ', 'H', 'H', 'Đ', 'H', 'H', 'Đ', 'H'],
  'Đà La':      ['H', 'Đ', 'H', 'H', 'Đ', 'H', 'H', 'Đ', 'H', 'H', 'Đ', 'H'],
  'Hỏa Tinh':   ['H', 'H', 'Đ', 'Đ', 'H', 'Đ', 'Đ', 'H', 'H', 'H', 'Đ', 'H'],
  'Linh Tinh':  ['H', 'H', 'Đ', 'Đ', 'H', 'Đ', 'Đ', 'H', 'H', 'H', 'Đ', 'H'],
  'Địa Không':  ['H', 'H', 'Đ', 'H', 'H', 'Đ', 'H', 'H', 'Đ', 'H', 'H', 'Đ'],
  'Địa Kiếp':   ['H', 'H', 'Đ', 'H', 'H', 'Đ', 'H', 'H', 'Đ', 'H', 'H', 'Đ'],
};

export const STAR_ELEMENT: Record<string, Element> = {
  // 14 Chính tinh
  'Tử Vi': 'Thổ',
  'Thiên Cơ': 'Mộc',
  'Thái Dương': 'Hỏa',
  'Vũ Khúc': 'Kim',
  'Thiên Đồng': 'Thủy',
  'Liêm Trinh': 'Hỏa',
  'Thiên Phủ': 'Thổ',
  'Thái Âm': 'Thủy',
  'Tham Lang': 'Thủy',
  'Cự Môn': 'Thủy',
  'Thiên Tướng': 'Thủy',
  'Thiên Lương': 'Mộc',
  'Thất Sát': 'Kim',
  'Phá Quân': 'Thủy',
  // Lục cát tinh & Quý tinh
  'Tả Phụ': 'Thổ',
  'Hữu Bật': 'Thủy',
  'Văn Xương': 'Kim',
  'Văn Khúc': 'Thủy',
  'Thiên Khôi': 'Hỏa',
  'Thiên Việt': 'Hỏa',
  'Lộc Tồn': 'Thổ',
  'Thiên Mã': 'Hỏa',
  // Lục sát tinh
  'Kình Dương': 'Kim',
  'Đà La': 'Kim',
  'Hỏa Tinh': 'Hỏa',
  'Linh Tinh': 'Hỏa',
  'Địa Không': 'Hỏa',
  'Địa Kiếp': 'Hỏa',
  // Tứ Hóa
  'Hóa Lộc': 'Mộc',
  'Hóa Quyền': 'Mộc',
  'Hóa Khoa': 'Thủy',
  'Hóa Kỵ': 'Thủy',
  // Phụ tinh phổ biến
  'Đào Hoa': 'Mộc',
  'Hồng Loan': 'Thủy',
  'Thiên Hỷ': 'Thủy',
  'Thiên Hình': 'Hỏa',
  'Thiên Diêu': 'Thủy',
  'Thiên Y': 'Thủy',
  'Thiên Riêu': 'Thủy',
  'Tang Môn': 'Mộc',
  'Bạch Hổ': 'Kim',
  'Thiên Khốc': 'Thủy',
  'Thiên Hư': 'Thủy',
  'Cô Thần': 'Thổ',
  'Quả Tú': 'Thổ',
  'Long Trì': 'Thủy',
  'Phượng Các': 'Mộc',
  'Giải Thần': 'Mộc',
  'Thiên Giải': 'Hỏa',
  'Địa Giải': 'Thổ',
  'Thiên Đức': 'Hỏa',
  'Nguyệt Đức': 'Hỏa',
  'Phúc Đức': 'Thổ',
  'Long Đức': 'Thủy',
  'Ân Quang': 'Mộc',
  'Thiên Quý': 'Thổ',
  'Tam Thai': 'Thủy',
  'Bát Tọa': 'Mộc',
  'Quốc Ấn': 'Thổ',
  'Đường Phù': 'Mộc',
  'Thai Phụ': 'Kim',
  'Phong Cáo': 'Thổ',
  'Thiên Quan': 'Hỏa',
  'Thiên Phúc': 'Thổ',
  'Thiên Trù': 'Thổ',
  'Thiên Tài': 'Thổ',
  'Thiên Thọ': 'Thổ',
  'Hoa Cái': 'Kim',
  'Kiếp Sát': 'Hỏa',
  'Phá Toái': 'Hỏa',
  'Thiên Không': 'Hỏa',
  'Lưu Hà': 'Thủy',
  'Âm Sát': 'Thủy',
  'Đẩu Quân': 'Hỏa',
  'Thiên La': 'Thổ',
  'Địa Võng': 'Thổ',
  'Thiên Thương': 'Thổ',
  'Thiên Sứ': 'Thủy',
  'Thái Tuế': 'Hỏa',
  'Thiếu Dương': 'Hỏa',
  'Thiếu Âm': 'Thủy',
  'Quan Phù': 'Hỏa',
  'Tử Phù': 'Hỏa',
  'Tuế Phá': 'Hỏa',
  'Điếu Khách': 'Hỏa',
  'Trực Phù': 'Kim',
  'Bác Sỹ': 'Thủy',
  'Lực Sỹ': 'Hỏa',
  'Thanh Long': 'Thủy',
  'Tiểu Hao': 'Hỏa',
  'Tướng Quân': 'Mộc',
  'Tấu Thư': 'Kim',
  'Phi Liêm': 'Hỏa',
  'Hỷ Thần': 'Hỏa',
  'Bệnh Phù': 'Thổ',
  'Đại Hao': 'Hỏa',
  'Phục Binh': 'Hỏa',
  'Quan Phủ': 'Hỏa',
  'Quan Đới': 'Kim',
  'Trường Sinh': 'Thủy',
  'Mộc Dục': 'Thủy',
  'Lâm Quan': 'Kim',
  'Đế Vượng': 'Kim',
  'Suy': 'Thủy',
  'Bệnh': 'Hỏa',
  'Tử': 'Thủy',
  'Mộ': 'Thổ',
  'Tuyệt': 'Thổ',
  'Thai': 'Thổ',
  'Dưỡng': 'Mộc',
};

// Nam Phái / Tam Hợp chuẩn Tứ Hóa table: [Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ]
export const TU_HOA_TABLE: Record<number, [string, string, string, string]> = {
  0: ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'], // Giáp
  1: ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],   // Ất
  2: ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'], // Bính
  3: ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],   // Đinh
  4: ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'],   // Mậu
  5: ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'], // Kỷ
  6: ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'], // Canh
  7: ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'], // Tân
  8: ['Thiên Lương', 'Tử Vi', 'Tả Phụ', 'Vũ Khúc'],     // Nhâm
  9: ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang'],    // Quý
};

export const TRANG_SINH_NAMES = [
  'Trường Sinh',
  'Mộc Dục',
  'Quan Đới',
  'Lâm Quan',
  'Đế Vượng',
  'Suy',
  'Bệnh',
  'Tử',
  'Mộ',
  'Tuyệt',
  'Thai',
  'Dưỡng',
] as const;

export const THAI_TUE_RING = [
  'Thái Tuế',
  'Thiếu Dương',
  'Tang Môn',
  'Thiếu Âm',
  'Quan Phù',
  'Tử Phù',
  'Tuế Phá',
  'Long Đức',
  'Bạch Hổ',
  'Phúc Đức',
  'Điếu Khách',
  'Trực Phù',
] as const;

export const BAC_SY_RING = [
  'Bác Sỹ',
  'Lực Sỹ',
  'Thanh Long',
  'Tiểu Hao',
  'Tướng Quân',
  'Tấu Thư',
  'Phi Liêm',
  'Hỷ Thần',
  'Bệnh Phù',
  'Đại Hao',
  'Phục Binh',
  'Quan Phủ',
] as const;

export const HIDDEN_STEMS: Record<number, { canIndex: number; weight: number }[]> = {
  0: [{ canIndex: 9, weight: 1.0 }], // Tý: Quý
  1: [{ canIndex: 5, weight: 0.6 }, { canIndex: 9, weight: 0.25 }, { canIndex: 7, weight: 0.15 }], // Sửu: Kỷ Quý Tân
  2: [{ canIndex: 0, weight: 0.6 }, { canIndex: 2, weight: 0.25 }, { canIndex: 4, weight: 0.15 }], // Dần: Giáp Bính Mậu
  3: [{ canIndex: 1, weight: 1.0 }], // Mão: Ất
  4: [{ canIndex: 4, weight: 0.6 }, { canIndex: 1, weight: 0.25 }, { canIndex: 9, weight: 0.15 }], // Thìn: Mậu Ất Quý
  5: [{ canIndex: 2, weight: 0.6 }, { canIndex: 4, weight: 0.25 }, { canIndex: 6, weight: 0.15 }], // Tỵ: Bính Mậu Canh
  6: [{ canIndex: 3, weight: 0.7 }, { canIndex: 5, weight: 0.3 }], // Ngọ: Đinh Kỷ
  7: [{ canIndex: 5, weight: 0.6 }, { canIndex: 3, weight: 0.25 }, { canIndex: 1, weight: 0.15 }], // Mùi: Kỷ Đinh Ất
  8: [{ canIndex: 6, weight: 0.6 }, { canIndex: 8, weight: 0.25 }, { canIndex: 4, weight: 0.15 }], // Thân: Canh Nhâm Mậu
  9: [{ canIndex: 7, weight: 1.0 }], // Dậu: Tân
  10: [{ canIndex: 4, weight: 0.6 }, { canIndex: 7, weight: 0.25 }, { canIndex: 3, weight: 0.15 }], // Tuất: Mậu Tân Đinh
  11: [{ canIndex: 8, weight: 0.7 }, { canIndex: 0, weight: 0.3 }], // Hợi: Nhâm Giáp
};

export const GLOSSARY: Record<string, { title: string; category: string; desc: string }> = {
  Mệnh: {
    title: 'Cung Mệnh',
    category: '12 Cung Tử Vi',
    desc: 'Trung tâm của lá số, phản ánh cốt cách bẩm sinh, tính khí, tư duy nền tảng, năng lực tự thân và cách bạn phản ứng trước cuộc đời.',
  },
  Thân: {
    title: 'Cung Thân',
    category: 'Trọng tâm hậu vận',
    desc: 'Biểu thị mối bận tâm lớn nhất và xu hướng chuyển dịch từ sau tuổi 30. Thân cư cung nào (Tài, Quan, Di, Phu Thê, Phúc, Mệnh) thì nguồn năng lượng cuộc đời dồn mạnh nhất vào lĩnh vực đó.',
  },
  'Phụ Mẫu': {
    title: 'Cung Phụ Mẫu',
    category: '12 Cung Tử Vi',
    desc: 'Phản ánh duyên nợ, sự nâng đỡ với cha mẹ, người bề trên, cấp trên trực tiếp và môi trường giáo dục nền tảng.',
  },
  'Phúc Đức': {
    title: 'Cung Phúc Đức',
    category: '12 Cung Tử Vi',
    desc: 'Nền tảng tinh thần, sự an yên trong nội tâm, âm đức dòng họ và sức đề kháng trước nghịch cảnh. Phúc tốt giúp giảm hung, tăng cát cho toàn bộ lá số.',
  },
  'Điền Trạch': {
    title: 'Cung Điền Trạch',
    category: '12 Cung Tử Vi',
    desc: 'Duyên sở hữu nhà cửa, đất đai, bất động sản, không gian sống cũng như khả năng tích lũy và giữ gìn tài sản cố định lâu dài.',
  },
  'Quan Lộc': {
    title: 'Cung Quan Lộc',
    category: '12 Cung Tử Vi',
    desc: 'Con đường sự nghiệp, học vấn, vị thế nghề nghiệp, phong cách làm việc và môi trường phát huy năng lực tốt nhất.',
  },
  'Nô Bộc': {
    title: 'Cung Nô Bộc (Giao Hữu)',
    category: '12 Cung Tử Vi',
    desc: 'Bạn bè, đồng nghiệp, cộng sự, đối tác làm ăn và cấp dưới. Cho biết bạn dễ gặp quý nhân hay dễ hao tâm vì quan hệ xã hội.',
  },
  'Thiên Di': {
    title: 'Cung Thiên Di',
    category: '12 Cung Tử Vi',
    desc: 'Cách bạn thể hiện khi bước ra xã hội, duyên đi xa lập nghiệp, xuất ngoại và những cơ hội bất ngờ đến từ môi trường bên ngoài.',
  },
  'Tật Ách': {
    title: 'Cung Tật Ách',
    category: '12 Cung Tử Vi',
    desc: 'Điểm mạnh yếu về thể chất, hệ thần kinh, thói quen sinh hoạt cần điều chỉnh và khả năng vượt qua giai đoạn suy giảm sức khỏe.',
  },
  'Tài Bạch': {
    title: 'Cung Tài Bạch',
    category: '12 Cung Tử Vi',
    desc: 'Cơ chế tạo ra dòng tiền, tư duy quản lý tài chính, thái độ với tiền bạc và khả năng chuyển hóa năng lực thành thu nhập.',
  },
  'Tử Tức': {
    title: 'Cung Tử Tức',
    category: '12 Cung Tử Vi',
    desc: 'Duyên với con cái, thế hệ kế thừa, học trò và sức sáng tạo tinh thần trong gia đình nhỏ.',
  },
  'Phu Thê': {
    title: 'Cung Phu Thê',
    category: '12 Cung Tử Vi',
    desc: 'Hình mẫu người bạn đời, cách bạn yêu, động lực gắn kết trong hôn nhân và những bài học chung giữa hai người.',
  },
  'Huynh Đệ': {
    title: 'Cung Huynh Đệ',
    category: '12 Cung Tử Vi',
    desc: 'Anh chị em trong nhà, bạn bè thân thiết ngang hàng và cũng là chỉ báo về nguồn lực tài chính lưu động dự phòng (khố tài).',
  },
  'Tam phương tứ chính': {
    title: 'Tam phương tứ chính',
    category: 'Nguyên lý luận giải',
    desc: 'Gồm Bản cung, 1 cung đối diện (Xung chiếu) và 2 cung hợp góc 120° (Tam hợp). Trong Tử Vi Nam Phái, không bao giờ luận 1 cung đứng riêng lẻ mà phải tổng hợp cả 4 cung này.',
  },
  'Phi Tinh Tứ Hóa': {
    title: 'Phi Tinh Tứ Hóa',
    category: 'Bắc Phái / Khâm Thiên',
    desc: 'Dùng Thiên Can của cung Đại Vận hoặc năm Lưu Niên để "phi" 4 năng lượng Hóa Lộc (cơ hội), Hóa Quyền (chủ động), Hóa Khoa (giải cứu/danh tiếng), Hóa Kỵ (trở ngại/chấp niệm) vào 12 cung bản mệnh để chốt đúng thời điểm ứng kỳ.',
  },
  'Tứ Hóa': {
    title: 'Tứ Hóa (Lộc · Quyền · Khoa · Kỵ)',
    category: 'Hệ thống biến hóa',
    desc: 'Bốn dòng năng lượng chuyển hóa cốt lõi: Lộc là tài lộc/thuận duyên; Quyền là quyền lực/quyết đoán; Khoa là trí tuệ/giải ách; Kỵ là vướng mắc/trì trệ hoặc tâm trí bám chấp.',
  },
  'Tuần': {
    title: 'Tuần Không (Tuần)',
    category: 'Sao đặc biệt',
    desc: 'Như tấm màng lọc giúp làm chậm và điều hòa cường độ của cung đó. Sao xấu gặp Tuần bớt hung, sao đẹp gặp Tuần thường phải qua rèn luyện mới tỏa sáng ổn định.',
  },
  'Triệt': {
    title: 'Triệt Lộ Không Vong (Triệt)',
    category: 'Sao đặc biệt',
    desc: 'Có lực chặn mạnh hơn ở tiền vận (trước 30 tuổi), sau 30 tuổi lực giảm dần. Cung gặp Triệt thường có giai đoạn đổi hướng, bứt phá hoặc phải tự lực lập thân.',
  },
  'Vô Chính Diệu': {
    title: 'Cung Vô Chính Diệu',
    category: 'Cấu trúc lá số',
    desc: 'Cung không có 14 Chính tinh tọa thủ. Người có Mệnh Vô Chính Diệu linh hoạt, thích nghi nhanh và mượn ánh sáng của Chính tinh cung đối diện (Thiên Di) để phát huy.',
  },
  'Đại vận': {
    title: 'Đại vận (10 năm)',
    category: 'Vận hạn',
    desc: 'Mỗi giai đoạn 10 năm cuộc đời chịu sự chi phối của 1 cung riêng trên lá số, tạo nên bối cảnh lớn ("mùa") cho toàn bộ nỗ lực trong thập kỷ đó.',
  },
  'Lưu niên': {
    title: 'Lưu niên (Vận năm)',
    category: 'Vận hạn',
    desc: 'Bức tranh vận thế của riêng 1 năm cụ thể. Khi Lưu niên và Đại vận cùng kích hoạt một trục cung (cùng gặp Lộc hoặc cùng gặp Kỵ), sự kiện năm đó sẽ biểu hiện rất rõ.',
  },
  'Dụng Thần': {
    title: 'Dụng Thần (Bát Tự)',
    category: 'Đối chiếu Tứ Trụ',
    desc: 'Hành Ngũ hành quan trọng nhất giúp cân bằng năng lượng cho lá số Bát Tự. Chọn ngành nghề, môi trường và thời điểm theo Dụng Thần giúp tăng tính thuận lợi thực tế.',
  },
  'Nhật Chủ': {
    title: 'Nhật Chủ (Thiên Can Ngày)',
    category: 'Đối chiếu Tứ Trụ',
    desc: 'Trong Bát Tự, Thiên Can của ngày sinh đại diện cho chính bản thân bạn. Mức độ Vượng/Trung hòa/Nhược của Nhật Chủ quyết định bạn nên tiết chế hay bổ trợ năng lượng nào.',
  },
  'Ngũ Hành': {
    title: 'Ngũ Hành (Kim · Mộc · Thủy · Hỏa · Thổ)',
    category: 'Triết lý Đông phương',
    desc: '5 trạng thái vận động tương sinh và tương khắc của năng lượng tự nhiên. Trong lá số, màu sắc các sao được mã hóa theo đúng Ngũ Hành để dễ quan sát sự hài hòa.',
  },
};

export function mod12(n: number): number {
  return ((n % 12) + 12) % 12;
}

export function mod10(n: number): number {
  return ((n % 10) + 10) % 10;
}

export function getElementRelation(a: Element, b: Element): 'same' | 'a_sinh_b' | 'b_sinh_a' | 'a_khac_b' | 'b_khac_a' {
  if (a === b) return 'same';
  if (ELEMENT_SINH[a] === b) return 'a_sinh_b';
  if (ELEMENT_SINH[b] === a) return 'b_sinh_a';
  if (ELEMENT_KHAC[a] === b) return 'a_khac_b';
  return 'b_khac_a';
}

export function getNapAm(canIndex: number, chiIndex: number): { name: string; element: Element } {
  // Find sexagenary index 0..59
  let sexa = 0;
  for (let i = 0; i < 60; i++) {
    if (i % 10 === canIndex && i % 12 === chiIndex) {
      sexa = i;
      break;
    }
  }
  return NAP_AM_30[Math.floor(sexa / 2)];
}

export function getCanChiName(canIndex: number, chiIndex: number): string {
  return `${THIEN_CAN[mod10(canIndex)]} ${DIA_CHI[mod12(chiIndex)]}`;
}
