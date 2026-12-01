import { services } from "@/constants/services"
import { Tile, Icon } from "@/components/service-icon"
export function Overview({
  customer,
  post,
}: {
  customer: boolean
  post?: (category: string) => void
}) {
  return (
    <>
      <section className="hero">
        <div className="herocopy">
          <h1>
            Small fixes.
            <br />
            Local hands.
          </h1>
          <p>Post a home repair and choose a worker from your city.</p>
          {post && (
            <button className="primary" onClick={() => post("")}>
              <Icon name="plus" />
              {customer ? "Post a job" : "Sign in to post a job"}
            </button>
          )}
        </div>
        <div
          className="heroart"
          role="img"
          aria-label="Repair technician holding a drill"
        />
      </section>
      <section className="service">
        <h2>Home repair services</h2>
        <div className="categories">
          {services.map((c) =>
            customer && post ? (
              <button key={c} className="category" onClick={() => post(c)}>
                <Tile name={c} />
                {c}
              </button>
            ) : (
              <div key={c} className="category">
                <Tile name={c} />
                {c}
              </div>
            )
          )}
        </div>
      </section>
    </>
  )
}
