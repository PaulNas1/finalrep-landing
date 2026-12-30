import StoreLink from './StoreLink'
import { QR_PATH, QR_VIEWBOX } from '@/lib/qr'

export default function FinalCta() {
  return (
    <section className="last" id="download">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/photos/pull.webp" alt="" width={1600} height={1068} loading="lazy" />
      <div className="wrap last-in">
        <h2 className="wide">Your next set is waiting.</h2>
        <div className="last-get">
          <StoreLink placement="final" className="btn btn-rep btn-lg" />
          <div className="qr">
            <svg viewBox={QR_VIEWBOX} role="img" aria-label="QR code for FinalRep on the App Store" shapeRendering="crispEdges"><path stroke="#101113" d={QR_PATH} /></svg>
            <p>On a computer? Point your iPhone camera here.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
