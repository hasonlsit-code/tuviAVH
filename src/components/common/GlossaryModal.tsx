import { BookOpen, X } from 'lucide-react';
import { GLOSSARY } from '../../lib/astrology/constants';

interface GlossaryModalProps {
  termKey: string | null;
  onClose: () => void;
}

export function GlossaryModal({ termKey, onClose }: GlossaryModalProps) {
  if (!termKey) return null;
  const entry = GLOSSARY[termKey];
  if (!entry) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-[#221E1C]/45 backdrop-blur-[2px] p-0 sm:p-4 animate-fade-up"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-[#FDFBF6] border border-[#74624C]/25 shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <span className="inline-flex items-center gap-1.5 font-ui text-[11px] font-semibold tracking-wider uppercase text-[#188E8C]">
              <BookOpen className="w-3.5 h-3.5" />
              {entry.category}
            </span>
            <h3 className="font-display text-2xl italic font-semibold text-[#221E1C] mt-1">
              {entry.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng giải nghĩa"
            className="p-1.5 rounded-full hover:bg-[#EDE4D2] text-[#5C5249] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="font-body text-[15px] leading-relaxed text-[#453D36]">
          {entry.desc}
        </p>
        <div className="mt-5 pt-3.5 border-t border-[#74624C]/15 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-[#188E8C] text-white font-ui text-xs font-medium hover:bg-[#106463] transition-colors cursor-pointer"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
}

// Ordered longest-first so multi-word terms match before single words
const SORTED_TERMS = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length);
const TERM_REGEX = new RegExp(
  `(\\*\\*[^*]+\\*\\*|\\b(?:${SORTED_TERMS.map((t) =>
    t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
  ).join('|')})\\b)`,
  'g',
);

const CAN_PREFIXES = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];

export function RichText({
  text,
  onSelectTerm,
}: {
  text: string;
  onSelectTerm: (term: string) => void;
}) {
  const parts = text.split(TERM_REGEX);
  const seenInParagraph = new Set<string>();

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={idx} className="font-semibold text-[#1E1A18]">
              {part.slice(2, -2)}
            </strong>
          );
        }
        // Do not link "Thân" when it is part of a Can-Chi year/branch (e.g., "Mậu Thân")
        const prev = idx > 0 ? parts[idx - 1] : '';
        const isCanChiBranch =
          part === 'Thân' && CAN_PREFIXES.some((can) => prev.trimEnd().endsWith(can));
        if (GLOSSARY[part] && !seenInParagraph.has(part) && !isCanChiBranch) {
          seenInParagraph.add(part);
          return (
            <button
              key={idx}
              type="button"
              className="glossary-term inline font-inherit text-inherit p-0 m-0 bg-transparent border-0"
              onClick={() => onSelectTerm(part)}
            >
              {part}
            </button>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </>
  );
}
