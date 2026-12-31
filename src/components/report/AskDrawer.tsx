import { Sparkles, X } from 'lucide-react';

interface AskDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function AskDrawer({ open, onClose }: AskDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-[#221E1C]/45 backdrop-blur-[2px] p-0 sm:p-4 animate-fade-up"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-[#FDFBF6] border border-[#74624C]/25 shadow-2xl p-6 text-center relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#EDE4D2] text-[#5C5249] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-12 h-12 mx-auto rounded-full bg-[#FAF2E2] border border-[#B68942]/35 flex items-center justify-center mb-3">
          <Sparkles className="w-5 h-5 text-[#B68942]" />
        </div>

        <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-[#FAF2E2] border border-[#B68942]/35 font-ui text-[10.5px] font-semibold uppercase tracking-widest text-[#8C621B]">
          Đang phát triển
        </span>

        <h3 className="font-display text-2xl italic font-semibold text-[#221E1C] mt-2.5">
          Hỏi đáp chuyên sâu
        </h3>

        <p className="font-body text-[14.5px] leading-relaxed text-[#453D36] mt-2.5">
          Tính năng hỏi đáp chuyên sâu theo từng tình huống cụ thể trên lá số của bạn hiện đang được{' '}
          <strong className="font-semibold text-[#106463]">Tử Vi AVH</strong> phát triển và sẽ sớm ra mắt miễn phí.
        </p>

        <div className="mt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-7 py-2.5 rounded-full bg-[#188E8C] text-white font-ui text-xs font-semibold hover:bg-[#106463] transition-colors cursor-pointer"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
}
