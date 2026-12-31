import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronsDown } from 'lucide-react';
import { PALACE_TITLE_CASE } from '../lib/astrology/constants';
import type { FullReportData, PalaceScore, YearForecastPoint } from '../lib/astrology/types';
import { Landscape } from './Landscape';
import { monthlyReadings, topicReadings, type MonthReading } from './storyData';
import { MonthlyCurve, ElementRing } from './StoryCharts';
import './story.css';

const elements = {
  Kim: ['Kim gợi đến sự tinh lọc.', 'Bớt đi một điều thừa, bạn sẽ thấy rõ hơn điều mình muốn giữ.'],
  Mộc: ['Mộc gợi hình ảnh một mầm cây.', 'Có những ngày, tiến bộ chỉ là bén rễ sâu hơn một chút.'],
  Thủy: ['Thủy mang hình ảnh dòng nước.', 'Bạn có thể đổi lối đi mà vẫn giữ nguyên nơi mình muốn đến.'],
  Hỏa: ['Hỏa gợi hình ảnh một ngọn lửa.', 'Điều gì khiến bạn vẫn thấy háo hức mỗi khi bắt tay vào làm?'],
  Thổ: ['Thổ gợi đến đất dưới chân mình.', 'Đôi khi, một thói quen nhỏ mỗi ngày lại là nền móng vững nhất.'],
};

// Same order as the twelve palace roles, starting at Mệnh.
const themes = [
  ['Cách bạn nhìn mình', 'Một quyết định gần đây có thật sự xuất phát từ điều bạn muốn?'],
  ['Sợi dây với cha mẹ', 'Có câu chuyện cũ nào của gia đình mà bạn vẫn muốn được nghe?'],
  ['Cội nguồn và sự bình yên', 'Điều gì giúp bạn tìm lại cảm giác bình yên sau một ngày dài?'],
  ['Nơi bạn gọi là nhà', 'Bạn muốn thay đổi góc nhỏ nào để mỗi lần về nhà đều thấy dễ chịu hơn?'],
  ['Con đường sự nghiệp', 'Công việc nào khiến bạn quên cả thời gian khi làm?'],
  ['Những người đồng hành', 'Ai là người bạn muốn cùng bắt tay làm một điều mới?'],
  ['Những bước chân ra ngoài', 'Lần gần nhất bạn thử đến một nơi xa lạ, bạn đã học được gì?'],
  ['Nhịp sống hằng ngày', 'Lịch của bạn còn chỗ cho một khoảng nghỉ thật sự không?'],
  ['Cách bạn dùng tiền', 'Khoản chi nào gần đây mang lại cho bạn nhiều niềm vui nhất?'],
  ['Sự gắn bó giữa các thế hệ', 'Bạn muốn truyền lại điều gì cho thế hệ sau?'],
  ['Sự đồng điệu trong tình yêu', 'Bạn cảm thấy mình được yêu thương nhất vào lúc nào?'],
  ['Tình thân giữa anh chị em', 'Bạn có đang nhớ một người thân lâu rồi chưa trò chuyện?'],
];

const notes = {
  career: ['Sự nghiệp', 'Một việc bạn muốn làm tốt hơn', 'Hãy chọn một kỹ năng mà bạn có thể thử ngay trong công việc tuần này.'],
  wealth: ['Tài chính', 'Một điều đáng để dành', 'Nếu chỉ chọn một mục tiêu để dành dụm trong năm nay, bạn sẽ chọn điều gì?'],
  love: ['Tình cảm', 'Một lời chưa nói', 'Có điều gì bạn vẫn mong người kia hiểu, nhưng chưa từng nói thành lời?'],
  family: ['Gia đình', 'Một bữa cơm cùng nhau', 'Lần tới khi ngồi bên người thân, bạn muốn hỏi họ điều gì đầu tiên?'],
  direction: ['Định hướng', 'Một bước nhỏ để bắt đầu', 'Nếu được thử một điều trong bảy ngày mà chưa cần cam kết lâu dài, bạn sẽ thử gì?'],
  health: ['Sức khỏe', 'Một khoảng dành cho mình', 'Giữa những việc đã hẹn với mọi người, bạn muốn dành lúc nào cho riêng mình?'],
};

