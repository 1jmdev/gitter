import { feedApi } from "@/api/feedApi"
import { repositoryApi } from "@/api/repositoryApi"
import { RepoCardSkeleton } from "@/components/shared/LoadingStates"
import { RepoCard } from "@/components/shared/RepoCard"
import { TimeAgo } from "@/components/shared/TimeAgo"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { ActivityEvent, Repository } from "@/types"
import {
    AlertCircle,
    FolderGit2,
    GitCommit,
    GitFork,
    GitPullRequest,
    Star,
    UserPlus,
} from "lucide-react"
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

function eventIcon(type: ActivityEvent["type"]) {
    switch (type) {
        case "push":
            return <GitCommit className="h-4 w-4 text-green-500" />
        case "pull_request":
            return <GitPullRequest className="h-4 w-4 text-purple-500" />
        case "star":
            return <Star className="h-4 w-4 text-yellow-500" />
        case "fork":
            return <GitFork className="h-4 w-4 text-blue-500" />
        case "issue":
            return <AlertCircle className="h-4 w-4 text-red-500" />
        case "follow":
            return <UserPlus className="h-4 w-4 text-muted-foreground" />
        case "create_repo":
            return <FolderGit2 className="h-4 w-4 text-muted-foreground" />
        default:
            return <GitCommit className="h-4 w-4" />
    }
}

function eventDescription(event: ActivityEvent): string {
    const p = event.payload as Record<string, unknown>
    switch (event.type) {
        case "push":
            return `pushed to ${String(p.branch ?? "main")}: ${String(p.message ?? "")}`
        case "pull_request":
            return `${String(p.action)} PR #${String(p.number)}: ${String(p.title)}`
        case "star":
            return "starred"
        case "fork":
            return "forked"
        case "issue":
            return `${String(p.action)} issue #${String(p.number)}: ${String(p.title)}`
        default:
            return ""
    }
}

function ActivityItem({ event }: { event: ActivityEvent }) {
    const repo = event.repository
    return (
        <div className="flex gap-3 py-3">
            <Avatar size="sm" className="mt-0.5 shrink-0">
                <AvatarImage
                    src={event.actor.avatarUrl}
                    alt={event.actor.username}
                />
                <AvatarFallback>
                    {event.actor.username.charAt(0).toUpperCase()}
                </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-1.5 flex-wrap text-sm">
                    {eventIcon(event.type)}
                    <Link
                        to={`/${event.actor.username}`}
                        className="font-medium hover:underline"
                    >
                        {event.actor.username}
                    </Link>
                    <span className="text-muted-foreground">
                        {eventDescription(event)}
                    </span>
                    {repo && (
                        <Link
                            to={`/${repo.fullName}`}
                            className="font-medium text-blue-600 dark:text-blue-400 hover:underline truncate"
                        >
                            {repo.fullName}
                        </Link>
                    )}
                </div>
                <TimeAgo
                    date={event.createdAt}
                    className="text-xs text-muted-foreground"
                />
            </div>
        </div>
    )
}

export function HomePage() {
    const [events, setEvents] = useState<ActivityEvent[]>([])
    const [trending, setTrending] = useState<Repository[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        Promise.all([feedApi.getFeed(), repositoryApi.getTrending()]).then(
            ([evts, repos]) => {
                setEvents(evts)
                setTrending(repos.slice(0, 4))
                setLoading(false)
            },
        )
    }, [])

    return (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
                <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
                    Activity
                </h2>
                <Card>
                    <CardContent className="py-2 px-4">
                        {loading ? (
                            <div className="py-8 flex justify-center">
                                <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-foreground" />
                            </div>
                        ) : events.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                No recent activity.
                            </p>
                        ) : (
                            <div className="divide-y divide-border">
                                {events.map((e) => (
                                    <ActivityItem key={e.id} event={e} />
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <aside className="space-y-6">
                <div>
                    <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
                        Trending
                    </h2>
                    <div className="space-y-3">
                        {loading
                            ? ["a", "b", "c"].map((k) => (
                                  <RepoCardSkeleton key={k} />
                              ))
                            : trending.map((repo) => (
                                  <RepoCard key={repo.id} repo={repo} compact />
                              ))}
                    </div>
                </div>
                <Separator />
                <div>
                    <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
                        Discover
                    </h2>
                    <Link
                        to="/explore"
                        className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                        Browse trending repositories and developers →
                    </Link>
                </div>
            </aside>
        </div>
    )
}
