import { useEffect, useRef } from 'react';

export interface WheelOption<T extends number | string> {
  value: T;
  label: string;
  sublabel?: string;
}

interface WheelPickerProps<T extends number | string> {
  items: WheelOption<T>[];
  value: T;
  onChange: (value: T) => void;
  itemHeight?: number;
  visibleRows?: number;
  ariaLabel?: string;
  className?: string;
}

export function WheelPicker<T extends number | string>({
  items,
  value,
  onChange,
  itemHeight = 44,
  visibleRows = 5,
  ariaLabel,
  className = '',
}: WheelPickerProps<T>) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<number | null>(null);
  const isUserScrollingRef = useRef(false);
  const lastProgrammaticIdxRef = useRef<number>(-1);

  const half = Math.floor(visibleRows / 2);
  const padY = half * itemHeight;
  const height = visibleRows * itemHeight;

  const selectedIndex = Math.max(
    0,
    items.findIndex((i) => i.value === value),
  );

  // Sync scroll position on mount and when value changes externally
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (isUserScrollingRef.current && lastProgrammaticIdxRef.current === selectedIndex) {
      return;
    }
    const targetTop = selectedIndex * itemHeight;
    if (Math.abs(el.scrollTop - targetTop) > 2) {
      lastProgrammaticIdxRef.current = selectedIndex;
      el.scrollTo({ top: targetTop, behavior: el.scrollTop === 0 ? 'auto' : 'smooth' });
    }
  }, [selectedIndex, itemHeight, items.length]);

  const commitNearest = () => {
    const el = scrollRef.current;
    if (!el || items.length === 0) return;
    const rawIdx = Math.round(el.scrollTop / itemHeight);
    const clamped = Math.max(0, Math.min(items.length - 1, rawIdx));
    lastProgrammaticIdxRef.current = clamped;
    isUserScrollingRef.current = false;
    const nextItem = items[clamped];
    if (nextItem && nextItem.value !== value) {
      onChange(nextItem.value);
    }
    const exactTop = clamped * itemHeight;
    if (Math.abs(el.scrollTop - exactTop) > 1) {
      el.scrollTo({ top: exactTop, behavior: 'smooth' });
    }
  };

  const handleScroll = () => {
    isUserScrollingRef.current = true;
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(commitNearest, 95);
  };

  const handleSelectClick = (idx: number) => {
    const el = scrollRef.current;
    const item = items[idx];
    if (!item) return;
    lastProgrammaticIdxRef.current = idx;
    isUserScrollingRef.current = false;
    onChange(item.value);
    if (el) {
      el.scrollTo({ top: idx * itemHeight, behavior: 'smooth' });
    }
  };

  return (
    <div
      className={`relative select-none overflow-hidden rounded-2xl ${className}`}
      style={{ height }}
      role="listbox"
      aria-label={ariaLabel}
    >
      {/* Top parchment fade mask */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-10"
        style={{
          height: padY,
          background:
            'linear-gradient(to bottom, rgba(247, 242, 231, 0.96) 10%, rgba(247, 242, 231, 0.65) 55%, rgba(247, 242, 231, 0) 100%)',
        }}
      />

      {/* Bottom parchment fade mask */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10"
        style={{
          height: padY,
          background:
            'linear-gradient(to top, rgba(247, 242, 231, 0.96) 10%, rgba(247, 242, 231, 0.65) 55%, rgba(247, 242, 231, 0) 100%)',
        }}
      />

      {/* Active center jade hairline slot */}
      <div
        className="pointer-events-none absolute inset-x-1 z-[5] rounded-xl border-y border-[#188E8C]/35 bg-[#188E8C]/[0.06]"
        style={{ top: padY, height: itemHeight }}
      />

      {/* Scrollable drum */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="wheel-scroll h-full overflow-y-auto snap-y snap-mandatory"
        style={{ paddingTop: padY, paddingBottom: padY }}
      >
        {items.map((item, idx) => {
          const distance = Math.abs(idx - selectedIndex);
          const isSelected = distance === 0;
          return (
            <button
              key={String(item.value)}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => handleSelectClick(idx)}
              className="snap-center w-full flex flex-col items-center justify-center transition-all duration-150 cursor-pointer bg-transparent border-0"
              style={{
                height: itemHeight,
                opacity: isSelected ? 1 : distance === 1 ? 0.56 : 0.28,
                transform: isSelected ? 'scale(1.04)' : distance === 1 ? 'scale(0.95)' : 'scale(0.88)',
              }}
            >
              <span
                className={`leading-tight whitespace-nowrap ${
                  isSelected
                    ? 'font-display text-[20px] font-semibold text-[#1E1A18]'
                    : 'font-ui text-[15px] font-medium text-[#5C5249]'
                }`}
              >
                {item.label}
              </span>
              {item.sublabel && (
                <span
                  className={`font-ui text-[10.5px] leading-tight ${
                    isSelected ? 'text-[#188E8C] font-medium' : 'text-[#8A7E72]'
                  }`}
                >
                  {item.sublabel}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
