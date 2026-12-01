import { services } from "@/constants/services"
import { Tile, Icon } from "@/components/service-icon"
export function Overview({ post }: { post: (category: string) => void }) {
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
          <button className="primary" onClick={() => post("")}>
            <Icon name="plus" />
            Post a job
          </button>
        </div>
        <div
          className="heroart"
          role="img"
          aria-label="Repair technician holding a drill"
        />
      </section>
      <section className="service">
        <h2>What needs fixing?</h2>
        <div className="categories">
          {services.map((c) => (
            <button key={c} className="category" onClick={() => post(c)}>
              <Tile name={c} />
              {c}
            </button>
          ))}
        </div>
      </section>
    </>
  )
}
