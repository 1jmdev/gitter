import { pullRequestApi } from "@/api/pullRequestApi"
import { LabelBadge } from "@/components/shared/LabelBadge"
import { TimeAgo } from "@/components/shared/TimeAgo"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import type { Comment, PullRequest } from "@/types"
import {
    GitMerge,
    GitPullRequest,
    MessageSquare,
    Minus,
    Plus,
    X,
} from "lucide-react"
import { useEffect, useState } from "react"
import { useOutletContext, useParams } from "react-router-dom"

interface RepoContext {
    owner: string
    repository: { name: string }
}

export function RepoPullDetailPage() {
    const { owner, repo, number } = useParams<{
        owner: string
        repo: string
        number: string
    }>()
    const context = useOutletContext<RepoContext>()
    const repoOwner = owner ?? context?.owner ?? ""
    const repoName = repo ?? context?.repository?.name ?? ""

    const [pr, setPr] = useState<PullRequest | null>(null)
    const [comments, setComments] = useState<Comment[]>([])
    const [loading, setLoading] = useState(true)
    const [commentBody, setCommentBody] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const [merging, setMerging] = useState(false)

    useEffect(() => {
        if (!number) return
        setLoading(true)
        Promise.all([
            pullRequestApi.getByNumber(repoOwner, repoName, Number(number)),
            pullRequestApi.listComments(repoOwner, repoName, Number(number)),
        ]).then(([p, c]) => {
            setPr(p)
            setComments(c)
            setLoading(false)
        })
    }, [repoOwner, repoName, number])

    const handleMerge = async () => {
        if (!pr || !number) return
        setMerging(true)
        await pullRequestApi.merge(repoOwner, repoName, Number(number))
        setPr((prev) => (prev ? { ...prev, state: "merged" } : prev))
        setMerging(false)
    }

    const handleSubmitComment = async () => {
        if (!commentBody.trim() || !number) return
        setSubmitting(true)
        const newComment = await pullRequestApi.addComment(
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

    if (!pr) {
        return (
            <div className="py-20 text-center">
                <h1 className="text-xl font-semibold">
                    Pull request not found
                </h1>
            </div>
        )
    }

    const stateColor =
        pr.state === "open"
            ? "default"
            : pr.state === "merged"
              ? "secondary"
              : "destructive"

    const StateIcon =
        pr.state === "merged"
            ? GitMerge
            : pr.state === "closed"
              ? X
              : GitPullRequest

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="space-y-2">
                <h1 className="text-2xl font-semibold">
                    {pr.title}{" "}
                    <span className="text-muted-foreground font-normal">
                        #{pr.number}
                    </span>
                </h1>
                <div className="flex flex-wrap items-center gap-2">
                    <Badge
                        variant={stateColor}
                        className="flex items-center gap-1"
                    >
                        <StateIcon className="size-3" />
                        {pr.state.charAt(0).toUpperCase() + pr.state.slice(1)}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                        {pr.author.username} wants to merge{" "}
                        <code className="font-mono text-xs bg-muted px-1 rounded">
                            {pr.headBranch}
                        </code>{" "}
                        into{" "}
                        <code className="font-mono text-xs bg-muted px-1 rounded">
                            {pr.baseBranch}
                        </code>{" "}
                        · <TimeAgo date={pr.createdAt} /> · {comments.length}{" "}
                        comments
                    </span>
                </div>
            </div>

            {/* Diff stats */}
            <div className="flex flex-wrap gap-4 text-sm">
                <span className="text-muted-foreground">
                    {pr.commits} commit{pr.commits !== 1 ? "s" : ""}
                </span>
                <span className="text-muted-foreground">
                    {pr.changedFiles} file{pr.changedFiles !== 1 ? "s" : ""}{" "}
                    changed
                </span>
                <span className="flex items-center gap-0.5 text-green-600 dark:text-green-400">
                    <Plus className="size-3.5" />
                    {pr.additions}
                </span>
                <span className="flex items-center gap-0.5 text-red-600 dark:text-red-400">
                    <Minus className="size-3.5" />
                    {pr.deletions}
                </span>
            </div>

            <Separator />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
                {/* Main content */}
                <div className="lg:col-span-3 space-y-4">
                    {/* PR body */}
                    <div className="rounded-lg border border-border overflow-hidden">
                        <div className="flex items-center gap-2 bg-muted/30 px-4 py-2 border-b border-border">
                            <Avatar size="sm">
                                <AvatarImage
                                    src={pr.author.avatarUrl}
                                    alt={pr.author.username}
                                />
                                <AvatarFallback>
                                    {pr.author.username
                                        .slice(0, 2)
                                        .toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <span className="text-sm font-medium">
                                {pr.author.username}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                commented <TimeAgo date={pr.createdAt} />
                            </span>
                        </div>
                        <div className="p-4 text-sm whitespace-pre-wrap">
                            {pr.body || (
                                <em className="text-muted-foreground">
                                    No description provided.
                                </em>
                            )}
                        </div>
                    </div>

                    {/* Merge box */}
                    {pr.state === "open" && (
                        <div className="rounded-lg border border-border p-4 space-y-3">
                            <h3 className="text-sm font-semibold">
                                Merge pull request
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                {pr.isMergeable
                                    ? "This branch has no conflicts with the base branch."
                                    : "This branch has conflicts that must be resolved."}
                            </p>
                            <Button
                                onClick={() => void handleMerge()}
                                disabled={!pr.isMergeable || merging}
                                className="flex items-center gap-2"
                            >
                                <GitMerge className="size-4" />
                                {merging ? "Merging..." : "Merge pull request"}
                            </Button>
                        </div>
                    )}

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
                    {pr.labels.length > 0 && (
                        <div className="space-y-2">
                            <h3 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground">
                                Labels
                            </h3>
                            <div className="flex flex-wrap gap-1">
                                {pr.labels.map((label) => (
                                    <LabelBadge key={label.id} label={label} />
                                ))}
                            </div>
                        </div>
                    )}

                    {pr.reviewers.length > 0 && (
                        <div className="space-y-2">
                            <h3 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground">
                                Reviewers
                            </h3>
                            <div className="space-y-1.5">
                                {pr.reviewers.map((user) => (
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

                    {pr.mergedBy && (
                        <div className="space-y-2">
                            <h3 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground">
                                Merged by
                            </h3>
                            <div className="flex items-center gap-2">
                                <Avatar size="sm">
                                    <AvatarImage
                                        src={pr.mergedBy.avatarUrl}
                                        alt={pr.mergedBy.username}
                                    />
                                    <AvatarFallback>
                                        {pr.mergedBy.username
                                            .slice(0, 2)
                                            .toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <span>{pr.mergedBy.username}</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
