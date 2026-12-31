import { useId } from 'react';

// Layered ink ridges. Keep the sun and peaks on the right, clear of the title.
export function Landscape({ className = '' }: { className?: string }) {
  const id = useId();
  const paint = (name: string) => 'url(#' + id + name + ')';
  return (
    <svg aria-hidden="true" className={'ink-landscape ' + className}
      viewBox="0 0 1000 300" fill="none" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id+'jade'} x1="0" y1="0" x2="0.1" y2="1">
          <stop stopColor="#186967" />
          <stop offset="1" stopColor="#a4c4ae" stopOpacity=".16" />
        </linearGradient>
        <linearGradient id={id+'mist'} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#bed5c7" />
          <stop offset=".9" stopColor="#f0ecda" stopOpacity=".02"/>
        </linearGradient>
        <linearGradient id={id+'sun'} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#d4994e" />
          <stop offset="1" stopColor="#fad897" stopOpacity=".38" />
        </linearGradient>
        <path id={id+'pine'} d="M0 0l-.6-7-5.4 1 4.6-4-3.7.5 3.9-4.6-2.3.6L0-21l3.7 7.7-2.8-1.1 4.1 5.6-3.6-.9L6-5.8.6-7 .6 0Z" />
      </defs>
      <g className="ink-sky">
        <circle cx="774" cy="113" r="48" fill={paint('sun')} />
        <g stroke="#bc8c41" strokeWidth=".9" opacity=".58">
          <circle cx="774" cy="113" r="60" strokeDasharray="1 5" />
          <path d="M692 113a82 82 0 0 1 164 0M712 117h124" />
          <path d="M774 22v17M766 31h16m-11-3 6 6m-6 0 6-6"/>
        </g>
        <g stroke="#fff8e7" strokeLinecap="round" opacity=".86">
          <path d="M674 108h95m10 0h20m13-15h68m-112 40h90" strokeWidth="3" />
          <path d="M762 99h91m-190 19h123m25-35h91" strokeWidth="1.6"/>
        </g>
        <g className="ink-birds" stroke="#285552" strokeWidth="2" strokeLinecap="round">
          <path d="M599 92q8-1 11 5 2-7 11-10m17 22q6-2 9 3 2-6 7-7m-9-32q5-1 8 4 2-5 6-6"/>
        </g>
      </g>
      <g className="ink-distance">
        <path fill={paint('mist')} d="M0 137 42 154 57 151 84 168 106 165 176 191 206 183 250 199 366 225 435 202 469 204 525 172 560 183 621 149 643 154 673 136 742 166 769 154 785 158 838 125 848 132 902 84 918 91 940 67 962 86 1000 61V300H0Z" />
        <path fill={paint('jade')} opacity=".46" d="M0 160 48 175 81 198 99 196 128 206 150 201 181 218 230 221 318 241 426 224 520 210 585 183 628 192 657 169 672 174 691 161 704 165 718 157 780 181 860 140 884 118 907 120 920 110 931 116 966 90 1000 99V300H0Z"/>
        <path fill={paint('jade')} opacity=".48" d="M450 270 580 239 626 225 674 215 694 206 724 207 759 182 779 179 820 148 835 146 855 132 877 141 920 105 950 113 970 98 1000 91V300H450Z"/>
      </g>
      <path fill={paint('jade')} opacity=".76" d="M0 179 19 192 49 193 87 219 110 216 178 244 239 255 289 283 390 300H0ZM600 300 673 267 732 253 754 241 785 239 818 217 840 210 883 172 907 165 945 138 955 145 978 129 1000 128V300Z"/>
      <g fill="#195957" opacity=".68">
        {[135,138,150,158,169,171,184,191,196,206,209].map((y,i) => (
          <use key={i} href={'#'+id+'pine'} transform={'translate('+(994-i*12)+' '+y+') scale('+(1.12-(i%4)*.18)+')'}/>
        ))}
      </g>
      <path fill={paint('jade')} d="M1000 156 945 190 924 194 890 230 863 238 828 258 780 269 731 300H1000Z" />
      <path stroke="#c19251" opacity=".55" d="M373 267h219m-93-10h118m-179 21h230m-254 8h100m45-16h120" />
    </svg>
  );
}
