import { releases } from "@/data/mockData"
import { simulateDelay } from "./utils"

export const releaseApi = {
    async list(_owner: string, _repo: string) {
        return simulateDelay(
            [...releases].sort(
                (a, b) =>
                    new Date(b.publishedAt).getTime() -
                    new Date(a.publishedAt).getTime(),
            ),
        )
    },

    async getLatest(_owner: string, _repo: string) {
        const sorted = [...releases].sort(
            (a, b) =>
                new Date(b.publishedAt).getTime() -
                new Date(a.publishedAt).getTime(),
        )
        return simulateDelay(sorted[0] ?? null)
    },

    async getByTag(_owner: string, _repo: string, tag: string) {
        const release = releases.find((r) => r.tagName === tag) ?? null
        return simulateDelay(release)
    },
}
