import { userApi } from "@/api/userApi"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import type { User } from "@/types"
import { useEffect, useState } from "react"

export function SettingsPage() {
    const [user, setUser] = useState<User | null>(null)
    const [displayName, setDisplayName] = useState("")
    const [bio, setBio] = useState("")
    const [location, setLocation] = useState("")
    const [website, setWebsite] = useState("")
    const [company, setCompany] = useState("")
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)

    useEffect(() => {
        userApi.getCurrentUser().then((u) => {
            setUser(u)
            setDisplayName(u.displayName)
            setBio(u.bio ?? "")
            setLocation(u.location ?? "")
            setWebsite(u.website ?? "")
            setCompany(u.company ?? "")
        })
    }, [])

    const handleSave = async () => {
        setSaving(true)
        await new Promise((r) => setTimeout(r, 500))
        setSaving(false)
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
    }

    if (!user) {
        return (
            <div className="flex items-center justify-center py-20 text-sm text-muted-foreground">
                Loading...
            </div>
        )
    }

    return (
        <div className="max-w-2xl space-y-8">
            <div>
                <h1 className="text-xl font-semibold">Public profile</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    This information will be displayed publicly on your profile.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {/* Form */}
                <div className="md:col-span-2 space-y-5">
                    <div className="space-y-1.5">
                        <label
                            className="text-sm font-medium"
                            htmlFor="display-name"
                        >
                            Name
                        </label>
                        <Input
                            id="display-name"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            placeholder="Your name"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-medium" htmlFor="bio">
                            Bio
                        </label>
                        <Textarea
                            id="bio"
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="Tell us a little about yourself"
                            rows={4}
                            maxLength={160}
                        />
                        <p className="text-xs text-muted-foreground">
                            {bio.length}/160
                        </p>
                    </div>

                    <div className="space-y-1.5">
                        <label
                            className="text-sm font-medium"
                            htmlFor="company"
                        >
                            Company
                        </label>
                        <Input
                            id="company"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            placeholder="@your-company"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label
                            className="text-sm font-medium"
                            htmlFor="location"
                        >
                            Location
                        </label>
                        <Input
                            id="location"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="City, Country"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label
                            className="text-sm font-medium"
                            htmlFor="website"
                        >
                            Website
                        </label>
                        <Input
                            id="website"
                            value={website}
                            onChange={(e) => setWebsite(e.target.value)}
                            placeholder="https://example.com"
                            type="url"
                        />
                    </div>

                    <Separator />

                    <Button onClick={() => void handleSave()} disabled={saving}>
                        {saved
                            ? "Saved!"
                            : saving
                              ? "Saving..."
                              : "Update profile"}
                    </Button>
                </div>

                {/* Avatar preview */}
                <div className="space-y-3">
                    <p className="text-sm font-medium">Profile picture</p>
                    <Avatar className="avatar-lg">
                        <AvatarImage src={user.avatarUrl} alt={user.username} />
                        <AvatarFallback className="text-lg">
                            {user.username.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <p className="text-xs text-muted-foreground">
                        @{user.username}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        Member since{" "}
                        {new Date(user.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                        })}
                    </p>
                </div>
            </div>
        </div>
    )
}
