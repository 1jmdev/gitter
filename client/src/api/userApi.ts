import {
    CURRENT_USER_ID,
    activityEvents as allEvents,
    repositories as allRepos,
    generateContributionData,
    users,
} from "@/data/mockData"
import type { User } from "@/types"
import { paginate, simulateDelay } from "./utils"

export const userApi = {
    async getCurrentUser(): Promise<User> {
        const user = users.find((u) => u.id === CURRENT_USER_ID)
        if (!user) throw new Error("Current user not found")
        return simulateDelay(user)
    },

    async getByUsername(username: string): Promise<User | null> {
        const user = users.find((u) => u.username === username) ?? null
        return simulateDelay(user)
    },

    async listFollowers(username: string) {
        const user = users.find((u) => u.username === username)
        if (!user) return simulateDelay({ items: [], total: 0, hasMore: false })
        const followers = users.filter((u) => u.id !== user.id).slice(0, 3)
        return simulateDelay(paginate(followers))
    },

    async listFollowing(username: string) {
        const user = users.find((u) => u.username === username)
        if (!user) return simulateDelay({ items: [], total: 0, hasMore: false })
        const following = users.filter((u) => u.isFollowing && u.id !== user.id)
        return simulateDelay(paginate(following))
    },

    async getRepositories(username: string) {
        const repos = allRepos.filter(
            (r) => (r.owner as User).username === username,
        )
        return simulateDelay(paginate(repos))
    },

    async getStarredRepositories(username: string) {
        void username
        const repos = allRepos.filter((r) => r.isStarred)
        return simulateDelay(paginate(repos))
    },

    async getContributions(_username: string) {
        return simulateDelay(generateContributionData())
    },

    async getActivity(username: string) {
        const events = allEvents.filter((e) => e.actor.username === username)
        return simulateDelay(events)
    },

    async follow(_username: string): Promise<void> {
        return simulateDelay(undefined)
    },

    async unfollow(_username: string): Promise<void> {
        return simulateDelay(undefined)
    },

    async search(query: string) {
        const q = query.toLowerCase()
        const results = users.filter(
            (u) =>
                u.username.toLowerCase().includes(q) ||
                u.displayName.toLowerCase().includes(q),
        )
        return simulateDelay(results)
    },
}
