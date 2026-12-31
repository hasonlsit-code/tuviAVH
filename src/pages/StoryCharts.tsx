import { useId, useState } from 'react';
import type { BaZiChart, Element } from '../lib/astrology/types';
import type { MonthReading } from './storyData';

const colors: Record<Element, string> = {
  Kim: '#967631', Thủy: '#467689', Mộc: '#177564', Hỏa: '#b45641', Thổ: '#925d33',
};

export function ElementRing({ percents }: { percents: BaZiChart['elementPercents'] }) {
  const order = Object.keys(colors) as Element[];
  const total = order.reduce((sum, element) => sum + percents[element], 0);
  let cursor = 0;
  return (
    <div className="element-graphic">
      <svg viewBox="0 0 160 160" fill="none" aria-hidden="true">
        <circle cx="80" cy="80" r="77" stroke="#c1995c" strokeDasharray=".9 4"/>
        <circle cx="80" cy="80" r="65" stroke="#eae6d5" strokeWidth="11"/>
        <g transform="rotate(-90 80 80)">
          {order.map(element => {
            const size = 100 * percents[element] / total;
            const offset = cursor;
            cursor += size;
            return <circle key={element} cx="80" cy="80" r="65" pathLength="100"
              stroke={colors[element]} strokeWidth="11" strokeDasharray={Math.max(0,size-.55) + ' 100'}
              strokeDashoffset={-offset}/>;
          })}
        </g>
        <path className="story-stroke" d="M80 32 108 119 34 65H126L52 119Z" pathLength="1" stroke="#b99050" strokeWidth="1.3"/>
        {order.map((element, i) => <circle key={element} cx="80" cy="32" r="4"
          transform={'rotate(' + i * 72 + ' 80 80)'} fill={colors[element]}/>)}
      </svg>
      <dl>{order.map((element,i) =>
        <div key={element} style={{animationDelay: (.2 + i * .1) + 's'}}>
          <dt><i style={{backgroundColor: colors[element]}}/>{element}</dt>
          <dd>{percents[element]}%</dd>
        </div>)}
      </dl>
    </div>
  );
}

export function MonthlyCurve({ months, active }: { months: MonthReading[]; active: boolean }) {
  const fill = useId();
  const [selected, setSelected] = useState(() => months.reduce((a, b) => a.score >= b.score ? a : b).month);
  const current = months[selected - 1];
  const x = (month: number) => month * 30 - 15;
  const y = (score: number) => 131 - score * 1.12;
  // A horizontal tangent at each month keeps the curve inside the two adjacent scores.
  const curve = months.map(({month, score}, i) => {
    if (!i) return 'M' + x(month) + ' ' + y(score);
    const midway = x(month) - 15;
    return ['C', midway, y(months[i-1].score), midway, y(score), x(month), y(score)].join(' ');
  }).join(' ');
  return (
    <div className="month-panel">
      <p className="month-hint">Chọn tháng âm lịch để xem điểm cung và lời luận</p>
      <div className="month-plot">
        <svg viewBox="0 0 360 142" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#3b9280" stopOpacity=".28"/><stop offset="1" stopColor="#3b9280" stopOpacity="0"/>
            </linearGradient>
          </defs>
          {[25,50,75,100].map(n => <path key={n} d={'M15 ' + y(n) + 'h330'} stroke="#a58751" opacity=".35" strokeDasharray="2 4"/>)}
          <path d={curve + ' L345 132H15Z'} fill={'url(#' + fill + ')'} className="month-fill"/>
          <path d={curve} stroke="#146a5e" strokeWidth="2" pathLength="1" className="story-stroke"/>
          <path d={'M' + x(selected) + ' ' + y(current.score) + 'V136'} stroke="#ac7b3b" strokeDasharray="3 3"/>
          {months.map(({month, score}, i) => (
            <g key={month} className="story-dot" style={{animationDelay: (.11 + i * .06) + 's'}}>
              {month === selected && <circle cx={x(month)} cy={y(score)} r="13" fill="#d6a04844"/>}
              <circle cx={x(month)} cy={y(score)} r={month === selected ? 5 : 3.4}
                fill={month === selected ? '#b67a27' : '#faf8ee'} stroke={month === selected ? '#895818' : '#15675b'} strokeWidth="1.5"/>
            </g>
          ))}
        </svg>
        <div className="month-picker" role="group" aria-label="Chọn tháng âm lịch">
          {months.map(({month,score},i) => (
            <button type="button" key={month} disabled={!active} aria-pressed={selected === month}
              aria-label={'Tháng ' + month + ' âm lịch, điểm cung ' + score + ' trên 100'}
              onClick={() => setSelected(month)}
              onKeyDown={event => {
                if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
                event.preventDefault();
                event.stopPropagation();
                const next = (i + (event.key === 'ArrowRight' ? 1 : -1) + months.length) % months.length;
                setSelected(months[next].month);
                (event.currentTarget.parentElement!.children[next] as HTMLButtonElement).focus({preventScroll: true});
              }}>
              <span>{month}</span>
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="month-reading" key={selected}>
          <p className="month-title">Tháng {selected} · {current.palace} <strong>{current.score}/100</strong></p>
          <p className="month-basis">{current.basis} · <span data-tone={current.tone}>{current.tone}</span></p>
          <p>{current.note}</p>
        </div>
      </div>
    </div>
  );
}
