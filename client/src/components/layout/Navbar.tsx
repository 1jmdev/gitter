import { notificationApi } from "@/api/notificationApi"
import { userApi } from "@/api/userApi"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import type { User as UserType } from "@/types"
import {
    Bell,
    BookOpen,
    ChevronDown,
    GitFork,
    LogOut,
    Moon,
    Plus,
    Search,
    Settings,
    Sun,
    User,
} from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"

export function Navbar() {
    const [currentUser, setCurrentUser] = useState<UserType | null>(null)
    const [unreadCount, setUnreadCount] = useState(0)
    const [searchQuery, setSearchQuery] = useState("")
    const [isDark, setIsDark] = useState(() =>
        document.documentElement.classList.contains("dark"),
    )
    const navigate = useNavigate()

    useEffect(() => {
        userApi.getCurrentUser().then(setCurrentUser)
        notificationApi.getUnreadCount().then(setUnreadCount)
    }, [])

    const toggleDark = () => {
        document.documentElement.classList.toggle("dark")
        setIsDark((d) => !d)
    }

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        if (searchQuery.trim()) {
            void navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
            setSearchQuery("")
        }
    }

    return (
        <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
            <div className="mx-auto flex h-14 max-w-screen-2xl items-center gap-3 px-4">
                <Link
                    to="/"
                    className="flex items-center gap-2 font-semibold tracking-tight shrink-0"
                >
                    <GitFork className="h-5 w-5" />
                    <span>Gitter</span>
                </Link>

                <Separator orientation="vertical" className="h-5 mx-1" />

                <form onSubmit={handleSearch} className="flex-1 max-w-xs">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                        <Input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search..."
                            className="h-8 pl-8 text-sm bg-muted/50"
                        />
                    </div>
                </form>

                <nav className="hidden md:flex items-center gap-1 ml-1">
                    <Link to="/explore">
                        <Button variant="ghost" size="sm">
                            Explore
                        </Button>
                    </Link>
                    <Link to="/">
                        <Button variant="ghost" size="sm">
                            Feed
                        </Button>
                    </Link>
                </nav>

                <div className="ml-auto flex items-center gap-1">
                    <Button variant="ghost" size="icon-sm" onClick={toggleDark}>
                        {isDark ? (
                            <Sun className="h-4 w-4" />
                        ) : (
                            <Moon className="h-4 w-4" />
                        )}
                    </Button>

                    <DropdownMenu>
                        <DropdownMenuTrigger
                            render={
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="gap-1 px-2"
                                >
                                    <Plus className="h-4 w-4" />
                                    <ChevronDown className="h-3 w-3 text-muted-foreground" />
                                </Button>
                            }
                        />
                        <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem
                                onClick={() => void navigate("/new")}
                            >
                                <BookOpen />
                                New repository
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <div className="relative">
                        <Link to="/notifications">
                            <Button variant="ghost" size="icon-sm">
                                <Bell className="h-4 w-4" />
                            </Button>
                        </Link>
                        {unreadCount > 0 && (
                            <span className="pointer-events-none absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-blue-500" />
                        )}
                    </div>

                    {currentUser && (
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <button
                                        type="button"
                                        className="ml-1 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        <Avatar size="sm">
                                            <AvatarImage
                                                src={currentUser.avatarUrl}
                                                alt={currentUser.displayName}
                                            />
                                            <AvatarFallback>
                                                {currentUser.displayName.charAt(
                                                    0,
                                                )}
                                            </AvatarFallback>
                                        </Avatar>
                                    </button>
                                }
                            />
                            <DropdownMenuContent align="end" className="w-56">
                                <div className="px-2 py-1.5">
                                    <p className="text-sm font-medium">
                                        {currentUser.displayName}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        @{currentUser.username}
                                    </p>
                                </div>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={() =>
                                        void navigate(
                                            `/${currentUser.username}`,
                                        )
                                    }
                                >
                                    <User />
                                    Your profile
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() => void navigate("/settings")}
                                >
                                    <Settings />
                                    Settings
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem variant="destructive">
                                    <LogOut />
                                    Sign out
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>
            </div>
        </header>
    )
}
