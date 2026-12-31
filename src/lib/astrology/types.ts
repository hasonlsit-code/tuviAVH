export type Gender = 'male' | 'female';
export type Element = 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ';
export type StarBrightness = 'M' | 'V' | 'Đ' | 'B' | 'H';
export type StarKind = 'main' | 'good' | 'bad' | 'neutral' | 'transform' | 'yearly';

export interface CalibrationContext {
  relationship: 'single' | 'dating' | 'relationship' | 'married' | 'other';
  work: 'employed' | 'business' | 'job_seeking' | 'studying' | 'other';
  concern: 'career' | 'wealth' | 'love' | 'family' | 'direction' | 'health';
}

export interface BirthInput {
  name: string;
  gender: Gender;
  day: number;
  month: number;
  year: number;
  hourSlot: number; // 0..12 (0 = Tý sớm 0h-1h, 1..11 = Sửu..Hợi, 12 = Tý muộn 23h-24h)
  viewYear: number;
  tzOffset?: number; // default 7 (Vietnam UTC+7), 8 for South VN 1960-1975
  calibration?: CalibrationContext;
}

export interface LunarDate {
  day: number;
  month: number;
  year: number;
  leap: boolean;
  effectiveMonth: number;
  yearCan: number;
  yearChi: number;
  monthCan: number;
  monthChi: number;
  dayCan: number;
  dayChi: number;
  hourCan: number;
  hourChi: number;
  jd: number;
  shiftedNextDay: boolean;
}

export interface StarItem {
  name: string;
  element: Element;
  kind: StarKind;
  brightness?: StarBrightness;
  polarity?: '+' | '-';
  layer: 'natal' | 'daivan' | 'yearly';
  isTuHoa?: 'Lộc' | 'Quyền' | 'Khoa' | 'Kỵ';
}

export interface PhiTinhFlow {
  type: 'Lộc' | 'Quyền' | 'Khoa' | 'Kỵ';
  starName: string;
  fromPalace: number;
  toPalace: number;
}

export interface Palace {
  index: number; // 0 = Tý .. 11 = Hợi
  chi: string;
  can: string;
  canIndex: number;
  element: Element;
  polarity: '+' | '-';
  name: string; // e.g. 'MỆNH', 'PHỤ MẪU' ...
  shortName: string; // e.g. 'Mệnh', 'Phụ'
  isMenh: boolean;
  isThan: boolean;
  mainStars: StarItem[];
  goodStars: StarItem[];
  badStars: StarItem[];
  otherStars: StarItem[];
  yearlyStars: StarItem[];
  daiVanTuHoaStars: StarItem[];
  trangSinh: string;
  daiVanStart: number;
  daiVanEnd: number;
  isCurrentDaiVan: boolean;
  isCurrentLuuNien: boolean;
  daiVanLabel: string; // e.g. 'ĐV. Phúc'
  luuNienLabel: string; // e.g. 'LN. Tài'
  tieuHanChi: string;
  monthlyLimit: number; // 1..12
  hasTuan: boolean;
  hasTriet: boolean;
  isVoChinhDieu: boolean;
  borrowedMainStars: StarItem[]; // from opposite palace when Vô Chính Diệu
}

export interface TuViChart {
  input: BirthInput;
  lunar: LunarDate;
  viewYear: number;
  viewYearCan: number;
  viewYearChi: number;
  viewYearCanChi: string;
  ageMu: number;
  genderLabel: 'Dương Nam' | 'Âm Nam' | 'Dương Nữ' | 'Âm Nữ';
  yearCanChi: string;
  monthCanChi: string;
  dayCanChi: string;
  hourCanChi: string;
  hourLabel: string;
  napAm: string;
  napAmElement: Element;
  cucNum: number;
  cucName: string;
  cucElement: Element;
  menhCucRelation: string;
  amDuongHarmony: string;
  menhPos: number;
  thanPos: number;
  thanPalaceName: string;
  currentDaiVanPalace: number;
  currentLuuNienPalace: number;
  tuanIndices: [number, number];
  trietIndices: [number, number];
  chuMenh: string;
  chuThan: string;
  palaces: Palace[]; // length 12, indexed by Địa Chi 0=Tý..11=Hợi
  daiVanPhiTinh: PhiTinhFlow[];
  luuNienPhiTinh: PhiTinhFlow[];
  natalPhiTinh: PhiTinhFlow[];
}

