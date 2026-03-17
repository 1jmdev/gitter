import { cn } from "@/lib/utils"
import type { Language } from "@/types"

const LANGUAGE_COLORS: Record<string, string> = {
    TypeScript: "#3178c6",
    JavaScript: "#f1e05a",
    Python: "#3572A5",
    Go: "#00ADD8",
    Rust: "#dea584",
    "C++": "#f34b7d",
    Java: "#b07219",
    Ruby: "#701516",
    PHP: "#4F5D95",
    CSS: "#563d7c",
    HTML: "#e34c26",
    Shell: "#89e051",
    Markdown: "#083fa1",
    JSON: "#292929",
}

interface LanguageDotProps {
    language: Language | null
    showName?: boolean
    className?: string
}

export function LanguageDot({
    language,
    showName = true,
    className,
}: LanguageDotProps) {
    if (!language) return null
    const color = LANGUAGE_COLORS[language] ?? "#8b8b8b"
    return (
        <span
            className={cn(
                "flex items-center gap-1.5 text-xs text-muted-foreground",
                className,
            )}
        >
            <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: color }}
            />
            {showName && <span>{language}</span>}
        </span>
    )
}
