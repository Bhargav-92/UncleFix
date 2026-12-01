export interface Offer {
  worker: number
  name: string
  price: number
}
export interface Job {
  id: string
  title: string
  city: string
  desc: string
  cat: string
  stage: "Open" | "Selected" | "Booked" | "Completed" | "Paid"
  chosen: number | null
  offers: Offer[]
  claimed: string | null
  review?: { stars: number; text: string }
}
