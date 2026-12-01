import {
  Wrench,
  MapPin,
  ChevronRight,
  ChevronDown,
  Plus,
  Zap,
  Hammer,
  Brush,
  Briefcase,
  Pipette,
} from "lucide-react"
const icons = {
  tool: Wrench,
  pin: MapPin,
  next: ChevronRight,
  down: ChevronDown,
  plus: Plus,
  Plumbing: Pipette,
  Electrical: Zap,
  Carpentry: Hammer,
  Cleaning: Brush,
  Other: Briefcase,
}
export function Icon({ name }: { name: string }) {
  const Glyph = icons[name as keyof typeof icons] ?? Briefcase
  return <Glyph aria-hidden="true" />
}
export function Tile({ name }: { name: string }) {
  return (
    <span className={"tile " + name.toLowerCase()}>
      <Icon name={name} />
    </span>
  )
}
