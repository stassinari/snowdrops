import { useRef } from 'react'
import { capitalise, sameBottles, strengthSummary, type Bottle } from '../lib/bottles'
import { draftFromBottles, droppersStarted, withPlanFrom } from '../lib/draft'
import { path } from '../lib/paths'
import { fromQuery, toQuery } from '../lib/share'
import { update, useStore } from '../lib/store'
import { About } from './About'
import { useQuery } from './Brew'
import { Card, Chip, Tiles, useRestored } from './ui'

export function Shared() {
  const { bottles: saved } = useStore()
  const query = useQuery()
  const dialog = useRef<HTMLDialogElement>(null)
  useRestored()
  if (query === null) return null

  const shared = fromQuery(query)
  if (!shared) {
    return (
      <div className="group">
        <h2>This link can’t be read</h2>
        <p>Part of it may be missing. Ask for it again, or start from scratch.</p>
        <a className="link" href={path('mix/')}>Mix your own</a>
      </div>
    )
  }

  const save = () => {
    // Measured droppers are work, so a setup already under way is left alone.
    update(({ draft }) => ({ bottles: shared, draft: droppersStarted(draft) ? draft : draftFromBottles(shared) }))
    location.href = path('brew/')
  }
  const have = () => (saved && !sameBottles(saved, shared) ? dialog.current?.showModal() : save())
  const makeOwn = () => {
    update(({ draft }) => ({ draft: withPlanFrom(draft, shared), ticked: shared.map(() => false), stage: 'kit' }))
    location.href = path('mix/')
  }

  return (
    <div className="cols">
      <div className="stack">
        <div className="group">
          <h2>Shared Snowdrops</h2>
          <p>Someone shared their bottles with you.</p>
          <Tiles drops={shared.map((b) => b.drop)} />
          <p><b>{capitalise(strengthSummary(shared))}</b></p>
        </div>
        <div className="group loose">
          <Card primary title="I have these bottles" detail="Check the labels and strength match, then brew" onClick={have} />
          <Card title="I want to make my own" detail="Mix with the same strength and your own droppers" onClick={makeOwn} />
        </div>
      </div>
      <div className="group">
        <h3>What Snowdrops are</h3>
        <About />
      </div>
      {saved && (
        <dialog ref={dialog} aria-labelledby="replace">
          <div className="stack">
            <h2 id="replace">Replace your saved bottles?</h2>
            <p>This browser remembers one set at a time.</p>
            <Row title="Saved now" bottles={saved} />
            <Row title="Shared with you" bottles={shared} />
            <div className="group loose">
              <button type="button" className="button primary fill" onClick={save}>Replace saved bottles</button>
              <a className="button fill" href={`${path('brew/')}${toQuery(shared)}`}>Brew without saving</a>
              <button type="button" className="button fill" onClick={() => dialog.current?.close()}>Cancel</button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  )
}

const Row = ({ title, bottles }: { title: string; bottles: Bottle[] }) => (
  <div className="group">
    <p className="small"><b>{title}: {strengthSummary(bottles)}</b></p>
    <div className="tiles">{bottles.map((b, i) => <Chip key={i} index={i} drop={b.drop} />)}</div>
  </div>
)
