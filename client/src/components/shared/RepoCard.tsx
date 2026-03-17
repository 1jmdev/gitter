import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { Repository } from "@/types"
import { GitFork, Lock, Star } from "lucide-react"
import { Link } from "react-router-dom"
import { LanguageDot } from "./LanguageDot"
import { TimeAgo } from "./TimeAgo"

interface RepoCardProps {
    repo: Repository
    className?: string
    compact?: boolean
}

function formatNumber(n: number): string {
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
    return String(n)
}

export function RepoCard({ repo, className, compact = false }: RepoCardProps) {
    return (
        <Card
            className={cn(
                "gap-3 py-3 hover:ring-foreground/20 transition-all",
                className,
            )}
        >
            <CardHeader className="pb-0">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                        {repo.visibility === "private" && (
                            <Lock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                        )}
                        <Link
                            to={`/${repo.fullName}`}
                            className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline truncate"
                        >
                            {repo.fullName}
                        </Link>
                    </div>
                    <Badge
                        variant="outline"
                        className="capitalize shrink-0 text-xs"
                    >
                        {repo.visibility}
                    </Badge>
                </div>

                {repo.description && !compact && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {repo.description}
                    </p>
                )}
            </CardHeader>

            <CardContent className="space-y-2">
                {repo.topics.length > 0 && !compact && (
                    <div className="flex flex-wrap gap-1">
                        {repo.topics.slice(0, 5).map((topic) => (
                            <Badge
                                key={topic}
                                variant="secondary"
                                className="rounded-full text-xs font-normal"
                            >
                                {topic}
                            </Badge>
                        ))}
                    </div>
                )}

                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <LanguageDot language={repo.language} />
                    <span className="flex items-center gap-1">
                        <Star className="h-3.5 w-3.5" />
                        {formatNumber(repo.stars)}
                    </span>
                    <span className="flex items-center gap-1">
                        <GitFork className="h-3.5 w-3.5" />
                        {formatNumber(repo.forks)}
                    </span>
                    {!compact && (
                        <span className="ml-auto">
                            Updated <TimeAgo date={repo.updatedAt} />
                        </span>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
