import { TableStatus } from "@workspace/api-client-react"

// Precise positions measured from the actual restaurant layout image
// Container is aspect-square so percentages match the 1003x1003 image exactly
export const TABLE_POSITIONS: Record<string, { left: string, top: string }> = {
  "1B": { left: "38%",  top: "34%" },
  "2B": { left: "43%",  top: "32%" },
  "3B": { left: "47%",  top: "31%" },
  "4B": { left: "52%",  top: "30%" },
  "1t": { left: "39%",  top: "44%" },
  "2t": { left: "49%",  top: "42%" },
  "3t": { left: "28%",  top: "52%" },
  "4t": { left: "45%",  top: "49%" },
  "5t": { left: "63%",  top: "39%" },
  "6t": { left: "62%",  top: "51%" },
}

export const STATUS_COLORS: Record<TableStatus | 'selected', string> = {
  available: "bg-emerald-500 shadow-emerald-500/50",
  reserved:  "bg-rose-500 shadow-rose-500/50",
  occupied:  "bg-zinc-500 shadow-zinc-500/50",
  cleaning:  "bg-blue-500 shadow-blue-500/50",
  selected:  "bg-amber-400 shadow-amber-400/50",
}

export const STATUS_HEX: Record<TableStatus | 'selected', string> = {
  available: "#10b981",
  reserved:  "#f43f5e",
  occupied:  "#71717a",
  cleaning:  "#3b82f6",
  selected:  "#fbbf24",
}
