import { notificationApi } from "@/api/notificationApi"
import { TimeAgo } from "@/components/shared/TimeAgo"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Notification } from "@/types"
import {
    AlertCircle,
    Bell,
    Check,
    GitCommit,
    GitPullRequest,
    MessageSquare,
} from "lucide-react"
import { useEffect, useState } from "react"

function NotificationIcon({ type }: { type: Notification["type"] }) {
    if (type === "pull_request")
        return <GitPullRequest className="size-4 text-purple-500" />
    if (type === "issue")
        return <AlertCircle className="size-4 text-green-500" />
    if (type === "mention")
        return <MessageSquare className="size-4 text-blue-500" />
    if (type === "push")
        return <GitCommit className="size-4 text-muted-foreground" />
    return <Bell className="size-4 text-muted-foreground" />
}

export function NotificationsPage() {
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        notificationApi.list().then((ns) => {
            setNotifications(ns)
            setLoading(false)
        })
    }, [])

    const handleMarkAllRead = async () => {
        await notificationApi.markAllRead()
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    }

    const handleMarkRead = async (id: string) => {
        await notificationApi.markRead(id)
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
        )
    }

    const unreadCount = notifications.filter((n) => !n.read).length

    return (
        <div className="max-w-3xl space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-semibold">Notifications</h1>
                    {unreadCount > 0 && (
                        <p className="text-sm text-muted-foreground mt-0.5">
                            {unreadCount} unread notification
                            {unreadCount !== 1 ? "s" : ""}
                        </p>
                    )}
                </div>
                {unreadCount > 0 && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void handleMarkAllRead()}
                        className="flex items-center gap-1.5"
                    >
                        <Check className="size-4" />
                        Mark all as read
                    </Button>
                )}
            </div>

            {loading ? (
                <div className="py-12 text-center text-sm text-muted-foreground">
                    Loading...
                </div>
            ) : notifications.length === 0 ? (
                <div className="py-20 text-center space-y-2">
                    <Bell className="size-8 text-muted-foreground mx-auto" />
                    <p className="text-sm text-muted-foreground">
                        You're all caught up!
                    </p>
                </div>
            ) : (
                <div className="rounded-lg border border-border overflow-hidden">
                    {notifications.map((notification) => (
                        <div
                            key={notification.id}
                            className={`flex items-start gap-3 px-4 py-3 border-b border-border last:border-0 transition-colors ${
                                notification.read
                                    ? "bg-background"
                                    : "bg-blue-50/50 dark:bg-blue-950/20"
                            }`}
                        >
                            {!notification.read && (
                                <span className="mt-1.5 size-2 rounded-full bg-blue-500 shrink-0" />
                            )}
                            <NotificationIcon type={notification.type} />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">
                                    {notification.title}
                                </p>
                                <p className="text-xs text-muted-foreground truncate">
                                    {notification.repository.fullName}
                                </p>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    <TimeAgo date={notification.createdAt} />
                                </p>
                            </div>
                            {!notification.read && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                        void handleMarkRead(notification.id)
                                    }
                                    className="shrink-0 h-7 px-2"
                                >
                                    <Check className="size-3.5" />
                                </Button>
                            )}
                            <Badge
                                variant="outline"
                                className="shrink-0 text-xs"
                            >
                                {notification.type.replace("_", " ")}
                            </Badge>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
