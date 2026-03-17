import { codeApi } from "@/api/codeApi"
import { TimeAgo } from "@/components/shared/TimeAgo"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import type { Branch, Commit, FileContent, FileEntry } from "@/types"
import {
    ChevronRight,
    Clock,
    FileCode,
    Folder,
    GitBranch,
    GitCommit,
} from "lucide-react"
import { useEffect, useState } from "react"
import { useOutletContext, useParams } from "react-router-dom"

interface RepoContext {
    repository: { name: string; defaultBranch: string }
    owner: string
}

export function RepoCodePage() {
    const { owner, repo } = useParams<{ owner: string; repo: string }>()
    const context = useOutletContext<RepoContext>()
    const [tree, setTree] = useState<FileEntry[]>([])
    const [fileContent, setFileContent] = useState<FileContent | null>(null)
    const [branches, setBranches] = useState<Branch[]>([])
    const [commits, setCommits] = useState<Commit[]>([])
    const [currentBranch, setCurrentBranch] = useState("")
    const [loading, setLoading] = useState(true)
    const [viewingFile, setViewingFile] = useState<string | null>(null)

    const repoOwner = owner ?? context?.owner ?? ""
    const repoName = repo ?? context?.repository?.name ?? ""
    const defaultBranch = context?.repository?.defaultBranch ?? "main"

    useEffect(() => {
        setCurrentBranch(defaultBranch)
    }, [defaultBranch])

    useEffect(() => {
        if (!repoOwner || !repoName) return
        setLoading(true)
        Promise.all([
            codeApi.getTree(repoOwner, repoName),
            codeApi.listBranches(repoOwner, repoName),
            codeApi.listCommits(repoOwner, repoName),
        ]).then(([t, b, c]) => {
            setTree(t)
            setBranches(b)
            setCommits(c)
            setLoading(false)
        })
    }, [repoOwner, repoName])

    const handleFileClick = async (entry: FileEntry) => {
        if (entry.type === "dir") return
        setViewingFile(entry.path)
        const content = await codeApi.getFileContent(
            repoOwner,
            repoName,
            entry.path,
        )
        setFileContent(content)
    }

    const handleBackToTree = () => {
        setViewingFile(null)
        setFileContent(null)
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20 text-sm text-muted-foreground">
                Loading...
            </div>
        )
    }

    const latestCommit = commits[0]
    const dirs = tree.filter((e) => e.type === "dir")
    const files = tree.filter((e) => e.type === "file")
    const sorted = [...dirs, ...files]

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
            <div className="lg:col-span-3 space-y-4">
                {/* Branch + clone bar */}
                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-1.5"
                    >
                        <GitBranch className="size-4" />
                        {currentBranch}
                    </Button>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <GitBranch className="size-3" />
                        <span>{branches.length} branches</span>
                    </div>
                </div>

                {viewingFile && fileContent ? (
                    /* File viewer */
                    <div className="rounded-lg border border-border overflow-hidden">
                        <div className="flex items-center gap-2 bg-muted/50 px-4 py-2 border-b border-border">
                            <button
                                type="button"
                                onClick={handleBackToTree}
                                className="text-sm text-muted-foreground hover:text-foreground"
                            >
                                {repoName}
                            </button>
                            {viewingFile
                                .split("/")
                                .reduce<{
                                    segments: string[]
                                    parts: string[]
                                }>(
                                    (acc, segment) => {
                                        acc.segments.push(segment)
                                        acc.parts.push(segment)
                                        return acc
                                    },
                                    { segments: [], parts: [] },
                                )
                                .segments.map((segment, i, arr) => {
                                    const cumPath = arr
                                        .slice(0, i + 1)
                                        .join("/")
                                    return (
                                        <span
                                            key={cumPath}
                                            className="flex items-center gap-1"
                                        >
                                            <ChevronRight className="size-3 text-muted-foreground" />
                                            <span
                                                className={`text-sm ${i === arr.length - 1 ? "font-medium" : "text-muted-foreground"}`}
                                            >
                                                {segment}
                                            </span>
                                        </span>
                                    )
                                })}
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm font-mono">
                                <tbody>
                                    {fileContent.content
                                        .split("\n")
                                        .map((line, i) => (
                                            <tr
                                                key={`line-${i + 1}`}
                                                className="hover:bg-muted/30"
                                            >
                                                <td className="w-12 select-none text-right pr-4 py-0 text-muted-foreground text-xs border-r border-border">
                                                    {i + 1}
                                                </td>
                                                <td className="pl-4 pr-4 py-0 whitespace-pre">
                                                    {line || " "}
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    /* File tree */
                    <div className="rounded-lg border border-border overflow-hidden">
                        {/* Latest commit banner */}
                        {latestCommit && (
                            <div className="flex items-center gap-2 bg-muted/30 px-4 py-2 border-b border-border text-sm">
                                <GitCommit className="size-4 text-muted-foreground shrink-0" />
                                <span className="font-medium truncate">
                                    {latestCommit.message}
                                </span>
                                <span className="ml-auto text-xs text-muted-foreground whitespace-nowrap">
                                    <TimeAgo date={latestCommit.committedAt} />
                                </span>
                            </div>
                        )}
                        {sorted.map((entry) => (
                            <div
                                key={entry.path}
                                className="flex items-center gap-3 px-4 py-2 border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                            >
                                {entry.type === "dir" ? (
                                    <Folder className="size-4 text-blue-500 shrink-0" />
                                ) : (
                                    <FileCode className="size-4 text-muted-foreground shrink-0" />
                                )}
                                {entry.type === "dir" ? (
                                    <span className="text-sm flex-1 text-blue-600 dark:text-blue-400 cursor-pointer hover:underline font-medium">
                                        {entry.name}
                                    </span>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            void handleFileClick(entry)
                                        }
                                        className="text-sm flex-1 text-left hover:underline text-blue-600 dark:text-blue-400"
                                    >
                                        {entry.name}
                                    </button>
                                )}
                                <span className="hidden sm:block text-xs text-muted-foreground truncate max-w-xs">
                                    {entry.lastCommitMessage}
                                </span>
                                <span className="text-xs text-muted-foreground whitespace-nowrap ml-auto">
                                    <TimeAgo date={entry.lastCommitAt} />
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-4">
                <div className="rounded-lg border border-border p-4 space-y-3">
                    <h3 className="text-sm font-semibold">About</h3>
                    <Separator />
                    <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                            <Clock className="size-4 shrink-0" />
                            <span>{commits.length} commits</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <GitBranch className="size-4 shrink-0" />
                            <span>{branches.length} branches</span>
                        </div>
                    </div>
                </div>

                {/* Recent commits */}
                <div className="rounded-lg border border-border p-4 space-y-3">
                    <h3 className="text-sm font-semibold">Recent commits</h3>
                    <Separator />
                    <div className="space-y-2">
                        {commits.slice(0, 5).map((commit) => (
                            <div key={commit.sha} className="space-y-0.5">
                                <p className="text-sm truncate">
                                    {commit.message}
                                </p>
                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <span>{commit.authorName}</span>
                                    <span>·</span>
                                    <TimeAgo date={commit.authoredAt} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
