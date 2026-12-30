import StoreLink from './StoreLink'

/** The orange download band at the end of the inner pages */
export default function PageCta({ title, body, placement }: { title: string; body: string; placement: string }) {
  return (
    <section className="field-rep band" id="download">
      <div className="wrap page-cta">
        <div>
          <h2 className="wide">{title}</h2>
          <p>{body}</p>
        </div>
        <StoreLink placement={placement} className="btn btn-ink btn-lg" />
      </div>
    </section>
  )
}
