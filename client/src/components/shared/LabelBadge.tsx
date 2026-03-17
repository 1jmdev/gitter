import { cn } from "@/lib/utils"
import type { Label } from "@/types"

interface LabelBadgeProps {
    label: Label
    className?: string
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result
        ? {
              r: Number.parseInt(result[1], 16),
              g: Number.parseInt(result[2], 16),
              b: Number.parseInt(result[3], 16),
          }
        : null
}

function getTextColor(bgHex: string): string {
    const rgb = hexToRgb(bgHex)
    if (!rgb) return "#000000"
    const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255
    return luminance > 0.5 ? "#000000" : "#ffffff"
}

export function LabelBadge({ label, className }: LabelBadgeProps) {
    const textColor = getTextColor(label.color)
    return (
        <span
            className={cn(
                "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                className,
            )}
            style={{ backgroundColor: label.color, color: textColor }}
            title={label.description}
        >
            {label.name}
        </span>
    )
}
