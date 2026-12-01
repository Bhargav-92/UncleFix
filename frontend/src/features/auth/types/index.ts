export interface Account {
  id: number
  name: string
  role: "customer" | "worker" | "admin"
}
