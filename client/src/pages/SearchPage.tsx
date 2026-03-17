import { searchApi } from "@/api/searchApi"
import { RepoCard } from "@/components/shared/RepoCard"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Repository, User } from "@/types"
import { BookOpen, Search, Users } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"

type Tab = "repositories" | "users"

export function SearchPage() {
    const [searchParams, setSearchParams] = useSearchParams()
    const initialQuery = searchParams.get("q") ?? ""
    const [query, setQuery] = useState(initialQuery)
    const [activeTab, setActiveTab] = useState<Tab>("repositories")
    const [repos, setRepos] = useState<Repository[]>([])
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        const q = searchParams.get("q")
        if (q) {
            setQuery(q)
            doSearch(q)
        }
    }, [searchParams])

    const doSearch = (q: string) => {
        if (!q.trim()) return
        setLoading(true)
        searchApi.search(q).then((results) => {
            setRepos(results.repositories)
            setUsers(results.users)
            setLoading(false)
        })
    }

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        if (!query.trim()) return
        setSearchParams({ q: query })
    }

    const tabClass = (tab: Tab) =>
        `flex items-center gap-1.5 px-4 py-2 text-sm border-b-2 -mb-px transition-colors ${
            activeTab === tab
                ? "border-foreground font-medium text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
        }`

    return (
        <div className="space-y-6 max-w-4xl">
            <form onSubmit={handleSearch} className="flex gap-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                        ref={inputRef}
                        placeholder="Search Gitter..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="pl-9"
                    />
                </div>
                <Button type="submit" disabled={!query.trim() || loading}>
                    Search
                </Button>
            </form>

            {(repos.length > 0 || users.length > 0) && (
                <>
                    <div className="flex items-center gap-1 border-b border-border">
                        <button
                            type="button"
                            onClick={() => setActiveTab("repositories")}
                            className={tabClass("repositories")}
                        >
                            <BookOpen className="size-4" />
                            Repositories
                            <span className="ml-0.5 rounded-full bg-muted px-1.5 py-0.5 text-xs">
                                {repos.length}
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab("users")}
                            className={tabClass("users")}
                        >
                            <Users className="size-4" />
                            Users
                            <span className="ml-0.5 rounded-full bg-muted px-1.5 py-0.5 text-xs">
                                {users.length}
                            </span>
                        </button>
                    </div>

                    {loading ? (
                        <div className="py-12 text-center text-sm text-muted-foreground">
                            Searching...
                        </div>
                    ) : activeTab === "repositories" ? (
                        <div className="space-y-3">
                            {repos.length === 0 ? (
                                <p className="py-8 text-center text-sm text-muted-foreground">
                                    No repositories found for "
                                    {searchParams.get("q")}".
                                </p>
                            ) : (
                                repos.map((repo) => (
                                    <RepoCard key={repo.id} repo={repo} />
                                ))
                            )}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {users.length === 0 ? (
                                <p className="py-8 text-center text-sm text-muted-foreground">
                                    No users found for "{searchParams.get("q")}
                                    ".
                                </p>
                            ) : (
                                users.map((user) => (
                                    <div
                                        key={user.id}
                                        className="flex items-center gap-3 p-4 rounded-lg border border-border hover:bg-muted/20 transition-colors"
                                    >
                                        <Avatar>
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
                                        <div className="flex-1 min-w-0">
                                            <Link
                                                to={`/${user.username}`}
                                                className="text-sm font-medium hover:underline"
                                            >
                                                {user.displayName}
                                            </Link>
                                            <p className="text-xs text-muted-foreground">
                                                @{user.username}
                                            </p>
                                            {user.bio && (
                                                <p className="text-xs text-muted-foreground truncate mt-0.5">
                                                    {user.bio}
                                                </p>
                                            )}
                                        </div>
                                        <Link to={`/${user.username}`}>
                                            <Button variant="outline" size="sm">
                                                View profile
                                            </Button>
                                        </Link>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </>
            )}

            {!loading &&
                repos.length === 0 &&
                users.length === 0 &&
                searchParams.get("q") && (
                    <div className="py-20 text-center space-y-2">
                        <Search className="size-8 text-muted-foreground mx-auto" />
                        <p className="text-sm text-muted-foreground">
                            No results found for "{searchParams.get("q")}".
                        </p>
                    </div>
                )}
        </div>
    )
}