const advice = {
  great: 'Bạn muốn dành khoảng thuận lợi này cho dự định nào nhất?',
  good: 'Hãy chọn một dự định đã ấp ủ đủ lâu để thử bước đầu tiên.',
  neutral: 'Bạn có thể dành năm này để hoàn thành một việc còn dang dở.',
  challenge: 'Chia việc lớn thành từng chặng sẽ giúp bạn dễ đổi hướng khi cần.',
  caution: 'Hãy cho mình thêm thời gian cân nhắc trước một thay đổi lớn.',
};

const seasons = [
  { art: 'spring', title: 'Mùa xuân' }, { art: 'summer', title: 'Mùa hạ' },
  { art: 'autumn', title: 'Mùa thu' }, { art: 'winter', title: 'Mùa đông' },
] as const;

function storyPages(report: FullReportData) {
  const { chart, scores, bazi } = report;
  const months = monthlyReadings(report);
  const strongest = Object.entries(bazi.elementPercents).sort((a,b) => b[1]-a[1]);
  const dominant = strongest.filter(entry => entry[1] === strongest[0][1]).map(entry => entry[0]);
  const year = scores.yearCurve.find(p => p.year === chart.viewYear)!;
  const peak = scores.yearCurve.reduce((a, b) => a.score >= b.score ? a : b);
  const role = (p: PalaceScore) => (p.palaceIndex - chart.menhPos + 12) % 12;
  const best = role(scores.bestPalace);
  const gentle = role(scores.cautionPalace);
  const note = notes[chart.input.calibration?.concern ?? 'direction'] ?? notes.direction;
  const [image, thought] = elements[chart.napAmElement];

  return [
    { art: 'sun', label: 'Câu chuyện của', title: chart.input.name,
      line: 'Sinh năm ' + chart.yearCanChi + ', giờ ' + chart.palaces[chart.lunar.hourChi].chi + '.',
      detail: 'Từ khoảnh khắc ấy, điều gì theo bạn đến năm ' + year.year + '?' },
    { art: chart.napAmElement, label: 'Bản mệnh · Hành ' + chart.napAmElement, title: chart.napAm,
      line: image, detail: thought },
    { art: 'elements', label: 'Ngũ hành · Bát tự', title: 'Nhật chủ ' + bazi.dayMaster + ' ' + bazi.dayMasterElement,
      line: dominant.join(' và ') + ' chiếm tỷ lệ cao nhất trong Bát tự của bạn.',
      detail: 'Để cân bằng các hành, lá số gợi ý bổ sung yếu tố ' + bazi.dungThan.join(' và ') + '.' },
    { art: 'stars', label: 'Điểm tựa · Cung ' + PALACE_TITLE_CASE[best], title: themes[best][0],
      line: 'Trong 12 cung, ' + PALACE_TITLE_CASE[best] + ' nổi bật nhất với ' + scores.bestPalace.score + '/100 điểm.',
      detail: themes[best][1] },
    { art: 'moon', label: 'Góc cần chăm chút · Cung ' + PALACE_TITLE_CASE[gentle], title: themes[gentle][0],
      line: 'Đây là nơi lá số gợi ý bạn dành thêm chút thời gian.',
      detail: themes[gentle][1] },
    { art: 'compass', label: 'Năm ' + year.canChi + ' · ' + year.year, title: year.label,
      line: 'Lưu niên đi qua cung ' + PALACE_TITLE_CASE[role(scores.palaces[chart.currentLuuNienPalace])] + '.',
      detail: advice[year.tone] },
    ...topicReadings(report),
    { art: 'months', label: 'Vận hạn 12 tháng · ' + year.year, title: 'Nhịp năm ' + year.canChi, months },
    ...seasons.map((season, index) => ({
      ...season, label: 'Tháng ' + (index*3+1) + ' – ' + (index*3+3) + ' âm lịch · ' + year.year,
      months: months.slice(index*3, index*3+3),
    })),
    { art: 'curve', label: 'Hành trình ' + scores.yearCurve[0].year + ' – ' + scores.yearCurve.at(-1)!.year,
      title: 'Dấu mốc ' + peak.year,
      line: 'Năm ' + peak.canChi + ' đạt ' + peak.score + '/100 điểm, cao nhất trong 10 năm trên biểu đồ.',
      detail: peak.year === year.year ? 'Dấu mốc ấy trùng với năm bạn đang xem.' : 'Bạn muốn nhớ điều gì khi nhìn lại năm ấy?' },
    { art: 'lotus', label: 'Lời nhắn · ' + note[0], title: note[1], line: note[2],
      detail: 'Mỗi lá số là một góc nhìn. Bạn là người chọn bước tiếp theo.' },
  ] as const;
}

