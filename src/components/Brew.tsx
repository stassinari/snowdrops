import { useId, useState, useSyncExternalStore } from 'react'
import { DEFAULT_BOTTLES, label, strengthSummary } from '../lib/bottles'
import { DEFAULT_ML, ML_RANGE, RECIPES, RECIPES_SOURCE, drops } from '../lib/brew'
import { MINERALS } from '../lib/minerals'
import { parseInRange } from '../lib/numbers'
import { path } from '../lib/paths'
import { fromQuery } from '../lib/share'
import { useStore } from '../lib/store'
import { Field, Icon, useRestored } from './ui'

/** The query in the address, once in the browser. */
export const useQuery = () => useSyncExternalStore(() => () => {}, () => location.search, () => null)

export function Brew() {
  const { bottles: saved } = useStore()
  const query = useQuery()
  // "Brew without saving" puts the shared bottles in the address.
  const shared = query ? fromQuery(query) : null
  const bottles = shared ?? saved
  const [recipeId, setRecipeId] = useState('rao')
  const [water, setWater] = useState(String(DEFAULT_ML))
  const id = useId()
  useRestored()

  const recipe = RECIPES.find((r) => r.id === recipeId)!
  const ml = parseInRange(water, ML_RANGE)
  const counts = ml === null ? null : drops(recipe, ml, (bottles ?? DEFAULT_BOTTLES).map((b) => b.strength))
  const names = MINERALS.map((_, i) => label(i, bottles?.[i].drop))
  const summary = strengthSummary(bottles ?? DEFAULT_BOTTLES)
  const strength = summary.includes(',') ? `: ${summary}` : `, at ${summary}`

  return (
    <div className="stack">
      <h1>Brew</h1>
      {!bottles && (
        <div>
          <p className="note">No bottles are saved in this browser, so these counts are for half strength.</p>
          <a className="link" href={path('mix/')}>Mix your own</a>
        </div>
      )}
      <div className="cols">
        <div className="stack">
          <div className="field">
            <label htmlFor={id}>Recipe</label>
            <div className="input select">
              <select id={id} value={recipeId} onChange={(e) => setRecipeId(e.target.value)}>
                {RECIPES.map((r) => <option key={r.id} value={r.id}>{r.name}, by {r.author}</option>)}
              </select>
              <Icon name="down" />
            </div>
          </div>
          <Field label="Water" unit="ml" value={water} range={ML_RANGE} onChange={setWater} />
        </div>
        <div className="stack">
          <div className="group">
            <h2 className="sub">{ml === null ? 'Add to pure water' : `Add to ${ml} ml of pure water`}</h2>
            <ul className="tiles">
              {MINERALS.map((m, i) => (
                <li key={m.key} className={`tile ${m.key}`}>
                  <b>{names[i]}</b>
                  <span className={counts && counts[i] > 99 ? 'count long' : 'count'}>{counts ? counts[i] : '–'}</span>
                  {counts?.[i] === 1 ? 'drop' : 'drops'}
                </li>
              ))}
            </ul>
            <p className="hide" role="status">{counts && counts.map((c, i) => `${names[i]}: ${c}`).join(', ')}</p>
            {bottles && (
              <p className="small mute">
                For {shared ? 'the shared' : 'your'} bottles{strength}.{shared && ' They are not saved in this browser.'}
              </p>
            )}
          </div>
          <div className="group small mute">
            <p>Recipes are from the <a href={RECIPES_SOURCE}>Lotus recipe calculator</a>, credited to their authors.</p>
            <p><a href="https://github.com/stassinari/lympha">Lympha</a> is an app for calculating water recipes. Snowdrops work without it.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
