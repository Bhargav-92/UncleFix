import { Link } from "@tanstack/react-router"
export function Overview({guest, worker, post}: {guest: boolean; worker: boolean; post?: (category: string) => void}) {
  return (
<article className="guide">
  <section id="overview" className="cover">
    <div className="cover-copy">
      <h1>About <em>UncleFix.</em></h1>
      <p>UncleFix is a local marketplace for home repairs and cleaning. Tell workers in your city what needs attention, compare their quotes and choose who comes to your home.</p>
      <a href="#services">Explore the services</a>
    </div>
    <div className="cover-image" role="img" aria-label="An illustrated local repair technician holding a drill"></div>
  </section>
  <section id="about" className="chap pathways">
    <div><h2>Who UncleFix brings together.</h2></div>
    <div>
      <h3>People with a job at home</h3>
      <p>You might know that the cupboard door sticks without knowing which hinge needs replacing. Describe what you notice so a local worker can decide whether the job fits their skills.</p>
      <h3>People who know the trade</h3>
      <p>Workers can read requests in their city and choose the jobs they want to quote on. Customers review the offers and decide who to book.</p>
    </div>
  </section>
  <section id="services" className="chap services-chapter">
    <div><h2>What needs fixing?</h2><p className="intro">A guide to the kinds of work you can request through UncleFix.</p></div>
    <dl className="service-index">
      <div><dt>Plumbing</dt><dd>Leaking taps, blocked drains and bathroom fittings.</dd></div>
      <div><dt>Electrical</dt><dd>Faulty switches, light fittings and ceiling fans.</dd></div>
      <div><dt>Carpentry</dt><dd>Sticking doors, loose hinges and furniture repairs.</dd></div>
      <div><dt>Cleaning</dt><dd>Kitchen, bathroom and general household cleaning.</dd></div>
      <div><dt>Other repairs</dt><dd>Describe the task if it falls outside these trades.</dd></div>
    </dl>
  </section>
  <section id="customers" className="chap pathways">
    <div><p className="section-label">For customers</p><h2>From a repair request to a booking.</h2></div>
    <div><h3>Describe the problem</h3><p>Say what needs attention and where you’ve noticed it. A detail like “the kitchen tap drips even when it’s turned off” helps workers decide whether the job fits their skills.</p>
    <h3>Compare quotes and choose</h3><p>Local workers can respond with a price. Review the offers, choose a worker and follow the booking once they confirm.</p>
    {post && <button className="guide-link" onClick={() => post("")}>Post a repair request</button>}</div>
  </section>
  <section id="workers" className="chap pathways workers-chapter">
    <div><p className="section-label">For workers</p><h2>Put your trade to work locally.</h2></div>
    <div><h3>Find work in your city</h3><p>Browse open requests and read the job descriptions. When a request matches your trade, send the customer your quote.</p>
    <h3>Manage the booking</h3><p>If the customer selects your offer, confirm the booking. Once the repair is finished, mark the work complete so the customer can follow its progress.</p>
    {guest ? <Link to="/worker/login">Worker sign-in</Link> : worker && <Link to="/worker">View my work</Link>}</div>
  </section>
  <section className="chap pathways">
    <div><h2>Getting ready for a visit.</h2></div>
    <div>
      <h3>Agree on what the quote covers</h3>
      <p>If a part needs replacing, check who will supply it. For a cleaning job, agree on the rooms and surfaces you want included.</p>
      <h3>Make the work area accessible</h3>
      <p>For a sink repair, empty the cupboard underneath. For a sticking door, clear enough floor space for the worker to open it fully and see where it catches.</p>
    </div>
  </section>
  <section id="repair-guide" className="chap repair-guide">
    <div><p className="section-label">Repair guide</p><h2>Before you book.</h2></div>
    <div>
      <details open><summary>What should I put in my request?</summary><p>Name the item, the room and the problem you can see. For example, “The hinge on the lower kitchen cabinet is loose and the door catches on the frame.” Mention how many items need attention.</p></details>
      <details><summary>Which service should I choose?</summary><p>Choose the trade that fits the work. A leaking sink belongs under plumbing, while a loose cabinet door belongs under carpentry. Choose Other repairs if you are unsure.</p></details>
      <details><summary>How do I compare quotes?</summary><p>Read each offer alongside your original request. For a tap replacement, check whether the price covers the new tap as well as the work to fit it. Clarify anything missing before choosing a worker.</p></details>
    </div>
  </section>
</article>
  )
}
