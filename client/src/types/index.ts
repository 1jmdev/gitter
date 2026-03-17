export type UserRole = "admin" | "member" | "owner"
export type RepoVisibility = "public" | "private" | "internal"
export type IssueState = "open" | "closed"
export type PullRequestState = "open" | "closed" | "merged" | "draft"
export type NotificationType =
    | "mention"
    | "review_request"
    | "push"
    | "issue"
    | "pull_request"
export type Language =
    | "TypeScript"
    | "JavaScript"
    | "Python"
    | "Go"
    | "Rust"
    | "C++"
    | "Java"
    | "Ruby"
    | "PHP"
    | "CSS"
    | "HTML"
    | "Shell"
    | "Markdown"
    | "JSON"

export interface User {
    id: string
    username: string
    displayName: string
    email: string
    bio: string
    avatarUrl: string
    location: string
    website: string
    company: string
    followersCount: number
    followingCount: number
    publicReposCount: number
    createdAt: string
    isFollowing?: boolean
}

export interface Organization {
    id: string
    name: string
    displayName: string
    description: string
    avatarUrl: string
    membersCount: number
    reposCount: number
    website: string
    location: string
    createdAt: string
}

export interface Repository {
    id: string
    name: string
    fullName: string
    description: string
    owner: User | Organization
    visibility: RepoVisibility
    language: Language | null
    stars: number
    forks: number
    watchers: number
    openIssuesCount: number
    defaultBranch: string
    topics: string[]
    license: string | null
    isForked: boolean
    forkedFrom?: string
    createdAt: string
    updatedAt: string
    isStarred?: boolean
    isWatching?: boolean
}

export interface FileEntry {
    name: string
    type: "file" | "dir"
    path: string
    size?: number
    lastCommitMessage: string
    lastCommitAt: string
}

export interface FileContent {
    name: string
    path: string
    content: string
    size: number
    language: Language | null
}

export interface Branch {
    name: string
    isDefault: boolean
    isProtected: boolean
    lastCommitSha: string
    lastCommitMessage: string
    lastCommitAt: string
    aheadBy: number
    behindBy: number
}

export interface Commit {
    sha: string
    shortSha: string
    message: string
    description?: string
    authorName: string
    authorUsername: string
    authorAvatarUrl: string
    authoredAt: string
    committedAt: string
    verified: boolean
    changedFiles: number
    additions: number
    deletions: number
}

export interface Label {
    id: string
    name: string
    color: string
    description: string
}

export interface Milestone {
    id: string
    title: string
    description: string
    dueOn: string | null
    openIssues: number
    closedIssues: number
    state: "open" | "closed"
}

export interface Comment {
    id: string
    body: string
    author: User
    createdAt: string
    updatedAt: string
    reactions: Reactions
}

export interface Reactions {
    thumbsUp: number
    thumbsDown: number
    laugh: number
    hooray: number
    confused: number
    heart: number
    rocket: number
    eyes: number
}

export interface Issue {
    id: string
    number: number
    title: string
    body: string
    state: IssueState
    author: User
    assignees: User[]
    labels: Label[]
    milestone: Milestone | null
    commentsCount: number
    reactions: Reactions
    createdAt: string
    updatedAt: string
    closedAt: string | null
}

export interface PullRequest {
    id: string
    number: number
    title: string
    body: string
    state: PullRequestState
    author: User
    assignees: User[]
    reviewers: User[]
    labels: Label[]
    milestone: Milestone | null
    commentsCount: number
    commits: number
    changedFiles: number
    additions: number
    deletions: number
    headBranch: string
    baseBranch: string
    headRepo: string
    isMergeable: boolean
    reactions: Reactions
    createdAt: string
    updatedAt: string
    mergedAt: string | null
    closedAt: string | null
    mergedBy: User | null
}

export interface Notification {
    id: string
    type: NotificationType
    title: string
    body: string
    read: boolean
    repository: Pick<Repository, "id" | "name" | "fullName">
    createdAt: string
}

export interface ActivityEvent {
    id: string
    type:
        | "push"
        | "star"
        | "fork"
        | "issue"
        | "pull_request"
        | "create_repo"
        | "follow"
    actor: User
    repository?: Pick<
        Repository,
        "id" | "name" | "fullName" | "description" | "language" | "stars"
    >
    payload: Record<string, unknown>
    createdAt: string
}

export interface ContributionDay {
    date: string
    count: number
    level: 0 | 1 | 2 | 3 | 4
}

export interface Release {
    id: string
    tagName: string
    name: string
    body: string
    isDraft: boolean
    isPrerelease: boolean
    author: User
    createdAt: string
    publishedAt: string
}

export interface SearchResults {
    repositories: Repository[]
    users: User[]
    issues: Issue[]
    total: number
}
