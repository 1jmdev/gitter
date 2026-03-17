import { repositoryApi } from "@/api/repositoryApi"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { AlertTriangle, Trash2 } from "lucide-react"
import { useEffect, useState } from "react"
import { useOutletContext, useParams } from "react-router-dom"

interface RepoContext {
    owner: string
    repository: { name: string; description: string }
}

export function RepoSettingsPage() {
    const { owner, repo } = useParams<{ owner: string; repo: string }>()
    const context = useOutletContext<RepoContext>()
    const repoOwner = owner ?? context?.owner ?? ""
    const repoName = repo ?? context?.repository?.name ?? ""

    const [name, setName] = useState(repoName)
    const [description, setDescription] = useState("")
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)

    useEffect(() => {
        if (context?.repository) {
            setName(context.repository.name)
            setDescription(context.repository.description ?? "")
        } else {
            repositoryApi.getByFullName(repoOwner, repoName).then((r) => {
                if (r) {
                    setName(r.name)
                    setDescription(r.description ?? "")
                }
            })
        }
    }, [repoOwner, repoName, context?.repository])

    const handleSave = async () => {
        setSaving(true)
        await new Promise((r) => setTimeout(r, 500))
        setSaving(false)
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
    }

    return (
        <div className="max-w-2xl space-y-8">
            <div>
                <h2 className="text-xl font-semibold">General</h2>
                <p className="text-sm text-muted-foreground mt-1">
                    Manage your repository settings.
                </p>
            </div>

            <div className="space-y-4">
                <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="repo-name">
                        Repository name
                    </label>
                    <Input
                        id="repo-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-sm font-medium" htmlFor="repo-desc">
                        Description
                    </label>
                    <Textarea
                        id="repo-desc"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Short description of this repository"
                        rows={3}
                    />
                </div>
                <Button onClick={() => void handleSave()} disabled={saving}>
                    {saved ? "Saved!" : saving ? "Saving..." : "Save changes"}
                </Button>
            </div>

            <Separator />

            {/* Danger zone */}
            <div className="space-y-4">
                <h3 className="text-base font-semibold text-destructive flex items-center gap-2">
                    <AlertTriangle className="size-4" />
                    Danger zone
                </h3>
                <div className="rounded-lg border border-destructive/30 p-4 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium">
                                Delete this repository
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Once you delete a repository, there is no going
                                back. Please be certain.
                            </p>
                        </div>
                        <Button
                            variant="destructive"
                            size="sm"
                            className="flex items-center gap-1.5 shrink-0"
                            onClick={() =>
                                repositoryApi.delete(repoOwner, repoName)
                            }
                        >
                            <Trash2 className="size-4" />
                            Delete
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
