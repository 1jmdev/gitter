import { branches, commits, fileContents, fileTree } from "@/data/mockData"
import { simulateDelay } from "./utils"

export const codeApi = {
    async getTree(_owner: string, _repo: string, _path = "") {
        return simulateDelay(fileTree)
    },

    async getFileContent(_owner: string, _repo: string, path: string) {
        const content = fileContents[path] ?? null
        return simulateDelay(content)
    },

    async listBranches(_owner: string, _repo: string) {
        return simulateDelay(branches)
    },

    async getBranch(_owner: string, _repo: string, name: string) {
        const branch = branches.find((b) => b.name === name) ?? null
        return simulateDelay(branch)
    },

    async listCommits(_owner: string, _repo: string, _branch = "main") {
        return simulateDelay(commits)
    },

    async getCommit(_owner: string, _repo: string, sha: string) {
        const commit =
            commits.find((c) => c.sha === sha || c.shortSha === sha) ?? null
        return simulateDelay(commit)
    },
}
