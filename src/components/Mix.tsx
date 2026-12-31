import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { sameBottles, strengthName, type Bottle } from '../lib/bottles'
import { amountsProblem, draftBottles, dropperProblem, finished, usable, type Draft } from '../lib/draft'
import { MINERALS } from '../lib/minerals'
import { path } from '../lib/paths'
import { STAGES, update, useStore, type Stage } from '../lib/store'
import { AmountsStage } from './AmountsStage'
import { DroppersStage } from './DroppersStage'
import { MIXING_AGAIN, grams, tooStrong } from './format'
import { Chip, Icon, Message, useRestored } from './ui'

const NAMES: Record<Stage, string> = { kit: 'Kit', droppers: 'Droppers', amounts: 'Amounts', mix: 'Mix' }
const TITLES: Record<Stage, string> = {
  kit: 'Get the kit',
  droppers: 'How big are your drops?',
  amounts: 'How strong, and how much?',
  mix: 'Mix the bottles',
}

const fromHash = () => STAGES.find((s) => s === location.hash.slice(1))

/** Changes the draft, and unticks any bottle whose amounts change with it. */
function edit(change: (draft: Draft) => Draft) {
  update((state) => {
    const draft = change(state.draft)
    const before = draftBottles(state.draft).map(usable)
    const after = draftBottles(draft).map(usable)
    const same = (a: Bottle | null, b: Bottle | null) => a !== null && b !== null && sameBottles([a], [b])
    return { draft, ticked: state.ticked.map((t, i) => t && same(before[i], after[i])) }
  })
}

export function Mix() {
  const { draft, ticked, bottles: mixed, stage: savedStage } = useStore()
  // The stage lives in the address, so the browser's Back button moves between stages.
  const [stage, setStage] = useState<Stage>('kit')
  // Set when Next is pressed too early; the message then follows what is still missing.
  const [insist, setInsist] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const started = useRef(false)

  useLayoutEffect(() => {
    const first = fromHash() ?? savedStage
    history.replaceState(null, '', `#${first}`)
    setStage(first)
    const onHash = () => {
      const next = fromHash()
      if (next) setStage(next)
    }
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
    // Only on arrival: afterwards the address leads.
  }, [])
  useRestored()

  useEffect(() => {
    if (!started.current) {
      started.current = true
      return
    }
    update(() => ({ stage }))
    setInsist(false)
    scrollTo(0, 0)
    title.current?.focus({ preventScroll: true })
  }, [stage])

  const at = STAGES.indexOf(stage)
  const problem =
    stage === 'droppers' ? dropperProblem(draft)
    : stage === 'amounts' || stage === 'mix' ? (amountsProblem(draft) ?? dropperProblem(draft))
    : null

  const next = () => {
    if (problem) return setInsist(true)
    if (stage !== 'mix') {
      location.hash = STAGES[at + 1]
      return
    }
    update(() => ({ bottles: finished(draft), ticked: MINERALS.map(() => false), stage: 'amounts' }))
    location.href = path()
  }

  const warned = stage === 'amounts' && draftBottles(draft).some((b, i) => tooStrong(b, i))

  return (
    <div className="stack">
      <nav aria-label="Stages">
        <ol className="stages">
          {STAGES.map((s, i) => (
            <li key={s} className={i <= at ? 'done' : undefined}>
              <a href={`#${s}`} aria-current={s === stage ? 'step' : undefined}>
                <span>{i + 1} <span className="name">{NAMES[s]}</span></span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <h1 ref={title} tabIndex={-1}>{TITLES[stage]}</h1>

      {stage === 'kit' && <KitStage />}
      {stage === 'droppers' && <DroppersStage draft={draft} edit={edit} insist={insist} />}
      {stage === 'amounts' && <AmountsStage draft={draft} edit={edit} insist={insist} again={mixed !== null} />}
      {stage === 'mix' && <MixStage draft={draft} ticked={ticked} again={mixed !== null} />}

      <div role="alert">{insist && problem && <Message>{problem}</Message>}</div>
      <div className="actions">
        {at > 0 && <a className="button" href={`#${STAGES[at - 1]}`}>Back</a>}
        <button type="button" className={warned ? 'button' : 'button primary'} onClick={next}>
          {stage === 'mix' ? 'Bottles mixed' : `Next: ${NAMES[STAGES[at + 1]].toLowerCase()}`}
        </button>
      </div>
    </div>
  )
}

const KitStage = () => (
  <div className="cols">
    <div className="group">
      <h2 className="sub">Four salts</h2>
      <ul className="bullets group">{MINERALS.map((m) => <li key={m.key}>{m.salt}</li>)}</ul>
      <p className="small mute">Food grade or better. The names matter: other forms of the same salt need different amounts.</p>
    </div>
    <div className="group">
      <h2 className="sub">Everything else</h2>
      <ul className="bullets group">
        <li>Four 60 ml dropper bottles</li>
        <li>A 0.01 g scale</li>
        <li>Pure water: distilled, or from a ZeroWater filter</li>
        <li>Paper and a small cup, for weighing salt and drops</li>
        <li>Eye protection, for the calcium chloride</li>
      </ul>
      <p className="small mute">Lotus round droppers were used for testing.</p>
    </div>
  </div>
)

function MixStage({ draft, ticked, again }: { draft: Draft; ticked: boolean[]; again: boolean }) {
  const bottles = draftBottles(draft)
  const ready = bottles.map(usable)
  const first = ready[0]
  const totals = new Set(ready.map((b) => b?.total))
  const tick = (index: number) => update((s) => ({ ticked: s.ticked.map((t, i) => (i === index ? !t : t)) }))
  return (
    <div className="cols">
      <div className="stack">
        <p className="note">
          Never drink the concentrate undiluted, and keep it away from children. Wear eye protection with calcium
          chloride: it <a href="https://www.inchem.org/documents/icsc/icsc/eics1184.htm">can damage eyes</a>.
        </p>
        {again && <p className="note">{MIXING_AGAIN}</p>}
        <div className="group">
          <h2 className="sub">One bottle at a time</h2>
          <ul className="todo">
            {ready.map((bottle, i) => (
              <li key={MINERALS[i].key}>
                <label>
                  <span className="tick">
                    <input type="checkbox" className="check" checked={ticked[i]} onChange={() => tick(i)} />
                    <Icon name="check" size={16} />
                  </span>
                  <Chip index={i} drop={bottles[i].drop} />
                  <span className="amount">
                    <b>{grams(i, bottle).salt} salt</b>{' '}
                    <span className="mute">to {bottle ? `${bottle.total} g` : '–'}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="group">
        <h2 className="sub">For each bottle</h2>
        <ol className="steps">
          <li>Rinse the bottle and dropper with pure water. Shake dry.</li>
          <li>Weigh the salt on fresh, folded paper.</li>
          <li>Put the empty bottle on the scale, set it to zero, and tip in the salt.</li>
          <li>
            {first && totals.size === 1
              ? `Add water until the scale reads ${first.total.toFixed(2)} g.`
              : 'Add water until the scale reads the total for that bottle.'}
          </li>
          <li>Fit the dropper and shake until no crystals remain. Sodium takes the longest.</li>
          <li>
            Label the bottle with its name, strength and the date, such as “{MINERALS[0].symbol} {first?.drop ?? 72},{' '}
            {strengthName(first?.strength ?? 50)}”.
          </li>
        </ol>
      </div>
    </div>
  )
}
