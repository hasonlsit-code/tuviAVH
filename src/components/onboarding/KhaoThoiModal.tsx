import { useMemo, useState } from 'react';
import { CheckCircle2, Compass, RotateCcw, X } from 'lucide-react';
import {
  buildKhaoThoiQuestions,
  evaluateKhaoThoi,
  KHAO_THOI_WINDOWS,
} from '../../lib/astrology/khaothoi';
import type { Gender } from '../../lib/astrology/types';

interface KhaoThoiModalProps {
  open: boolean;
  onClose: () => void;
  day: number;
  month: number;
  year: number;
  gender: Gender;
  tzOffset: number;
  onPickHour: (hourSlot: number) => void;
}

export function KhaoThoiModal({
  open,
  onClose,
  day,
  month,
  year,
  gender,
  tzOffset,
  onPickHour,
}: KhaoThoiModalProps) {
  const [windowId, setWindowId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);

  const questions = useMemo(() => buildKhaoThoiQuestions(), []);
  const selectedWindow = KHAO_THOI_WINDOWS.find((w) => w.id === windowId);

  const candidates = useMemo(() => {
    if (!selectedWindow || !showResults) return [];
    return evaluateKhaoThoi(
      { day, month, year, gender, tzOffset },
      selectedWindow.slots,
      answers,
    );
  }, [selectedWindow, showResults, day, month, year, gender, tzOffset, answers]);

  if (!open) return null;

  const reset = () => {
    setWindowId(null);
    setAnswers({});
    setShowResults(false);
  };

  const allAnswered = questions.every((q) => Boolean(answers[q.id]));

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-[#221E1C]/50 backdrop-blur-[2px] p-0 sm:p-4 animate-fade-up"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[#FDFBF6] border border-[#74624C]/25 shadow-2xl p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-ui text-[11px] font-semibold uppercase tracking-widest text-[#188E8C]">
              <Compass className="w-3.5 h-3.5" /> Khảo thời định giờ sinh
            </span>
            <h3 className="font-display text-2xl italic font-semibold text-[#221E1C] mt-0.5">
              Xác định giờ sinh sát nhất
            </h3>
            <p className="font-ui text-[12px] text-[#6F6258] mt-0.5">
              Ngày sinh: {day}/{month}/{year} · {gender === 'male' ? 'Nam' : 'Nữ'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng khảo thời"
            className="p-1.5 rounded-full hover:bg-[#EDE4D2] text-[#5C5249] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!windowId && (
          <div className="space-y-2.5">
            <p className="font-body text-[14.5px] text-[#453D36] mb-3">
              Gia đình bạn còn nhớ bạn sinh vào khoảng buổi nào trong ngày không?
            </p>
            {KHAO_THOI_WINDOWS.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setWindowId(w.id)}
                className="w-full px-4 py-3 rounded-xl border border-[#74624C]/20 bg-[#F7F2E7]/70 hover:bg-[#E6F6F5] hover:border-[#188E8C]/50 text-left flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="font-display text-[17px] font-medium text-[#221E1C]">{w.label}</span>
                <span className="font-ui text-[12px] font-medium text-[#188E8C]">{w.range}</span>
              </button>
            ))}
          </div>
        )}

        {windowId && !showResults && (
          <div className="space-y-5">
            {questions.map((q, qi) => (
              <div key={q.id}>
                <p className="font-ui text-[12.5px] font-semibold text-[#221E1C] mb-2">
                  {qi + 1}. {q.prompt}
                </p>
                <div className="space-y-1.5">
                  {q.options.map((opt) => {
                    const active = answers[q.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border font-ui text-[12.5px] leading-snug transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#E6F6F5] border-[#188E8C] text-[#106463] font-medium'
                            : 'bg-[#FDFBF6] border-[#74624C]/20 text-[#453D36] hover:bg-[#F5EEE0]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full font-ui text-xs text-[#6F6258] hover:bg-[#EDE4D2] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Chọn lại buổi
              </button>
              <button
                type="button"
                disabled={!allAnswered}
                onClick={() => setShowResults(true)}
                className="px-5 py-2.5 rounded-full bg-[#188E8C] text-white font-ui text-xs font-semibold hover:bg-[#106463] disabled:opacity-40 transition-colors cursor-pointer"
              >
                Đối chiếu lá số ứng viên →
              </button>
            </div>
          </div>
        )}

        {showResults && (
          <div className="space-y-3">
            <p className="font-body text-[14px] text-[#5C5249]">
              Dựa trên 3 đặc điểm bạn chọn, dưới đây là thứ hạng mức độ tương thích của từng canh giờ trong khung{' '}
              <strong>{selectedWindow?.label}</strong>:
            </p>
            {candidates.map((c, idx) => (
              <div
                key={c.hourSlot}
                className={`p-3.5 rounded-xl border ${
                  idx === 0
                    ? 'bg-[#E6F6F5]/80 border-[#188E8C]'
                    : 'bg-[#F7F2E7]/65 border-[#74624C]/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="font-display text-lg font-semibold text-[#221E1C]">
                      {c.label} ({c.range})
                    </span>
                    {idx === 0 && (
                      <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#188E8C] text-white font-ui text-[10px] font-semibold">
                        <CheckCircle2 className="w-3 h-3" /> Khớp nhất
                      </span>
                    )}
                  </div>
                  <span className="font-ui text-sm font-bold text-[#106463]">{c.matchScore}%</span>
                </div>
                <p className="font-ui text-[12px] text-[#453D36] mt-1 leading-relaxed">{c.summary}</p>
                <button
                  type="button"
                  onClick={() => {
                    onPickHour(c.hourSlot);
                    onClose();
                  }}
                  className={`mt-2.5 px-3.5 py-1.5 rounded-full font-ui text-[11.5px] font-semibold transition-colors cursor-pointer ${
                    idx === 0
                      ? 'bg-[#188E8C] text-white hover:bg-[#106463]'
                      : 'border border-[#188E8C]/45 text-[#106463] hover:bg-[#E6F6F5]'
                  }`}
                >
                  Chọn giờ này
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={reset}
              className="w-full py-2 font-ui text-xs text-[#6F6258] hover:text-[#221E1C] cursor-pointer"
            >
              Khảo thời lại với buổi khác
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
