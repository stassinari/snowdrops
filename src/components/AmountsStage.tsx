import { DEFAULT_DROP, STRENGTH_RANGE, TOTAL_RANGE, safeStrength, strengthLimit } from '../lib/bottles'
import { draftBottles, usable, withSafeStrength, type Draft } from '../lib/draft'
import { MINERALS } from '../lib/minerals'
import { MIXING_AGAIN, grams, tooStrong } from './format'
import { Chip, Field, Icon, Message, Option } from './ui'

interface Props {
  draft: Draft
  edit: (change: (draft: Draft) => Draft) => void
  insist: boolean
  /** bottles are already mixed, so this is another batch */
  again: boolean
}

export function AmountsStage({ draft, edit, insist, again }: Props) {
  const bottles = draftBottles(draft)
  const pick = (plan: Draft['plan']) => edit((d) => ({ ...d, plan }))
  return (
    <div className="cols">
      <div className="stack">
        <fieldset className="options">
          <legend className="hide">Strength and total</legend>
          <Option name="plan" title={`Half strength, 60\u00a0g`} recommended checked={draft.plan === 'standard'} onPick={() => pick('standard')}
            detail={`Two drops do the work of one Lotus round drop. 60\u00a0g fills a 60\u00a0ml bottle.`} />
          <Option name="plan" title="Choose my own" checked={draft.plan === 'custom'} onPick={() => pick('custom')}
            detail="Change the strength or the total." />
        </fieldset>
        {again && <p className="note">{MIXING_AGAIN}</p>}
        {draft.plan === 'custom' && <Custom draft={draft} edit={edit} insist={insist} />}
        <div role="status" className="group loose">
          {MINERALS.map((m, i) => {
            if (!tooStrong(bottles[i], i)) return null
            const drop = bottles[i].drop ?? DEFAULT_DROP
            const safe = safeStrength(i, drop)
            return (
              <div key={m.key} className="warning">
                <h2 className="sub"><Icon name="warning" />{m.name} won’t fully dissolve</h2>
                <p>
                  With {drop} mg drops, the limit is about {Math.floor(strengthLimit(i, drop))}% at 20°C, and lower in a
                  cold kitchen. <a href={m.solubilitySource!.url}>Source: {m.solubilitySource!.name}</a>
                </p>
                <button type="button" className="button primary fill" onClick={() => edit((d) => withSafeStrength(d, i))}>
                  Set {m.name.toLowerCase()} to {safe}%
                </button>
              </div>
            )
          })}
        </div>
      </div>
      <div className="group">
        <h2 className="sub">Your amounts</h2>
        {bottles.some((b) => b.drop === null) && (
          <Message>
            72 mg is used for any dropper not measured yet. <a href="#droppers">Go to droppers</a>
          </Message>
        )}
        <table>
          <thead><tr><th scope="col">Bottle</th><th scope="col">Salt</th><th scope="col">Water</th></tr></thead>
          <tbody>
            {bottles.map((bottle, i) => {
              const { salt, water } = grams(i, usable(bottle))
              return (
                <tr key={MINERALS[i].key}>
                  <th scope="row">
                    <span>
                      <Chip index={i} drop={bottle.drop} />
                      {tooStrong(bottle, i) && <><Icon name="warning" /><span className="hide">won’t fully dissolve</span></>}
                    </span>
                  </th>
                  <td>{salt}</td>
                  <td>{water}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Custom({ draft, edit, insist }: Omit<Props, 'again'>) {
  const set = (key: 'strengths' | 'totals', index: number, value: string) =>
    edit((d) => ({ ...d, [key]: d[key].map((v, i) => (i === index ? value : v)) }))
  const splitUp = () =>
    edit((d) => ({ ...d, split: true, strengths: d.strengths.map(() => d.strengths[0]), totals: d.totals.map(() => d.totals[0]) }))

  if (draft.split) {
    return (
      <div className="group">
        <div className="each small mute" aria-hidden="true"><span>Bottle</span><span>Strength</span><span>Total</span></div>
        {MINERALS.map((m, i) => (
          <div key={m.key} className="each" role="group" aria-label={m.name}>
            <Chip index={i} drop={draftBottles(draft)[i].drop} />
            <Field hideLabel label={`${m.name} strength`} unit="%" value={draft.strengths[i]} range={STRENGTH_RANGE} insist={insist} onChange={(v) => set('strengths', i, v)} />
            <Field hideLabel label={`${m.name} total`} unit="g" value={draft.totals[i]} range={TOTAL_RANGE} insist={insist} onChange={(v) => set('totals', i, v)} />
          </div>
        ))}
        <button type="button" className="link" onClick={() => edit((d) => ({ ...d, split: false }))}>Use one setup for all four</button>
      </div>
    )
  }
  return (
    <div className="group">
      <div className="pair">
        <Field label="Strength" unit="%" value={draft.strengths[0]} range={STRENGTH_RANGE} insist={insist} onChange={(v) => set('strengths', 0, v)} />
        <Field label="Total" unit="g" value={draft.totals[0]} range={TOTAL_RANGE} insist={insist} onChange={(v) => set('totals', 0, v)} />
      </div>
      <p className="small mute">Strength is compared with a Lotus round drop. Total is salt and water together.</p>
      <button type="button" className="link" onClick={splitUp}>Set each bottle separately</button>
    </div>
  )
}
