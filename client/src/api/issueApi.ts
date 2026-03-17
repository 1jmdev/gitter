import { comments, issues, labels, milestones } from "@/data/mockData"
import type { Issue, IssueState } from "@/types"
import { paginate, simulateDelay } from "./utils"

export const issueApi = {
    async list(
        _owner: string,
        _repo: string,
        options?: { state?: IssueState; page?: number; perPage?: number },
    ) {
        let filtered = [...issues]
        if (options?.state)
            filtered = filtered.filter((i) => i.state === options.state)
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
    ): Promise<Issue | null> {
        const issue = issues.find((i) => i.number === number) ?? null
        return simulateDelay(issue)
    },

    async create(
        _owner: string,
        _repo: string,
        data: Pick<Issue, "title" | "body">,
    ): Promise<Issue> {
        const newIssue: Issue = {
            id: `issue-${Date.now()}`,
            number: issues.length + 1,
            title: data.title,
            body: data.body,
            state: "open",
            author: issues[0].author,
            assignees: [],
            labels: [],
            milestone: null,
            commentsCount: 0,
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
            closedAt: null,
        }
        return simulateDelay(newIssue)
    },

    async close(_owner: string, _repo: string, _number: number): Promise<void> {
        return simulateDelay(undefined)
    },

    async reopen(
        _owner: string,
        _repo: string,
        _number: number,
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

    async listLabels(_owner: string, _repo: string) {
        return simulateDelay(labels)
    },

    async listMilestones(_owner: string, _repo: string) {
        return simulateDelay(milestones)
    },
}
