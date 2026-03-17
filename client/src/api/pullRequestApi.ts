import { comments, pullRequests } from "@/data/mockData"
import type { PullRequest, PullRequestState } from "@/types"
import { paginate, simulateDelay } from "./utils"

export const pullRequestApi = {
    async list(
        _owner: string,
        _repo: string,
        options?: { state?: PullRequestState; page?: number; perPage?: number },
    ) {
        let filtered = [...pullRequests]
        if (options?.state)
            filtered = filtered.filter((pr) => pr.state === options.state)
        filtered.sort(
            (a, b) =>
                new Date(b.updatedAt).getTime() -
                new Date(a.updatedAt).getTime(),
        )
        return simulateDelay(
            paginate(filtered, options?.page, options?.perPage),
        )
    },

    async getByNumber(
        _owner: string,
        _repo: string,
        number: number,
    ): Promise<PullRequest | null> {
        const pr = pullRequests.find((p) => p.number === number) ?? null
        return simulateDelay(pr)
    },

    async create(
        _owner: string,
        _repo: string,
        data: Pick<PullRequest, "title" | "body" | "headBranch" | "baseBranch">,
    ): Promise<PullRequest> {
        const newPr: PullRequest = {
            id: `pr-${Date.now()}`,
            number: pullRequests.length + 1,
            title: data.title,
            body: data.body,
            state: "open",
            author: pullRequests[0].author,
            assignees: [],
            reviewers: [],
            labels: [],
            milestone: null,
            commentsCount: 0,
            commits: 1,
            changedFiles: 0,
            additions: 0,
            deletions: 0,
            headBranch: data.headBranch,
            baseBranch: data.baseBranch,
            headRepo: "",
            isMergeable: true,
            reactions: {
                thumbsUp: 0,
                thumbsDown: 0,
                laugh: 0,
                hooray: 0,
                confused: 0,
                heart: 0,
                rocket: 0,
                eyes: 0,
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            mergedAt: null,
            closedAt: null,
            mergedBy: null,
        }
        return simulateDelay(newPr)
    },

    async merge(_owner: string, _repo: string, _number: number): Promise<void> {
        return simulateDelay(undefined)
    },

    async close(_owner: string, _repo: string, _number: number): Promise<void> {
        return simulateDelay(undefined)
    },

    async requestReview(
        _owner: string,
        _repo: string,
        _number: number,
        _usernames: string[],
    ): Promise<void> {
        return simulateDelay(undefined)
    },

    async listComments(_owner: string, _repo: string, _number: number) {
        return simulateDelay(comments)
    },

    async addComment(
        _owner: string,
        _repo: string,
        _number: number,
        body: string,
    ) {
        void body
        return simulateDelay(comments[0])
    },
}
