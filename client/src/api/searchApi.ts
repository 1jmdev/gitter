import { repositoryApi } from "./repositoryApi"
import { userApi } from "./userApi"
import { simulateDelay } from "./utils"

export const searchApi = {
    async search(query: string) {
        const [repositories, users] = await Promise.all([
            repositoryApi.search(query),
            userApi.search(query),
        ])
        return simulateDelay({
            repositories,
            users,
            total: repositories.length + users.length,
        })
    },
}