const drawings = {
  career: 'M36 106h108l-14 16H57zM87 103V39l-6 9-28 48h34m8-46q23 14 32 45H95zM90 40l21 6-21 7M40 130q12-7 24 0t24 0 24 0 24 0',
  wealth: 'M73 68a32 32 0 1 1 63 6q-3 13-14 20M81 67a24 24 0 1 1 41 17M97 58h16v16H97zM42 85a30 10 0 1 0 60 0 30 10 0 1 0-60 0M42 85v32a30 10 0 0 0 60 0V85M42 96a30 10 0 0 0 60 0M42 107a30 10 0 0 0 60 0',
  love: 'M90 126C73 111 40 92 40 68c0-26 30-34 50-9 20-25 50-17 50 9 0 24-33 43-50 58ZM90 59c-14 17-14 31 0 39 14-8 14-22 0-39ZM71 116Q93 88 111 116',
  spring: 'M47 133Q57 95 105 82t30-25M76 96Q53 93 50 66q28 0 26 30ZM94 86q8 23 31 15-8-20-31-15ZM89 57c-23-17 17-35 13-6 20-19 34 15 8 13 18 24-20 31-14 7-17 18-30-11-7-14Z',
  summer: 'M59 92a31 31 0 1 1 62 0M90 49V34M62 58l-9-11m65 11 9-11M46 79l-10-3m98 3 10-3M34 99q14-9 28 0t28 0 28 0 28 0M42 111q12-9 24 0t24 0 24 0 24 0M57 123q11-9 22 0t22 0 22 0',
  autumn: 'M117 94a37 37 0 1 0-52-11M44 131q17-23 51-26t44-29M57 116Q47 72 91 60q11 45-34 56ZM57 116l24-39m-9 16-4-11m-3 22 14-6M91 106q20 31 44 10-15-16-44-10Z',
  winter: 'M91 38l-24 32h13L56 97h18l-26 25h85l-26-25h18l-24-27h13zM91 90v47M66 137h50M48 53v16m-8-8h16m68 10h14m-7-7v14',
  sun: 'M55 93a35 35 0 1 1 70 0M33 95h114M43 102h77m7 0h11M63 109h54M76 116h27M90 43v-9m-28 19-7-8m62 7 7-8M46 75l-9-3m97 3 9-3',
  Kim: 'M44 76l23-23h46l23 23-46 50zM44 76h92M67 53l-4 23 27 50 27-50-4-23M63 76l27-23 27 23',
  Mộc: 'M84 131c0-54 26-69 41-82m-38 53Q76 53 134 41q-3 59-47 61ZM85 117Q83 76 44 79q2 34 41 38ZM84 117 59 92',
  Thủy: 'M90 37c-8 20-34 44-34 63a34 34 0 0 0 68 0c0-19-26-43-34-63ZM67 102q2 18 21 21M56 98q17-15 34-2t33 0',
  Hỏa: 'M91 39q28 36 7 56 15-4 20-22c37 77-70 83-59 23q2-9 11-21 0 11 8 14C65 63 95 59 91 39ZM90 98q-29 34 1 36 24-3-1-36Z',
  Thổ: 'M29 111l47-63 46 63m-31-42 12-11 46 53H29M58 72l15-4 8 8 8-9m-42 52h83m-56 8h30',
  stars: 'M42 68l29-17 19 26 27-4 17 24-35 28-9-48-25 28-23-37M65 105l34 20M117 73 71 51',
  moon: 'M118 89A42 42 0 0 1 77 39a43 43 0 1 0 54 48q-6 2-13 2ZM102 41q0 17-14 18 14 0 14 17 1-17 15-17-14-1-15-18ZM50 111h44m6 0h24M60 120h47',
  compass: 'M90 44a46 46 0 1 1-.1 0M90 35v18m0 74v18M35 90h18m74 0h18M60 120l20-40 40-20-20 40zM80 80l20 20M64 64l4 4m44 44 4 4',
  lotus: 'M90 119Q53 91 90 48q37 43 0 71ZM73 84Q63 70 41 67q0 54 49 52 49 2 49-52-22 3-32 17M45 90 30 94q14 32 60 25 46 7 60-25L135 90M65 128h50',
};

