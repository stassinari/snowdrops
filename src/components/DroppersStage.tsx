import { useLayoutEffect, useRef, useState } from 'react'
import { label } from '../lib/bottles'
import { READING_RANGE, READINGS } from '../lib/calibration'
import { draftDrops, type Draft } from '../lib/draft'
import { MINERALS } from '../lib/minerals'
import { parseInRange } from '../lib/numbers'
import { afterPress } from '../lib/press'
import { Chip, Message, Option } from './ui'

interface Props {
  draft: Draft
  edit: (change: (draft: Draft) => Draft) => void
  insist: boolean
}

export function DroppersStage({ draft, edit, insist }: Props) {
  const pick = (dropper: Draft['dropper']) => edit((d) => ({ ...d, dropper }))
  return (
    <div className="cols">
      <div className="stack">
        <p>Droppers vary, and the size of a drop decides how much salt goes in each bottle.</p>
        <fieldset className="options">
          <legend className="hide">Drop size</legend>
          <Option name="dropper" title="Measure them" recommended checked={draft.dropper === 'measure'} onPick={() => pick('measure')}
            detail="Weigh 10 drops from each dropper. The recipe is then adjusted to match." />
          <Option name="dropper" title="Use 72 mg a drop" checked={draft.dropper === 'default'} onPick={() => pick('default')}
            detail="A fair guess for Lotus round droppers. Others can be half the size." />
        </fieldset>
      </div>
      {draft.dropper === 'measure' && <Calibration draft={draft} edit={edit} insist={insist} />}
    </div>
  )
}

function Calibration({ draft, edit, insist }: Props) {
  const drops = draftDrops(draft)
  const [index, setIndex] = useState(() => Math.max(0, drops.indexOf(null)))
  const [left, setLeft] = useState<Record<string, boolean>>({})
  const inputs = useRef<(HTMLInputElement | null)[]>([])

  const name = MINERALS[index].name.toLowerCase()
  const readings = draft.readings[index]
  // The next dropper after this one that still needs measuring, going round.
  const nextIndex = [1, 2, 3].map((n) => (index + n) % MINERALS.length).find((i) => drops[i] === null)

  const wrong = readings.map(
    (r, i) => (left[`${index}-${i}`] || insist) && r.trim() !== '' && parseInRange(r, READING_RANGE) === null,
  )
  const enter = (at: number, value: string) =>
    edit((d) => ({ ...d, readings: d.readings.map((r, i) => (i === index ? r.map((v, j) => (j === at ? value : v)) : r)) }))
  const moving = useRef(false)
  const open = (i: number) => {
    moving.current = true
    setIndex(i)
  }
  useLayoutEffect(() => {
    if (moving.current) inputs.current[0]?.focus()
    moving.current = false
  }, [index])

  return (
    <div className="group">
      <h2 className="sub">Dropper calibration</h2>
      <div className="droppers" role="group" aria-label="Dropper to measure">
        {MINERALS.map((m, i) => (
          <button key={m.key} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}
            aria-label={`${label(i, drops[i])}: ${m.name.toLowerCase()}, ${drops[i] === null ? 'not measured' : 'measured'}`}>
            <Chip index={i} drop={drops[i]} />
          </button>
        ))}
      </div>
      <div className="note group loose">
        <p>
          Fill the {name} dropper with pure water and hold it upright. Weigh 10 drops together and enter the total. Do
          this five times.
        </p>
        <fieldset>
          <legend className="legend">Weight of 10 drops, in grams</legend>
          <div className="readings">
            {readings.map((reading, i) => (
              <label key={`${index}-${i}`}>
                <input
                  ref={(el) => { inputs.current[i] = el }}
                  inputMode="decimal"
                  autoComplete="off"
                  aria-label={`Reading ${i + 1} of ${READINGS}, ${name}, grams`}
                  aria-invalid={wrong[i] || undefined}
                  aria-describedby={wrong[i] ? 'reading-error' : undefined}
                  value={reading}
                  onChange={(e) => enter(i, e.target.value)}
                  onBlur={() => afterPress(() => setLeft((l) => ({ ...l, [`${index}-${i}`]: true })))}
                  onKeyDown={(e) => e.key === 'Enter' && inputs.current[i + 1]?.focus()}
                />
                {i + 1}
              </label>
            ))}
          </div>
        </fieldset>
        {wrong.some(Boolean) && (
          <div id="reading-error">
            <Message>Enter {READING_RANGE.min.toFixed(2)} to {READING_RANGE.max.toFixed(2)} g for 10 drops.</Message>
          </div>
        )}
        <p role="status" hidden={drops[index] === null}>
          {drops[index] !== null && <>One {name} drop weighs <b>{drops[index]} mg</b>.</>}
        </p>
        {nextIndex !== undefined && (
          <button type="button" className="button fill" onClick={() => open(nextIndex)}>
            Next dropper: {MINERALS[nextIndex].name.toLowerCase()}
          </button>
        )}
      </div>
    </div>
  )
}