export interface BaZiPillar {
  label: 'Năm' | 'Tháng' | 'Ngày' | 'Giờ';
  can: string;
  chi: string;
  canIndex: number;
  chiIndex: number;
  canElement: Element;
  chiElement: Element;
  hiddenStems: { can: string; element: Element; weight: number }[];
  napAm: string;
  tenGod: string;
}

export interface BaZiChart {
  pillars: [BaZiPillar, BaZiPillar, BaZiPillar, BaZiPillar];
  dayMaster: string;
  dayMasterElement: Element;
  dayMasterStrength: 'Vượng' | 'Trung hòa' | 'Nhược';
  elementScores: Record<Element, number>;
  elementPercents: Record<Element, number>;
  dungThan: Element[];
  hyThan: Element[];
  kyThan: Element[];
  favorableCareers: string[];
  summary: string;
}

export interface FormationItem {
  id: string;
  name: string;
  polarity: 'auspicious' | 'mixed' | 'caution';
  palaceFocus: string;
  starsInvolved: string[];
  description: string;
  advice: string;
}

export interface PalaceScore {
  palaceIndex: number;
  name: string;
  shortName: string;
  score: number; // 0..100
  displayScore: number; // 0..30 scale (aesthetic radar)
  percentile: number; // e.g. 7 means Top 7%
  tier: 'Rất đẹp' | 'Tốt' | 'Khá' | 'Trung bình' | 'Cần lưu ý';
  reasons: string[];
}

export interface YearForecastPoint {
  year: number;
  canChi: string;
  ageMu: number;
  score: number; // 0..100
  tuViScore: number;
  baZiScore: number;
  label: 'Năm đại cát' | 'Năm tốt' | 'Năm bình hòa' | 'Năm thử thách' | 'Năm cần thận trọng';
  tone: 'great' | 'good' | 'neutral' | 'challenge' | 'caution';
  daiVanPalaceName: string;
  luuNienPalaceName: string;
  keyHighlight: string;
}

export interface LifeStageScore {
  id: 'tien' | 'trung' | 'hau';
  label: string;
  ageRange: string;
  score: number; // 0..100
  rating: 'Rất sáng' | 'Thuận lợi' | 'Ổn định' | 'Rèn luyện';
  desc: string;
  palacesText: string;
}

export interface ChartScores {
  palaces: PalaceScore[]; // indexed 0..11 by Địa Chi
  rankedPalaces: PalaceScore[]; // descending
  topThree: PalaceScore[];
  bestPalace: PalaceScore;
  cautionPalace: PalaceScore;
  overallScore: number;
  yearCurve: YearForecastPoint[]; // 2025..2034
  lifeStages: [LifeStageScore, LifeStageScore, LifeStageScore];
}

export interface ReportSubsection {
  id: string;
  title: string;
  basis: string;
  paragraphs: string[];
  bullets?: string[];
  starsCited?: string[];
  isAdvice?: boolean;
}

export interface ReportChapter {
  number: string; // '01'..'13'
  id: string;
  group: 'lifetime' | 'annual';
  tocTitle: string;
  tocSubtitle: string;
  title: string;
  subtitle: string;
  subsections: ReportSubsection[];
  aiEnhanced?: boolean;
}

export interface FullReportData {
  chart: TuViChart;
  bazi: BaZiChart;
  formations: FormationItem[];
  scores: ChartScores;
  chapters: ReportChapter[];
  masterSummary: string;
  generatedAt: string;
}