function Emblem({ art, points }: { art: keyof typeof drawings | 'curve'; points: YearForecastPoint[] }) {
  if (art === 'curve') {
    const peak = Math.max(...points.map(p => p.score));
    const x = (i: number) => 22 + i * 34;
    const y = (score: number) => 132 - score * 1.08;
    return (
      <svg className="story-art story-curve" viewBox="0 0 350 164" aria-hidden="true">
        {[25, 50, 75, 100].map(n => <path key={n} d={'M22 ' + y(n) + 'h306'} stroke="#ae8a51" opacity=".28" strokeDasharray="2 4"/>)}
        <polyline className="story-stroke" pathLength="1" points={points.map((p,i) => x(i)+','+y(p.score)).join(' ')} />
        {points.map(({year,score},i) => (
          <g key={year} className="story-dot" style={{animationDelay: (i * .1 + .22) + 's'}}>
            {score === peak && <circle cx={x(i)} cy={y(score)} r="12" fill="#d7a95e44" stroke="none"/>}
            <circle cx={x(i)} cy={y(score)} r={score === peak ? 5 : 3} fill={score === peak ? '#b17b32' : '#faf7eb'}/>
            <text x={x(i)} y="150" textAnchor="middle" stroke="none" fill={score === peak ? '#895412' : '#385952'}>{year}</text>
          </g>
        ))}
      </svg>
    );
  }
  return (
    <svg className="story-art" viewBox="0 0 180 180" aria-hidden="true">
      <g stroke="#b68a47" strokeWidth=".8">
        <circle cx="90" cy="90" r="70" opacity=".38"/>
        <circle className="story-orbit" cx="90" cy="90" r="77" pathLength="120" strokeDasharray=".1 .9" strokeWidth="2" opacity=".65"/>
        <path d="M3 90h18m138 0h18M90 4v14m0 144v14"/>
        <path fill="#c1934b" d="M90 5l4 8-4 8-4-8zM90 159l4 8-4 8-4-8z"/>
      </g>
      {art === 'sun' && <circle cx="90" cy="83" r="25" fill="#eab66a" opacity=".54" stroke="none"/>}
      <path d={drawings[art]} pathLength="1" className="story-stroke"/>
      {art === 'stars' && [[42,68],[71,51],[90,77],[117,73],[134,97],[99,125],[65,105]].map(([x,y]) =>
        <circle key={x} className="story-dot" cx={x} cy={y} r={x === 90 ? 5 : 3.5} fill="#cca352" stroke="#fff9e8"/>)}
    </svg>
  );
}

type StoryProps = { report: FullReportData; onFinish: () => void; onBack: () => void };

