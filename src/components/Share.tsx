import qrcode from 'qrcode-generator'
import { useState } from 'react'
import { capitalise, strengthSummary, type Bottle } from '../lib/bottles'
import { path } from '../lib/paths'
import { toQuery } from '../lib/share'
import { useStore } from '../lib/store'
import { Tiles, useRestored } from './ui'

function QrCode({ text }: { text: string }) {
  const qr = qrcode(0, 'M')
  qr.addData(text)
  qr.make()
  const size = qr.getModuleCount()
  let d = ''
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`
  return (
    <div className="qr">
      <svg viewBox={`-4 -4 ${size + 8} ${size + 8}`} role="img" aria-label="QR code for the link" shapeRendering="crispEdges">
        <path d={d} fill="currentColor" />
      </svg>
    </div>
  )
}

export function Share() {
  const { bottles } = useStore()
  useRestored()
  if (bottles) return <ShareBottles bottles={bottles} />
  return (
    <div className="stack">
      <h1>Share your Snowdrops</h1>
      <p className="note">No bottles are saved in this browser yet. Once they are mixed, they can be shared from here.</p>
      <a className="link" href={path('mix/')}>Mix your own</a>
    </div>
  )
}

function ShareBottles({ bottles }: { bottles: Bottle[] }) {
  const link = `${location.origin}${path('shared/')}${toQuery(bottles)}`
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied('yes')
    } catch {
      setCopied('failed')
    }
  }
  return (
    <div className="stack print">
      <h1>Share your Snowdrops</h1>
      <div className="cols">
        <div className="stack">
          <div className="group">
            <Tiles drops={bottles.map((b) => b.drop)} />
            <p className="small mute">{capitalise(strengthSummary(bottles))}</p>
          </div>
          <div className="group no-print">
            <p>Use it to brew with these bottles, or to mix your own at the same strength.</p>
            <p className="small mute">Sharing a kitchen? Print the code and keep it with the bottles.</p>
          </div>
        </div>
        <div className="stack">
          <QrCode text={link} />
          <div className="actions fill no-print">
            <button type="button" className="button primary" onClick={copy}>{copied === 'yes' ? 'Link copied' : 'Copy link'}</button>
            <button type="button" className="button" onClick={() => print()}>Print</button>
          </div>
          <p role="status" className={copied === 'failed' ? 'small' : 'hide'}>
            {copied === 'yes' && 'Link copied'}
            {copied === 'failed' && <>The browser blocked copying. The link is <span className="address">{link}</span></>}
          </p>
        </div>
      </div>
    </div>
  )
}
