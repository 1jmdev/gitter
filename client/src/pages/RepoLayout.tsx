import { repositoryApi } from "@/api/repositoryApi"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import type { Repository } from "@/types"
import {
    BookOpen,
    Code,
    GitFork,
    GitPullRequest,
    Lock,
    Settings,
    Star,
} from "lucide-react"
import { useEffect, useState } from "react"
import { Link, NavLink, Outlet, useParams } from "react-router-dom"

function formatNumber(n: number): string {
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
    return String(n)
}

export function RepoLayout() {
    const { owner, repo } = useParams<{ owner: string; repo: string }>()
    const [repository, setRepository] = useState<Repository | null>(null)
    const [loading, setLoading] = useState(true)
    const [isStarred, setIsStarred] = useState(false)

    useEffect(() => {
        if (!owner || !repo) return
        setLoading(true)
        repositoryApi.getByFullName(owner, repo).then((r) => {
            setRepository(r)
            setIsStarred(r?.isStarred ?? false)
            setLoading(false)
        })
    }, [owner, repo])

    const handleStar = async () => {
        if (!repository || !owner || !repo) return
        if (isStarred) {
            await repositoryApi.unstar(owner, repo)
            setIsStarred(false)
        } else {
            await repositoryApi.star(owner, repo)
            setIsStarred(true)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="text-muted-foreground text-sm">Loading...</div>
            </div>
        )
    }

    if (!repository) {
        return (
            <div className="py-20 text-center">
                <h1 className="text-xl font-semibold">Repository not found</h1>
                <p className="mt-2 text-muted-foreground">
                    {owner}/{repo} does not exist.
                </p>
            </div>
        )
    }

    const ownerUser = repository.owner as {
        username?: string
        name?: string
        avatarUrl: string
        displayName?: string
    }
    const ownerName = ownerUser.username ?? ownerUser.name ?? owner ?? ""
    const ownerDisplay = ownerUser.displayName ?? ownerUser.name ?? ownerName

    const tabLinkClass = ({ isActive }: { isActive: boolean }) =>
        `flex items-center gap-1.5 px-3 py-2 text-sm border-b-2 -mb-px transition-colors ${
            isActive
                ? "border-foreground font-medium text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
        }`

    return (
        <div className="space-y-0">
            {/* Repo header */}
            <div className="mb-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                    <Avatar size="sm">
                        <AvatarImage
                            src={repository.owner.avatarUrl}
                            alt={ownerDisplay}
                        />
                        <AvatarFallback>
                            {ownerDisplay.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex items-center gap-1 text-sm">
                        <Link
                            to={`/${ownerName}`}
                            className="text-muted-foreground hover:text-foreground hover:underline"
                        >
                            {ownerName}
                        </Link>
                        <span className="text-muted-foreground">/</span>
                        <Link
                            to={`/${ownerName}/${repository.name}`}
                            className="font-semibold hover:underline"
                        >
                            {repository.name}
                        </Link>
                    </div>
                    {repository.visibility === "private" ? (
                        <Badge
                            variant="outline"
                            className="flex items-center gap-1"
                        >
                            <Lock className="size-3" />
                            Private
                        </Badge>
                    ) : (
                        <Badge variant="outline">Public</Badge>
                    )}
                    {repository.isForked && (
                        <Badge
                            variant="secondary"
                            className="flex items-center gap-1"
                        >
                            <GitFork className="size-3" />
                            Fork
                        </Badge>
                    )}
                </div>

                {repository.description && (
                    <p className="text-sm text-muted-foreground max-w-2xl">
                        {repository.description}
                    </p>
                )}

                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void handleStar()}
                        className="flex items-center gap-1.5"
                    >
                        <Star
                            className={`size-4 ${isStarred ? "fill-yellow-400 text-yellow-400" : ""}`}
                        />
                        {isStarred ? "Unstar" : "Star"}
                        <span className="ml-1 rounded-full bg-muted px-1.5 py-0.5 text-xs">
                            {formatNumber(repository.stars)}
                        </span>
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                            repositoryApi.fork(ownerName, repository.name)
                        }
                        className="flex items-center gap-1.5"
                    >
                        <GitFork className="size-4" />
                        Fork
                        <span className="ml-1 rounded-full bg-muted px-1.5 py-0.5 text-xs">
                            {formatNumber(repository.forks)}
                        </span>
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                            repositoryApi.watch(ownerName, repository.name)
                        }
                        className="flex items-center gap-1.5"
                    >
                        <BookOpen className="size-4" />
                        Watch
                        <span className="ml-1 rounded-full bg-muted px-1.5 py-0.5 text-xs">
                            {formatNumber(repository.watchers)}
                        </span>
                    </Button>
                </div>
            </div>

            <Separator />

            {/* Tab nav */}
            <nav className="flex items-center gap-1 border-b border-border">
                <NavLink
                    to={`/${ownerName}/${repository.name}`}
                    end
                    className={tabLinkClass}
                >
                    <Code className="size-4" />
                    Code
                </NavLink>
                <NavLink
                    to={`/${ownerName}/${repository.name}/issues`}
                    className={tabLinkClass}
                >
                    <BookOpen className="size-4" />
                    Issues
                    <span className="ml-0.5 rounded-full bg-muted px-1.5 py-0.5 text-xs">
                        {repository.openIssuesCount}
                    </span>
                </NavLink>
                <NavLink
                    to={`/${ownerName}/${repository.name}/pulls`}
                    className={tabLinkClass}
                >
                    <GitPullRequest className="size-4" />
                    Pull requests
                </NavLink>
                <NavLink
                    to={`/${ownerName}/${repository.name}/settings`}
                    className={tabLinkClass}
                >
                    <Settings className="size-4" />
                    Settings
                </NavLink>
            </nav>

            <div className="pt-4">
                <Outlet context={{ repository, owner: ownerName }} />
            </div>
        </div>
    )
}
