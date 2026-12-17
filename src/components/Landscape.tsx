// 用逐层变化的贝塞尔曲线勾勒山脊，坐标统一按画布宽度 600 计算。
function ridge(i: number) {
  const t = i / 56
  const y = 293 + 2 * t
  return `M0 ${y} C105 ${y - 3} 141 ${180 + 168*t} 213 ${201 + 93*t}
    S325 ${232 + 48*t} 389 ${214 + 69*t}
    S503 ${131 + 187*t} 600 ${236 + 3*t}`
}

function Pagoda() {
  return <g transform="translate(407 201)" fill="currentColor">
    <path d="M-10 5L-8 -75H8L10 5ZM-4 -77L0 -97L4 -77Z"/>
    {Array.from({length: 13}, (_, i) => {
      const w = 10 + i * .62
      const y = -80 + i * 5.5
      return <g key={i} transform={`translate(0 ${y})`}>
        <path d={`M${-w} 0 Q0 -1 ${w} 0 L${w-4} 2 H${4-w}Z`}/>
        <path stroke="var(--paper)" strokeWidth=".75" d="M-8 2H8 M-4 3v1.5 M0 3v1.5 M4 3v1.5"/>
      </g>
    })}
    <path fill="var(--paper)" d="M-2 0v-7a2 2 0 0 1 4 0v7"/>
  </g>
}

export default function Landscape() {
  return <svg className="landscape" viewBox="0 0 600 365" aria-hidden="true">
    <circle className="sun" cx="299" cy="113" r="53" fill="#b9342e"/>
    <g className="flock" stroke="currentColor" fill="none" strokeWidth="1.6">
      <g transform="translate(143 121) rotate(-18)"><path d="M-10 -6Q-4 -5 0 0Q4 -5 11 -6"/></g>
      <g transform="translate(172 98) rotate(-9)"><path d="M-8 -4Q-3 -4 0 0Q3 -4 9 -4"/></g>
      <g transform="translate(117 102) rotate(-14)"><path d="M-6 -4Q-2 -3 0 0Q2 -3 7 -4"/></g>
    </g>
    <g className="distant" fill="none" stroke="currentColor">
      {Array.from({length: 38}, (_, i) =>
        <path key={i} opacity=".44" strokeWidth=".7" d={`M40 ${231+i*.04} Q120 ${233+i} 213 ${157+2*i} T352 ${170+i*2} T586 ${126+i*.1}`}/>
      )}
    </g>
    <Pagoda />
    <path fill="var(--paper)" d={ridge(0)+' V360H0Z'}/>
    <g fill="none" stroke="currentColor" strokeWidth=".95">
      {Array.from({length: 57}, (_, i) => <path key={i} d={ridge(i)}/>)}
    </g>
    <g className="water" stroke="var(--accent)" strokeWidth=".85" fill="none">
      {Array.from({length: 24}, (_, i) =>
        <path key={i} d={`M30 ${315-i*.1} C170 ${364-i} 295 ${217+5*i} 421 ${266+i*3} S548 ${323-i} 590 ${318-i*.1}`}/>
      )}
    </g>
  </svg>
}
