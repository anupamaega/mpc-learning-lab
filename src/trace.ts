import { valueAt, type analyze, type Curve } from './quadratic.ts'

type Frame = ReturnType<typeof analyze>

// Keep a fixed scale as x moves. An arrow at the frame is a direction,
// never a substitute coordinate for a point outside the visible range.
export function tracePoint(curve: Curve, frame: Frame, x: number, reveal: boolean) {
  const y = valueAt(curve, x)
  const {top, bottom, roots} = frame
  // Compare with the unrounded root. A two-decimal label is not a proof
  // of equality. Allow for cancellation in the quadratic formula.
  const onRoot = reveal && roots.some(root => Math.abs(root - x) < 1e-10)
  const marker = onRoot ? 'ring' : y > top ? 'above' : y < bottom ? 'below' : 'point'
  return { y, marker } as const
}

export function intersectionText(count: number, te: boolean) {
  if (count === 1) return te ? 'వక్రరేఖ x అక్షాన్ని ఒకచోట తాకి వెనక్కి తిరుగుతుంది. ఇది ద్విగుణ మూలం.' :
    'The curve touches the x-axis and turns back. This is a double root.'
  if (count === 2) return te ? 'వక్రరేఖ x అక్షాన్ని రెండు చోట్ల దాటుతుంది. అవే రెండు వేర్వేరు మూలాలు.' :
    'The curve crosses the x-axis twice, once at each distinct root.'
  return te ? 'వక్రరేఖ x అక్షాన్ని కలవదు. వాస్తవ మూలాలు లేవు.' :
    'The curve misses the x-axis. There are no real roots.'
}
