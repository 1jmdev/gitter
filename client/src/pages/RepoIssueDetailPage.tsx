import { issueApi } from "@/api/issueApi"
import { LabelBadge } from "@/components/shared/LabelBadge"
import { TimeAgo } from "@/components/shared/TimeAgo"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import type { Comment, Issue } from "@/types"
import { CircleDot, MessageSquare, X } from "lucide-react"
import { useEffect, useState } from "react"
import { useOutletContext, useParams } from "react-router-dom"

interface RepoContext {
    owner: string
    repository: { name: string }
}

export function RepoIssueDetailPage() {
    const { owner, repo, number } = useParams<{
        owner: string
        repo: string
        number: string
    }>()
    const context = useOutletContext<RepoContext>()
    const repoOwner = owner ?? context?.owner ?? ""
    const repoName = repo ?? context?.repository?.name ?? ""

    const [issue, setIssue] = useState<Issue | null>(null)
    const [comments, setComments] = useState<Comment[]>([])
    const [loading, setLoading] = useState(true)
    const [commentBody, setCommentBody] = useState("")
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        if (!number) return
        setLoading(true)
        Promise.all([
            issueApi.getByNumber(repoOwner, repoName, Number(number)),
            issueApi.listComments(repoOwner, repoName, Number(number)),
        ]).then(([i, c]) => {
            setIssue(i)
            setComments(c)
            setLoading(false)
        })
    }, [repoOwner, repoName, number])

    const handleSubmitComment = async () => {
        if (!commentBody.trim() || !number) return
        setSubmitting(true)
        const newComment = await issueApi.addComment(
            repoOwner,
            repoName,
            Number(number),
            commentBody,
        )
        setComments((prev) => [...prev, newComment])
        setCommentBody("")
        setSubmitting(false)
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20 text-sm text-muted-foreground">
                Loading...
            </div>
        )
    }

    if (!issue) {
        return (
            <div className="py-20 text-center">
                <h1 className="text-xl font-semibold">Issue not found</h1>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="space-y-2">
                <h1 className="text-2xl font-semibold">
                    {issue.title}{" "}
                    <span className="text-muted-foreground font-normal">
                        #{issue.number}
                    </span>
                </h1>
                <div className="flex flex-wrap items-center gap-2">
                    <Badge
                        variant={
                            issue.state === "open" ? "default" : "secondary"
                        }
                        className="flex items-center gap-1"
                    >
                        {issue.state === "open" ? (
                            <CircleDot className="size-3" />
                        ) : (
                            <X className="size-3" />
                        )}
                        {issue.state === "open" ? "Open" : "Closed"}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                        {issue.author.username} opened this issue{" "}
                        <TimeAgo date={issue.createdAt} /> · {comments.length}{" "}
                        comments
                    </span>
                </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
                {/* Main content */}
                <div className="lg:col-span-3 space-y-4">
                    {/* Issue body */}
                    <div className="rounded-lg border border-border overflow-hidden">
                        <div className="flex items-center gap-2 bg-muted/30 px-4 py-2 border-b border-border">
                            <Avatar size="sm">
                                <AvatarImage
                                    src={issue.author.avatarUrl}
                                    alt={issue.author.username}
                                />
                                <AvatarFallback>
                                    {issue.author.username
                                        .slice(0, 2)
                                        .toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <span className="text-sm font-medium">
                                {issue.author.username}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                commented <TimeAgo date={issue.createdAt} />
                            </span>
                        </div>
                        <div className="p-4 text-sm whitespace-pre-wrap">
                            {issue.body || (
                                <em className="text-muted-foreground">
                                    No description provided.
                                </em>
                            )}
                        </div>
                    </div>

                    {/* Comments */}
                    {comments.map((comment) => (
                        <div
                            key={comment.id}
                            className="rounded-lg border border-border overflow-hidden"
                        >
                            <div className="flex items-center gap-2 bg-muted/30 px-4 py-2 border-b border-border">
                                <Avatar size="sm">
                                    <AvatarImage
                                        src={comment.author.avatarUrl}
                                        alt={comment.author.username}
                                    />
                                    <AvatarFallback>
                                        {comment.author.username
                                            .slice(0, 2)
                                            .toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <span className="text-sm font-medium">
                                    {comment.author.username}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    commented{" "}
                                    <TimeAgo date={comment.createdAt} />
                                </span>
                            </div>
                            <div className="p-4 text-sm whitespace-pre-wrap">
                                {comment.body}
                            </div>
                        </div>
                    ))}

                    {/* Add comment */}
                    <div className="rounded-lg border border-border overflow-hidden">
                        <div className="p-4 space-y-3">
                            <h3 className="text-sm font-semibold flex items-center gap-2">
                                <MessageSquare className="size-4" />
                                Leave a comment
                            </h3>
                            <Textarea
                                placeholder="Write a comment..."
                                value={commentBody}
                                onChange={(e) => setCommentBody(e.target.value)}
                                rows={4}
                            />
                            <div className="flex justify-end">
                                <Button
                                    onClick={() => void handleSubmitComment()}
                                    disabled={!commentBody.trim() || submitting}
                                    size="sm"
                                >
                                    {submitting ? "Submitting..." : "Comment"}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="lg:col-span-1 space-y-4 text-sm">
                    {issue.labels.length > 0 && (
                        <div className="space-y-2">
                            <h3 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground">
                                Labels
                            </h3>
                            <div className="flex flex-wrap gap-1">
                                {issue.labels.map((label) => (
                                    <LabelBadge key={label.id} label={label} />
                                ))}
                            </div>
                        </div>
                    )}

                    {issue.assignees.length > 0 && (
                        <div className="space-y-2">
                            <h3 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground">
                                Assignees
                            </h3>
                            <div className="space-y-1.5">
                                {issue.assignees.map((user) => (
                                    <div
                                        key={user.id}
                                        className="flex items-center gap-2"
                                    >
                                        <Avatar size="sm">
                                            <AvatarImage
                                                src={user.avatarUrl}
                                                alt={user.username}
                                            />
                                            <AvatarFallback>
                                                {user.username
                                                    .slice(0, 2)
                                                    .toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span>{user.username}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {issue.milestone && (
                        <div className="space-y-1">
                            <h3 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground">
                                Milestone
                            </h3>
                            <p>{issue.milestone.title}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
