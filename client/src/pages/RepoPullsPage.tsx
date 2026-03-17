import { pullRequestApi } from "@/api/pullRequestApi"
import { LabelBadge } from "@/components/shared/LabelBadge"
import { TimeAgo } from "@/components/shared/TimeAgo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { PullRequest, PullRequestState } from "@/types"
import {
    GitMerge,
    GitPullRequest,
    MessageSquare,
    Search,
    X,
} from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useOutletContext, useParams } from "react-router-dom"

interface RepoContext {
    owner: string
    repository: { name: string }
}

function PrStateIcon({ state }: { state: PullRequestState }) {
    if (state === "merged")
        return <GitMerge className="size-4 text-purple-500 shrink-0 mt-0.5" />
    if (state === "closed")
        return <X className="size-4 text-red-500 shrink-0 mt-0.5" />
    return <GitPullRequest className="size-4 text-green-500 shrink-0 mt-0.5" />
}

export function RepoPullsPage() {
    const { owner, repo } = useParams<{ owner: string; repo: string }>()
    const context = useOutletContext<RepoContext>()
    const repoOwner = owner ?? context?.owner ?? ""
    const repoName = repo ?? context?.repository?.name ?? ""

    const [prs, setPrs] = useState<PullRequest[]>([])
    const [loading, setLoading] = useState(true)
    const [state, setState] = useState<PullRequestState>("open")
    const [search, setSearch] = useState("")

    useEffect(() => {
        setLoading(true)
        pullRequestApi.list(repoOwner, repoName, { state }).then((page) => {
            setPrs(page.items)
            setLoading(false)
        })
    }, [repoOwner, repoName, state])

    const filtered = search
        ? prs.filter((p) =>
              p.title.toLowerCase().includes(search.toLowerCase()),
          )
        : prs

    const openCount = prs.filter((p) => p.state === "open").length
    const closedCount = prs.filter(
        (p) => p.state === "closed" || p.state === "merged",
    ).length

    return (
        <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-48">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                        placeholder="Search pull requests..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9"
                    />
                </div>
                <Button size="sm">New pull request</Button>
            </div>

            <div className="rounded-lg border border-border overflow-hidden">
                {/* State toggle */}
                <div className="flex items-center gap-4 bg-muted/30 px-4 py-2 border-b border-border">
                    <button
                        type="button"
                        onClick={() => setState("open")}
                        className={`flex items-center gap-1.5 text-sm ${state === "open" ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                    >
                        <GitPullRequest className="size-4" />
                        {openCount} Open
                    </button>
                    <button
                        type="button"
                        onClick={() => setState("closed")}
                        className={`flex items-center gap-1.5 text-sm ${state === "closed" ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                    >
                        <X className="size-4" />
                        {closedCount} Closed
                    </button>
                </div>

                {loading ? (
                    <div className="py-12 text-center text-sm text-muted-foreground">
                        Loading...
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="py-12 text-center text-sm text-muted-foreground">
                        No {state} pull requests found.
                    </div>
                ) : (
                    filtered.map((pr) => (
                        <div
                            key={pr.id}
                            className="flex items-start gap-3 px-4 py-3 border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                        >
                            <PrStateIcon state={pr.state} />
                            <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <Link
                                        to={`/${repoOwner}/${repoName}/pulls/${pr.number}`}
                                        className="text-sm font-medium hover:text-blue-600 dark:hover:text-blue-400 hover:underline"
                                    >
                                        {pr.title}
                                    </Link>
                                    {pr.labels.map((label) => (
                                        <LabelBadge
                                            key={label.id}
                                            label={label}
                                        />
                                    ))}
                                </div>
                                <div className="mt-0.5 text-xs text-muted-foreground">
                                    #{pr.number}{" "}
                                    {pr.state === "merged"
                                        ? "merged"
                                        : "opened"}{" "}
                                    <TimeAgo date={pr.createdAt} /> by{" "}
                                    {pr.author.username} ·{" "}
                                    <span className="font-mono">
                                        {pr.headBranch}
                                    </span>{" "}
                                    → {pr.baseBranch}
                                </div>
                            </div>
                            {pr.commentsCount > 0 && (
                                <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                                    <MessageSquare className="size-3.5" />
                                    {pr.commentsCount}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
