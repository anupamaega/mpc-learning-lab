import { useState } from 'react'
import { intersectionText, tracePoint } from './trace.ts'
import { analyze, valueAt, tidy, type Curve } from './quadratic.ts'

function ticks(start: number, end: number) {
  const step = [1,2,5,10,20,50,100].find(s => (end-start) / s <= 10) ?? 200
  const points: number[] = []
  for (let t = Math.ceil(start/step)*step; t <= end; t+=step) points.push(t)
  return points
}

type PlotProps = { curve: Curve; reveal: boolean; te: boolean }
export function Plot({curve, reveal, te}: PlotProps) {
  const frame = analyze(curve)
  const {left,right,bottom,top,h,k,roots} = frame
  const [selection, setSelection] = useState<number | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const x = (v: number) => 36 + 588 * (v - left) / (right - left)
  const y = (v: number) => 24 + 326 * (top - v) / (top - bottom)
  const mid = (left + right) / 2
  // For a quadratic the Bézier control point is the intersection of
  // the end tangents. Its abscissa is midway between the endpoints.
  const ctrl = valueAt(curve,left) + (mid-left) * (2*curve.a*left+curve.b)
  const path = ['M',x(left),y(valueAt(curve,left)), 'Q',x(mid),y(ctrl),
    x(right),y(valueAt(curve,right))].join(' ')
  const reading = hover ?? selection ?? h
  const {y: ordinate, marker} = tracePoint(curve,frame,reading,reveal)
  const direction = marker === 'above' ? (te ? 'గ్రాఫ్ పైన' : 'Above the plot') :
    marker === 'below' ? (te ? 'గ్రాఫ్ కింద' : 'Below the plot') : ''
  const pointName = reading === h ? (te ? 'శీర్షం' : 'Vertex') : (te ? 'బిందువు' : 'Point')
  const spoken = [pointName, 'x = '+tidy(reading), 'y = '+tidy(ordinate), direction].filter(Boolean).join(', ')
  const traceLabel = te ? 'x మార్చండి' : 'Trace x'
  const description = te
    ? 'పరావలయం. శీర్షం ' + tidy(h) + ', ' + tidy(k) + '. x అక్షంపై కలిసే బిందువులు ' + roots.length
    : 'Parabola with vertex (' + tidy(h) + ', ' + tidy(k) + ') and ' + roots.length + ' distinct x-intercept(s).'
  const y0 = y(0), x0 = x(0)
  return <figure>
    <svg viewBox="0 0 660 378" role="img" aria-label={description} className="graph"
      onPointerMove={e => {
        if (e.pointerType === 'touch') return
        const box = e.currentTarget.getBoundingClientRect()
        const f = ((e.clientX - box.left)*660/box.width - 36)/588
        setHover(Math.round((left + Math.min(1,Math.max(0,f)) * (right-left))*10)/10)
      }}
      onPointerLeave={() => setHover(null)}>
      <defs><clipPath id="plot"><rect x="36" y="24" width="588" height="326"/></clipPath></defs>
      {ticks(left,right).map(v => <g key={v}>
        <path d={'M'+x(v)+' 24v326'} className="grid"/>
        <text x={x(v)} y={y0+23} textAnchor="middle">{v}</text>
      </g>)}
      {ticks(bottom,top).map(v => <g key={v}>
        <path d={'M36 '+y(v)+'h588'} className="grid"/>
        {v!==0 && <text x={x0-10} y={y(v)+5} textAnchor="end">{v}</text>}
      </g>)}
      <g className="axis">
        <path d={'M24 '+y0+'h612m-7 -4l7 4 -7 4'}/>
        <path d={'M'+x0+' 358V14m-4 7l4 -7 4 7'}/>
      </g>
      <text x="643" y={y0+5} className="var">x</text>
      <text x={x0+10} y="17" className="var">y</text>
      <g clipPath="url(#plot)">
        <path d={'M'+x(h)+' 24v326'} className="guide"/>
        <path d={path} className="curve"/>
      </g>
      {marker === 'point' && <circle cx={x(reading)} cy={y(ordinate)} r={6} className="vertex"/>}
      {marker === 'ring' && <circle cx={x(reading)} cy={y0} r={10} className="trace-ring"/>}
      {direction && <path className="trace-arrow" d="M-6 7L0 0L6 7M0 0V16"
        transform={'translate('+x(reading)+' '+(marker === 'above' ? 24 : 350)+') scale(1 '+(marker === 'above' ? 1 : -1)+')'}/>}
      {reveal && roots.map(v=><circle key={v} cx={x(v)} cy={y0} r={7} className="root"/>)}
    </svg>
    <figcaption>
      <span>{pointName} <b>({tidy(reading)}, {tidy(ordinate)})</b>
        {direction && <strong className="direction"> · {direction}</strong>}
      </span>
      <span>{te ? 'సమమితి అక్షం' : 'Axis of symmetry'} <b>x = {tidy(h)}</b></span>
      <label className="slider trace">
        <span>{traceLabel}</span>
        <input type="range" min={left} max={right} step={0.1} value={reading}
          aria-label={traceLabel} aria-valuetext={spoken}
          style={{backgroundSize: (100*(reading-left)/(right-left))+'% 6px'}}
          onChange={e => { setHover(null); setSelection(e.currentTarget.valueAsNumber) }}/>
        <span aria-hidden="true">{tidy(reading)}</span>
      </label>
      {reveal && <p className="intersection">{intersectionText(roots.length,te)}</p>}
    </figcaption>
  </figure>
}
