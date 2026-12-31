import { capitalise, strengthSummary } from '../lib/bottles'
import { path } from '../lib/paths'
import { useStore } from '../lib/store'
import { About } from './About'
import { Card, Tiles, useRestored } from './ui'

export function Home() {
  const { bottles } = useStore()
  useRestored()

  if (!bottles) {
    return (
      <div className="cols">
        <div className="stack">
          <About />
          <Tiles />
        </div>
        <div className="group loose">
          <Card primary title="Mix your own" detail="What to buy, how to set up, and six steps" href={path('mix/')} />
          <Card title="See how it was tested" detail="Drop weights, TDS, GH/KH and taste" href={path('tests/')} />
        </div>
      </div>
    )
  }

  return (
    <div className="cols">
      <div className="stack">
        <div className="group">
          <h2>Your Snowdrops</h2>
          <Tiles drops={bottles.map((b) => b.drop)} />
          <p className="small mute">{capitalise(strengthSummary(bottles))}</p>
        </div>
        <Card primary title="Brew" detail="Pick a recipe and count the drops" href={path('brew/')} />
        <div className="actions fill">
          <a className="button" href={path('share/')}>Share</a>
          <a className="button" href={path('mix/#amounts')}>Edit or mix again</a>
        </div>
      </div>
      <div className="group">
        <h3>What Snowdrops are</h3>
        <About />
      </div>
    </div>
  )
}
