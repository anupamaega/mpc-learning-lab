import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/index.css'
import { levels, limits, loadDeck } from './deck.ts'
import { Plot } from './Plot'
import { analyze, check, firstMiss, polynomial, tidy, type Curve, type Problem } from './quadratic.ts'
import './style.css'

declare global {
  interface Window {
    katex?: {render: (source: string, target: HTMLElement, opts: {trust: boolean}) => void}
  }
}

function MathText({tex}: {tex: string}) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current!
    const draw = () => {
      if (window.katex) window.katex.render(tex, el, {trust:false})
      else el.textContent = tex.replaceAll('\\left','').replaceAll('\\right','').replaceAll('^{2}', '²').replaceAll('-', '−')
    }
    draw()
    window.addEventListener('load',draw)
    return () => window.removeEventListener('load',draw)
  }, [tex])
  return <span className="math" dir="ltr" ref={ref}/>
}

const key = 'mpc.quadratics.v1'
function readProgress(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(saved) ? saved.filter(id => typeof id === 'string') : []
  } catch { return [] }
}

const initial = {a:1, b:-4, c:3}
function Lab() {
  const [te,setTe] = useState(false)
  const t = (en: string, telugu: string) => te ? telugu : en
  const [deck,setDeck] = useState<Problem[]>([])
  const [status,setStatus] = useState<'loading'|'ok'|'error'>('loading')
  const [retry,setRetry] = useState(0)
  const [level,setLevel] = useState('easy')
  const [index,setIndex] = useState(0)
  const [explore,setExplore] = useState(false)
  const [custom,setCustom] = useState<Curve>(initial)
  const [answer,setAnswer] = useState('')
  const [result,setResult] = useState<ReturnType<typeof check> | null>(null)
  const [hint,setHint] = useState(false)
  const [steps,setSteps] = useState(false)
  const [solved,setSolved] = useState(readProgress)
  const [temporary,setTemporary] = useState(false)

  useEffect(() => { document.documentElement.lang = te ? 'te' : 'en' },[te])
  useEffect(() => {
    const request = new AbortController()
    setStatus('loading')
    loadDeck(import.meta.env.BASE_URL + 'problems.json', request.signal, retry > 0)
      .then(data => {
        if (request.signal.aborted) return
        setDeck(data)
        setStatus('ok')
      }).catch(() => { if (!request.signal.aborted) setStatus('error') })
    return () => request.abort()
  },[retry])

  const group = deck.filter(p => p.difficulty === level)
  const p = group[index]
  const q = explore ? custom : (p ?? initial)
  const {d,roots} = analyze(q)
  const count = group.filter(item => solved.includes(item.id)).length
  const label = [t('Easy','సులభం'),t('Medium','మధ్యస్థం'),t('Hard','కష్టం')]
  function move(next: number, difficulty=level) {
    setIndex(next)
    setLevel(difficulty)
    setAnswer('')
    setHint(false)
    setSteps(false)
    setResult(null)
  }
  function verify() {
    const code = check(p.roots,answer)
    setResult(code)
    if (code === 'correct' && !solved.includes(p.id)) {
      const next = [...solved,p.id]
      setSolved(next)
      try { localStorage.setItem(key,JSON.stringify(next)) } catch { setTemporary(true) }
    }
  }
  const miss = p && (result === 'incorrect' || result === 'duplicate') ? firstMiss(p,answer) : null
  const feedback = {
    correct:t('Correct. Each value makes the left side zero.','సరైన సమాధానం. ప్రతి విలువకు ఎడమ వైపు సున్నా అవుతుంది.'),
    duplicate:d===0 ? t('A double root counts once. Enter it just once.','సమాన మూలాలను ఒక్కసారే రాయండి.') :
      t('There are two different roots. Check the second factor.','రెండు వేర్వేరు మూలాలు ఉన్నాయి. రెండో కారణాంకాన్ని చూడండి.'),
    incorrect:t('Try substituting each number for x. Which one misses zero?','ప్రతి సంఖ్యను x స్థానంలో పెట్టండి. ఏ విలువకు సున్నా రాలేదు?'),
    missing:t('You found one root. Set the other factor to zero too.','ఒక మూలం దొరికింది. మరో కారణాంకాన్ని కూడా సున్నాకు సమానం చేయండి.'),
    invalid:answer.trim() ? t('Use one or two integers separated by a comma.','ఒకటి లేదా రెండు పూర్ణాంకాలను కామాతో వేరు చేసి రాయండి.') : t('Enter a root first.','ముందుగా మూలాన్ని రాయండి.')
  }
  return <>
    <header>
      <div className="wrap mast">
        <div className="brand">
          <svg width="36" height="34" viewBox="0 0 36 34" aria-hidden="true">
            <path d="M1 19H35M18 1V33" stroke="currentColor" strokeWidth="1.3"/>
            <path d="M3 2Q18 54 33 2" stroke="#234db6" strokeWidth="3.5" fill="none"/>
            <circle cx="9.2" cy="19" r="3.3" fill="#b23e16"/>
          </svg>
          MPC Learning Lab
        </div>
        <div className="language" aria-label="Language" role="group">
          <button lang="en" aria-pressed={!te} onClick={()=>setTe(false)}>English</button>
          <button lang="te" aria-pressed={te} onClick={()=>setTe(true)}>తెలుగు</button>
        </div>
      </div>
    </header>
    <main className="wrap">
      <div className="intro">
        <div>
          <div className="eyebrow">{t('Algebra','బీజగణితం')} <span> / </span> {t('Lesson','పాఠం')} 01</div>
          <h1>{t('Quadratic equations','వర్గ సమీకరణాలు')}</h1>
        </div>
        <nav aria-label={t('Learning mode','అభ్యాస విధానం')}>
          <button aria-pressed={!explore} onClick={()=>setExplore(false)}>{t('Practice','అభ్యాసం')}</button>
          <button aria-pressed={explore} onClick={()=>{
            if (!explore) { setCustom(p ?? initial); setExplore(true) }
          }}>{t('Explore','పరిశీలన')}</button>
        </nav>
      </div>
      <div className="workbook">
        <section className="plot-area">
          <div className="plot-title">
            <span className="line-key" aria-hidden="true"/>
            <MathText tex={'y = '+polynomial(q)}/>
          </div>
          <Plot key={[q.a,q.b,q.c].join('/')} curve={q} te={te} reveal={explore||steps||result==='correct'}/>
        </section>
        <section className="exercise">
          {explore ? <>
            <div className="row">
              <span className="eyebrow">{t('Coefficients','గుణకాలు')}</span>
              <button className="link" onClick={()=>setCustom(p??initial)}>{t('Reset','తిరిగి అమర్చండి')}</button>
            </div>
            <h2>{t('Move the curve','వక్రరేఖను మార్చండి')}</h2>
            <p>{t('Change one coefficient at a time. When do the two roots meet?', 'ఒక్కో గుణకాన్ని మార్చండి. రెండు మూలాలు ఎప్పుడు కలుస్తాయి?')}</p>
            {(['a','b','c'] as const).map(name=>{
              const limit = limits[name]
              const val = custom[name]
              const pos = name==='a' && val>0 ? val-1 : val
              const max = name==='a' ? 2 : limit
              return <label className="slider" key={name}>
                <i>{name}</i>
                <input type="range" min={-limit} max={max} value={pos} aria-valuetext={String(val)}
                  style={{backgroundSize:(100*(pos+limit)/(max+limit))+'% 6px'}}
                  onChange={e=>{
                    const n = e.currentTarget.valueAsNumber
                    setCustom({...custom,[name]:name==='a' && n>=0 ? n+1 : n})
                  }}/>
                <output>{val}</output>
              </label>
            })}
            <div className="summary" role="status">
              <MathText tex={'b^2 - 4ac = '+d}/>
              <p>{d<0 ? t('No real roots','వాస్తవ మూలాలు లేవు') : d===0 ? t('One double root','రెండు సమాన మూలాలు') : t('Two distinct real roots','రెండు భిన్న వాస్తవ మూలాలు')}
                {roots.length>0 && <strong> · x {Number.isInteger(Math.sqrt(d)) && roots.every(Number.isInteger)?'=':'≈'} {roots.map(tidy).join(', ')}</strong>}
              </p>
            </div>
          </> : !p ? <div role="status">{status==='error' ?
            <><p>{t('We couldn’t load and verify the exercises. Try again or use Explore.','ప్రశ్నలను లోడ్ చేసి తనిఖీ చేయలేకపోయాం. మళ్లీ ప్రయత్నించండి లేదా పరిశీలనను ఎంచుకోండి.')}</p>
              <button onClick={()=>setRetry(retry+1)}>{t('Try again','మళ్లీ ప్రయత్నించండి')}</button></> :
            t('Loading exercises…','ప్రశ్నలను తెస్తున్నాం…')}</div> :
          <>
            <div className="row">
              <span className="eyebrow">{t('Problem','ప్రశ్న')} {String(index+1).padStart(2,'0')} / {String(group.length).padStart(2,'0')}</span>
              <select value={level} aria-label={t('Difficulty','స్థాయి')} onChange={e=>move(0,e.target.value)}>
                {levels.map((n,i)=><option key={n} value={n}>{label[i]}</option>)}
              </select>
            </div>
            <h2>{t('Find the roots','మూలాలను కనుగొనండి')}</h2>
            <p>{t('Where does the curve meet the x-axis?', 'వక్రరేఖ x అక్షాన్ని ఎక్కడ కలుస్తుంది?')}</p>
            <div className="equation"><MathText tex={p.equation}/></div>
            <form onSubmit={e=>{ e.preventDefault(); verify() }}>
              <label htmlFor="answer">{t('Your answer','మీ సమాధానం')}</label>
              <div className="field">
                <span aria-hidden="true">x =</span>
                <input id="answer" value={answer} onChange={e=>{setAnswer(e.target.value);setResult(null)}} autoComplete="off" maxLength={64}
                  aria-invalid={result !== null && result !== 'correct'} aria-describedby="format feedback"/>
              </div>
              <small id="format">{t('Separate different roots with a comma.','వేర్వేరు మూలాలను కామాతో వేరు చేయండి.')}</small>
              <div className="actions">
                <button className="primary">{t('Check answer','సరిచూడండి')}</button>
                <button type="button" className="link" aria-expanded={hint} onClick={()=>setHint(!hint)}>{hint?t('Hide hint','సూచన దాచండి'):t('Get a hint','సూచన')}</button>
              </div>
              <div id="feedback" className={result==='correct'?'success':'error'} role="status">
                {miss ? t(
                  `At x = ${miss.x}, y = ${miss.y}. A root must give y = 0.`,
                  `x = ${miss.x} అయితే y = ${miss.y}. మూలం వద్ద y = 0 కావాలి.`
                ) : result && feedback[result]}
              </div>
            </form>
            {hint && <p className="note">{d===0 ? t('The curve touches the axis once. Look for a perfect square.','వక్రరేఖ ఒక్కచోటే తాకుతుంది. పూర్ణ వర్గాన్ని గుర్తించండి.') :
              t('Trace x along the curve. A root makes y equal to zero.','వక్రరేఖపై x విలువను మార్చండి. y సున్నా అయినప్పుడు x ఒక మూలం.')}</p>}
            <button className="solution" aria-expanded={steps} onClick={()=>setSteps(!steps)}>
              {t('Worked solution','సాధన విధానం')}<span aria-hidden="true">{steps?'−':'+'}</span>
            </button>
            {steps && <ol>
              <li>{t('Factor the left side.','ఎడమ వైపును కారణాంకాలుగా రాయండి.')}<div><MathText tex={p.factorization}/></div></li>
              <li>{t('Set each variable factor to zero.','చరరాశి ఉన్న ప్రతి కారణాంకాన్ని సున్నాకు సమానం చేయండి.')}<div><MathText tex={p.roots.map(r=>r===0?'x=0':'x'+(r<0?'+':'-')+Math.abs(r)+'=0').join(',\\quad ')}/></div></li>
              <li>{t('List each root once.','ప్రతి మూలాన్ని ఒకసారి మాత్రమే రాయండి.')} <strong>x = {p.roots.join(', ')}</strong></li>
            </ol>}
          </>}
        </section>
      </div>
      {!explore && p && <div className="pager">
        <div className="progress">
          <div className="segments" aria-hidden="true">{group.map((item,i)=><span className={solved.includes(item.id)?'done':i===index?'current':''} key={item.id}/>)}</div>
          {count} / {group.length} {t('solved','పూర్తయ్యాయి')}
        </div>
        <div className="buttons">
          <button disabled={index===0} onClick={()=>move(index-1)}>← {t('Previous','మునుపటి')}</button>
          <button onClick={()=>{
            if(index+1 < group.length) move(index+1)
            else move(0,levels[(levels.indexOf(level)+1)%levels.length])
          }}>{index+1===group.length?t('Next level','తదుపరి స్థాయి'):t('Next problem','తదుపరి ప్రశ్న')} →</button>
        </div>
      </div>}
      <footer>
        <span>{temporary?t('Progress lasts for this session only.','ఈ సెషన్ వరకు మాత్రమే వివరాలు ఉంటాయి.'):t('Progress stays in this browser.','మీ పురోగతి ఈ బ్రౌజర్‌లోనే ఉంటుంది.')}</span>
        <a href="https://github.com/anupamaega/mpc-learning-lab">{t('Source & AI disclosure','కోడ్ మరియు AI సహాయం')} ↗</a>
      </footer>
    </main>
  </>
}
createRoot(document.getElementById('root')!).render(<StrictMode><Lab/></StrictMode>)
