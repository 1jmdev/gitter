import { activityEvents } from "@/data/mockData"
import { repositoryApi } from "./repositoryApi"
import { userApi } from "./userApi"
import { simulateDelay } from "./utils"

export const feedApi = {
    async getFeed() {
        const sorted = [...activityEvents].sort(
            (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime(),
        )
        return simulateDelay(sorted)
    },

    async getExplore() {
        const [trending, users] = await Promise.all([
            repositoryApi.getTrending(),
            userApi.search(""),
        ])
        return { trending, suggestedUsers: users.slice(0, 4) }
    },
}

export { repositoryApi, userApi }
