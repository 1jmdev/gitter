import { issueApi } from "@/api/issueApi"
import { LabelBadge } from "@/components/shared/LabelBadge"
import { TimeAgo } from "@/components/shared/TimeAgo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Issue, IssueState } from "@/types"
import { CircleDot, MessageSquare, Search, X } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useOutletContext, useParams } from "react-router-dom"

interface RepoContext {
    owner: string
    repository: { name: string }
}

export function RepoIssuesPage() {
    const { owner, repo } = useParams<{ owner: string; repo: string }>()
    const context = useOutletContext<RepoContext>()
    const repoOwner = owner ?? context?.owner ?? ""
    const repoName = repo ?? context?.repository?.name ?? ""

    const [issues, setIssues] = useState<Issue[]>([])
    const [loading, setLoading] = useState(true)
    const [state, setState] = useState<IssueState>("open")
    const [search, setSearch] = useState("")

    useEffect(() => {
        setLoading(true)
        issueApi.list(repoOwner, repoName, { state }).then((page) => {
            setIssues(page.items)
            setLoading(false)
        })
    }, [repoOwner, repoName, state])

    const filtered = search
        ? issues.filter((i) =>
              i.title.toLowerCase().includes(search.toLowerCase()),
          )
        : issues

    const openCount = issues.filter((i) => i.state === "open").length
    const closedCount = issues.filter((i) => i.state === "closed").length

    return (
        <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-48">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                        placeholder="Search issues..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9"
                    />
                </div>
                <Link to={`/${repoOwner}/${repoName}/issues/new`}>
                    <Button size="sm">New issue</Button>
                </Link>
            </div>

            <div className="rounded-lg border border-border overflow-hidden">
                {/* State toggle */}
                <div className="flex items-center gap-4 bg-muted/30 px-4 py-2 border-b border-border">
                    <button
                        type="button"
                        onClick={() => setState("open")}
                        className={`flex items-center gap-1.5 text-sm ${state === "open" ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                    >
                        <CircleDot className="size-4" />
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
                        No {state} issues found.
                    </div>
                ) : (
                    filtered.map((issue) => (
                        <div
                            key={issue.id}
                            className="flex items-start gap-3 px-4 py-3 border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                        >
                            <CircleDot
                                className={`size-4 mt-0.5 shrink-0 ${issue.state === "open" ? "text-green-500" : "text-purple-500"}`}
                            />
                            <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <Link
                                        to={`/${repoOwner}/${repoName}/issues/${issue.number}`}
                                        className="text-sm font-medium hover:text-blue-600 dark:hover:text-blue-400 hover:underline"
                                    >
                                        {issue.title}
                                    </Link>
                                    {issue.labels.map((label) => (
                                        <LabelBadge
                                            key={label.id}
                                            label={label}
                                        />
                                    ))}
                                </div>
                                <div className="mt-0.5 text-xs text-muted-foreground">
                                    #{issue.number} opened{" "}
                                    <TimeAgo date={issue.createdAt} /> by{" "}
                                    {issue.author.username}
                                </div>
                            </div>
                            {issue.commentsCount > 0 && (
                                <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                                    <MessageSquare className="size-3.5" />
                                    {issue.commentsCount}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
