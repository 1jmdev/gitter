import { repositoryApi } from "@/api/repositoryApi"
import { userApi } from "@/api/userApi"
import { LanguageDot } from "@/components/shared/LanguageDot"
import { RepoCardSkeleton } from "@/components/shared/LoadingStates"
import { RepoCard } from "@/components/shared/RepoCard"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { Repository, User } from "@/types"
import { GitFork, Star, TrendingUp, Users } from "lucide-react"
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

const LANGUAGES = [
    "TypeScript",
    "Python",
    "Go",
    "Rust",
    "Ruby",
    "C++",
    "Java",
] as const

function formatNumber(n: number): string {
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
    return String(n)
}

export function ExplorePage() {
    const [trending, setTrending] = useState<Repository[]>([])
    const [users, setUsers] = useState<User[]>([])
    const [selectedLanguage, setSelectedLanguage] = useState<string | null>(
        null,
    )
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        Promise.all([repositoryApi.getTrending(), userApi.search("")]).then(
            ([repos, us]) => {
                setTrending(repos)
                setUsers(us.slice(0, 6))
                setLoading(false)
            },
        )
    }, [])

    const filtered = selectedLanguage
        ? trending.filter((r) => r.language === selectedLanguage)
        : trending

    return (
        <div className="space-y-10">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Explore
                </h1>
                <p className="mt-1 text-muted-foreground text-sm">
                    Discover open source projects and developers
                </p>
            </div>

            <section>
                <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
                    <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                        <TrendingUp className="h-4 w-4" /> Trending repositories
                    </h2>
                    <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                            type="button"
                            onClick={() => setSelectedLanguage(null)}
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors border ${
                                selectedLanguage === null
                                    ? "bg-foreground text-background border-foreground"
                                    : "border-border hover:bg-muted"
                            }`}
                        >
                            All
                        </button>
                        {LANGUAGES.map((lang) => (
                            <button
                                key={lang}
                                type="button"
                                onClick={() =>
                                    setSelectedLanguage(
                                        lang === selectedLanguage ? null : lang,
                                    )
                                }
                                className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors border ${
                                    selectedLanguage === lang
                                        ? "bg-foreground text-background border-foreground"
                                        : "border-border hover:bg-muted"
                                }`}
                            >
                                <LanguageDot language={lang} showName={false} />
                                {lang}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {loading
                        ? ["a", "b", "c", "d", "e", "f"].map((k) => (
                              <RepoCardSkeleton key={k} />
                          ))
                        : filtered.map((repo) => (
                              <RepoCard key={repo.id} repo={repo} />
                          ))}
                    {!loading && filtered.length === 0 && (
                        <p className="col-span-full py-12 text-center text-sm text-muted-foreground">
                            No repositories match this filter.
                        </p>
                    )}
                </div>
            </section>

            <Separator />

            <section>
                <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-5">
                    <Users className="h-4 w-4" /> Suggested developers
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {users.map((user) => (
                        <Link
                            key={user.id}
                            to={`/${user.username}`}
                            className="flex items-center gap-3 rounded-xl p-3 ring-1 ring-foreground/10 hover:ring-foreground/25 transition-all bg-card"
                        >
                            <Avatar>
                                <AvatarImage
                                    src={user.avatarUrl}
                                    alt={user.username}
                                />
                                <AvatarFallback>
                                    {user.displayName.charAt(0)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium truncate">
                                    {user.displayName}
                                </p>
                                <p className="text-xs text-muted-foreground truncate">
                                    @{user.username}
                                </p>
                            </div>
                            <div className="shrink-0 flex flex-col items-end gap-1">
                                <Badge
                                    variant="secondary"
                                    className="gap-1 text-xs"
                                >
                                    <Star className="h-3 w-3" />
                                    {formatNumber(user.followersCount)}
                                </Badge>
                                <Badge
                                    variant="outline"
                                    className="gap-1 text-xs"
                                >
                                    <GitFork className="h-3 w-3" />
                                    {user.publicReposCount}
                                </Badge>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    )
}
