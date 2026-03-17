import { cn } from "@/lib/utils"
import type { ContributionDay } from "@/types"

interface ContributionGraphProps {
    days: ContributionDay[]
    className?: string
}

const LEVEL_CLASSES: Record<number, string> = {
    0: "bg-muted",
    1: "bg-green-200 dark:bg-green-900",
    2: "bg-green-400 dark:bg-green-700",
    3: "bg-green-600 dark:bg-green-500",
    4: "bg-green-800 dark:bg-green-300",
}

export function ContributionGraph({ days, className }: ContributionGraphProps) {
    const weeks: ContributionDay[][] = []
    let currentWeek: ContributionDay[] = []

    for (const day of days) {
        currentWeek.push(day)
        if (currentWeek.length === 7) {
            weeks.push(currentWeek)
            currentWeek = []
        }
    }
    if (currentWeek.length > 0) weeks.push(currentWeek)

    const totalContributions = days.reduce((sum, d) => sum + d.count, 0)

    return (
        <div className={cn("space-y-2", className)}>
            <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">
                    {totalContributions.toLocaleString()}
                </span>{" "}
                contributions in the last year
            </p>
            <div className="overflow-x-auto">
                <div
                    className="flex gap-0.5"
                    style={{ minWidth: "max-content" }}
                >
                    {weeks.map((week) => (
                        <div
                            key={week[0]?.date ?? Math.random()}
                            className="flex flex-col gap-0.5"
                        >
                            {week.map((day) => (
                                <div
                                    key={day.date}
                                    title={`${day.count} contributions on ${day.date}`}
                                    className={cn(
                                        "h-3 w-3 rounded-sm transition-colors",
                                        LEVEL_CLASSES[day.level],
                                    )}
                                />
                            ))}
                        </div>
                    ))}
                </div>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <span>Less</span>
                {[0, 1, 2, 3, 4].map((level) => (
                    <div
                        key={level}
                        className={cn(
                            "h-3 w-3 rounded-sm",
                            LEVEL_CLASSES[level],
                        )}
                    />
                ))}
                <span>More</span>
            </div>
        </div>
    )
}
