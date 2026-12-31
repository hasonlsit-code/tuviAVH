import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, BookOpen, ChevronUp, List, X } from 'lucide-react';
import type { ReportChapter } from '../lib/astrology/types';

interface GuideProps {
  chapters: ReportChapter[];
  onBack: () => void;
  actions: ReactNode;
  year: number;
}

export function ReadingGuide({ chapters, onBack, actions, year }: GuideProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(-1);
  const active = chapters[current];

  useEffect(() => {
    const main = document.getElementById('ban-luan')!;
    const sections = Array.from(main.querySelectorAll<HTMLElement>('.chapter'));
    const entries = main.querySelectorAll('.chapter-intro, .chapter article, .chapter .manuscript-card, .reading-end');
    let observer: IntersectionObserver | undefined;
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      observer = new IntersectionObserver((changes, io) => {
        for (const {target, isIntersecting, boundingClientRect} of changes) {
          if (isIntersecting || boundingClientRect.top < 0) {
            target.classList.add('ink-visible');
            io.unobserve(target);
          }
        }
      }, {rootMargin: '0px 0px 8px 0px'});
      entries.forEach(el => observer!.observe(el));
      main.classList.add('reveal-ready');
    }
    let frame = 0;
    const measure = () => {
      frame = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const line = Math.min(200, innerHeight * .32);
      let index = -1;
      for (let i = 0; i < sections.length; i++) {
        if (sections[i].getBoundingClientRect().top > line) break;
        index = i;
      }
      if (window.scrollY >= max - 3) index = sections.length - 1;
      setCurrent(index);
      if (bar.current) bar.current.style.transform =
        'scaleX(' + Math.min(1, Math.max(0, window.scrollY / max)) + ')';
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(measure); };
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(queue);
    resize?.observe(main);
    window.addEventListener('scroll', queue, {passive: true});
    window.addEventListener('resize', queue);
    measure();
    return () => {
      observer?.disconnect();
      resize?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      main.classList.remove('reveal-ready');
    };
  }, [chapters]);

  function alignCurrent(nav: HTMLElement | null) {
    const link = nav?.querySelector<HTMLElement>('[aria-current]');
    if (!nav || !link) return;
    const area = nav.getBoundingClientRect();
    const row = link.getBoundingClientRect();
    if (row.top < area.top || row.bottom > area.bottom)
      nav.scrollTop += row.top - area.top - area.height / 2 + row.height / 2;
  }

  useEffect(() => { alignCurrent(rail.current); }, [current]);
  const links = (sheet: boolean) => (
    <>
      <a href="#ban-luan" aria-current={!active ? 'location' : undefined}
        onClick={() => dialog.current?.close()}>
        <BookOpen size={16} /> Tổng quan
      </a>
      {chapters.map((chapter, i) => (
        <div key={chapter.id}>
          {(i === 0 || chapters[i-1].group !== chapter.group) && (
            <h3>{chapter.group === 'annual' ? 'Vận hạn ' + year : 'Luận giải cuộc đời'}</h3>
          )}
          <a href={'#' + chapter.id} onClick={() => dialog.current?.close()}
            aria-current={current === i ? 'location' : undefined} title={chapter.tocSubtitle}>
            <span>{chapter.number}</span>
            <div>{chapter.tocTitle}{sheet && <small>{chapter.tocSubtitle}</small>}</div>
          </a>
        </div>
      ))}
    </>
  );

  return (
    <>
      <header className="reading-top no-print">
        <div className="reading-tools">
          <button type="button" onClick={onBack} aria-label="Quay lại"><ArrowLeft size={19}/></button>
          <a className="avh-brand" href="#ban-luan" aria-label="Về đầu bản luận" data-reading={!!active}>
            <ChevronUp size={19} className="return-mark"/>
            <img src="/avh-logo.png" alt="" width="28" height="28" />
            <span>Tử Vi <em>AVH</em></span>
          </a>
          <span className="reading-current" key={active?.id ?? 'intro'}>
            {active && <b>{active.number}</b>}{active?.tocTitle ?? 'Tổng quan'}
          </span>
          <button className="contents-trigger" type="button" aria-label="Mở mục lục"
            aria-haspopup="dialog" onClick={() => {
              dialog.current?.showModal();
              alignCurrent(dialog.current?.querySelector('nav') ?? null);
            }}>
            <List size={18}/> Mục lục
          </button>
          {actions}
        </div>
        <div ref={bar} className="reading-progress" />
      </header>
      <aside className="guide-rail no-print">
        <h2>Mục lục</h2>
        <nav aria-label="Mục lục bản luận" className="chapter-links" ref={rail}>{links(false)}</nav>
      </aside>
      <dialog className="contents-sheet no-print" aria-labelledby="sheet-title" ref={dialog}
        onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
        <div>
          <header><h2 id="sheet-title">Mục lục</h2>
            <button aria-label="Đóng mục lục" onClick={() => dialog.current?.close()}><X size={20} /></button>
          </header>
          <nav className="chapter-links" aria-label="Chọn chương">{links(true)}</nav>
        </div>
      </dialog>
      {active && <a className="scroll-up no-print" href="#ban-luan" aria-label="Lên đầu trang">
        <ChevronUp size={19} />
      </a>}
    </>
  );
}
