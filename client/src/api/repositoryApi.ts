import { issues as allIssues, repositories } from "@/data/mockData"
import type { Repository } from "@/types"
import { paginate, simulateDelay } from "./utils"

export const repositoryApi = {
    async list(options?: {
        page?: number
        perPage?: number
        language?: string
        sort?: string
    }) {
        let repos = [...repositories]
        if (options?.language) {
            repos = repos.filter((r) => r.language === options.language)
        }
        if (options?.sort === "stars") repos.sort((a, b) => b.stars - a.stars)
        else if (options?.sort === "updated")
            repos.sort(
                (a, b) =>
                    new Date(b.updatedAt).getTime() -
                    new Date(a.updatedAt).getTime(),
            )
        return simulateDelay(paginate(repos, options?.page, options?.perPage))
    },

    async getByFullName(
        owner: string,
        name: string,
    ): Promise<Repository | null> {
        const repo =
            repositories.find((r) => r.fullName === `${owner}/${name}`) ?? null
        return simulateDelay(repo)
    },

    async getTrending() {
        const sorted = [...repositories].sort((a, b) => b.stars - a.stars)
        return simulateDelay(sorted.slice(0, 6))
    },

    async star(owner: string, name: string): Promise<void> {
        void owner
        void name
        return simulateDelay(undefined)
    },

    async unstar(owner: string, name: string): Promise<void> {
        void owner
        void name
        return simulateDelay(undefined)
    },

    async watch(owner: string, name: string): Promise<void> {
        void owner
        void name
        return simulateDelay(undefined)
    },

    async fork(owner: string, name: string): Promise<void> {
        void owner
        void name
        return simulateDelay(undefined)
    },

    async create(data: Partial<Repository>): Promise<Repository> {
        void data
        return simulateDelay(repositories[0])
    },

    async delete(owner: string, name: string): Promise<void> {
        void owner
        void name
        return simulateDelay(undefined)
    },

    async search(query: string) {
        const q = query.toLowerCase()
        const results = repositories.filter(
            (r) =>
                r.name.toLowerCase().includes(q) ||
                r.description.toLowerCase().includes(q) ||
                r.topics.some((t) => t.toLowerCase().includes(q)),
        )
        return simulateDelay(results)
    },

    async getOpenIssueCount(owner: string, name: string) {
        const repo = repositories.find((r) => r.fullName === `${owner}/${name}`)
        if (!repo) return simulateDelay(0)
        const count = allIssues.filter((i) => i.state === "open").length
        return simulateDelay(count)
    },
}
