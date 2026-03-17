import { userApi } from "@/api/userApi"
import { ContributionGraph } from "@/components/shared/ContributionGraph"
import { PageSpinner } from "@/components/shared/LoadingStates"
import { RepoCard } from "@/components/shared/RepoCard"
import { Button } from "@/components/ui/button"
import type { ContributionDay, Repository, User } from "@/types"
import { Building2, Link as LinkIcon, MapPin, Users } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"

function formatNumber(n: number): string {
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
    return String(n)
}

export function UserProfilePage() {
    const { username } = useParams<{ username: string }>()
    const [user, setUser] = useState<User | null>(null)
    const [repos, setRepos] = useState<Repository[]>([])
    const [contributions, setContributions] = useState<ContributionDay[]>([])
    const [isFollowing, setIsFollowing] = useState(false)
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState<
        "overview" | "repositories" | "stars"
    >("overview")

    useEffect(() => {
        if (!username) return
        setLoading(true)
        Promise.all([
            userApi.getByUsername(username),
            userApi.getRepositories(username),
            userApi.getContributions(username),
        ]).then(([u, repoPage, days]) => {
            setUser(u)
            setIsFollowing(u?.isFollowing ?? false)
            setRepos(repoPage.items)
            setContributions(days)
            setLoading(false)
        })
    }, [username])

    const handleFollow = async () => {
        if (!user) return
        if (isFollowing) {
            await userApi.unfollow(user.username)
            setIsFollowing(false)
        } else {
            await userApi.follow(user.username)
            setIsFollowing(true)
        }
    }

    if (loading) return <PageSpinner />
    if (!user)
        return (
            <div className="py-20 text-center">
                <h1 className="text-xl font-semibold">User not found</h1>
                <p className="mt-2 text-muted-foreground">
                    The user @{username} does not exist.
                </p>
            </div>
        )

    return (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
            <aside className="lg:col-span-1">
                <div className="space-y-4">
                    <img
                        src={user.avatarUrl}
                        alt={user.displayName}
                        className="w-full max-w-[260px] rounded-full border border-border aspect-square object-cover"
                    />
                    <div>
                        <h1 className="text-xl font-semibold">
                            {user.displayName}
                        </h1>
                        <p className="text-muted-foreground">
                            @{user.username}
                        </p>
                    </div>
                    {user.bio && <p className="text-sm">{user.bio}</p>}
                    <Button
                        variant={isFollowing ? "outline" : "default"}
                        className="w-full"
                        onClick={() => void handleFollow()}
                    >
                        {isFollowing ? "Unfollow" : "Follow"}
                    </Button>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <Link
                            to={`/${user.username}?tab=followers`}
                            className="flex items-center gap-1 hover:text-foreground"
                        >
                            <Users className="h-4 w-4" />
                            <span>
                                <strong className="text-foreground">
                                    {formatNumber(user.followersCount)}
                                </strong>{" "}
                                followers
                            </span>
                        </Link>
                        <Link
                            to={`/${user.username}?tab=following`}
                            className="flex items-center gap-1 hover:text-foreground"
                        >
                            <span>
                                <strong className="text-foreground">
                                    {formatNumber(user.followingCount)}
                                </strong>{" "}
                                following
                            </span>
                        </Link>
                    </div>
                    <div className="space-y-1.5 text-sm text-muted-foreground">
                        {user.company && (
                            <div className="flex items-center gap-2">
                                <Building2 className="h-4 w-4 shrink-0" />
                                <span>{user.company}</span>
                            </div>
                        )}
                        {user.location && (
                            <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 shrink-0" />
                                <span>{user.location}</span>
                            </div>
                        )}
                        {user.website && (
                            <div className="flex items-center gap-2">
                                <LinkIcon className="h-4 w-4 shrink-0" />
                                <a
                                    href={user.website}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-blue-600 dark:text-blue-400 hover:underline truncate"
                                >
                                    {user.website.replace(/^https?:\/\//, "")}
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            </aside>

            <div className="lg:col-span-3 space-y-6">
                <div className="flex border-b border-border gap-6">
                    {(["overview", "repositories", "stars"] as const).map(
                        (tab) => (
                            <button
                                key={tab}
                                type="button"
                                onClick={() => setActiveTab(tab)}
                                className={`pb-2 text-sm capitalize transition-colors border-b-2 -mb-px ${activeTab === tab ? "border-foreground font-medium" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                            >
                                {tab}
                                {tab === "repositories" && (
                                    <span className="ml-1.5 rounded-full bg-muted px-1.5 py-0.5 text-xs">
                                        {repos.length}
                                    </span>
                                )}
                            </button>
                        ),
                    )}
                </div>

                {activeTab === "overview" && (
                    <div className="space-y-6">
                        <ContributionGraph days={contributions} />
                        <div>
                            <h2 className="text-sm font-semibold mb-3">
                                Popular repositories
                            </h2>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {repos.slice(0, 6).map((repo) => (
                                    <RepoCard
                                        key={repo.id}
                                        repo={repo}
                                        compact
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === "repositories" && (
                    <div className="space-y-3">
                        {repos.map((repo) => (
                            <RepoCard key={repo.id} repo={repo} />
                        ))}
                        {repos.length === 0 && (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                No public repositories.
                            </p>
                        )}
                    </div>
                )}

                {activeTab === "stars" && (
                    <StarredRepos username={user.username} />
                )}
            </div>
        </div>
    )
}

function StarredRepos({ username }: { username: string }) {
    const [repos, setRepos] = useState<Repository[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        userApi.getStarredRepositories(username).then((page) => {
            setRepos(page.items)
            setLoading(false)
        })
    }, [username])

    if (loading) return <PageSpinner />
    return (
        <div className="space-y-3">
            {repos.map((repo) => (
                <RepoCard key={repo.id} repo={repo} />
            ))}
            {repos.length === 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">
                    No starred repositories.
                </p>
            )}
        </div>
    )
}