function SeasonMonths({ months }: { months: MonthReading[] }) {
  return (
    <ol className="season-list">
      {months.map(({month, palace, tone, note}, i) => (
        <li key={month} style={{animationDelay: (.32 + .19 * i) + 's'}}>
          <span className="season-number"><span className="sr-only">Tháng </span>{String(month).padStart(2,'0')}</span>
          <div>
            <div className="season-heading"><b>{palace}</b><span data-tone={tone}>{tone}</span></div>
            <p>{note}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ReportStory({ report, onFinish, onBack }: StoryProps) {
  const pages = useMemo(() => storyPages(report), [report]);
  const scroller = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [closing, setClosing] = useState(false);
  const last = pages.length - 1;

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(onFinish, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 340);
    return () => clearTimeout(timer);
  }, [closing, onFinish]);

  useEffect(() => {
    const root = scroller.current!;
    const slides = Array.from(root.children) as HTMLElement[];
    root.focus({ preventScroll: true });
    let frame = 0;
    function measure() {
      frame = 0;
      const y = root.scrollTop;
      const height = root.clientHeight;
      const center = y + height / 2;
      let selected = 0;
      // Distance from the viewport centre to each page, including pages taller than the screen.
      for (const [i, slide] of slides.entries()) {
        const top = slide.offsetTop;
        const bottom = top + slide.offsetHeight;
        if (top <= center && center < bottom) selected = i;
        const offset = Math.max(top - y, y + height - bottom, 0);
        const clarity = Math.max(0, 1 - offset / height);
        if (!clarity && !slide.style.length) continue;
        slide.classList.toggle('in-view', clarity > .12);
        if (clarity) slide.style.setProperty('--clarity', String(clarity));
        else slide.style.removeProperty('--clarity');
      }
      setCurrent(Math.min(selected, last));
      if (selected > last && root.scrollTop + root.clientHeight >= root.scrollHeight - 3) setClosing(true);
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(measure); };
    const observer = new ResizeObserver(queue);
    observer.observe(root);
    slides.forEach(slide => observer.observe(slide));
    root.addEventListener('scroll', queue, { passive: true });
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      root.removeEventListener('scroll', queue);
    };
  }, [last]);

  function go(index: number) {
    const root = scroller.current!;
    const target = root.children[Math.max(0, Math.min(index, pages.length))] as HTMLElement;
    root.scrollTo({top: target.offsetTop, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }

  return (
    <main className={'avh-story parchment-grain' + (closing ? ' is-closing' : '')} aria-label="Câu chuyện lá số"
      onKeyDown={e => {
        if (e.altKey || e.metaKey || e.ctrlKey) return;
        const keys: Record<string, number> = {
          ArrowLeft: current - 1, ArrowUp: current - 1, PageUp: current - 1,
          ArrowRight: current + 1, ArrowDown: current + 1, PageDown: current + 1,
          Home: 0, End: last,
        };
        if (e.target === scroller.current) keys[' '] = current + (e.shiftKey ? -1 : 1);
        if (e.key in keys) {
          e.preventDefault();
          go(keys[e.key]);
        }
      }}>
      <Landscape className="story-hills" />
      <header className="story-bar">
        <nav aria-label="Chọn phần câu chuyện">
          {pages.map(({label}, i) => (
            <button key={i} type="button" title={label} aria-label={'Phần ' + (i + 1) + ' · ' + label}
              aria-current={current === i ? 'step' : undefined} data-read={i <= current} onClick={() => go(i)} />
          ))}
        </nav>
        <div className="story-tools">
          <button type="button" className="story-brand" aria-label="Về trang chủ" onClick={onBack}>
            <img src="/avh-logo.png" alt="" width="28" height="28"/> Tử Vi <em>AVH</em>
          </button>
          <button type="button" className="story-skip" onClick={() => setClosing(true)}>Xem tổng kết <ChevronsDown size={15}/></button>
        </div>
      </header>
      <div className="story-scroll" ref={scroller} tabIndex={-1} role="region" aria-label="Cuộn để đọc từng phần">
        {pages.map((page, i) => (
          <section key={page.art} className="story-page" data-story={page.art}
            data-season={'months' in page && page.art !== 'months' || undefined}
            data-topic={'anchor' in page || undefined} aria-hidden={current !== i}>
            <div className="story-frame">
              {page.art === 'elements' ? <ElementRing percents={report.bazi.elementPercents}/> :
                page.art !== 'months' && <Emblem art={page.art} points={report.scores.yearCurve}/>}
              <p className="story-label">{page.label}</p>
              <h1>{page.title}</h1>
              {page.art === 'months' ? <MonthlyCurve months={page.months} active={current === i}/> :
                'months' in page ? <SeasonMonths months={page.months}/> : <>
                  <p className="story-line">{page.line}</p>
                  <p className="story-detail">{page.detail}</p>
                  {'anchor' in page && <p className="topic-anchor">{page.anchor}</p>}
                </>}
            </div>
          </section>
        ))}
        <section className="story-page story-ending" aria-hidden="true">
          <img src="/avh-logo.png" alt="" width="52" height="52"/> Tổng kết lá số
        </section>
      </div>
      <footer className="story-controls">
        <span aria-live="polite" aria-atomic="true">
          <b>{String(current + 1).padStart(2,'0')}</b> / {String(pages.length).padStart(2,'0')}
          <span className="sr-only"> · {pages[current].label} · {pages[current].title}</span>
        </span>
        <button type="button" className="story-next" onClick={() => go(current + 1)}>
          {current === last ? 'Mở bản tổng kết' : current === 0 ? 'Cuộn để khám phá' : 'Tiếp theo'}
          <ArrowDown size={19}/>
        </button>
        <button type="button" className="story-prev" aria-label="Phần trước" disabled={!current} onClick={() => go(current - 1)}>
          <ArrowUp size={18}/>
        </button>
      </footer>
    </main>
  );
}
