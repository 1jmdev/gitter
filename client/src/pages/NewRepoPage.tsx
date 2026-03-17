import { repositoryApi } from "@/api/repositoryApi"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Globe, Lock } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"

export function NewRepoPage() {
    const navigate = useNavigate()
    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [visibility, setVisibility] = useState<"public" | "private">("public")
    const [creating, setCreating] = useState(false)
    const [error, setError] = useState("")

    const handleCreate = async () => {
        if (!name.trim()) {
            setError("Repository name is required.")
            return
        }
        setCreating(true)
        setError("")
        const repo = await repositoryApi.create({
            name: name.trim(),
            description,
            visibility,
        })
        setCreating(false)
        const ownerUser = repo.owner as { username?: string; name?: string }
        const ownerName = ownerUser.username ?? ownerUser.name ?? ""
        navigate(`/${ownerName}/${repo.name}`)
    }

    return (
        <div className="max-w-2xl space-y-8">
            <div>
                <h1 className="text-2xl font-semibold">
                    Create a new repository
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                    A repository contains all project files, including the
                    revision history.
                </p>
            </div>

            <Separator />

            <div className="space-y-5">
                <div className="space-y-1.5">
                    <label
                        className="text-sm font-medium"
                        htmlFor="new-repo-name"
                    >
                        Repository name{" "}
                        <span className="text-destructive">*</span>
                    </label>
                    <Input
                        id="new-repo-name"
                        placeholder="my-awesome-project"
                        value={name}
                        onChange={(e) => {
                            setName(e.target.value)
                            setError("")
                        }}
                    />
                    {error && (
                        <p className="text-xs text-destructive">{error}</p>
                    )}
                </div>

                <div className="space-y-1.5">
                    <label
                        className="text-sm font-medium"
                        htmlFor="new-repo-desc"
                    >
                        Description{" "}
                        <span className="text-muted-foreground font-normal">
                            (optional)
                        </span>
                    </label>
                    <Textarea
                        id="new-repo-desc"
                        placeholder="Short description of this repository"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                    />
                </div>

                <div className="space-y-2">
                    <p className="text-sm font-medium">Visibility</p>
                    <div className="space-y-2">
                        <label className="flex items-start gap-3 cursor-pointer">
                            <input
                                type="radio"
                                name="visibility"
                                value="public"
                                checked={visibility === "public"}
                                onChange={() => setVisibility("public")}
                                className="mt-0.5"
                            />
                            <div>
                                <div className="flex items-center gap-1.5 text-sm font-medium">
                                    <Globe className="size-4" />
                                    Public
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Anyone on the internet can see this
                                    repository.
                                </p>
                            </div>
                        </label>
                        <label className="flex items-start gap-3 cursor-pointer">
                            <input
                                type="radio"
                                name="visibility"
                                value="private"
                                checked={visibility === "private"}
                                onChange={() => setVisibility("private")}
                                className="mt-0.5"
                            />
                            <div>
                                <div className="flex items-center gap-1.5 text-sm font-medium">
                                    <Lock className="size-4" />
                                    Private
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Only you and collaborators you choose can
                                    see this repository.
                                </p>
                            </div>
                        </label>
                    </div>
                </div>

                <Separator />

                <Button
                    onClick={() => void handleCreate()}
                    disabled={!name.trim() || creating}
                >
                    {creating ? "Creating..." : "Create repository"}
                </Button>
            </div>
        </div>
    )
}
