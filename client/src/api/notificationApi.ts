import { notifications } from "@/data/mockData"
import { simulateDelay } from "./utils"

export const notificationApi = {
    async list() {
        return simulateDelay(
            [...notifications].sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime(),
            ),
        )
    },

    async getUnreadCount() {
        const count = notifications.filter((n) => !n.read).length
        return simulateDelay(count)
    },

    async markRead(id: string): Promise<void> {
        void id
        return simulateDelay(undefined)
    },

    async markAllRead(): Promise<void> {
        return simulateDelay(undefined)
    },
}
