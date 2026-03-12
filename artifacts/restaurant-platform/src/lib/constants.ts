import { TableStatus } from "@workspace/api-client-react"

// Specific coordinates required by the prompt
export const TABLE_POSITIONS: Record<string, { left: string, top: string }> = {
  "1B": { left: "38%", top: "33%" },
  "2B": { left: "42%", top: "31%" },
  "3B": { left: "46%", top: "30%" },
  "4B": { left: "50%", top: "30%" },
  "1t": { left: "38%", top: "43%" },
  "2t": { left: "50%", top: "40%" },
  "3t": { left: "29%", top: "50%" },
  "4t": { left: "46%", top: "48%" },
  "5t": { left: "63%", top: "38%" },
  "6t": { left: "63%", top: "50%" },
}

export const STATUS_COLORS: Record<TableStatus | 'selected', string> = {
  available: "bg-emerald-500 shadow-emerald-500/50",
  reserved: "bg-rose-500 shadow-rose-500/50",
  occupied: "bg-zinc-500 shadow-zinc-500/50",
  cleaning: "bg-blue-500 shadow-blue-500/50",
  selected: "bg-amber-400 shadow-amber-400/50",
}

export const STATUS_HEX: Record<TableStatus | 'selected', string> = {
  available: "#10b981",
  reserved: "#f43f5e",
  occupied: "#71717a",
  cleaning: "#3b82f6",
  selected: "#fbbf24",
}
